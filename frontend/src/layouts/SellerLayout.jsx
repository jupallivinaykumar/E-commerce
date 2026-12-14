
import { Outlet } from "react-router-dom";
import SellerSidebar from "../components/seller/SellerSidebar";
import SellerHeader from "../components/seller/SellerHeader";

function SellerLayout() {
  return (
    <div className="seller-layout">
      <SellerSidebar />

      <div className="seller-main">
        <SellerHeader />

        <main className="seller-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default SellerLayout;
