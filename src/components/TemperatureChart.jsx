import React from "react";

import {
    LineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    ReferenceLine
} from "recharts";

export default function TemperatureChart({

    chartData,

    tempMax

}){

    return(

        <div className="card">

            <h3>

                🌡️ Temperatura en tiempo real (sensor 2 · boquilla)

            </h3>

            <ResponsiveContainer
                width="100%"
                height={300}
            >

                <LineChart
                    data={chartData}
                >

                    <CartesianGrid
                        strokeDasharray="3 3"
                    />

                    <XAxis
                        dataKey="hora"
                    />

                    <YAxis/>

                    <Tooltip/>

                    <ReferenceLine
                        y={tempMax}
                        stroke="red"
                        strokeDasharray="4 4"
                        label={{ value: `Máx ${tempMax}°C`, fill: "#ef4444", fontSize: 12 }}
                    />

                    <Line

                        type="monotone"

                        dataKey="temperatura"

                        stroke="#3b82f6"

                        strokeWidth={3}

                        dot={false}

                        activeDot={{
                            r:6
                        }}

                    />

                </LineChart>

            </ResponsiveContainer>

        </div>

    )

}