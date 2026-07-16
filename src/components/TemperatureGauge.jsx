export default function TemperatureGauge({ value, max, decimals = 1 }) {

    const radius = 70;
    const stroke = 12;

    const normalizedRadius = radius - stroke * 2;

    const circumference = normalizedRadius * 2 * Math.PI;

    const progress = Math.min(value / max, 1);

    const strokeDashoffset =
        circumference - progress * circumference;

    let color = "#22c55e";

    if(progress >= 0.75) color="#facc15";

    if(progress >= 1) color="#ef4444";

    return(

        <div className="gauge">

            <svg
                height={radius*2}
                width={radius*2}
            >

                <circle
                    stroke="#334155"
                    fill="transparent"
                    strokeWidth={stroke}
                    r={normalizedRadius}
                    cx={radius}
                    cy={radius}
                />

                <circle
                    stroke={color}
                    fill="transparent"
                    strokeWidth={stroke}
                    strokeLinecap="round"
                    strokeDasharray={`${circumference} ${circumference}`}
                    style={{
                        strokeDashoffset
                    }}
                    r={normalizedRadius}
                    cx={radius}
                    cy={radius}
                    transform={`rotate(-90 ${radius} ${radius})`}
                />

            </svg>

            <div className="gauge-text">

                <h1>{value.toFixed(decimals)}°C</h1>

                <small>

                    {
                        progress<0.75
                        ? "NORMAL"
                        :
                        progress<1
                        ? "ATENCIÓN"
                        :
                        "PELIGRO"
                    }

                </small>

            </div>

        </div>

    )

}