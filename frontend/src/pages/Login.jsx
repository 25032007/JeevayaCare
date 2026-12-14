import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { request } from "../api";
import FormField from "../components/FormField";

function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const successMessage = location.state?.successMessage || "";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [errorMessage, setErrorMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setFieldErrors({});
    setErrorMessage("");
    setIsSubmitting(true);

    try {
      await request("/api/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      });

      navigate("/dashboard");
    } catch (err) {
      setFieldErrors(err.errors || {});
      setErrorMessage(err.message || "Could not sign in.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="page-center">
      <section className="card" aria-labelledby="login-heading">
        <h1 id="login-heading" className="brand-title">
          JeevayaCare
        </h1>
        <p className="page-subtitle">Sign in to your account</p>

        {successMessage && (
          <div className="banner banner-success" role="status">
            {successMessage}
          </div>
        )}

        {errorMessage && (
          <div className="banner banner-error" role="alert">
            {errorMessage}
          </div>
        )}

        <form className="form" onSubmit={handleSubmit} noValidate>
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
            autoComplete="current-password"
            required
          />

          <button
            type="submit"
            className="btn btn-primary"
            disabled={isSubmitting}
          >
            {isSubmitting ? "Signing in..." : "Sign In"}
          </button>
        </form>

        <p className="form-footer">
          New to JeevayaCare? <Link to="/register">Create an account</Link>
        </p>
      </section>
    </main>
  );
}

export default Login;
