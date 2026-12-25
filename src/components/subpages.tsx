import { useEffect, useState } from "react";
import { BUDGET_SCENARIOS, COMPARE_PAIRS, GUIDES } from "../data/collections";
import { bySlug, estimateMonthly, formatMoney, items, logoPath, middleRange, previewPath } from "../lib/catalog";
import { loadGuideDoc, type GuideDoc } from "../lib/guides";
import { localizePath, type SiteLocale } from "../lib/i18n-prefix-seo";
import { fmt } from "../lib/i18n";
import type { Messages } from "../lib/i18n/en";
import { categoryLabel, modelLabel, unitLabel } from "../lib/labels";
import { trackEvent } from "../lib/telemetry";
import { useCopyLoonAccount } from "./shell";

export function ToolDetailView(props: { slug: string; locale: SiteLocale; m: Messages }) {
  const { slug, locale, m } = props;
  const item = bySlug.get(slug);
  const href = (p: string) => localizePath(p, locale);
  if (!item) {
    return (
      <main className="cl-main-sub"><div className="cl-panel"><h1>404</h1><a href={href("/")}>{m.backHome}</a></div></main>
    );
  }
  const input = { endpoints: 25, tb: 5, seats: 50, cycle: "annual" as const };
  const est = estimateMonthly(item, input);
  const related = items.filter((x) => x.cat === item.cat && x.slug !== item.slug).slice(0, 6);

  return (
    <main className="cl-main-sub">
      <div style={{ marginBottom: 14 }}><a href={href("/")}>← {m.toolBack}</a></div>
      <div className="cl-panel" style={{ marginBottom: 22 }}>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 18, alignItems: "center", justifyContent: "space-between", marginBottom: 18 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <img src={logoPath(item.slug)} alt="" style={{ width: 48, height: 48, borderRadius: 9, border: "1px solid var(--cl-border)", background: "#fff", objectFit: "contain" }} />
            <div>
              <h1 style={{ fontSize: 30, color: "var(--cl-ink)" }}>{item.name}</h1>
              <div style={{ fontSize: 14, color: "var(--cl-ink-muted)" }}>{categoryLabel(item.cat, m)} · {modelLabel(item.model, m)}</div>
            </div>
          </div>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <a href={item.url} target="_blank" rel="noopener noreferrer" className="cl-btn cl-btn-secondary">{m.toolVisitSite}</a>
            <a href={item.pricingUrl} target="_blank" rel="noopener noreferrer" className="cl-btn cl-btn-amber">{m.toolVisitPricing}</a>
          </div>
        </div>
        <div className="cl-two-col">
          <div>
            <img src={previewPath(item.slug)} alt={`${item.name} preview`} style={{ width: "100%", borderRadius: 8, border: "1px solid var(--cl-border)", aspectRatio: "16/10", objectFit: "cover" }} />
            <p style={{ marginTop: 14, color: "var(--cl-ink-muted)" }}>{item.desc}</p>
          </div>
          <div>
            <div style={{ fontSize: 13, fontWeight: 600, color: "var(--cl-ink-muted)" }}>
              {fmt(m.toolEstAtCurrent, { ep: 25, tb: 5, se: 50, cycle: m.cycleAnnual })}
            </div>
            <div className="cl-mono" style={{ fontSize: 32, fontWeight: 600, color: "var(--cl-ink)", margin: "6px 0 12px" }}>
              {est === null ? m.modelQuote : est === 0 ? m.freeLabel : `${formatMoney(est)}${m.perMoSuffix}`}
            </div>
            {item.rate ? (
              <div style={{ display: "flex", flexDirection: "column", gap: 6, fontSize: 14 }}>
                <div><strong>{m.colUnit}:</strong> {unitLabel(item.rate.unit, m)}</div>
                <div><strong>{m.cycleAnnual}:</strong> <span className="cl-mono">{formatMoney(item.rate.annualMonthly)}</span></div>
                <div><strong>{m.cycleMonthly}:</strong> <span className="cl-mono">{formatMoney(item.rate.monthlyRate)}</span></div>
                {item.rate.includedEndpoints ? <div><strong>Included devices:</strong> <span className="cl-mono">{item.rate.includedEndpoints}</span></div> : null}
                {item.rate.perEndpointFee ? <div><strong>Per-device fee:</strong> <span className="cl-mono">{formatMoney(item.rate.perEndpointFee)}</span></div> : null}
                {item.rate.perTbFee ? <div><strong>Per-TB fee:</strong> <span className="cl-mono">{formatMoney(item.rate.perTbFee)}</span></div> : null}
                <div><strong>{m.toolPricingNote}:</strong> {item.rate.note}</div>
                <div><strong>{m.toolVerifiedDate}:</strong> {item.rate.verifiedDate}</div>
              </div>
            ) : item.oss ? (
              <div style={{ display: "flex", flexDirection: "column", gap: 6, fontSize: 14 }}>
                <div><strong>{m.toolOssLicense}:</strong> {item.oss.license}</div>
                <div><strong>{m.toolOssStars}:</strong> <span className="cl-mono">{item.oss.stars.toLocaleString("en-US")}</span></div>
                <div><strong>{m.updatedLabel}:</strong> {item.oss.pushedAt}{item.oss.archived ? " (archived)" : ""}</div>
                <div><a href={item.url} target="_blank" rel="noopener noreferrer">{item.oss.repo} →</a></div>
              </div>
            ) : (
              <p style={{ color: "var(--cl-ink-muted)" }}>Vendor requires a custom quote. Confirm protected workload counts, retention windows, egress costs, and RPO/RTO terms directly before signing.</p>
            )}
          </div>
        </div>
      </div>

      <section>
        <h2 style={{ fontSize: 21, color: "var(--cl-ink)", marginBottom: 12 }}>{m.toolRelated}</h2>
        <div className="cl-three-col">
          {related.map((r) => (
            <a key={r.slug} href={href(`/tools/${r.slug}`)} className="cl-oss-card" style={{ color: "inherit", textDecoration: "none" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <img src={logoPath(r.slug)} alt="" className="cl-logo" />
                <strong style={{ color: "var(--cl-ink)" }}>{r.name}</strong>
              </div>
              <span style={{ fontSize: 13, color: "var(--cl-ink-muted)" }}>{modelLabel(r.model, m)}</span>
            </a>
          ))}
        </div>
      </section>
      <aside className="cl-disclaimer"><strong>{m.disclaimerTitle}:</strong> {m.disclaimerBody}</aside>
    </main>
  );
}

export function CompareListView(props: { locale: SiteLocale; m: Messages }) {
  const { locale, m } = props;
  const href = (p: string) => localizePath(p, locale);
  return (
    <main className="cl-main-sub">
      <section className="cl-sub-head">
        <h1>{m.compareTitle}</h1>
        <p>{m.compareSub}</p>
      </section>
      <div className="cl-three-col">
        {COMPARE_PAIRS.map((p) => {
          const a = bySlug.get(p.a);
          const b = bySlug.get(p.b);
          return (
            <a key={p.slug} href={href(`/compare/${p.slug}`)} className="cl-oss-card" style={{ color: "inherit", textDecoration: "none" }}>
              <strong style={{ color: "var(--cl-ink)", fontFamily: "var(--cl-font-display)", fontSize: 17 }}>{a?.name || p.a} vs {b?.name || p.b}</strong>
              <span style={{ fontSize: 13, color: "var(--cl-ink-muted)" }}>{p.title}</span>
            </a>
          );
        })}
      </div>
    </main>
  );
}

export function CompareDetailView(props: { slug: string; locale: SiteLocale; m: Messages }) {
  const { slug, locale, m } = props;
  const href = (p: string) => localizePath(p, locale);
  const [slugA, slugB] = slug.split("-vs-");
  const a = bySlug.get(slugA || "");
  const b = bySlug.get(slugB || "");
  const input = { endpoints: 25, tb: 5, seats: 50, cycle: "annual" as const };
  if (!a || !b) return <CompareListView locale={locale} m={m} />;
  const ea = estimateMonthly(a, input);
  const eb = estimateMonthly(b, input);
  return (
    <main className="cl-main-sub">
      <div style={{ marginBottom: 14 }}><a href={href("/compare")}>← {m.compareTitle}</a></div>
      <h1 style={{ fontSize: 32, marginBottom: 18 }}>{a.name} vs {b.name}</h1>
      <div className="cl-table-wrap">
        <table className="cl-table">
          <thead><tr><th>Field</th><th>{a.name}</th><th>{b.name}</th></tr></thead>
          <tbody>
            <tr><td>{m.colCategory}</td><td>{categoryLabel(a.cat, m)}</td><td>{categoryLabel(b.cat, m)}</td></tr>
            <tr><td>{m.colModel}</td><td>{modelLabel(a.model, m)}</td><td>{modelLabel(b.model, m)}</td></tr>
            <tr><td>{m.colUnit}</td><td>{unitLabel(a.model === "oss" ? "oss" : a.rate?.unit || "quote", m)}</td><td>{unitLabel(b.model === "oss" ? "oss" : b.rate?.unit || "quote", m)}</td></tr>
            <tr><td>{m.colEstMo} (25 dev / 5 TB / 50 seats)</td><td className="cl-mono">{ea === null ? m.modelQuote : ea === 0 ? m.freeLabel : formatMoney(ea)}</td><td className="cl-mono">{eb === null ? m.modelQuote : eb === 0 ? m.freeLabel : formatMoney(eb)}</td></tr>
            <tr><td>{m.toolPricingNote}</td><td>{a.rate?.note || a.oss?.license || "Custom quote"}</td><td>{b.rate?.note || b.oss?.license || "Custom quote"}</td></tr>
            <tr><td>{m.toolVisitPricing}</td><td><a href={a.pricingUrl} target="_blank" rel="noopener noreferrer">{a.name} →</a></td><td><a href={b.pricingUrl} target="_blank" rel="noopener noreferrer">{b.name} →</a></td></tr>
          </tbody>
        </table>
      </div>
      <aside className="cl-disclaimer"><strong>{m.disclaimerTitle}:</strong> {m.disclaimerBody}</aside>
    </main>
  );
}

export function BudgetListView(props: { locale: SiteLocale; m: Messages }) {
  const { locale, m } = props;
  const href = (p: string) => localizePath(p, locale);
  return (
    <main className="cl-main-sub">
      <section className="cl-sub-head">
        <h1>{m.budgetTitle}</h1>
        <p>{m.budgetSub}</p>
      </section>
      <div className="cl-three-col">
        {BUDGET_SCENARIOS.map((s) => {
          const r = middleRange({ endpoints: s.endpoints, tb: s.tb, seats: s.seats, cycle: s.cycle });
          return (
            <a key={s.slug} href={href(`/budget/${s.slug}`)} className="cl-oss-card" style={{ color: "inherit", textDecoration: "none" }}>
              <strong style={{ color: "var(--cl-ink)", fontFamily: "var(--cl-font-display)", fontSize: 16.5 }}>{s.title}</strong>
              <span style={{ fontSize: 13, color: "var(--cl-ink-muted)" }}>{s.summary}</span>
              <span className="cl-mono" style={{ marginTop: "auto", fontWeight: 600, color: "var(--cl-teal)" }}>
                {formatMoney(r.low)} – {formatMoney(r.high)}{m.perMoSuffix}
              </span>
            </a>
          );
        })}
      </div>
    </main>
  );
}

export function BudgetDetailView(props: { slug: string; locale: SiteLocale; m: Messages }) {
  const { slug, locale, m } = props;
  const href = (p: string) => localizePath(p, locale);
  const s = BUDGET_SCENARIOS.find((x) => x.slug === slug);
  if (!s) return <BudgetListView locale={locale} m={m} />;
  const inp = { endpoints: s.endpoints, tb: s.tb, seats: s.seats, cycle: s.cycle };
  const rows = items.filter((i) => i.rate !== null || i.model === "oss")
    .map((i) => ({ item: i, est: estimateMonthly(i, inp) ?? 0 }))
    .sort((a, b) => a.est - b.est);
  return (
    <main className="cl-main-sub">
      <div style={{ marginBottom: 14 }}><a href={href("/budget")}>← {m.budgetTitle}</a></div>
      <section className="cl-sub-head">
        <h1>{s.title}</h1>
        <p>{s.summary}</p>
        <p style={{ marginTop: 8, fontWeight: 600, color: "var(--cl-amber-ink)" }}>{fmt(m.toolEstAtCurrent, { ep: s.endpoints, tb: s.tb, se: s.seats, cycle: s.cycle === "annual" ? m.cycleAnnual : m.cycleMonthly })}</p>
      </section>
      <div className="cl-table-wrap">
        <table className="cl-table">
          <thead><tr><th>{m.colPlatform}</th><th>{m.colCategory}</th><th>{m.colUnit}</th><th>{m.colEstMo}</th></tr></thead>
          <tbody>
            {rows.map(({ item, est }) => (
              <tr key={item.slug}>
                <td><a href={href(`/tools/${item.slug}`)} style={{ fontWeight: 600 }}>{item.name}</a></td>
                <td>{categoryLabel(item.cat, m)}</td>
                <td>{unitLabel(item.model === "oss" ? "oss" : item.rate?.unit || "quote", m)}</td>
                <td className="cl-mono">{est === 0 ? m.freeLabel : formatMoney(est)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <aside className="cl-disclaimer"><strong>{m.disclaimerTitle}:</strong> {m.disclaimerBody}</aside>
    </main>
  );
}

export function GuidesListView(props: { locale: SiteLocale; m: Messages }) {
  const { locale, m } = props;
  const href = (p: string) => localizePath(p, locale);
  const isZh = locale === "zh" || locale === "zh-tw";
  return (
    <main className="cl-main-sub">
      <section className="cl-sub-head">
        <h1>{m.guidesTitle}</h1>
        <p>{m.guidesSub}</p>
      </section>
      <div className="cl-two-col">
        {GUIDES.map((g) => (
          <a key={g.slug} href={href(`/guides/${g.slug}`)} className="cl-panel" style={{ color: "inherit", textDecoration: "none" }}>
            <h2 style={{ fontSize: 21, color: "var(--cl-ink)", marginBottom: 8 }}>{isZh ? g.titleZh : g.titleEn}</h2>
            <p style={{ margin: 0, color: "var(--cl-ink-muted)" }}>{isZh ? g.summaryZh : g.summaryEn}</p>
          </a>
        ))}
      </div>
    </main>
  );
}

export function GuideDetailView(props: { slug: string; locale: SiteLocale; m: Messages }) {
  const { slug, locale, m } = props;
  const href = (p: string) => localizePath(p, locale);
  const [doc, setDoc] = useState<GuideDoc | null>(null);
  useEffect(() => {
    void loadGuideDoc(slug, locale).then(setDoc);
  }, [slug, locale]);

  if (!doc) {
    return <main className="cl-main-sub"><div className="cl-panel">{m.loadingText}</div></main>;
  }
  return (
    <main className="cl-main-sub">
      <div style={{ marginBottom: 14 }}><a href={href("/guides")}>← {m.guidesTitle}</a></div>
      <article className="cl-guide-article cl-panel">
        <h1 style={{ fontSize: 30, color: "var(--cl-ink)", marginBottom: 10 }}>{doc.title}</h1>
        {doc.subtitle ? <p style={{ fontSize: 16, color: "var(--cl-ink-muted)", marginBottom: 16 }}>{doc.subtitle}</p> : null}
        {doc.disclaimer ? <div className="cl-disclaimer" style={{ marginTop: 0, marginBottom: 22 }}>{doc.disclaimer}</div> : null}
        {doc.sections.map((sec, idx) => (
          <section key={idx}>
            <h2>{sec.heading}</h2>
            {(sec.paragraphs || []).map((p, pi) => <p key={pi}>{p}</p>)}
            {sec.bullets && sec.bullets.length > 0 ? <ul>{sec.bullets.map((b, bi) => <li key={bi}>{b}</li>)}</ul> : null}
            {sec.table ? (
              <div className="cl-table-wrap" style={{ marginTop: 12 }}>
                <table className="cl-table">
                  <thead><tr>{sec.table.headers.map((h, hi) => <th key={hi}>{h}</th>)}</tr></thead>
                  <tbody>{sec.table.rows.map((r, ri) => <tr key={ri}>{r.map((c, ci) => <td key={ci}>{c}</td>)}</tr>)}</tbody>
                </table>
              </div>
            ) : null}
          </section>
        ))}
        {doc.faqs && doc.faqs.length > 0 ? (
          <section>
            <h2>{m.guideFaq}</h2>
            {doc.faqs.map((f, fi) => (
              <div key={fi} style={{ marginBottom: 14 }}>
                <strong style={{ color: "var(--cl-ink)" }}>{f.q}</strong>
                <p style={{ marginTop: 4 }}>{f.a}</p>
              </div>
            ))}
          </section>
        ) : null}
        {doc.sources && doc.sources.length > 0 ? (
          <section>
            <h2>{m.guideSources}</h2>
            <ul>{doc.sources.map((s, si) => <li key={si}><a href={s.url} target="_blank" rel="noopener noreferrer">{s.label}</a></li>)}</ul>
          </section>
        ) : null}
      </article>
    </main>
  );
}

export function PricingView(props: { locale: SiteLocale; m: Messages }) {
  const { locale, m } = props;
  const { account, startCheckout, startGoogleSignIn } = useCopyLoonAccount();
  const [msg, setMsg] = useState("");
  const href = (p: string) => localizePath(p, locale);

  const buyPro = async () => {
    trackEvent("checkout_started", "/pricing", locale, { plan: "pro" });
    const res = await startCheckout("pro");
    if (!res.ok) setMsg(m.buyCheckoutErr);
  };

  return (
    <main className="cl-main-sub">
      <section className="cl-sub-head">
        <h1>{m.pricingTitle}</h1>
        <p>{m.pricingSub}</p>
      </section>
      <div className="cl-two-col">
        <div className="cl-panel" style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <h2 style={{ fontSize: 22, color: "var(--cl-ink)" }}>{m.proTitle}</h2>
          <div className="cl-mono" style={{ fontSize: 34, fontWeight: 600, color: "var(--cl-ink)" }}>{m.proPrice}</div>
          <div style={{ fontSize: 13.5, color: "var(--cl-ink-muted)" }}>{m.proPeriod}</div>
          <p style={{ margin: 0, color: "var(--cl-ink-muted)" }}>{m.proDesc}</p>
          <ul style={{ margin: "4px 0 12px", paddingLeft: 20 }}>
            <li>{m.proF1}</li><li>{m.proF2}</li><li>{m.proF3}</li><li>{m.proF4}</li>
          </ul>
          <button type="button" className="cl-btn cl-btn-amber" onClick={buyPro}>
            {account.active ? m.proOwned : m.proCta}
          </button>
          {!account.loggedIn ? (
            <button type="button" className="cl-btn cl-btn-secondary" onClick={() => startGoogleSignIn()}>
              {m.accountSignIn}
            </button>
          ) : null}
        </div>
        <div className="cl-panel" style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <h2 style={{ fontSize: 22, color: "var(--cl-ink)" }}>{m.featTitle}</h2>
          <div className="cl-mono" style={{ fontSize: 34, fontWeight: 600, color: "var(--cl-ink)" }}>{m.featPrice}</div>
          <div style={{ fontSize: 13.5, color: "var(--cl-ink-muted)" }}>{m.featPeriod}</div>
          <p style={{ margin: 0, color: "var(--cl-ink-muted)" }}>{m.featDesc}</p>
          <ul style={{ margin: "4px 0 12px", paddingLeft: 20 }}>
            <li>{m.featF1}</li><li>{m.featF2}</li><li>{m.featF3}</li><li>{m.featF4}</li>
          </ul>
          <a href={href("/submit")} className="cl-btn cl-btn-teal">{m.featCta}</a>
        </div>
      </div>
      {msg ? <p style={{ color: "var(--cl-amber-ink)", marginTop: 14, fontWeight: 600 }}>{msg}</p> : null}
    </main>
  );
}

export function ExportView(props: { locale: SiteLocale; m: Messages }) {
  const { locale, m } = props;
  const { account, startCheckout, startGoogleSignIn } = useCopyLoonAccount();
  const [msg, setMsg] = useState("");
  const buyPro = async () => {
    trackEvent("checkout_started", "/export", locale, { plan: "pro" });
    const res = await startCheckout("pro");
    if (!res.ok) setMsg(m.buyCheckoutErr);
  };
  return (
    <main className="cl-main-sub">
      <section className="cl-sub-head">
        <h1>{m.exportTitle}</h1>
        <p>{m.exportSub}</p>
      </section>
      <div className="cl-panel" style={{ maxWidth: 620, display: "flex", flexDirection: "column", gap: 12 }}>
        <a href="/api/export/workbook?mode=sample&endpoints=25&tb=5&seats=50&cycle=annual" className="cl-btn cl-btn-secondary">{m.exportSampleBtn}</a>
        {account.active ? (
          <a href="/api/export/workbook?mode=pro&endpoints=25&tb=5&seats=50&cycle=annual" className="cl-btn cl-btn-amber">{m.exportProBtn}</a>
        ) : (
          <button type="button" className="cl-btn cl-btn-amber" onClick={buyPro}>{m.exportBuyBtn}</button>
        )}
        {!account.loggedIn ? (
          <>
            <p style={{ margin: "6px 0 0", fontSize: 13.5, color: "var(--cl-ink-muted)" }}>{m.exportSignInHint}</p>
            <button type="button" className="cl-btn cl-btn-teal" onClick={() => startGoogleSignIn()}>{m.accountSignIn}</button>
          </>
        ) : null}
        {msg ? <p style={{ color: "var(--cl-amber-ink)", margin: 0 }}>{msg}</p> : null}
      </div>
    </main>
  );
}

export function SubmitView(props: { locale: SiteLocale; m: Messages }) {
  const { locale, m } = props;
  const { startCheckout } = useCopyLoonAccount();
  const [name, setName] = useState("");
  const [website, setWebsite] = useState("https://");
  const [category, setCategory] = useState("endpoint-backup");
  const [pricingModel, setPricingModel] = useState("commercial");
  const [startingPrice, setStartingPrice] = useState("");
  const [email, setEmail] = useState("");
  const [summary, setSummary] = useState("");
  const [tier, setTier] = useState<"free" | "featured">("free");
  const [status, setStatus] = useState("");

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/submissions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ toolName: name, website, category, pricingModel, startingPrice, contactEmail: email, summary, tier }),
    });
    const d = (await res.json().catch(() => ({}))) as { ok?: boolean; id?: string };
    if (!res.ok || !d.ok || !d.id) { setStatus(m.submitErr); return; }
    trackEvent("vendor_submitted", "/submit", locale, { tier });
    if (tier === "featured") {
      const ck = await startCheckout("featured", d.id);
      if (!ck.ok) setStatus(m.buyCheckoutErr);
      return;
    }
    setStatus(fmt(m.submitOk, { id: d.id }));
  };

  return (
    <main className="cl-main-sub">
      <section className="cl-sub-head">
        <h1>{m.submitTitle}</h1>
        <p>{m.submitSub}</p>
      </section>
      <form className="cl-panel cl-form" onSubmit={onSubmit}>
        <label className="cl-field"><span className="cl-field-label">{m.submitName}</span><input required className="cl-input" value={name} onChange={(e) => setName(e.target.value)} /></label>
        <label className="cl-field"><span className="cl-field-label">{m.submitWebsite}</span><input required type="url" className="cl-input" value={website} onChange={(e) => setWebsite(e.target.value)} /></label>
        <label className="cl-field"><span className="cl-field-label">{m.submitCategory}</span>
          <select className="cl-select" value={category} onChange={(e) => setCategory(e.target.value)}>
            <option value="endpoint-backup">{m.catEndpoint}</option>
            <option value="server-cloud-backup">{m.catServer}</option>
            <option value="saas-m365-backup">{m.catSaas}</option>
            <option value="database-backup">{m.catDatabase}</option>
            <option value="disaster-recovery">{m.catDr}</option>
          </select>
        </label>
        <label className="cl-field"><span className="cl-field-label">{m.submitModel}</span>
          <select className="cl-select" value={pricingModel} onChange={(e) => setPricingModel(e.target.value)}>
            <option value="commercial">{m.modelCommercial}</option>
            <option value="freemium">{m.modelFreemium}</option>
            <option value="oss">{m.modelOss}</option>
            <option value="quote">{m.modelQuote}</option>
          </select>
        </label>
        <label className="cl-field"><span className="cl-field-label">{m.submitStarting}</span><input className="cl-input" value={startingPrice} onChange={(e) => setStartingPrice(e.target.value)} /></label>
        <label className="cl-field"><span className="cl-field-label">{m.submitEmail}</span><input required type="email" className="cl-input" value={email} onChange={(e) => setEmail(e.target.value)} /></label>
        <label className="cl-field"><span className="cl-field-label">{m.submitSummary}</span><textarea required className="cl-textarea" value={summary} onChange={(e) => setSummary(e.target.value)} /></label>
        <label className="cl-field"><span className="cl-field-label">Tier</span>
          <select className="cl-select" value={tier} onChange={(e) => setTier(e.target.value as "free" | "featured")}>
            <option value="free">{m.submitTierFree}</option>
            <option value="featured">{m.submitTierFeat}</option>
          </select>
        </label>
        <button type="submit" className="cl-btn cl-btn-amber">{m.submitBtn}</button>
        {status ? <p style={{ margin: 0, color: "var(--cl-ink)", fontWeight: 600 }}>{status}</p> : null}
      </form>
    </main>
  );
}

export function AccountView(props: { locale: SiteLocale; m: Messages }) {
  const { m } = props;
  const { account, startGoogleSignIn, signOut } = useCopyLoonAccount();
  const [presets, setPresets] = useState<Array<{ id: string; label: string; endpoints: number; tb: number; seats: number; cycle: string }>>([]);

  useEffect(() => {
    if (!account.loggedIn) return;
    fetch("/api/presets", { credentials: "include" })
      .then((r) => r.json())
      .then((d: unknown) => {
        const p = d as { presets?: typeof presets };
        if (Array.isArray(p.presets)) setPresets(p.presets);
      })
      .catch(() => {});
  }, [account.loggedIn]);

  return (
    <main className="cl-main-sub">
      <section className="cl-sub-head">
        <h1>{m.accountTitle}</h1>
        <p>{m.accountSub}</p>
      </section>
      <div className="cl-panel" style={{ maxWidth: 640, display: "flex", flexDirection: "column", gap: 14 }}>
        {account.loggedIn ? (
          <>
            <div><strong>{m.accountSignedInAs}:</strong> {account.email}</div>
            <div><strong>{m.accountPlan}:</strong> {account.plan}</div>
            <button type="button" className="cl-btn cl-btn-secondary" onClick={signOut}>{m.accountSignOut}</button>
            <h2 style={{ fontSize: 18, color: "var(--cl-ink)", marginTop: 10 }}>{m.accountPresets}</h2>
            {presets.length === 0 ? <p style={{ margin: 0, color: "var(--cl-ink-muted)" }}>{m.accountNoPresets}</p> : (
              <ul>{presets.map((p) => <li key={p.id}>{p.label} — {p.endpoints} dev / {p.tb} TB / {p.seats} seats ({p.cycle})</li>)}</ul>
            )}
          </>
        ) : (
          <button type="button" className="cl-btn cl-btn-amber" onClick={() => startGoogleSignIn()}>{m.accountSignIn}</button>
        )}
      </div>
    </main>
  );
}

export function StaticLegalView(props: { kind: "privacy" | "terms" | "refund" | "credits"; locale: SiteLocale; m: Messages }) {
  const { kind, locale, m } = props;
  const href = (p: string) => localizePath(p, locale);
  const title = kind === "privacy" ? m.footerPrivacy : kind === "terms" ? m.footerTerms : kind === "refund" ? m.footerRefund : m.creditsTitle;
  const body = kind === "privacy" ? m.privacyBody : kind === "terms" ? m.termsBody : kind === "refund" ? m.refundBody : m.creditsSub;
  return (
    <main className="cl-main-sub">
      <div style={{ marginBottom: 14 }}><a href={href("/")}>← {m.backHome}</a></div>
      <div className="cl-panel" style={{ maxWidth: 760 }}>
        <h1 style={{ fontSize: 28, color: "var(--cl-ink)", marginBottom: 12 }}>{title}</h1>
        <p style={{ margin: 0, lineHeight: 1.7, color: "var(--cl-ink-muted)" }}>{body}</p>
      </div>
    </main>
  );
}
