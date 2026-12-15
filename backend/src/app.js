const path = require("path");
const express = require("express");
const cookieParser = require("cookie-parser");
const authRoutes = require("./routes/auth.routes");
const vitalsRoutes = require("./routes/vitals.routes");
const errorHandler = require("./middleware/errorHandler");

const app = express();

app.use(express.json());
app.use(cookieParser());

app.use("/api/auth", authRoutes);
app.use("/api/vitals", vitalsRoutes);

// Serve the built React app in production so frontend and API share one origin.
if (process.env.NODE_ENV === "production") {
  const distDir = path.join(__dirname, "../../frontend/dist");
  app.use(express.static(distDir));
  app.get("*", (req, res) => {
    if (req.path.startsWith("/api")) {
      return res.status(404).json({ message: "Not found" });
    }
    res.sendFile(path.join(distDir, "index.html"));
  });
}

app.use(errorHandler);

module.exports = app;
