import React from "react";
import { Power, Thermometer, Droplets, AlertTriangle, ShieldCheck } from "lucide-react";

import TemperatureGauge from "./TemperatureGauge";

export default function Dashboard({

    espData,

    config,

    sendRelayCommand,

    reconnecting,

    connType

}) {

    // La alerta se calcula acá con el límite que el usuario configuró para
    // el sensor 2 (boquilla) — no con el umbral fijo de 60°C que trae el
    // firmware de fábrica, que es solo un respaldo de seguridad.
    const boquillaAlerta = espData.tempImpresora >= config.tempMaxImp;

    return (

        <>

            {reconnecting && connType === "wifi" && (

                <div className="warning reconnect">

                    Reconectando por WiFi...

                </div>

            )}

            {boquillaAlerta && (

                <div className="warning alert-banner">

                    🚨 Alerta: el sensor 2 (boquilla) superó los {config.tempMaxImp}°C

                </div>

            )}

            <div className="dashboard-grid">

                {/* ---- Sensor 1: placa de impresión (temperatura + humedad) ---- */}

                <div className="card sensor-card sensor1-card">

                    <div className="sensor-label">Sensor 1 · Placa de impresión</div>

                    <div className="sensor1-readings">

                        <div className="sensor1-reading">

                            <Thermometer size={32} className="sensor-icon" />

                            <h2>{(espData.tempAmbiente ?? 0).toFixed(1)}°C</h2>

                            <small>Temperatura</small>

                        </div>

                        <div className="sensor1-reading">

                            <Droplets size={32} className="sensor-icon" />

                            <h2>{(espData.humedad ?? 0).toFixed(0)}%</h2>

                            <small>Humedad</small>

                        </div>

                    </div>

                </div>

                {/* ---- Sensor 2: boquilla (temperatura de precisión, sensor crítico) ---- */}

                <div className="card sensor2-card">

                    <div className="sensor-label">Sensor 2 · Boquilla</div>

                    <TemperatureGauge

                        value={espData.tempImpresora ?? 0}

                        max={config.tempMaxImp}

                        decimals={2}

                    />

                </div>

                <div className="card sensor-card">

                    {boquillaAlerta
                        ? <AlertTriangle size={40} className="sensor-icon" color="#ef4444" />
                        : <ShieldCheck size={40} className="sensor-icon" color="#22c55e" />
                    }

                    <h3>Estado</h3>

                    <h2>

                        {boquillaAlerta ? "ALERTA" : "NORMAL"}

                    </h2>

                    <small>Límite sensor 2: {config.tempMaxImp}°C</small>

                </div>

                <div className="card sensor-card">

                    <Power

                        size={40}

                        className="sensor-icon"

                    />

                    <h3>Relé</h3>

                    <button

                        className={`relay ${

                            espData.rele_encendido

                                ? "on"

                                : "off"

                        }`}

                        onClick={() =>

                            sendRelayCommand(

                                espData.rele_encendido

                                    ? "off"

                                    : "on"

                            )

                        }

                    >

                        {

                            espData.rele_encendido

                                ? "ENCENDIDO — Toca para apagar"

                                : "APAGADO — Toca para encender"

                        }

                    </button>

                </div>

            </div>

        </>

    );

}
