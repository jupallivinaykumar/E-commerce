
function SellerStatsCard({ title, value, icon, description }) {
  return (
    <div className="seller-stats-card">
      <div className="seller-stats-info">
        <p>{title}</p>
        <h2>{value}</h2>
        <span>{description}</span>
      </div>

      <div className="seller-stats-icon">{icon}</div>
    </div>
  );
}

export default SellerStatsCard;
