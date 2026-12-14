function PlatformSettings() {
  return (
    <section>
      <div className="superadmin-page-heading">
        <h2>Platform Settings</h2>
        <p>Application configuration is managed through deployment environment settings.</p>
      </div>

      <div className="superadmin-form">
        <h3>No database-backed settings are configured</h3>
        <p>
          Maintenance mode, registration controls, and editable platform
          contact details do not have a persisted settings model or API. This
          page does not display temporary controls that would imply changes
          were saved.
        </p>
      </div>
    </section>
  );
}

export default PlatformSettings;
