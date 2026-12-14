import UserManagementForm from "../../components/superadmin/UserManagementForm";

function AddAdmin() {
  return <UserManagementForm mode="create" defaultRole="ADMIN" />;
}

export default AddAdmin;
