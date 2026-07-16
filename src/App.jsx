import React, { useState, useEffect, useCallback, useRef } from "react";

import "./index.css";

import Header from "./components/Header";
import Dashboard from "./components/Dashboard";
import ConfigPanel from "./components/ConfigPanel";
import History from "./components/History";
import TemperatureChart from "./components/TemperatureChart";
import StatsPanel from "./components/StatsPanel";

import { playAlarm } from "./components/Alarm";
import { bleDisponible, conectarBLE } from "./ble";

export default function App() {

  const [darkMode, setDarkMode] = useState(() => {
    return JSON.parse(localStorage.getItem("darkMode")) ?? true;
  });

  const [activeTab, setActiveTab] = useState("dashboard");

  const [config, setConfig] = useState(() => {
    return JSON.parse(localStorage.getItem("config")) || {
      ip: "192.168.1.100",
      tempMaxImp: 60,
      tempMaxAmb: 40,
      mode: "auto"
    };
  });

  const [history, setHistory] = useState(() => {
    return JSON.parse(localStorage.getItem("monitor_history")) || [];
  });

  const [chartData, setChartData] = useState([]);

  const [lastUpdate, setLastUpdate] = useState("--:--:--");

  const [connected, setConnected] = useState(false);

  const [reconnecting, setReconnecting] = useState(false);

  // "wifi" o "bluetooth" — por cuál canal está llegando la información ahora mismo
  const [connType, setConnType] = useState("wifi");

  const [bleConnecting, setBleConnecting] = useState(false);

  // Calidad de conexión WiFi medida de verdad (tiempo de respuesta real del
  // ESP32), no un dato inventado.
  const [signalQuality, setSignalQuality] = useState(null); // "buena" | "regular" | "mala" | null

  const [espData, setEspData] = useState({
    tempAmbiente: 22,      // Sensor 1 (placa de impresión)
    humedad: 50,           // Sensor 1 (placa de impresión)
    tempImpresora: 30,     // Sensor 2 (boquilla)
    rele_encendido: false,
    alerta: false
  });

  // Copia siempre-al-día de espData, para poder leer el valor más reciente
  // de forma síncrona sin depender de un nuevo render (evita datos viejos).
  const espDataRef = useRef(espData);

  const alertaBoquillaPrevia = useRef(false);
  const ultimaAlarmaBoquilla = useRef(0);

  const bleConnRef = useRef(null); // conexión Bluetooth activa, si la hay

  function addHistory(msg, type = "success") {

    setHistory(prev => {
      const event = {
        time: new Date().toLocaleTimeString(),
        msg,
        type
      };

      const updated = [event, ...prev].slice(0, 100);

      localStorage.setItem("monitor_history", JSON.stringify(updated));

      return updated;
    });

  }

  const sendRelayCommand = useCallback(async (state) => {

    try {

      if (connType === "bluetooth" && bleConnRef.current) {

        await bleConnRef.current.enviarComandoRele(state);

      } else {

        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 4000);

        await fetch(`http://${config.ip}/rele?estado=${state}`, {
          signal: controller.signal
        });

        clearTimeout(timeout);

      }

      addHistory(`Relé ${state === "on" ? "encendido" : "apagado"}`, "success");

    } catch {

      addHistory("Error enviando comando al relé", "error");

    }

  }, [connType, config.ip]);

  // Revisa si la temperatura de la boquilla (sensor 2) superó el máximo
  // configurado por el usuario y dispara la alarma + vibración.
  // No repite el sonido en cada lectura: solo al entrar en alerta, y
  // después cada 15s mientras se mantenga arriba del límite.
  const evaluarAlarmaBoquilla = useCallback((datos) => {

    const enAlerta = datos.tempImpresora >= config.tempMaxImp;

    const entrandoEnAlerta = enAlerta && !alertaBoquillaPrevia.current;

    const sigueEnAlerta =
      enAlerta &&
      alertaBoquillaPrevia.current &&
      Date.now() - ultimaAlarmaBoquilla.current > 15000;

    if (entrandoEnAlerta || sigueEnAlerta) {

      addHistory(
        `🚨 Sensor 2 (boquilla) superó el máximo: ${datos.tempImpresora.toFixed(1)}°C / ${config.tempMaxImp}°C`,
        "error"
      );

      playAlarm();

      if (navigator.vibrate) navigator.vibrate([300, 100, 300, 100, 300]);

      ultimaAlarmaBoquilla.current = Date.now();

    }

    alertaBoquillaPrevia.current = enAlerta;

    return enAlerta;

  }, [config.tempMaxImp]);

  // Punto único donde entra la información, venga de WiFi o de Bluetooth.
  // parcial puede traer solo parte de los campos (así llegan los paquetes BLE),
  // por eso se combina con lo último conocido en vez de reemplazar todo.
  const aplicarDatos = useCallback((parcial) => {

    const datos = { ...espDataRef.current, ...parcial };
    espDataRef.current = datos;

    setEspData(datos);

    const boquillaAlerta = evaluarAlarmaBoquilla(datos);

    setChartData(prevChart => {
      const updated = [
        ...prevChart,
        { hora: new Date().toLocaleTimeString(), temperatura: datos.tempImpresora }
      ];
      return updated.slice(-30);
    });

    if (config.mode === "auto" && boquillaAlerta && datos.rele_encendido) {
      sendRelayCommand("off");
      addHistory("Protección automática activada: relé apagado", "error");
    }

    setConnected(true);
    setReconnecting(false);
    setLastUpdate(new Date().toLocaleTimeString());

  }, [config.mode, evaluarAlarmaBoquilla, sendRelayCommand]);

  // ---------------- WiFi: polling con timeout real y medición de latencia ----------------
  const fetchData = useCallback(async () => {

    if (connType !== "wifi") return; // en modo Bluetooth no se usa WiFi

    const inicio = performance.now();

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 4000);

    try {

      setReconnecting(true);

      const response = await fetch(`http://${config.ip}/datos`, {
        signal: controller.signal
      });

      clearTimeout(timeout);

      const json = await response.json();

      const latencia = performance.now() - inicio;
      setSignalQuality(
        latencia < 300 ? "buena" : latencia < 800 ? "regular" : "mala"
      );

      // El ESP32 responde con temp_ambiente, humedad_ambiente,
      // temp_impresora, rele_encendido y alerta (ver monitoreo_impresora3d.ino).
      aplicarDatos({
        tempAmbiente: json.temp_ambiente ?? 0,
        humedad: json.humedad_ambiente ?? 0,
        tempImpresora: json.temp_impresora ?? 0,
        rele_encendido: !!json.rele_encendido,
        alerta: !!json.alerta
      });

    } catch {

      clearTimeout(timeout);
      setConnected(false);
      setReconnecting(true);
      setSignalQuality(null);

    }

  }, [config.ip, connType, aplicarDatos]);

  // ---------------- Bluetooth ----------------
  async function conectarBluetooth() {

    setBleConnecting(true);

    try {

      const conn = await conectarBLE({

        onData: (parcial) => aplicarDatos(parcial),

        onDisconnect: () => {
          bleConnRef.current = null;
          setConnType("wifi");
          setConnected(false);
          addHistory("Se perdió la conexión Bluetooth", "error");
        }

      });

      bleConnRef.current = conn;
      setConnType("bluetooth");
      setConnected(true);
      setReconnecting(false);
      addHistory(`Conectado por Bluetooth a ${conn.nombre}`, "success");

    } catch (err) {

      // El usuario canceló el selector de dispositivos: no es un error real
      if (err && err.name !== "NotFoundError") {
        addHistory("No se pudo conectar por Bluetooth", "error");
      }

    } finally {

      setBleConnecting(false);

    }

  }

  function desconectarBluetooth() {

    if (bleConnRef.current) {
      bleConnRef.current.desconectar();
      bleConnRef.current = null;
    }

    setConnType("wifi");
    setConnected(false);
    addHistory("Bluetooth desconectado, volviendo a WiFi", "success");

  }

  useEffect(() => {
    localStorage.setItem("config", JSON.stringify(config));
  }, [config]);

  useEffect(() => {
    localStorage.setItem("darkMode", JSON.stringify(darkMode));
  }, [darkMode]);

  // Polling por WiFi: solo corre mientras el canal activo sea WiFi.
  useEffect(() => {

    if (connType !== "wifi") return;

    fetchData();
    const interval = setInterval(fetchData, 3000);
    return () => clearInterval(interval);

  }, [fetchData, connType]);

  return (

    <div className={darkMode ? "dark" : "light-theme"}>

      <Header
        darkMode={darkMode}
        setDarkMode={setDarkMode}
        setActiveTab={setActiveTab}
        lastUpdate={lastUpdate}
        connected={connected}
        connType={connType}
        signalQuality={signalQuality}
        bleDisponible={bleDisponible()}
        bleConnecting={bleConnecting}
        onConectarBluetooth={conectarBluetooth}
        onDesconectarBluetooth={desconectarBluetooth}
      />

      <main className="container">
        {
          activeTab === "dashboard"
          ?
          <>
            <Dashboard
              espData={espData}
              config={config}
              sendRelayCommand={sendRelayCommand}
              reconnecting={reconnecting}
              connected={connected}
              connType={connType}
            />

            <TemperatureChart
              chartData={chartData}
              tempMax={config.tempMaxImp}
            />

            <StatsPanel
              chartData={chartData}
            />

            <button
              className="alarm-btn"
              onClick={playAlarm}
            >
              🔔 Probar alarma
            </button>

            <History
              history={history}
            />
          </>
          :
          <ConfigPanel
            config={config}
            setConfig={setConfig}
            setActiveTab={setActiveTab}
            fetchData={fetchData}
          />
        }
      </main>

    </div>

  );

}
