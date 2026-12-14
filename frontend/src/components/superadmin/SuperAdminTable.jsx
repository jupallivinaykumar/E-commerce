
function SuperAdminTable({ title, columns = [], data = [], renderRow }) {
  return (
    <div className="superadmin-table-container">
      <div className="superadmin-table-heading">
        <h3>{title}</h3>
      </div>

      <div className="superadmin-table-scroll">
        <table className="superadmin-table">
          <thead>
            <tr>
              {columns.map((column, index) => (
                <th key={index}>{column}</th>
              ))}
            </tr>
          </thead>

          <tbody>
            {data.length > 0 ? (
              data.map((item, index) =>
                renderRow ? (
                  renderRow(item, index)
                ) : (
                  <tr key={index}>
                    {Object.values(item).map((value, cellIndex) => (
                      <td key={cellIndex}>{value}</td>
                    ))}
                  </tr>
                )
              )
            ) : (
              <tr>
                <td colSpan={columns.length} className="superadmin-empty">
                  No records found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default SuperAdminTable;
