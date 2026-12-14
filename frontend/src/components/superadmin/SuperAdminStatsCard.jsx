
function SuperAdminStatsCard({ title, value, icon, description }) {
  return (
    <div className="superadmin-stats-card">
      <div className="superadmin-stats-info">
        <p>{title}</p>
        <h2>{value}</h2>
        <small>{description}</small>
      </div>

      <div className="superadmin-stats-icon">{icon}</div>
    </div>
  );
}

export default SuperAdminStatsCard;
