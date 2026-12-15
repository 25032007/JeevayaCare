const crypto = require("crypto");

function getHeartRateLevel(bpm) {
  if (bpm > 100 || bpm < 50) {
    return "danger";
  }
  if (bpm >= 90 && bpm <= 100) {
    return "caution";
  }
  return "normal";
}

function getSpo2Level(percent) {
  if (percent < 94) {
    return "danger";
  }
  if (percent >= 94 && percent <= 95) {
    return "caution";
  }
  return "normal";
}

function getOverallStatus(reading) {
  const heartRateLevel = getHeartRateLevel(reading.heartRateBpm);
  const spo2Level = getSpo2Level(reading.spo2Percent);
  if (heartRateLevel === "danger" || spo2Level === "danger") {
    return "WARNING";
  }
  return "NORMAL";
}

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

// Produce an abnormal reading ~30% of the time so warning states can be tested.
function buildSyncReading(latestReading) {
  const isAbnormal = Math.random() < 0.3;
  const heartRateBpm = isAbnormal ? randomInt(101, 125) : randomInt(60, 89);
  const spo2Percent = isAbnormal ? randomInt(88, 93) : randomInt(96, 99);

  return {
    readingId: crypto.randomUUID(),
    userId: latestReading.userId,
    device: latestReading.device,
    timestamp: new Date().toISOString(),
    heartRateBpm,
    spo2Percent,
    steps: latestReading.steps + randomInt(50, 400),
    sleepHours: latestReading.sleepHours,
    status: getOverallStatus({ heartRateBpm, spo2Percent }),
  };
}

module.exports = {
  getHeartRateLevel,
  getSpo2Level,
  getOverallStatus,
  buildSyncReading,
};
