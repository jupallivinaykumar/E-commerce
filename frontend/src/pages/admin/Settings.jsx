function Settings() {
  return (
    <div>
      <div className="admin-page-heading">
        <div>
          <h1>Store Settings</h1>
          <p>Application configuration is managed through deployment settings.</p>
        </div>
      </div>

      <section className="admin-card">
        <h3>No persistent store settings are configured</h3>
        <p>
          Store branding and contact details do not currently have a
          database-backed settings API. Changes are not offered here until they
          can be saved reliably.
        </p>
      </section>
    </div>
  );
}

export default Settings;
