const { z } = require("zod");

const registerSchema = z.object({
  fullName: z
    .string({ required_error: "Please enter your full name" })
    .trim()
    .min(2, "Full name must be at least 2 characters")
    .max(60, "Full name must be 60 characters or less"),
  email: z
    .string({ required_error: "Please enter your email address" })
    .trim()
    .toLowerCase()
    .email("Please enter a valid email address"),
  password: z
    .string({ required_error: "Please enter a password" })
    .min(8, "Password must be at least 8 characters")
    .regex(/[A-Za-z]/, "Password must contain at least one letter")
    .regex(/\d/, "Password must contain at least one number"),
  age: z.coerce
    .number({ invalid_type_error: "Please enter your age as a number" })
    .int("Age must be a whole number")
    .min(18, "You must be at least 18 years old")
    .max(120, "Please enter a valid age between 18 and 120"),
  mobile: z
    .string({ required_error: "Please enter your mobile number" })
    .trim()
    .regex(/^[6-9]\d{9}$/, "Please enter a valid 10-digit mobile number"),
});

const loginSchema = z.object({
  email: z
    .string({ required_error: "Please enter your email address" })
    .trim()
    .toLowerCase()
    .email("Please enter a valid email address"),
  password: z
    .string({ required_error: "Please enter your password" })
    .min(1, "Please enter your password"),
});

module.exports = {
  registerSchema,
  loginSchema,
};
