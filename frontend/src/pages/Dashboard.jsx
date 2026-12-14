import { useEffect, useState } from "react";
import { useNavigate, useOutletContext } from "react-router-dom";
import { request } from "../api";
import VitalCard from "../components/VitalCard";

function getWarningMessage(reading) {
  const issues = [];
  if (reading.levels.heartRate === "danger") {
    issues.push(
      reading.heartRateBpm < 50 ? "Heart Rate is low" : "Heart Rate is high"
    );
  }
  if (reading.levels.spo2 === "danger") {
    issues.push("Blood Oxygen (SpO2) is low");
  }
  return `Attention needed: ${issues.join(" and ")}`;
}

function Dashboard() {
  const { user } = useOutletContext();
  const navigate = useNavigate();

  const [reading, setReading] = useState(null);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [error, setError] = useState("");

  async function loadLatest() {
    setLoading(true);
    setError("");

    try {
      const data = await request("/api/vitals/latest");
      setReading(data);
    } catch (err) {
      if (err.status === 401) {
        navigate("/login", { replace: true });
        return;
      }
      setError(err.message || "Could not load your latest vitals.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadLatest();
  }, []);

  async function handleSync() {
    setSyncing(true);
    setError("");

    try {
      const data = await request("/api/vitals/sync", { method: "POST" });
      setReading(data);
    } catch (err) {
      if (err.status === 401) {
        navigate("/login", { replace: true });
        return;
      }
      setError(err.message || "Could not sync new readings.");
    } finally {
      setSyncing(false);
    }
  }

  async function handleLogout() {
    try {
      await request("/api/auth/logout", { method: "POST" });
    } finally {
      navigate("/login");
    }
  }

  return (
    <div>
      <header className="header-bar">
        <h1>Welcome {user.fullName}</h1>
        <button
          type="button"
          className="btn btn-secondary"
          onClick={handleLogout}
        >
          Logout
        </button>
      </header>

      <main className="dashboard-main">
        {loading && <p>Loading your vitals...</p>}

        {error && (
          <div className="banner banner-error" role="alert">
            <div>{error}</div>
            <div className="banner-actions">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={reading ? handleSync : loadLatest}
              >
                Try again
              </button>
            </div>
          </div>
        )}

        {!loading && reading && (
          <>
            {reading.status === "WARNING" ? (
              <div className="banner banner-error" role="status">
                ▲ {getWarningMessage(reading)}
              </div>
            ) : (
              <div className="banner banner-success" role="status">
                ✔ All readings look normal
              </div>
            )}

            <section className="vitals-grid" aria-label="Latest health vitals">
              <VitalCard
                label="Heart Rate"
                value={reading.heartRateBpm}
                unit="bpm"
                level={reading.levels.heartRate}
                dangerLabel={reading.heartRateBpm < 50 ? "▼ Low" : "▲ High"}
                icon="♥"
              />
              <VitalCard
                label="Blood Oxygen SpO2"
                value={reading.spo2Percent}
                unit="%"
                level={reading.levels.spo2}
                dangerLabel="▼ Low"
                icon="●"
              />
              <VitalCard
                label="Step Count"
                value={reading.steps.toLocaleString()}
                unit="steps"
                icon="➤"
              />
              <VitalCard
                label="Sleep Hours"
                value={reading.sleepHours}
                unit="hrs"
                icon="☾"
              />
            </section>

            <div className="sync-bar">
              <button
                type="button"
                className="btn btn-primary btn-sync"
                onClick={handleSync}
                disabled={syncing}
              >
                {syncing ? "Syncing..." : "Simulate Sync"}
              </button>
              <p className="last-updated">
                Last updated: {new Date(reading.timestamp).toLocaleString()} from{" "}
                {reading.device}
              </p>
            </div>
          </>
        )}
      </main>
    </div>
  );
}

export default Dashboard;
