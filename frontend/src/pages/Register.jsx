import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { request } from "../api";
import FormField from "../components/FormField";

function Register() {
  const navigate = useNavigate();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [age, setAge] = useState("");
  const [mobile, setMobile] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [errorMessage, setErrorMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setFieldErrors({});
    setErrorMessage("");
    setIsSubmitting(true);

    try {
      await request("/api/auth/register", {
        method: "POST",
        body: JSON.stringify({
          fullName,
          email,
          password,
          age: age === "" ? undefined : Number(age),
          mobile,
        }),
      });

      navigate("/login", {
        state: { successMessage: "Account created! Please sign in." },
      });
    } catch (err) {
      setFieldErrors(err.errors || {});
      setErrorMessage(err.message || "Could not create account.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="page-center">
      <section className="card" aria-labelledby="register-heading">
        <h1 id="register-heading" className="brand-title">
          JeevayaCare
        </h1>
        <p className="page-subtitle">Create your account</p>

        {errorMessage && (
          <div className="banner banner-error" role="alert">
            {errorMessage}
          </div>
        )}

        <form className="form" onSubmit={handleSubmit} noValidate>
          <FormField
            id="fullName"
            label="Full Name"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            error={fieldErrors.fullName}
            autoComplete="name"
            required
          />
          <FormField
            id="email"
            label="Email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            error={fieldErrors.email}
            autoComplete="email"
            required
          />
          <FormField
            id="password"
            label="Password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            error={fieldErrors.password}
            autoComplete="new-password"
            required
          />
          <FormField
            id="age"
            label="Age"
            type="number"
            value={age}
            onChange={(e) => setAge(e.target.value)}
            error={fieldErrors.age}
            inputMode="numeric"
            required
          />
          <FormField
            id="mobile"
            label="Mobile Number"
            type="tel"
            value={mobile}
            onChange={(e) => setMobile(e.target.value)}
            error={fieldErrors.mobile}
            autoComplete="tel"
            inputMode="numeric"
            required
          />

          <button
            type="submit"
            className="btn btn-primary"
            disabled={isSubmitting}
          >
            {isSubmitting ? "Creating account..." : "Create Account"}
          </button>
        </form>

        <p className="form-footer">
          Already have an account? <Link to="/login">Sign in</Link>
        </p>
      </section>
    </main>
  );
}

export default Register;
