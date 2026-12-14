
function SupportStatsCard({ title, value, icon, description }) {
  return (
    <div className="support-stats-card">
      <div>
        <p>{title}</p>
        <h2>{value}</h2>
        <span>{description}</span>
      </div>

      <div className="support-stats-icon">{icon}</div>
    </div>
  );
}

export default SupportStatsCard;
