"use client";

import Image from "next/image";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { motion, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform, type MotionValue } from "motion/react";
import { useEffect, useRef, useState, type PointerEvent } from "react";
import type { TechnologyGroup } from "@/content/portfolio";

type OrbitalSkill = { id: string; name: string; group: string };

const rings = [
  { center: 30, width: 36, depth: 11, speed: 1 },
  { center: 50, width: 43, depth: 13, speed: -0.78 },
  { center: 70, width: 39, depth: 11, speed: 0.62 },
];

function SkillChip({ item, index, count, ring, rotation, active, ready, onSelect }: {
  item: OrbitalSkill;
  index: number;
  count: number;
  ring: (typeof rings)[number];
  rotation: MotionValue<number>;
  active: boolean;
  ready: boolean;
  onSelect: (item: OrbitalSkill) => void;
}) {
  const orbit = useTransform(rotation, (turn) => turn * ring.speed + index * 2 * Math.PI / count + 0.25);
  const left = useTransform(orbit, (angle) => `${50 + Math.cos(angle) * ring.width}%`);
  const top = useTransform(orbit, (angle) => `${ring.center + Math.sin(angle) * ring.depth}%`);
  const zIndex = useTransform(orbit, (angle) => Math.sin(angle) >= 0 ? 3 : 1);
  const scale = useTransform(orbit, (angle) => 0.95 + 0.05 * Math.sin(angle));

  return (
    <motion.button
      className="orbit-chip"
      type="button"
      aria-pressed={active}
      aria-controls="technology-detail"
      data-layout-ready={ready}
      style={ready ? { left, top, scale, zIndex } : undefined}
      onClick={() => onSelect(item)}
    >
      {item.name}
    </motion.button>
  );
}

export function SkillOrbits({ groups, still, active, onSelect }: {
  groups: readonly TechnologyGroup[];
  still: string | null;
  active: string;
  onSelect: (item: OrbitalSkill) => void;
}) {
  const stage = useRef<HTMLDivElement>(null);
  const grip = useRef<{ pointer: number; x: number; angle: number } | null>(null);
  const reduced = useReducedMotion();
  const [layoutReady, setLayoutReady] = useState(false);
  const drag = useMotionValue(0);
  const { scrollYProgress } = useScroll({ target: stage, offset: ["start end", "end start"] });
  const angle = useTransform(() => drag.get() + (reduced ? 0 : (scrollYProgress.get() - 0.5) * Math.PI));
  const rotation = useSpring(angle, { stiffness: 110, damping: 28 });
  const displayAngle = reduced ? drag : rotation;
  const portraitAngle = useTransform(displayAngle, (value) => Math.sin(value) * 24);
  const skills = groups.flatMap(({ id: group, technologies }) => technologies.map(({ id, name }) => ({ id, name, group })));

  useEffect(() => setLayoutReady(true), []);

  function grab(event: PointerEvent<HTMLDivElement>) {
    if (!event.isPrimary || event.button !== 0 || (event.target as HTMLElement).closest("button")) return;
    grip.current = { pointer: event.pointerId, x: event.clientX, angle: drag.get() };
    event.currentTarget.setPointerCapture(event.pointerId);
    event.currentTarget.dataset.dragging = "true";
  }

  function move(event: PointerEvent<HTMLDivElement>) {
    const start = grip.current;
    if (start?.pointer === event.pointerId) drag.set(start.angle + (event.clientX - start.x) / 92);
  }

  function release(event: PointerEvent<HTMLDivElement>) {
    if (grip.current?.pointer !== event.pointerId) return;
    grip.current = null;
    delete event.currentTarget.dataset.dragging;
  }

  return (
    <div className="orbit-widget" role="group" aria-label="Technology orbits">
      <div className="orbit-stage" ref={stage} onPointerDown={grab} onPointerMove={move} onLostPointerCapture={release}>
        {rings.map((ring, i) => {
          const items = skills.slice(Math.floor(i * skills.length / rings.length), Math.floor((i + 1) * skills.length / rings.length));
          return (
            <div key={ring.center}>
              <span className="orbit-track" aria-hidden="true" style={{ top: `${ring.center}%`, width: `${ring.width * 2}%`, height: `${ring.depth * 2}%` }} />
              {items.map((item, index) => (
                <SkillChip key={item.id} item={item} index={index} count={items.length} ring={ring} rotation={displayAngle} active={item.id === active} ready={layoutReady} onSelect={onSelect} />
              ))}
            </div>
          );
        })}
        {still && <motion.div className="orbit-portrait" aria-hidden="true" style={{ rotateY: reduced ? 0 : portraitAngle }}>
          <Image src={still} alt="" width={512} height={720} />
        </motion.div>}
      </div>
      <div className="orbit-controls">
        <button type="button" aria-label="Rotate skill orbits left" onClick={() => drag.set(drag.get() - Math.PI / 5)}><ChevronLeft size={19} aria-hidden="true" /></button>
        <p>Drag to rotate. Select a skill for details.</p>
        <button type="button" aria-label="Rotate skill orbits right" onClick={() => drag.set(drag.get() + Math.PI / 5)}><ChevronRight size={19} aria-hidden="true" /></button>
      </div>
    </div>
  );
}
