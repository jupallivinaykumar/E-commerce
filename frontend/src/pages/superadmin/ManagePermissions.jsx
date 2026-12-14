function ManagePermissions() {
  return (
    <section>
      <div className="superadmin-page-heading">
        <h2>Roles and Permissions</h2>
        <p>Access is enforced by backend role-based permissions.</p>
      </div>

      <div className="superadmin-form">
        <h3>Permission Management</h3>
        <p>
          Per-user permission overrides are not supported. Roles and their
          access rules are defined by the backend, so this page does not show
          unsaved permission switches.
        </p>
      </div>
    </section>
  );
}

export default ManagePermissions;
