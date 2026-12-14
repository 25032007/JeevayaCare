const express = require("express");
const requireAuth = require("../middleware/requireAuth");
const { getLatest, syncVitals } = require("../controllers/vitals.controller");

const router = express.Router();

router.use(requireAuth);
router.get("/latest", getLatest);
router.post("/sync", syncVitals);

module.exports = router;
