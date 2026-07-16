import React from "react";

export default function ConfigPanel({

    config,

    setConfig,

    setActiveTab,

    fetchData

}){

    return(

        <div className="card">

            <h2>Configuración</h2>

            <label>

                Dirección IP del ESP32 (misma red WiFi)

            </label>

            <input

                type="text"

                value={config.ip}

                onChange={(e)=>

                    setConfig({

                        ...config,

                        ip:e.target.value

                    })

                }

            />

            <label>

                Temperatura máxima — Sensor 2 (boquilla)

            </label>

            <input

                type="number"

                step="0.1"

                value={config.tempMaxImp}

                onChange={(e)=>

                    setConfig({

                        ...config,

                        tempMaxImp:Number(e.target.value)

                    })

                }

            />

            <label>

                Temperatura máxima — Sensor 1 (placa de impresión)

            </label>

            <input

                type="number"

                step="0.1"

                value={config.tempMaxAmb}

                onChange={(e)=>

                    setConfig({

                        ...config,

                        tempMaxAmb:Number(e.target.value)

                    })

                }

            />

            <label>

                Modo

            </label>

            <select

                value={config.mode}

                onChange={(e)=>

                    setConfig({

                        ...config,

                        mode:e.target.value

                    })

                }

            >

                <option value="manual">

                    Manual

                </option>

                <option value="auto">

                    Automático

                </option>

            </select>

            <div className="buttons">

                <button

                    className="save"

                    onClick={()=>{

                        localStorage.setItem(

                            "config",

                            JSON.stringify(config)

                        );

                        alert("Configuración guardada");

                    }}

                >

                    Guardar

                </button>

                <button

                    className="refresh"

                    onClick={fetchData}

                >

                    Actualizar ahora

                </button>

                <button

                    className="back"

                    onClick={()=>setActiveTab("dashboard")}

                >

                    Volver

                </button>

            </div>

        </div>

    )

}