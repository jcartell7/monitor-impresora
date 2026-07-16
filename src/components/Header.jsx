import React from "react";
import {
  Sun,
  Moon,
  Settings,
  Clock,
  Wifi,
  WifiOff,
  Bluetooth,
  BluetoothConnected,
  SignalHigh,
  SignalMedium,
  SignalLow
} from "lucide-react";

export default function Header({
  darkMode,
  setDarkMode,
  setActiveTab,
  lastUpdate,
  connected,
  connType,
  signalQuality,
  bleDisponible,
  bleConnecting,
  onConectarBluetooth,
  onDesconectarBluetooth
}) {

  const SignalIcon =
    signalQuality === "buena" ? SignalHigh :
    signalQuality === "regular" ? SignalMedium :
    signalQuality === "mala" ? SignalLow :
    null;

  return (
    <header className="header">

      <div className="header-left">

        <h1>🖨️ Monitor Inteligente 3D</h1>

        <div className="header-info">

          <span>
            <Clock size={15}/>
            {lastUpdate}
          </span>

          <span
            className={
              connected
                ? "status connected"
                : "status disconnected"
            }
          >

            {
              connType === "bluetooth"
              ? <BluetoothConnected size={15}/>
              : connected
                ? <Wifi size={15}/>
                : <WifiOff size={15}/>
            }

            {
              connType === "bluetooth"
              ? (connected ? "Bluetooth" : "Desconectado")
              : (connected ? "WiFi" : "Desconectado")
            }

          </span>

          {
            connType === "wifi" && connected && SignalIcon && (
              <span className={`status signal-${signalQuality}`}>
                <SignalIcon size={15}/>
                Señal {signalQuality}
              </span>
            )
          }

        </div>

      </div>

      <div className="header-buttons">

        {
          bleDisponible && (
            <button
              className={`icon-button ${connType === "bluetooth" ? "bluetooth-active" : ""}`}
              onClick={
                connType === "bluetooth"
                  ? onDesconectarBluetooth
                  : onConectarBluetooth
              }
              disabled={bleConnecting}
              title={
                connType === "bluetooth"
                  ? "Volver a WiFi"
                  : "Conectar por Bluetooth (celular cerca del ESP32)"
              }
            >
              <Bluetooth size={20}/>
            </button>
          )
        }

        <button
          className="icon-button"
          onClick={() => setDarkMode(!darkMode)}
        >
          {darkMode ? <Sun size={20}/> : <Moon size={20}/>}
        </button>

        <button
          className="icon-button"
          onClick={() => setActiveTab("config")}
        >
          <Settings size={20}/>
        </button>

      </div>

    </header>
  );
}
