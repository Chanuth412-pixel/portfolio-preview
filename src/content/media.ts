import { existsSync } from "node:fs";
import { join } from "node:path";

const assetFiles = {
  "hero-entrance.webm": ["character/hero-entrance.webm"],
  "hero-idle.webm": ["character/hero-idle.webm"],
  "hero-entrance-packed.mp4": ["character/hero-entrance-packed.mp4"],
  "hero-idle-packed.mp4": ["character/hero-idle-packed.mp4"],
  "hero-entrance-poster.webp": ["character/hero-entrance-poster.webp"],
  "hero-idle-poster.webp": ["character/hero-idle-poster.webp"],
  "hero-orbit.webp": ["character/hero-orbit.webp"],
  "portrait.webp": ["character/portrait.webp"],
  "portrait.jpg": ["character/portrait.jpg"],
  "resume.pdf": ["resume.pdf"],
} as const;

type AssetName = keyof typeof assetFiles;

export type CharacterMedia = {
  poster: string | null;
  still: string | null;
  entrance: { alpha: string | null; packed: string | null };
  entranceSpeed: number;
  idle: { alpha: string | null; packed: string | null };
};

function mediaUrl(name: AssetName) {
  const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
  const file = assetFiles[name].find((candidate) => existsSync(join(process.cwd(), "public", candidate)));
  return file ? `${basePath}/${file}` : null;
}

export function getPortfolioMedia(): { character: CharacterMedia | null; orbitPortrait: string | null; portrait: string | null; resume: string | null } {
  const still = mediaUrl("hero-idle-poster.webp");
  const entrance = { alpha: mediaUrl("hero-entrance.webm"), packed: mediaUrl("hero-entrance-packed.mp4") };
  const poster = mediaUrl("hero-entrance-poster.webp");
  return {
    character: entrance.alpha || entrance.packed || still || poster ? {
      still,
      poster,
      entrance,
      entranceSpeed: 1.25,
      idle: { alpha: mediaUrl("hero-idle.webm"), packed: mediaUrl("hero-idle-packed.mp4") },
    } : null,
    orbitPortrait: mediaUrl("hero-orbit.webp") ?? still,
    portrait: mediaUrl("portrait.webp") ?? mediaUrl("portrait.jpg"),
    resume: mediaUrl("resume.pdf"),
  };
}
