
function DeliveryStatsCard({ title, value, icon, description }) {
  return (
    <div className="delivery-stats-card">
      <div>
        <p>{title}</p>
        <h2>{value}</h2>
        <span>{description}</span>
      </div>

      <div className="delivery-stats-icon">{icon}</div>
    </div>
  );
}

export default DeliveryStatsCard;
