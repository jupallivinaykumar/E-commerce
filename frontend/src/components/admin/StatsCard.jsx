
function StatsCard({ title, value, change, icon, color }) {
  return (
    <div className="stats-card">
      <div className="stats-card-top">
        <span>{title}</span>
        <span className={`stats-icon ${color}`}>{icon}</span>
      </div>

      <h2>{value}</h2>

      <p className="stats-change">{change}</p>
    </div>
  );
}

export default StatsCard;
