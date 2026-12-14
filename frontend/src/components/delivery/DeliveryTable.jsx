
function DeliveryTable({ title, columns, data, renderRow }) {
  return (
    <section className="delivery-table-section">
      <div className="delivery-table-heading">
        <h3>{title}</h3>
      </div>

      <div className="delivery-table-wrapper">
        <table className="delivery-table">
          <thead>
            <tr>
              {columns.map((column) => (
                <th key={column}>{column}</th>
              ))}
            </tr>
          </thead>

          <tbody>
            {data.length > 0 ? (
              data.map((item, index) => (
                <tr key={item.id ?? index}>
                  {renderRow(item)}
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={columns.length} className="delivery-empty-row">
                  No deliveries found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export default DeliveryTable;
