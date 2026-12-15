const crypto = require("crypto");
const fs = require("fs");
const path = require("path");
const seedReadings = require("./vitals_seed.json");
const { getOverallStatus } = require("../services/vitals.service");

// Persist to data.json so a real DB can replace this single file later.
const DATA_FILE = path.join(__dirname, "data.json");

function loadData() {
  if (fs.existsSync(DATA_FILE)) {
    const raw = fs.readFileSync(DATA_FILE, "utf8");
    const parsed = JSON.parse(raw);
    return {
      users: parsed.users || [],
      vitals: parsed.vitals || [],
    };
  }

  return {
    users: [],
    vitals: seedReadings.map((reading) => ({ ...reading })),
  };
}

const { users, vitals } = loadData();

function saveData() {
  fs.writeFileSync(DATA_FILE, JSON.stringify({ users, vitals }, null, 2));
}

function findUserByEmail(email) {
  return users.find((user) => user.email === email);
}

function findUserById(id) {
  return users.find((user) => user.id === id);
}

function createUser(user) {
  users.push(user);
  saveData();
  return user;
}

function getLatestReading(userId) {
  const userReadings = vitals.filter((reading) => reading.userId === userId);
  if (userReadings.length === 0) {
    return null;
  }

  return userReadings.reduce((latest, current) =>
    Date.parse(current.timestamp) > Date.parse(latest.timestamp)
      ? current
      : latest
  );
}

function addReading(reading) {
  vitals.push(reading);
  saveData();
  return reading;
}

function copySeedReadingsForUser(userId) {
  for (const seed of seedReadings) {
    vitals.push({
      readingId: crypto.randomUUID(),
      userId,
      device: seed.device,
      timestamp: seed.timestamp,
      heartRateBpm: seed.heartRateBpm,
      spo2Percent: seed.spo2Percent,
      steps: seed.steps,
      sleepHours: seed.sleepHours,
      // Recompute status from thresholds instead of trusting precomputed seed values.
      status: getOverallStatus(seed),
    });
  }
  saveData();
}

module.exports = {
  findUserByEmail,
  findUserById,
  createUser,
  getLatestReading,
  addReading,
  copySeedReadingsForUser,
};
