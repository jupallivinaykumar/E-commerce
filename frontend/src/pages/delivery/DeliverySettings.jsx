function DeliverySettings() {
  return (
    <div className="delivery-page">
      <div className="delivery-page-heading">
        <div>
          <h2>Settings</h2>
          <p>Notification and availability preferences.</p>
        </div>
      </div>
      <section className="delivery-form-card">
        <h3>Settings are not stored yet</h3>
        <p>
          The backend does not currently have persistent delivery notification
          or availability settings. No unsaved switches are shown here.
        </p>
      </section>
    </div>
  );
}

export default DeliverySettings;
