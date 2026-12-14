
import { Outlet } from "react-router-dom";
import DeliverySidebar from "../components/delivery/DeliverySidebar";
import DeliveryHeader from "../components/delivery/DeliveryHeader";

function DeliveryLayout() {
  return (
    <div className="delivery-layout">
      <DeliverySidebar />

      <div className="delivery-main">
        <DeliveryHeader />

        <main className="delivery-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default DeliveryLayout;
