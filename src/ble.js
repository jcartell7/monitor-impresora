// Conexión por Bluetooth (BLE) con el ESP32, para cuando el celular
// está cerca y no hay WiFi disponible o falla.
//
// Debe coincidir con los UUID y el formato de datos definidos en
// monitoreo_impresora3d.ino (caracteristicas en texto separado por
// comas, no JSON, para que el paquete sea chico y no dependa de
// negociar un MTU grande).

const SERVICE_UUID = "4fafc201-1fb5-459e-8fcc-c5c9c331914b";
const CHAR_SENSOR1_UUID = "4fafc201-1fb5-459e-8fcc-c5c9c331914c"; // "tempAmbiente,humedad"
const CHAR_SENSOR2_UUID = "4fafc201-1fb5-459e-8fcc-c5c9c331914d"; // "tempImpresora,rele(0/1),alerta(0/1)"
const CHAR_RELE_UUID = "4fafc201-1fb5-459e-8fcc-c5c9c331914e"; // escritura: "on" / "off"

export function bleDisponible() {
  return typeof navigator !== "undefined" && !!navigator.bluetooth;
}

function decodificarTexto(dataView) {
  return new TextDecoder("utf-8").decode(dataView);
}

// Conecta por Bluetooth y va llamando onData(parcial) cada vez que llega
// una actualización de cualquiera de los dos sensores. onDisconnect se
// llama si el celular pierde la conexión (se aleja, se apaga el ESP32, etc).
export async function conectarBLE({ onData, onDisconnect }) {
  if (!bleDisponible()) {
    throw new Error("Este navegador no soporta Bluetooth (Web Bluetooth).");
  }

  const device = await navigator.bluetooth.requestDevice({
    filters: [{ services: [SERVICE_UUID] }],
    optionalServices: [SERVICE_UUID]
  });

  device.addEventListener("gattserverdisconnected", () => {
    onDisconnect && onDisconnect();
  });

  const server = await device.gatt.connect();
  const service = await server.getPrimaryService(SERVICE_UUID);

  const sensor1Char = await service.getCharacteristic(CHAR_SENSOR1_UUID);
  const sensor2Char = await service.getCharacteristic(CHAR_SENSOR2_UUID);
  const releChar = await service.getCharacteristic(CHAR_RELE_UUID);

  function manejarSensor1(event) {
    const texto = decodificarTexto(event.target.value);
    const [temp, hum] = texto.split(",").map(Number);

    if (!Number.isNaN(temp) && !Number.isNaN(hum)) {
      onData({ tempAmbiente: temp, humedad: hum });
    }
  }

  function manejarSensor2(event) {
    const texto = decodificarTexto(event.target.value);
    const [temp, rele, alerta] = texto.split(",");

    if (temp !== undefined) {
      onData({
        tempImpresora: Number(temp),
        rele_encendido: rele === "1",
        alerta: alerta === "1"
      });
    }
  }

  await sensor1Char.startNotifications();
  sensor1Char.addEventListener("characteristicvaluechanged", manejarSensor1);

  await sensor2Char.startNotifications();
  sensor2Char.addEventListener("characteristicvaluechanged", manejarSensor2);

  // Lee el valor actual apenas conecta, para no esperar al próximo ciclo del ESP32.
  try {
    manejarSensor1({ target: { value: await sensor1Char.readValue() } });
    manejarSensor2({ target: { value: await sensor2Char.readValue() } });
  } catch {
    // si falla la lectura inicial no pasa nada, igual llegará por notify
  }

  return {
    nombre: device.name || "ESP32",

    async enviarComandoRele(estado) {
      const encoder = new TextEncoder();
      await releChar.writeValue(encoder.encode(estado));
    },

    desconectar() {
      if (device.gatt.connected) {
        device.gatt.disconnect();
      }
    }
  };
}
