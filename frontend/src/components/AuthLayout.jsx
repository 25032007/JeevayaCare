import Icon from "./Icon";

// Shared shell for Login and Register: friendly brand panel + form card.
function AuthLayout({ title, subtitle, headingId, children }) {
  return (
    <div className="auth-shell">
      <aside className="auth-brand">
        <div className="auth-brand-inner">
          <span className="auth-logo">
            <span className="brand-mark brand-mark-large">
              <Icon name="heart" size={26} />
            </span>
            Healzy
          </span>
          <h2>Caring for your health, every single day.</h2>
          <p>
            Keep an eye on your heart rate, oxygen, steps and sleep, all in one
            simple place.
          </p>
        </div>
      </aside>

      <main className="auth-main">
        <section className="auth-card" aria-labelledby={headingId}>
          <h1 id={headingId} className="auth-title">
            {title}
          </h1>
          <p className="page-subtitle">{subtitle}</p>
          {children}
        </section>
      </main>
    </div>
  );
}

export default AuthLayout;
