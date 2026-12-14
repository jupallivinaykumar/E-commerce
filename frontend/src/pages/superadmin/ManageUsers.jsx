import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import SuperAdminTable from "../../components/superadmin/SuperAdminTable";
import {
  deleteManagedUser,
  getManagedUsers,
  updateManagedUserStatus,
} from "../../services/adminApi";

const userTabs = [
  { label: "All Users", role: "" },
  { label: "Admins", role: "ADMIN" },
  { label: "Sellers", role: "SELLER" },
  { label: "Customers", role: "CUSTOMER" },
  { label: "Delivery Partners", role: "DELIVERY" },
  { label: "Support Agents", role: "SUPPORT" },
];
const statuses = ["ACTIVE", "INACTIVE", "SUSPENDED"];

function ManageUsers() {
  const [users, setUsers] = useState([]);
  const [role, setRole] = useState("");
  const [accountStatus, setAccountStatus] = useState("");
  const [searchText, setSearchText] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pageInfo, setPageInfo] = useState({
    count: 0,
    next: null,
    previous: null,
  });
  const [loadedRequest, setLoadedRequest] = useState("");
  const [pendingAction, setPendingAction] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [reload, setReload] = useState(0);
  const requestKey = `${page}|${role}|${accountStatus}|${search}|${reload}`;
  const loading = loadedRequest !== requestKey;

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setSearch(searchText.trim());
      setPage(1);
    }, 300);
    return () => window.clearTimeout(timer);
  }, [searchText]);

  useEffect(() => {
    let active = true;

    getManagedUsers({ page, role, accountStatus, search })
      .then((response) => {
        if (!active) return;
        setError("");
        setUsers(response.results || []);
        setPageInfo({
          count: response.count || 0,
          next: response.next,
          previous: response.previous,
        });
      })
      .catch((requestError) => {
        if (active) setError(requestError.message || "Unable to load users.");
      })
      .finally(() => {
        if (active) setLoadedRequest(requestKey);
      });

    return () => {
      active = false;
    };
  }, [page, role, accountStatus, search, reload, requestKey]);

  function chooseRole(nextRole) {
    setRole(nextRole);
    setPage(1);
  }

  async function changeStatus(user, nextStatus) {
    setError("");
    setMessage("");
    setPendingAction(`status-${user.id}`);
    try {
      await updateManagedUserStatus(user.id, nextStatus);
      setMessage(`${user.username}'s status was updated.`);
      setReload((current) => current + 1);
    } catch (requestError) {
      setError(requestError.message || "Unable to update account status.");
    } finally {
      setPendingAction("");
    }
  }

  async function deactivateUser(user) {
    const fullName = `${user.first_name} ${user.last_name}`.trim() || user.username;
    const confirmed = window.confirm(
      `Deactivate ${fullName} (${user.role.replace("_", " ")})? Their account and historical records will be preserved.`
    );
    if (!confirmed) return;

    setError("");
    setMessage("");
    setPendingAction(`delete-${user.id}`);
    try {
      await deleteManagedUser(user.id);
      setMessage(`${fullName} was deactivated; historical records were preserved.`);
      setReload((current) => current + 1);
    } catch (requestError) {
      setError(requestError.message || "Unable to deactivate this user.");
    } finally {
      setPendingAction("");
    }
  }

  const columns = [
    "User ID",
    "Full Name",
    "Username",
    "Email",
    "Phone",
    "Role",
    "Status",
    "Registration Date",
    "Actions",
  ];

  return (
    <section>
      <div className="superadmin-page-heading superadmin-user-page-heading">
        <div>
          <h2>User Management</h2>
          <p>Manage platform accounts and access status.</p>
        </div>
        <Link className="superadmin-primary-btn" to="/superadmin/users/add">
          + Create User
        </Link>
      </div>

      <div className="superadmin-user-tabs" role="tablist" aria-label="User roles">
        {userTabs.map((tab) => (
          <button
            key={tab.role || "all"}
            type="button"
            role="tab"
            aria-selected={role === tab.role}
            className={role === tab.role ? "active" : ""}
            onClick={() => chooseRole(tab.role)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="superadmin-user-filters">
        <label>
          Search users
          <input
            type="search"
            value={searchText}
            onChange={(event) => setSearchText(event.target.value)}
            placeholder="Name, username, or email"
          />
        </label>
        <label>
          Account status
          <select
            value={accountStatus}
            onChange={(event) => {
              setAccountStatus(event.target.value);
              setPage(1);
            }}
          >
            <option value="">All statuses</option>
            {statuses.map((status) => (
              <option key={status} value={status}>
                {status.charAt(0) + status.slice(1).toLowerCase()}
              </option>
            ))}
          </select>
        </label>
      </div>

      {error && <p role="alert">{error}</p>}
      {message && <p role="status">{message}</p>}

      {loading ? (
        <p>Loading users...</p>
      ) : (
        <SuperAdminTable
          title={`Users (${pageInfo.count})`}
          columns={columns}
          data={users}
          renderRow={(user) => {
            const fullName =
              `${user.first_name} ${user.last_name}`.trim() || user.username;
            const actionPending = pendingAction.endsWith(`-${user.id}`);
            return (
              <tr key={user.id}>
                <td>{user.id}</td>
                <td>{fullName}</td>
                <td>{user.username}</td>
                <td>{user.email || "-"}</td>
                <td>{user.phone || "-"}</td>
                <td>{user.role.replace("_", " ")}</td>
                <td>
                  <select
                    aria-label={`Status for ${user.username}`}
                    value={user.account_status}
                    disabled={actionPending}
                    onChange={(event) => changeStatus(user, event.target.value)}
                  >
                    {statuses.map((status) => (
                      <option key={status} value={status}>
                        {status.charAt(0) + status.slice(1).toLowerCase()}
                      </option>
                    ))}
                  </select>
                </td>
                <td>
                  {user.date_joined
                    ? new Date(user.date_joined).toLocaleDateString()
                    : "-"}
                </td>
                <td className="superadmin-user-actions">
                  <Link to={`/superadmin/users/edit/${user.id}`}>Edit</Link>
                  <button
                    type="button"
                    className="superadmin-small-btn"
                    disabled={actionPending}
                    onClick={() => deactivateUser(user)}
                  >
                    {pendingAction === `delete-${user.id}`
                      ? "Deactivating..."
                      : "Deactivate"}
                  </button>
                </td>
              </tr>
            );
          }}
        />
      )}

      <div className="superadmin-pagination">
        <button
          type="button"
          className="superadmin-small-btn"
          disabled={!pageInfo.previous || loading}
          onClick={() => setPage((current) => Math.max(1, current - 1))}
        >
          Previous
        </button>
        <span>Page {page}</span>
        <button
          type="button"
          className="superadmin-small-btn"
          disabled={!pageInfo.next || loading}
          onClick={() => setPage((current) => current + 1)}
        >
          Next
        </button>
      </div>
    </section>
  );
}

export default ManageUsers;
