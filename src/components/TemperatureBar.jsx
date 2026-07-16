export default function TemperatureBar({ value, max }) {
  const porcentaje = Math.min((value / max) * 100, 100);

  let color = "#22c55e";

  if (porcentaje >= 60) color = "#facc15";
  if (porcentaje >= 85) color = "#ef4444";

  return (
    <div className="temp-bar">
      <div
        className="temp-fill"
        style={{
          width: `${porcentaje}%`,
          background: color
        }}
      ></div>
    </div>
  );
}