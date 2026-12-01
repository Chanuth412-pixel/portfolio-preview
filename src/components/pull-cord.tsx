"use client";

import { animate, motion, useMotionValue, useTransform } from "motion/react";
import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { prefersStillness, themeStorageKey } from "@/content/theme";

const anchor = 44;
const threshold = 52;
const hintKey = "portfolio-cord-used";
const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max);

export function PullCord() {
  const stage = useRef<HTMLDivElement>(null);
  const gesture = useRef<AbortController | null>(null);
  const transition = useRef<ViewTransition | null>(null);
  const targetTheme = useRef<"dark" | "light" | null>(null);
  const fadeTimer = useRef(0);
  const auto = useRef(false);
  const [lit, setLit] = useState(false);
  const [used, setUsed] = useState(false);
  const [compact, setCompact] = useState(false);
  const [armed, setArmed] = useState(false);
  const rest = useMotionValue(116);
  const stretch = useMotionValue(0);
  const swing = useMotionValue(0);

  function position() {
    const length = rest.get() + stretch.get();
    const angle = swing.get();
    return { x: anchor + length * Math.sin(angle), y: length * Math.cos(angle) };
  }

  const shape = useTransform(() => {
    const { x, y } = position();
    const bow = clamp(swing.getVelocity() * 5, -17, 17) * Math.min(1, Math.abs(swing.get()) * 24);
    return `M ${anchor} 0 Q ${anchor + (x - anchor) * 0.26 - bow} ${y * 0.52} ${x} ${y}`;
  });
  const handle = useTransform(() => {
    const { x, y } = position();
    return `translate(${x}px, ${y}px) rotate(${-swing.get() * 57}deg)`;
  });
  const handleX = useTransform(() => position().x + 15 * Math.sin(swing.get()));
  const handleY = useTransform(() => position().y + 17 * Math.cos(swing.get()));
  const stripHeight = useTransform(() => position().y);

  useEffect(() => {
    const root = document.documentElement;
    setLit(root.dataset.theme === "light");
    try {
      setUsed(localStorage.getItem(hintKey) === "1");
    } catch {}

    let lastLength = 0;
    function measure() {
      const mobile = window.innerWidth < 768;
      const short = window.scrollY > window.innerHeight / 2;
      const length = short ? (mobile ? 36 : 41) : (mobile ? 65 : 116);
      if (length === lastLength) return;
      setCompact(short);
      if (!lastLength || prefersStillness()) rest.jump(length);
      else animate(rest, length, { type: "spring", stiffness: 165, damping: 21 });
      lastLength = length;
    }

    measure();
    window.addEventListener("scroll", measure, { passive: true });
    window.addEventListener("resize", measure);
    return () => {
      gesture.current?.abort();
      transition.current?.skipTransition();
      window.clearTimeout(fadeTimer.current);
      root.classList.remove("theme-fading", "theme-revealing");
      rest.stop();
      swing.stop();
      stretch.stop();
      window.removeEventListener("scroll", measure);
      window.removeEventListener("resize", measure);
    };
  }, [rest, stretch, swing]);

  function changeTheme() {
    setUsed(true);
    const root = document.documentElement;
    const next = (targetTheme.current ?? root.dataset.theme) === "light" ? "dark" : "light";
    targetTheme.current = next;
    transition.current?.skipTransition();
    window.clearTimeout(fadeTimer.current);

    function apply() {
      if (targetTheme.current !== next) return;
      root.dataset.theme = next;
      setLit(next === "light");
      try {
        localStorage.setItem(themeStorageKey, next);
        localStorage.setItem(hintKey, "1");
      } catch {}
    }

    if (prefersStillness()) {
      root.classList.remove("theme-fading");
      apply();
      return;
    }

    if (!document.startViewTransition) {
      root.classList.add("theme-fading");
      apply();
      fadeTimer.current = window.setTimeout(() => root.classList.remove("theme-fading"), 450);
      return;
    }

    const bounds = stage.current?.getBoundingClientRect();
    const x = (bounds?.left ?? window.innerWidth - 88) + handleX.get();
    const y = (bounds?.top ?? 0) + handleY.get();
    const radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
    root.style.setProperty("--theme-x", `${x}px`);
    root.style.setProperty("--theme-y", `${y}px`);
    root.style.setProperty("--theme-radius", `${radius + 68}px`);
    root.classList.add("theme-revealing");
    const reveal = document.startViewTransition(apply);
    transition.current = reveal;
    void reveal.ready.catch(() => {});
    void reveal.finished.finally(() => {
      if (transition.current !== reveal) return;
      root.classList.remove("theme-revealing");
      transition.current = null;
    });
  }

  function settle(vertical = 0, angular = 0) {
    if (prefersStillness()) {
      stretch.jump(0);
      swing.jump(0);
      return;
    }
    animate(stretch, 0, { type: "spring", stiffness: 256, damping: 18, velocity: clamp(vertical, -330, 220) });
    animate(swing, 0, { type: "spring", stiffness: 76, damping: 8, velocity: clamp(angular, -3.4, 3.4) });
  }

  function tug() {
    if (auto.current || gesture.current) return;
    if (prefersStillness()) {
      changeTheme();
      return;
    }
    auto.current = true;
    animate(stretch, 47, {
      duration: 0.14,
      ease: "easeOut",
      onComplete() {
        auto.current = false;
        changeTheme();
        settle(-85, swing.getVelocity());
      },
    });
  }

  function startPull(event: ReactPointerEvent<HTMLElement>) {
    if (gesture.current || event.button !== 0 || !event.isPrimary) return;
    auto.current = false;
    swing.stop();
    stretch.stop();
    const target = event.currentTarget;
    const { pointerId, clientX, clientY } = event;
    const start = position();
    const startedAt = performance.now();
    let lastSample = startedAt;
    let lastTravel = 0;
    let speed = 0;
    let distance = 0;
    let ready = false;
    const controller = new AbortController();
    gesture.current = controller;
    target.setPointerCapture(pointerId);
    stage.current?.setAttribute("data-pulling", "true");

    function drag(move: PointerEvent) {
      const dx = move.clientX - clientX;
      const travel = move.clientY - clientY;
      const time = performance.now();
      speed = 0.35 * speed + 0.65 * (travel - lastTravel) / Math.max(0.012, (time - lastSample) / 1000);
      lastSample = time;
      lastTravel = travel;
      distance = Math.max(distance, Math.hypot(dx, travel));
      const x = clamp(start.x - anchor + dx * 0.72, -41, 41);
      const y = start.y + (travel < 0 ? travel * 0.24 : 114 * Math.tanh(travel / 114));
      swing.set(Math.atan2(x, Math.max(y, 18)));
      stretch.set(Math.hypot(x, Math.max(y, 18)) - rest.get());
      if (ready !== (travel >= threshold)) {
        ready = travel >= threshold;
        setArmed(ready);
      }
    }

    function finish(up?: PointerEvent) {
      const vertical = stretch.getVelocity();
      const angular = swing.getVelocity();
      const flick = up && performance.now() - lastSample < 115 && speed > 550 && up.clientY - clientY > 20;
      if (up) drag(up);
      controller.abort();
      gesture.current = null;
      setArmed(false);
      stage.current?.removeAttribute("data-pulling");
      if (target.hasPointerCapture(pointerId)) target.releasePointerCapture(pointerId);
      if (up && distance < 7 && performance.now() - startedAt < 480) {
        tug();
        return;
      }
      if (up && (ready || flick)) changeTheme();
      settle(vertical, angular);
    }

    const options = { signal: controller.signal };
    window.addEventListener("pointermove", (move) => {
      if (move.pointerId !== pointerId) return;
      if (move.buttons === 0) finish();
      else drag(move);
    }, options);
    window.addEventListener("pointerup", (up) => {
      if (up.pointerId === pointerId) finish(up);
    }, options);
    window.addEventListener("pointercancel", (cancel) => {
      if (cancel.pointerId === pointerId) finish();
    }, options);
    window.addEventListener("blur", () => finish(), options);
  }

  const next = lit ? "dark" : "light";
  return (
    <div className="pull-cord" ref={stage} data-compact={compact} data-armed={armed}>
      <svg className="cord-drawing" width="88" height="260" viewBox="0 0 88 260" aria-hidden="true">
        <defs>
          <linearGradient id="cord-metal">
            <stop stopColor="var(--cord-edge)" />
            <stop offset=".36" stopColor="var(--cord-highlight)" />
            <stop offset=".72" stopColor="var(--cord-metal)" />
            <stop offset="1" stopColor="var(--cord-edge)" />
          </linearGradient>
        </defs>
        <rect x="32" y="-5" width="24" height="10" rx="3" fill="var(--color-panel)" stroke="var(--color-rule)" />
        <motion.path className="cord-link" d={shape} />
        <motion.path className="cord-beads" d={shape} />
        <motion.g className="cord-weight" style={{ transform: handle, originX: 0, originY: 0, transformBox: "view-box" }}>
          <circle className="cord-ready-glow" cx="0" cy="20" r="13" />
          <circle cx="0" cy="2.8" r="2.5" stroke="var(--cord-bead)" strokeWidth="1.35" fill="none" />
          <path d="M-2.6 6H2.6Q3 9 5 12C7.4 16 9.5 20.7 9.5 27.1C9.5 34.7 5.9 39 0 39S-9.5 34.7-9.5 27.1C-9.5 20.7-7.4 16-5 12Q-3 9-2.6 6Z" fill="url(#cord-metal)" />
          <path d="M-3 12C-5.4 17-6.4 24-5.6 28.4" stroke="#fff" strokeOpacity=".26" strokeWidth="1.15" strokeLinecap="round" fill="none" />
        </motion.g>
      </svg>
      <motion.div className="cord-strip" style={{ height: stripHeight }} onPointerDown={startPull} aria-hidden="true" />
      <motion.button
        className="cord-switch"
        type="button"
        role="switch"
        aria-label="Light theme"
        aria-checked={lit}
        aria-describedby="cord-instructions"
        title={`Pull for ${next} mode`}
        style={{ left: handleX, top: handleY }}
        onPointerDown={startPull}
        onKeyDown={(event) => {
          if (event.repeat && (event.key === "Enter" || event.key === " ")) event.preventDefault();
        }}
        onClick={(event) => {
          if (event.detail === 0 && !("pointerType" in event.nativeEvent && event.nativeEvent.pointerType)) tug();
        }}
      />
      <span className="sr-only" id="cord-instructions">Pull down and release, or press Enter or Space, to switch themes.</span>
      <motion.span aria-hidden="true" className="cord-release" style={{ left: handleX, top: handleY }}>Release</motion.span>
      {!used && <span className="cord-hint" aria-hidden="true">Pull for {next}<span /></span>}
    </div>
  );
}
