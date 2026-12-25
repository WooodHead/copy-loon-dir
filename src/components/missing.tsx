export function MissingPage() {
  return (
    <main className="cl-main-sub">
      <div className="cl-panel" style={{ maxWidth: 520, margin: "40px auto" }}>
        <h1 style={{ fontSize: 28, marginBottom: 10 }}>Page not found (404)</h1>
        <p style={{ color: "var(--cl-ink-muted)", marginBottom: 18 }}>
          The page you requested does not exist on CopyLoon.
        </p>
        <a href="/" className="cl-btn cl-btn-amber">Return to directory</a>
      </div>
    </main>
  );
}
