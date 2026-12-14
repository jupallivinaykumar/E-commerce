function ManageCoupons() {
  return (
    <div>
      <div className="admin-page-heading">
        <div>
          <h1>Coupon Management</h1>
          <p>Discount coupons are not available in the current data model.</p>
        </div>
      </div>

      <section className="admin-card">
        <h3>No coupon records or API are configured</h3>
        <p>
          The application does not currently store coupon rules or validate
          discounts during checkout. This page does not create temporary
          coupons that would appear to be active without being persisted.
        </p>
      </section>
    </div>
  );
}

export default ManageCoupons;
