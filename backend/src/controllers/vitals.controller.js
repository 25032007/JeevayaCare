const { getLatestReading, addReading } = require("../db/store");
const {
  getHeartRateLevel,
  getSpo2Level,
  buildSyncReading,
} = require("../services/vitals.service");

function formatReading(reading) {
  return {
    readingId: reading.readingId,
    device: reading.device,
    timestamp: reading.timestamp,
    heartRateBpm: reading.heartRateBpm,
    spo2Percent: reading.spo2Percent,
    steps: reading.steps,
    sleepHours: reading.sleepHours,
    status: reading.status,
    levels: {
      heartRate: getHeartRateLevel(reading.heartRateBpm),
      spo2: getSpo2Level(reading.spo2Percent),
    },
  };
}

function getLatest(req, res) {
  const latest = getLatestReading(req.userId);
  if (!latest) {
    return res.status(404).json({ message: "No vitals readings found" });
  }

  res.status(200).json(formatReading(latest));
}

function syncVitals(req, res) {
  const latest = getLatestReading(req.userId);
  if (!latest) {
    return res.status(404).json({ message: "No vitals readings found" });
  }

  const newReading = buildSyncReading(latest);
  addReading(newReading);
  res.status(201).json(formatReading(newReading));
}

module.exports = {
  getLatest,
  syncVitals,
};
