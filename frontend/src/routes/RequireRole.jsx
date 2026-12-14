import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { apiFetch } from "../services/api";

function RequireRole({ allowedRoles, children }) {
  const [status, setStatus] = useState("checking");

  useEffect(() => {
    let isMounted = true;

    async function checkUserRole() {
      if (!localStorage.getItem("access")) {
        setStatus("unauthenticated");
        return;
      }

      try {
        const user = await apiFetch("/api/accounts/me/");
        if (isMounted) {
          setStatus(
            allowedRoles.includes(user.role) ? "authorized" : "forbidden"
          );
        }
      } catch {
        if (isMounted) {
          setStatus("unauthenticated");
        }
      }
    }

    checkUserRole();

    return () => {
      isMounted = false;
    };
  }, [allowedRoles]);

  if (status === "checking") {
    return <p className="container section">Checking your access...</p>;
  }

  if (status === "unauthenticated") {
    return <Navigate to="/login" replace />;
  }

  if (status === "forbidden") {
    return <Navigate to="/" replace />;
  }

  return children;
}

export default RequireRole;
