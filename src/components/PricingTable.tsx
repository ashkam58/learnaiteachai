"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { CURRENCIES, PLANS, formatPrice, guessCurrency, type Currency } from "@/content/pricing";
import { paymentLinks, whatsappLink } from "@/lib/site";
import { IconWhatsApp } from "./Icons";

const KEY = "learnfun-currency";

export function useCurrency(): [Currency, (c: Currency) => void] {
  const [cur, setCur] = useState<Currency>("USD");
  useEffect(() => {
    const saved = localStorage.getItem(KEY) as Currency | null;
    setCur(saved && CURRENCIES.some((c) => c.id === saved) ? saved : guessCurrency());
  }, []);
  return [
    cur,
    (c) => {
      setCur(c);
      localStorage.setItem(KEY, c);
    },
  ];
}

export function CurrencyPicker({ cur, onChange }: { cur: Currency; onChange: (c: Currency) => void }) {
  return (
    <label style={{ fontWeight: 700, display: "inline-flex", alignItems: "center", gap: 8 }}>
      Prices in
      <select
        value={cur}
        onChange={(e) => onChange(e.target.value as Currency)}
        style={{ minHeight: 48, font: "inherit", padding: "0 10px", border: "var(--border)", borderRadius: 12, background: "var(--card)" }}
      >
        {CURRENCIES.map((c) => (
          <option key={c.id} value={c.id}>
            {c.id} ({c.region})
          </option>
        ))}
      </select>
    </label>
  );
}

export function PricingTable() {
  const [cur, setCur] = useCurrency();
  const [yearly, setYearly] = useState(false);

  return (
    <>
      <div className="row" style={{ marginBottom: 22 }}>
        <CurrencyPicker cur={cur} onChange={setCur} />
        <label className="toggle-row" style={{ gap: 10 }}>
          <input type="checkbox" className="switch" checked={yearly} onChange={(e) => setYearly(e.target.checked)} /> Pro billed yearly (save ~30%)
        </label>
      </div>
      <div className="grid" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 250px), 1fr))" }}>
        {PLANS.map((p) => {
          const amount = yearly && p.yearly ? p.yearly[cur] : p.price[cur];
          const per = yearly && p.yearly ? "year" : p.per;
          const payKey = p.payKey ? `${p.payKey}-${yearly ? "yearly" : "monthly"}` : undefined;
          const pay = payKey ? paymentLinks[payKey] : undefined;
          const msg = p.whatsapp ? `${p.whatsapp}${p.payKey ? ` (${yearly ? "yearly" : "monthly"}, ${formatPrice(amount, cur)})` : ""}` : "";
          return (
            <article key={p.id} className={`panel price-card ${p.highlight ? "panel-yellow" : ""}`}>
              {p.highlight && <span className="ribbon">MOST POPULAR</span>}
              <h2 style={{ fontSize: "1.5rem", margin: 0 }}>{p.name}</h2>
              <p className="muted" style={{ margin: 0 }}>{p.tagline}</p>
              <p className="price" aria-label={`${formatPrice(amount, cur)} per ${per}`}>
                {formatPrice(amount, cur)}
                <span style={{ fontFamily: "var(--font-body)", fontSize: "1rem", fontWeight: 700 }}> / {per}</span>
              </p>
              {p.classesPerMonth && (
                <p className="chip chip-mint" style={{ alignSelf: "flex-start" }}>
                  ≈ {formatPrice(Math.round((amount / p.classesPerMonth) * 10) / 10, cur)} per class
                </p>
              )}
              <ul>
                {p.features.map((f) => (
                  <li key={f}>{f}</li>
                ))}
              </ul>
              {p.id === "free" ? (
                <Link href="/curriculum" className="btn btn-pink">{p.cta}</Link>
              ) : pay ? (
                <a href={pay} className="btn btn-blue" target="_blank" rel="noopener noreferrer">{p.cta}</a>
              ) : (
                <a href={whatsappLink(msg)} className={`btn ${p.highlight ? "btn-blue" : "btn-mint"}`} target="_blank" rel="noopener noreferrer">
                  <IconWhatsApp size={20} /> {p.cta}
                </a>
              )}
            </article>
          );
        })}
      </div>
      <p className="muted" style={{ marginTop: 16, fontSize: "0.95rem" }}>
        Regional prices are set for fairness in each region, not by exchange rate. Live plans start with a free demo class and you pay only if you
        continue. Buttons open WhatsApp with your plan written in, so we can confirm a time in your time zone.
      </p>
    </>
  );
}

/** "from US$12 a class" in the visitor's currency (used on marketing pages). */
export function PerClassFrom() {
  const [cur] = useCurrency();
  const group = PLANS.find((p) => p.id === "group")!;
  return <>{formatPrice(Math.round((group.price[cur] / (group.classesPerMonth ?? 8)) * 10) / 10, cur)}</>;
}
