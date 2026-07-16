import React from "react";

export default function StatsPanel({ chartData }) {

    if (chartData.length === 0) {

        return (
            <div className="card">
                <h3>📊 Estadísticas</h3>
                <p>Sin datos</p>
            </div>
        );

    }

    const temperaturas = chartData.map(d => d.temperatura);

    const max = Math.max(...temperaturas).toFixed(1);

    const min = Math.min(...temperaturas).toFixed(1);

    const promedio = (
        temperaturas.reduce((a, b) => a + b, 0) /
        temperaturas.length
    ).toFixed(1);

    const actual = temperaturas[temperaturas.length - 1].toFixed(1);

    return (

        <div className="card">

            <h3>📊 Estadísticas</h3>

            <div className="stats-grid">

                <div className="stat">
                    <span>🌡 Actual</span>
                    <strong>{actual}°C</strong>
                </div>

                <div className="stat">
                    <span>📈 Máxima</span>
                    <strong>{max}°C</strong>
                </div>

                <div className="stat">
                    <span>📉 Mínima</span>
                    <strong>{min}°C</strong>
                </div>

                <div className="stat">
                    <span>📊 Promedio</span>
                    <strong>{promedio}°C</strong>
                </div>

            </div>

        </div>

    );

}