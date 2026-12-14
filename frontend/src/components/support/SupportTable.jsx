
function SupportTable({ title, columns, data, renderRow }) {
  return (
    <section className="support-table-section">
      <div className="support-table-heading">
        <h3>{title}</h3>
      </div>

      <div className="support-table-wrapper">
        <table className="support-table">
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
                <td
                  colSpan={columns.length}
                  className="support-empty-row"
                >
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

export default SupportTable;
