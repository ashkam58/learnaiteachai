"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { mainNav, whatsappLink } from "@/lib/site";
import { SoundDock } from "./SoundDock";
import { AccountLink } from "./AccountLink";
import { IconClose, IconMenu, IconWhatsApp } from "./Icons";

/** Slim 56px bar that slides away while scrolling down and returns on scroll up. */
export function SiteHeader() {
  const pathname = usePathname();
  const [hidden, setHidden] = useState(false);
  const [menu, setMenu] = useState(false);
  const lastY = useRef(0);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      const dy = y - lastY.current;
      if (Math.abs(dy) > 6) {
        setHidden(dy > 0 && y > 120);
        lastY.current = y;
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => setMenu(false), [pathname]);

  const isActive = (href: string) => pathname === href || pathname.startsWith(href + "/");

  return (
    <header className={`site-header${hidden && !menu ? " is-hidden" : ""}`}>
      <div className="wrap bar">
        <Link href="/" className="brand" aria-label="LearnFun AI Lab home">
          <span className="brand-badge">AI LAB</span>
          <span>LearnFun</span>
        </Link>
        <nav className="nav-links" aria-label="Main">
          {mainNav.map((n) => (
            <Link key={n.href} href={n.href} aria-current={isActive(n.href) ? "page" : undefined}>
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="header-right">
          <SoundDock />
          <span className="header-account"><AccountLink /></span>
          <a
            className="btn btn-sm btn-mint header-cta"
            href={whatsappLink("Hi LearnFun! I'd like to book a free AI demo class.")}
            target="_blank"
            rel="noopener noreferrer"
          >
            <IconWhatsApp size={20} /> Book a free demo
          </a>
          <button
            type="button"
            className="btn btn-icon menu-btn"
            aria-label={menu ? "Close menu" : "Open menu"}
            aria-expanded={menu}
            aria-controls="mobile-menu"
            onClick={() => setMenu((m) => !m)}
          >
            {menu ? <IconClose /> : <IconMenu />}
          </button>
        </div>
      </div>
      {menu && (
        <nav id="mobile-menu" className="mobile-menu" aria-label="Main">
          {mainNav.map((n) => (
            <Link key={n.href} href={n.href} aria-current={isActive(n.href) ? "page" : undefined}>
              {n.label}
            </Link>
          ))}
          <Link href="/projects">Projects</Link>
          <Link href="/dashboard">Parent dashboard</Link>
          <Link href="/about">How we teach</Link>
          <Link href="/contact">Contact</Link>
          <AccountLink className="" />
          <a
            href={whatsappLink("Hi LearnFun! I'd like to book a free AI demo class.")}
            target="_blank"
            rel="noopener noreferrer"
            style={{ background: "#25d366" }}
          >
            <IconWhatsApp size={22} />&nbsp; Book a free demo on WhatsApp
          </a>
        </nav>
      )}
    </header>
  );
}
