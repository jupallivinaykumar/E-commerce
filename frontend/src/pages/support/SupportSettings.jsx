function SupportSettings() {
  return (
    <div className="support-page">
      <div className="support-page-heading">
        <h2>Support Settings</h2>
        <p>Manage support agent preferences.</p>
      </div>
      <section className="support-form-card">
        <h3>No persistent preferences are configured</h3>
        <p>
          Notification settings require a backend preference store and delivery
          service. This page does not display temporary toggles as if they were
          saved.
        </p>
      </section>
    </div>
  );
}

export default SupportSettings;
