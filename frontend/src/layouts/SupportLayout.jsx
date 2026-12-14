
import { Outlet } from "react-router-dom";
import SupportSidebar from "../components/support/SupportSidebar";
import SupportHeader from "../components/support/SupportHeader";

function SupportLayout() {
  return (
    <div className="support-layout">
      <SupportSidebar />

      <div className="support-main">
        <SupportHeader />

        <main className="support-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default SupportLayout;
