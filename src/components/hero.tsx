"use client";

import { ArrowDownRight, ChevronDown, Download, Pause, Play } from "lucide-react";
import { motion, useInView, useMotionValue, useScroll, useSpring, useTransform } from "motion/react";
import { useEffect, useRef, useState, useSyncExternalStore, type CSSProperties, type PointerEvent } from "react";
import { Character } from "@/components/character";
import type { CharacterMedia } from "@/content/media";
import { motionPreference, prefersStillness } from "@/content/theme";

type HeroProps = {
  name: string | null;
  roles: string[];
  subtitle: string;
  description: string;
  institution: string | undefined;
  character: CharacterMedia | null;
  resume: string | null;
};

const ease = [0.22, 1, 0.36, 1] as const;

function subscribeMotion(change: () => void) {
  const preference = window.matchMedia(motionPreference);
  preference.addEventListener("change", change);
  return () => preference.removeEventListener("change", change);
}

function Roles({ roles, visible, reduced }: { roles: string[]; visible: boolean; reduced: boolean }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const widestRole = roles.reduce((longest, role) => role.length > longest.length ? role : longest, "");

  useEffect(() => {
    if (reduced || paused || !visible || roles.length < 2) return;
    const timer = window.setInterval(() => {
      if (!document.hidden) setIndex((current) => (current + 1) % roles.length);
    }, 3200);
    return () => window.clearInterval(timer);
  }, [paused, reduced, roles.length, visible]);

  return (
    <span className="hero-roles">
      <span className="sr-only">{roles[0]}</span>
      <span className="hero-role-window" aria-hidden="true">
        <span className="hero-role-measure">{widestRole}</span>
        {reduced ? <span>{roles[0]}</span> : (
          <motion.span
            key={index}
            initial={index === 0 ? false : { opacity: 0.35, y: "58%" }}
            animate={{ opacity: 1, y: "0%" }}
            transition={{ duration: 0.42, ease }}
          >
            {roles[index]}
          </motion.span>
        )}
      </span>
      {!reduced && roles.length > 1 && (
        <button
          className="hero-role-pause"
          type="button"
          aria-label={paused ? "Resume rotating roles" : "Pause rotating roles"}
          title={paused ? "Resume rotating roles" : "Pause rotating roles"}
          onClick={() => setPaused(!paused)}
        >
          {paused ? <Play size={12} aria-hidden="true" /> : <Pause size={12} aria-hidden="true" />}
        </button>
      )}
    </span>
  );
}

function LocalTime() {
  const [time, setTime] = useState("");

  useEffect(() => {
    const format = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Colombo", hour: "2-digit", minute: "2-digit" });
    const update = () => setTime(format.format(new Date()));
    update();
    const timer = window.setInterval(update, 15_000);
    return () => window.clearInterval(timer);
  }, []);

  return <span className="hero-clock">{time && <time>{time}</time>} SLST</span>;
}

function ProjectBadge() {
  return (
    <a className="hero-badge" href="#projects" aria-label="Explore selected projects">
      <svg viewBox="0 0 120 120" aria-hidden="true">
        <defs>
          <path id="hero-badge-circle" d="M60 60m-47 0a47 47 0 1 1 94 0a47 47 0 1 1-94 0" />
        </defs>
        <text>
          <textPath href="#hero-badge-circle">BACKEND SYSTEMS · CLOUD · OPEN SOURCE · </textPath>
        </text>
      </svg>
      <span><ArrowDownRight size={18} aria-hidden="true" /></span>
    </a>
  );
}

export function Hero({ name, roles, subtitle, description, institution, character, resume }: HeroProps) {
  const section = useRef<HTMLElement>(null);
  const turn = useRef<HTMLDivElement>(null);
  const visible = useInView(section);
  const reduced = useSyncExternalStore(subscribeMotion, prefersStillness, () => false);
  const { scrollYProgress } = useScroll({ target: section, offset: ["start start", "end start"] });
  const cursorX = useMotionValue(0);
  const cursorY = useMotionValue(0);
  const pointerX = useSpring(cursorX, { stiffness: 66, damping: 20 });
  const pointerY = useSpring(cursorY, { stiffness: 66, damping: 20 });
  const nameDrift = useTransform(() => -110 * scrollYProgress.get() - 8 * pointerX.get());
  const textDrift = useTransform(scrollYProgress, [0, 1], [0, -46]);
  const videoDrift = useTransform(scrollYProgress, [0, 1], [0, 100]);
  const tiltY = useTransform(pointerX, [-1, 1], [-3, 3]);
  const tiltX = useTransform(pointerY, [-1, 1], [2, -2]);
  const firstName = (name?.trim().split(/\s+/)[0] || "Portfolio").toUpperCase();

  useEffect(() => {
    if (reduced || !turn.current) return;
    const subject = turn.current;
    const root = document.documentElement;
    let animation: Animation | null = null;
    const observer = new MutationObserver(() => {
      if (!visible || document.hidden) return;
      animation?.cancel();
      animation = subject.animate(
        [{ transform: "rotateY(0deg)" }, { transform: "rotateY(360deg)" }],
        { duration: 1350, easing: "cubic-bezier(.64,.08,.24,1)" },
      );
    });
    observer.observe(root, { attributeFilter: ["data-theme"] });
    return () => {
      observer.disconnect();
      animation?.cancel();
    };
  }, [reduced, visible]);

  function followPointer(event: PointerEvent<HTMLElement>) {
    if (reduced || event.pointerType !== "mouse") return;
    cursorX.set((event.clientX / window.innerWidth) * 2 - 1);
    cursorY.set((event.clientY / window.innerHeight) * 2 - 1);
  }

  return (
    <section
      className="hero"
      id="home"
      tabIndex={-1}
      ref={section}
      aria-labelledby="hero-title"
      onPointerMove={followPointer}
      onPointerLeave={() => { cursorX.set(0); cursorY.set(0); }}
    >
      <div className="hero-inner">
        <motion.div className="hero-intro hero-shift" style={{ y: reduced ? 0 : textDrift }}>
          <p className="hero-tag hero-enter">{subtitle}</p>
          <div className="hero-greeting hero-enter">
            <p><em>Hello, I’m</em></p>
            <Roles roles={roles} visible={visible} reduced={reduced} />
          </div>
        </motion.div>
        <motion.h1 className="hero-name hero-shift" id="hero-title" style={{ x: reduced ? 0 : nameDrift }}>
          <span className="sr-only">{name ?? "Engineering portfolio"}</span>
          <span className="hero-name-letters" aria-hidden="true">
            {Array.from(firstName, (letter, index) => (
              <span key={index}><b style={{ "--letter-order": index } as CSSProperties}>{letter}</b></span>
            ))}
          </span>
        </motion.h1>
        <ProjectBadge />
        <motion.div className="hero-copy hero-shift" style={{ y: reduced ? 0 : textDrift }}>
          <p className="hero-description hero-enter">{description}</p>
          <div className="hero-actions hero-enter">
            <a className="button button-primary" href="#projects">Explore projects</a>
            {resume && <a className="button button-secondary" href={resume} download>Download résumé <Download size={15} aria-hidden="true" /></a>}
          </div>
        </motion.div>
        {character && (
          <motion.div className="hero-figure hero-shift" style={{ y: reduced ? 0 : videoDrift }}>
            <div className="hero-character-turn" ref={turn}>
              <motion.div style={{ rotateX: reduced ? 0 : tiltX, rotateY: reduced ? 0 : tiltY }}>
                <Character media={character} name={name} />
              </motion.div>
            </div>
          </motion.div>
        )}
      </div>
      <div className="hero-footer">
        <a href="#about">
          <span className="hero-scroll-badge" aria-hidden="true"><ChevronDown size={18} /></span>
          Scroll to explore
        </a>
        <span className="hero-study">{institution}</span>
        <LocalTime />
      </div>
    </section>
  );
}
