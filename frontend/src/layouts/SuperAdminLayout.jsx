
import { Outlet } from "react-router-dom";
import SuperAdminSidebar from "../components/superadmin/SuperAdminSidebar";
import SuperAdminHeader from "../components/superadmin/SuperAdminHeader";

function SuperAdminLayout() {
  return (
    <div className="superadmin-layout">
      <SuperAdminSidebar />

      <main className="superadmin-main">
        <SuperAdminHeader />

        <div className="superadmin-content">
          <Outlet />
        </div>
      </main>
    </div>
  );
}

export default SuperAdminLayout;
