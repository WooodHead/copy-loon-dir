import { useEffect, useMemo, useState } from "react";
import {
  CATEGORIES,
  estimateMonthly,
  formatMoney,
  items,
  logoPath,
  middleRange,
  previewPath,
  pricedItems,
  type BillingCycle,
  type CategoryId,
} from "../lib/catalog";
import { localizePath, type SiteLocale } from "../lib/i18n-prefix-seo";
import { fmt } from "../lib/i18n";
import type { Messages } from "../lib/i18n/en";
import { categoryLabel, modelLabel, unitLabel } from "../lib/labels";
import { trackEvent } from "../lib/telemetry";
import type { DiscoveredRepo } from "../worker/discovery";
import { useCopyLoonAccount } from "./shell";

export function DirectoryView(props: { locale: SiteLocale; m: Messages }) {
  const { locale, m } = props;
  const { account, startCheckout } = useCopyLoonAccount();
  const [cat, setCat] = useState<"all" | CategoryId>("all");
  const [search, setSearch] = useState("");
  const [modelFilter, setModelFilter] = useState<"all" | "usd" | "freemium" | "oss" | "quote">("all");
  const [sort, setSort] = useState<"rec" | "low" | "high" | "name">("rec");
  const [view, setView] = useState<"rows" | "table">("rows");
  const [visible, setVisible] = useState(40);
  const [endpoints, setEndpoints] = useState(25);
  const [tb, setTb] = useState(5);
  const [seats, setSeats] = useState(50);
  const [cycle, setCycle] = useState<BillingCycle>("annual");
  const [selected, setSelected] = useState<string[]>([]);
  const [ossRepos, setOssRepos] = useState<DiscoveredRepo[]>([]);
  const [presetMsg, setPresetMsg] = useState("");

  useEffect(() => {
    trackEvent("directory_visit", localizePath("/", locale), locale);
    fetch("/api/discovery/items")
      .then((r) => r.json())
      .then((d: unknown) => {
        const payload = d as { items?: DiscoveredRepo[] };
        if (Array.isArray(payload.items)) setOssRepos(payload.items);
      })
      .catch(() => {});
  }, [locale]);

  const input = useMemo(() => ({ endpoints, tb, seats, cycle }), [endpoints, tb, seats, cycle]);
  const range = useMemo(() => middleRange(input), [input]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = items.filter((it) => {
      if (cat !== "all" && it.cat !== cat) return false;
      if (modelFilter === "usd" && (!it.rate || it.model === "oss")) return false;
      if (modelFilter === "freemium" && it.model !== "freemium") return false;
      if (modelFilter === "oss" && it.model !== "oss") return false;
      if (modelFilter === "quote" && it.model !== "quote") return false;
      if (q) {
        const hay = `${it.name} ${it.slug} ${it.desc} ${it.cat} ${it.oss?.license || ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
    const ranked = [...list];
    if (sort === "low") ranked.sort((a, b) => (estimateMonthly(a, input) ?? 9e9) - (estimateMonthly(b, input) ?? 9e9));
    else if (sort === "high") ranked.sort((a, b) => (estimateMonthly(b, input) ?? -1) - (estimateMonthly(a, input) ?? -1));
    else if (sort === "name") ranked.sort((a, b) => a.name.localeCompare(b.name));
    else {
      ranked.sort((a, b) => {
        const pa = a.rate ? 0 : a.model === "oss" ? 1 : 2;
        const pb = b.rate ? 0 : b.model === "oss" ? 1 : 2;
        return pa !== pb ? pa - pb : a.name.localeCompare(b.name);
      });
    }
    return ranked;
  }, [cat, modelFilter, search, sort, input]);

  const pageItems = filtered.slice(0, visible);
  const href = (p: string) => localizePath(p, locale);

  const toggleSelect = (slug: string) => {
    setSelected((prev) =>
      prev.includes(slug) ? prev.filter((s) => s !== slug) : prev.length < 2 ? [...prev, slug] : [prev[1], slug],
    );
  };

  const handleSavePreset = async () => {
    if (!account.loggedIn) { setPresetMsg(m.signInRequiredPreset); return; }
    const label = `${endpoints} dev · ${tb} TB · ${seats} seats (${cycle})`;
    const res = await fetch("/api/presets", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ label, endpoints, tb, seats, cycle }),
    });
    setPresetMsg(res.ok ? m.ctaSavedPreset : m.signInRequiredPreset);
    if (res.ok) trackEvent("budget_saved", "/", locale, { endpoints, tb, seats });
    setTimeout(() => setPresetMsg(""), 3500);
  };

  const handleWorkbook = async () => {
    if (account.active) {
      window.location.href = `/api/export/workbook?mode=pro&endpoints=${endpoints}&tb=${tb}&seats=${seats}&cycle=${cycle}`;
      return;
    }
    trackEvent("checkout_started", "/", locale, { plan: "pro" });
    const res = await startCheckout("pro");
    if (!res.ok) setPresetMsg(m.buyCheckoutErr);
  };

  const badgeClass = (model: string) =>
    model === "commercial" ? "cl-badge-teal" : model === "freemium" ? "cl-badge-ink" : model === "oss" ? "cl-badge-amber" : "cl-badge-muted";

  return (
    <div>
      <section className="cl-banner">
        <div className="cl-banner-inner">
          <div>
            <h1>{m.heroTitle}</h1>
            <p className="cl-banner-sub">{m.heroSubtitle}</p>
            <p className="cl-banner-meta">
              <i className="ri-shield-check-line" aria-hidden="true" />
              <span>{fmt(m.badgeCount, { count: items.length })}</span>
            </p>
          </div>
          <div className="cl-est-panel" aria-label="Backup budget estimator">
            <div className="cl-est-inputs">
              <label className="cl-field">
                <span className="cl-field-label">{m.endpointsLabel}</span>
                <input type="number" min={1} max={100000} className="cl-input cl-mono" value={endpoints} onChange={(e) => setEndpoints(Math.max(1, Number(e.target.value) || 1))} />
              </label>
              <label className="cl-field">
                <span className="cl-field-label">{m.tbLabel}</span>
                <input type="number" min={0} max={100000} className="cl-input cl-mono" value={tb} onChange={(e) => setTb(Math.max(0, Number(e.target.value) || 0))} />
              </label>
              <label className="cl-field">
                <span className="cl-field-label">{m.seatsLabel}</span>
                <input type="number" min={0} max={100000} className="cl-input cl-mono" value={seats} onChange={(e) => setSeats(Math.max(0, Number(e.target.value) || 0))} />
              </label>
              <div className="cl-field">
                <span className="cl-field-label">{m.cycleLabel}</span>
                <div className="cl-seg">
                  <button type="button" className={cycle === "annual" ? "is-active" : ""} onClick={() => setCycle("annual")}>{m.cycleAnnual}</button>
                  <button type="button" className={cycle === "monthly" ? "is-active" : ""} onClick={() => setCycle("monthly")}>{m.cycleMonthly}</button>
                </div>
              </div>
            </div>
            <div className="cl-est-foot">
              <div>
                <span className="cl-est-caption">{m.estLabel} ({fmt(m.estRangeNote, { n: range.sampleCount })})</span>
                <div className="cl-est-num cl-mono">{formatMoney(range.low)} – {formatMoney(range.high)}</div>
              </div>
              <div className="cl-est-actions">
                <button type="button" className="cl-btn cl-btn-amber" onClick={handleWorkbook}>{account.active ? m.exportProBtn : m.ctaWorkbook}</button>
                <button type="button" className="cl-btn cl-btn-dark" onClick={handleSavePreset}>{m.ctaSavePreset}</button>
                <a className="cl-est-sample" href={`/api/export/workbook?mode=sample&endpoints=${endpoints}&tb=${tb}&seats=${seats}&cycle=${cycle}`}>{m.ctaSample}</a>
              </div>
            </div>
            {presetMsg ? <div style={{ fontSize: 12.5, color: "#f6c478", fontWeight: 600 }}>{presetMsg}</div> : null}
          </div>
        </div>
      </section>

      <main className="cl-main">
        <div className="cl-dock" role="tablist" aria-label="Categories">
          <button type="button" role="tab" aria-selected={cat === "all"} className={`cl-dock-tab ${cat === "all" ? "is-active" : ""}`} onClick={() => { setCat("all"); setVisible(40); }}>
            <span>{m.catAll}</span><span className="cl-dock-cnt">{items.length}</span>
          </button>
          {CATEGORIES.map((c) => (
            <button key={c} type="button" role="tab" aria-selected={cat === c} className={`cl-dock-tab ${cat === c ? "is-active" : ""}`} onClick={() => { setCat(c); setVisible(40); }}>
              <span>{categoryLabel(c, m)}</span><span className="cl-dock-cnt">{items.filter((x) => x.cat === c).length}</span>
            </button>
          ))}
        </div>

        <div className="cl-toolbar">
          <div className="cl-search-wrap">
            <i className="ri-search-line" aria-hidden="true" />
            <input type="search" className="cl-search" placeholder={m.searchPlaceholder} value={search} onChange={(e) => { setSearch(e.target.value); setVisible(40); }} />
          </div>
          <div className="cl-toolbar-right">
            <select aria-label={m.filterAllPricing} className="cl-select" value={modelFilter} onChange={(e) => { setModelFilter(e.target.value as typeof modelFilter); setVisible(40); }}>
              <option value="all">{m.filterAllPricing}</option>
              <option value="usd">{m.filterVerifiedUsd}</option>
              <option value="freemium">{m.filterFreemium}</option>
              <option value="oss">{m.filterOss}</option>
              <option value="quote">{m.filterQuote}</option>
            </select>
            <select aria-label={m.sortRecommended} className="cl-select" value={sort} onChange={(e) => setSort(e.target.value as typeof sort)}>
              <option value="rec">{m.sortRecommended}</option>
              <option value="low">{m.sortLowest}</option>
              <option value="high">{m.sortHighest}</option>
              <option value="name">{m.sortName}</option>
            </select>
            <div className="cl-view-toggle">
              <button type="button" className={view === "rows" ? "is-active" : ""} onClick={() => setView("rows")}>{m.viewRows}</button>
              <button type="button" className={view === "table" ? "is-active" : ""} onClick={() => setView("table")}>{m.viewTable}</button>
            </div>
          </div>
        </div>

        <p className="cl-count-line">{fmt(m.showingCount, { shown: pageItems.length, total: filtered.length })} · {fmt(m.estRangeNote, { n: pricedItems.length })}</p>

        {pageItems.length === 0 ? (
          <div className="cl-panel" style={{ textAlign: "center" }}>
            <p style={{ color: "var(--cl-ink-muted)", marginBottom: 14 }}>{m.noResults}</p>
            <button type="button" className="cl-btn cl-btn-secondary" onClick={() => { setCat("all"); setModelFilter("all"); setSearch(""); }}>{m.resetFilters}</button>
          </div>
        ) : view === "rows" ? (
          <div className="cl-ledger">
            {pageItems.map((it) => {
              const est = estimateMonthly(it, input);
              return (
                <article key={it.slug} className="cl-row">
                  <img src={previewPath(it.slug)} alt={`${it.name} preview`} className="cl-row-thumb" loading="lazy" />
                  <div className="cl-row-mid">
                    <div className="cl-row-head">
                      <img src={logoPath(it.slug)} alt="" className="cl-logo" loading="lazy" />
                      <a href={href(`/tools/${it.slug}`)} className="cl-row-title">{it.name}</a>
                      <span className="cl-row-cat">{categoryLabel(it.cat, m)}</span>
                    </div>
                    <p className="cl-row-desc">{it.desc}</p>
                    <div className="cl-row-tags">
                      <span className={`cl-badge ${badgeClass(it.model)}`}>{modelLabel(it.model, m)}</span>
                      <span className="cl-row-unit">{unitLabel(it.model === "oss" ? "oss" : it.rate?.unit || "quote", m)}</span>
                      {it.oss ? <span className="cl-mono" style={{ fontSize: 12, color: "var(--cl-ink-muted)" }}>{it.oss.license} · {it.oss.stars.toLocaleString("en-US")} {m.starsLabel}</span> : null}
                    </div>
                  </div>
                  <div className="cl-row-right">
                    <div>
                      <div className="cl-row-est">{est === null ? m.modelQuote : est === 0 ? m.freeLabel : `${formatMoney(est)}${m.perMoSuffix}`}</div>
                    </div>
                    <div className="cl-row-links">
                      <label className="cl-check-label">
                        <input type="checkbox" checked={selected.includes(it.slug)} onChange={() => toggleSelect(it.slug)} />
                        <span>{m.btnCompare}</span>
                      </label>
                      <a href={href(`/tools/${it.slug}`)}>{m.btnDetails} →</a>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="cl-table-wrap">
            <table className="cl-table">
              <thead>
                <tr>
                  <th>{m.colPlatform}</th><th>{m.colCategory}</th><th>{m.colModel}</th>
                  <th>{m.colUnit}</th><th>{m.colRate}</th><th>{m.colEstMo}</th><th>{m.colAction}</th>
                </tr>
              </thead>
              <tbody>
                {pageItems.map((it) => {
                  const est = estimateMonthly(it, input);
                  const r = it.rate;
                  const rateTxt = r ? `${formatMoney(cycle === "annual" ? r.annualMonthly : r.monthlyRate)}` : it.oss ? it.oss.license : "—";
                  return (
                    <tr key={it.slug}>
                      <td>
                        <div className="cl-plat-row">
                          <img src={logoPath(it.slug)} alt="" className="cl-logo" loading="lazy" />
                          <a href={href(`/tools/${it.slug}`)}>{it.name}</a>
                        </div>
                      </td>
                      <td>{categoryLabel(it.cat, m)}</td>
                      <td><span className={`cl-badge ${badgeClass(it.model)}`}>{modelLabel(it.model, m)}</span></td>
                      <td>{unitLabel(it.model === "oss" ? "oss" : r?.unit || "quote", m)}</td>
                      <td className="cl-mono">{rateTxt}</td>
                      <td className="cl-mono" style={{ fontWeight: 600 }}>{est === null ? m.modelQuote : est === 0 ? m.freeLabel : `${formatMoney(est)}${m.perMoSuffix}`}</td>
                      <td><a href={href(`/tools/${it.slug}`)}>{m.btnDetails}</a></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {filtered.length > visible ? (
          <div className="cl-load-more">
            <button type="button" className="cl-btn cl-btn-secondary" onClick={() => setVisible((v) => v + 40)}>
              {fmt(m.loadMore, { remaining: filtered.length - visible })}
            </button>
          </div>
        ) : null}

        {ossRepos.length > 0 ? (
          <section className="cl-oss-section">
            <div className="cl-section-head">
              <h2>{m.ossSectionTitle}</h2>
              <p>{m.ossSectionSub}</p>
            </div>
            <div className="cl-three-col">
              {ossRepos.map((repo) => (
                <div key={repo.slug} className="cl-oss-card">
                  <div className="cl-oss-top">
                    <strong style={{ color: "var(--cl-ink)" }}>{repo.name}</strong>
                    <span className="cl-badge cl-badge-amber">{repo.license}</span>
                  </div>
                  <p style={{ margin: 0, fontSize: 13.5, color: "var(--cl-ink-muted)" }}>{repo.description}</p>
                  <div style={{ marginTop: "auto", display: "flex", justifyContent: "space-between", fontSize: 12.5, color: "var(--cl-ink-muted)" }}>
                    <span className="cl-mono">{repo.stars.toLocaleString("en-US")} {m.starsLabel}</span>
                    <a href={repo.githubUrl} target="_blank" rel="noopener noreferrer">{m.openRepo} →</a>
                  </div>
                </div>
              ))}
            </div>
          </section>
        ) : null}

        <aside className="cl-disclaimer"><strong>{m.disclaimerTitle}:</strong> {m.disclaimerBody}</aside>

        {selected.length > 0 ? (
          <div className="cl-compare-bar" role="status">
            <span>{fmt(m.compareBarSelected, { n: selected.length })}</span>
            {selected.length === 2 ? (
              <a href={href(`/compare/${selected[0]}-vs-${selected[1]}`)} className="cl-btn cl-btn-amber" style={{ padding: "6px 12px" }}>{m.compareBarOpen}</a>
            ) : null}
            <button type="button" className="cl-btn cl-btn-dark" style={{ padding: "6px 12px" }} onClick={() => setSelected([])}>{m.compareBarClear}</button>
          </div>
        ) : null}
      </main>
    </div>
  );
}
