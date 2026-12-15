require("dotenv").config();
const app = require("./app");

// Fail fast at startup so auth never runs with an undefined signing secret.
if (!process.env.JWT_SECRET) {
  console.error("Missing required environment variable: JWT_SECRET");
  process.exit(1);
}

const port = process.env.PORT || 5000;

app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`);
});
