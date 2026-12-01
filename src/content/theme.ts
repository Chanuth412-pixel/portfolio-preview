export const themeStorageKey = "portfolio-theme";
export const motionPreference = "(prefers-reduced-motion: reduce)";

export const themeBootstrap = `try{if(localStorage.getItem(${JSON.stringify(themeStorageKey)})==="light")document.documentElement.dataset.theme="light"}catch{}`;

export const prefersStillness = () => window.matchMedia(motionPreference).matches;
