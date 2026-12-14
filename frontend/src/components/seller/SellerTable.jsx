
function SellerTable({ title, columns, data, renderRow }) {
  return (
    <section className="seller-table-section">
      <div className="seller-table-heading">
        <h3>{title}</h3>
      </div>

      <div className="seller-table-wrapper">
        <table className="seller-table">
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
                <td colSpan={columns.length} className="seller-empty-row">
                  No records found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export default SellerTable;
