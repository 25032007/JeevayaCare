import { useEffect, useState } from "react";
import { Navigate, Outlet } from "react-router-dom";
import { request } from "../api";
import Navbar from "./Navbar";

// Real protection is on the backend; this is only for navigation.
function ProtectedRoute() {
  const [user, setUser] = useState(null);
  const [status, setStatus] = useState("loading");

  useEffect(() => {
    // Guard against setting state if the component unmounts mid-request.
    let active = true;

    async function checkAuth() {
      try {
        const data = await request("/api/auth/me");
        if (active) {
          setUser(data.user);
          setStatus("authenticated");
        }
      } catch {
        if (active) {
          setStatus("unauthenticated");
        }
      }
    }

    checkAuth();
    return () => {
      active = false;
    };
  }, []);

  if (status === "loading") {
    return (
      <main className="page-center">
        <p>Loading...</p>
      </main>
    );
  }

  if (status === "unauthenticated") {
    return <Navigate to="/login" replace />;
  }

  return (
    <>
      <Navbar user={user} />
      <Outlet context={{ user }} />
    </>
  );
}

export default ProtectedRoute;
