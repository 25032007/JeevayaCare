const crypto = require("crypto");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const {
  findUserByEmail,
  findUserById,
  createUser,
  copySeedReadingsForUser,
} = require("../db/store");

const SALT_ROUNDS = 10;
const ONE_HOUR_MS = 60 * 60 * 1000;

// Shared flags so clearCookie in logout matches the cookie set during login.
function getCookieOptions() {
  return {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
  };
}

async function register(req, res, next) {
  try {
    const { fullName, email, password, age, mobile } = req.body;

    if (findUserByEmail(email)) {
      return res.status(409).json({
        message: "An account with this email already exists",
      });
    }

    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
    const user = createUser({
      id: crypto.randomUUID(),
      fullName,
      email,
      passwordHash,
      age,
      mobile,
      createdAt: new Date().toISOString(),
    });
    copySeedReadingsForUser(user.id);

    res.status(201).json({ message: "Account created successfully" });
  } catch (err) {
    next(err);
  }
}

async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    const user = findUserByEmail(email);

    // Return the same message for both failures so attackers cannot enumerate emails.
    if (!user) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
    if (!isPasswordValid) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    const token = jwt.sign({ sub: user.id }, process.env.JWT_SECRET, {
      expiresIn: "1h",
    });

    res.cookie("token", token, {
      ...getCookieOptions(),
      maxAge: ONE_HOUR_MS,
    });

    res.status(200).json({
      user: {
        fullName: user.fullName,
        email: user.email,
      },
    });
  } catch (err) {
    next(err);
  }
}

function logout(req, res) {
  res.clearCookie("token", getCookieOptions());
  res.status(200).json({ message: "Logged out successfully" });
}

function me(req, res) {
  const user = findUserById(req.userId);
  // Handle valid JWTs whose user record no longer exists.
  if (!user) {
    return res.status(401).json({ message: "Please log in to continue" });
  }

  res.status(200).json({
    user: {
      fullName: user.fullName,
      email: user.email,
    },
  });
}

module.exports = {
  register,
  login,
  logout,
  me,
};
