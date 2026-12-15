const jwt = require("jsonwebtoken");

function requireAuth(req, res, next) {
  // Read JWT from an HTTP-only cookie rather than localStorage to protect against XSS.
  const token = req.cookies.token;
  if (!token) {
    return res.status(401).json({ message: "Please log in to continue" });
  }

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    req.userId = payload.sub;
    next();
  } catch (err) {
    return res.status(401).json({ message: "Please log in to continue" });
  }
}

module.exports = requireAuth;
