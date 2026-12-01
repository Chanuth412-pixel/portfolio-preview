"use client";

import { useEffect, useRef, useState } from "react";

const links = [
  { id: "home", label: "Home" },
  { id: "about", label: "About" },
  { id: "toolkit", label: "Toolkit" },
  { id: "open-source", label: "Open Source" },
  { id: "projects", label: "Projects" },
  { id: "journey", label: "Journey" },
  { id: "contact", label: "Contact" },
];

export function Navigation({ mark, name, email }: { mark: string; name: string | null; email: string | null }) {
  const [active, setActive] = useState("home");
  const [menuOpen, setMenuOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  const header = useRef<HTMLElement>(null);
  const progress = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const sections = links.flatMap(({ id }) => {
      const section = document.getElementById(id);
      return section ? [section] : [];
    });
    let frame = 0;
    function update() {
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = scrollable > 0 ? window.scrollY / scrollable : 0;
      const marker = Math.min(window.innerHeight * 0.3, 240);
      const visible = sections.findLast((section) => section.getBoundingClientRect().top <= marker);
      setActive((ratio >= 0.995 ? sections.at(-1) : visible)?.id ?? "home");
      if (progress.current) progress.current.style.transform = `scaleX(${Math.min(1, Math.max(0, ratio))})`;
      if (header.current) header.current.dataset.compact = String(window.scrollY > 60);
    }
    function schedule() {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(update);
    }
    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    const observer = typeof ResizeObserver === "function" ? new ResizeObserver(schedule) : null;
    observer?.observe(document.body);
    return () => {
      cancelAnimationFrame(frame);
      observer?.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const desktop = window.matchMedia("(min-width: 768px)");
    function dismiss(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      setMenuOpen(false);
      toggle.current?.focus();
    }
    function closeOutside(event: PointerEvent) {
      if (event.target instanceof Node && !header.current?.contains(event.target)) setMenuOpen(false);
    }
    function closeDesktop(event: MediaQueryListEvent) {
      if (event.matches) setMenuOpen(false);
    }
    window.addEventListener("keydown", dismiss);
    window.addEventListener("pointerdown", closeOutside);
    desktop.addEventListener("change", closeDesktop);
    return () => {
      window.removeEventListener("keydown", dismiss);
      window.removeEventListener("pointerdown", closeOutside);
      desktop.removeEventListener("change", closeDesktop);
    };
  }, [menuOpen]);

  return (
    <header className="site-header" data-menu-open={menuOpen} ref={header} onBlur={(event) => {
      if (!event.currentTarget.contains(event.relatedTarget)) setMenuOpen(false);
    }}>
      <a className="skip-link" href="#main">Skip to content</a>
      <div className="header-inner">
        <a className="brand" href="#home" onClick={() => setMenuOpen(false)}>
          <span className="brand-mark">{mark}</span>{" "}
          <span className="brand-name">{name ?? "Engineering Portfolio"}</span>
          <span className="sr-only"> home</span>
        </a>
        <button ref={toggle} type="button" className="menu-toggle" aria-expanded={menuOpen} aria-controls="site-navigation" aria-label={menuOpen ? "Close navigation" : "Open navigation"} onClick={() => setMenuOpen(!menuOpen)}>
          <span aria-hidden="true" />
          <span aria-hidden="true" />
        </button>
        <nav className="site-nav" id="site-navigation" aria-label="Main navigation" data-open={menuOpen}>
          <ul>
            {links.map(({ id, label }) => (
              <li key={id}>
                <a href={`#${id}`} aria-current={active === id ? "location" : undefined} onClick={() => {
                  if (menuOpen) document.getElementById(id)?.focus({ preventScroll: true });
                  setMenuOpen(false);
                }}>
                  <span className="nav-label"><span>{label}</span><span aria-hidden="true">{label}</span></span>
                </a>
              </li>
            ))}
          </ul>
          {email && <a className="nav-email" href={`mailto:${email}`}>{email}</a>}
        </nav>
      </div>
      <div className="scroll-progress" ref={progress} aria-hidden="true" />
    </header>
  );
}
