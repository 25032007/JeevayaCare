import { useEffect, useState } from "react";
import { useNavigate, useOutletContext } from "react-router-dom";
import { request } from "../api";
import Icon from "../components/Icon";
import VitalCard from "../components/VitalCard";

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

function getWarningMessage(reading) {
  const issues = [];
  if (reading.levels.heartRate === "danger") {
    issues.push(
      reading.heartRateBpm < 50 ? "Heart rate is low" : "Heart rate is high"
    );
  }
  if (reading.levels.spo2 === "danger") {
    issues.push("Blood oxygen (SpO2) is low");
  }
  return issues.join(" and ");
}

function Dashboard() {
  const { user } = useOutletContext();
  const navigate = useNavigate();
  const firstName = user.fullName.split(" ")[0];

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
      // Redirect to login if the session cookie expired or the server lost state.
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
      // Redirect to login if the session cookie expired or the server lost state.
      if (err.status === 401) {
        navigate("/login", { replace: true });
        return;
      }
      setError(err.message || "Could not sync new readings.");
    } finally {
      setSyncing(false);
    }
  }

  const isWarning = reading?.status === "WARNING";

  return (
    <main id="main-content" className="dashboard-main">
      <div className="dashboard-intro">
        <h1>
          {getGreeting()}, {firstName}
        </h1>
        <p>Here is how you are doing today.</p>
      </div>

      {loading && (
        <div className="skeleton-grid" aria-busy="true" aria-live="polite">
          <span className="sr-only">Loading your vitals...</span>
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="skeleton-card" />
          ))}
        </div>
      )}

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
          <div
            className={`status-card ${isWarning ? "status-card-warning" : "status-card-ok"
              }`}
            role="status"
          >
            <span className="status-card-icon">
              <Icon name={isWarning ? "alert" : "check"} size={28} />
            </span>
            <div>
              <p className="status-card-title">
                {isWarning ? "Needs attention" : "All good today"}
              </p>
              <p className="status-card-text">
                {isWarning
                  ? getWarningMessage(reading)
                  : "All your readings look normal."}
              </p>
            </div>
          </div>

          <section className="vitals-grid" aria-label="Latest health vitals">
            <VitalCard
              label="Heart Rate"
              value={reading.heartRateBpm}
              unit="bpm"
              level={reading.levels.heartRate}
              dangerDirection={reading.heartRateBpm < 50 ? "low" : "high"}
              icon="heart"
            />
            <VitalCard
              label="Blood Oxygen (SpO2)"
              value={reading.spo2Percent}
              unit="%"
              level={reading.levels.spo2}
              dangerDirection="low"
              icon="droplet"
            />
            <VitalCard
              label="Step Count"
              value={reading.steps.toLocaleString()}
              unit="steps"
              icon="steps"
            />
            <VitalCard
              label="Sleep Hours"
              value={reading.sleepHours}
              unit="hrs"
              icon="moon"
            />
          </section>

          <div className="sync-bar">
            <button
              type="button"
              className="btn btn-primary btn-sync"
              onClick={handleSync}
              disabled={syncing}
            >
              <Icon name="sync" size={20} />
              {syncing ? "Syncing..." : "Simulate Sync"}
            </button>
            <p className="last-updated">
              Last updated {new Date(reading.timestamp).toLocaleString()}
            </p>
          </div>
        </>
      )}
    </main>
  );
}

export default Dashboard;