import { flushSync } from "react-dom";

const MASK_STYLE_PREFIX = "ink-transition-mask-style-";
const FULL_MASK_SIZE = 300; // vmax units, image side at the end of the reveal
const TILE_SIZE = 640; // SVG viewBox units

function mulberry32(seed) {
  let state = seed | 0;
  return function next() {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function circle(cx, cy, r) {
  return `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${r.toFixed(1)}"/>`;
}

export function buildInkMask({
  shapeSeed = 1,
  noiseSeed = 1,
  roughness = 110,
  frequency = 0.017,
  octaves = 3,
  droplets = 26,
} = {}) {
  const rand = mulberry32(shapeSeed);
  const center = TILE_SIZE / 2;
  const body = [];

  body.push(circle(center, center, 196 + rand() * 26));

  const lobes = 8;
  for (let i = 0; i < lobes; i++) {
    const angle = (i / lobes) * Math.PI * 2 + (rand() - 0.5) * 0.92;
    const distance = 112 + rand() * 76;
    const radius = 48 + rand() * 52;
    body.push(
      circle(
        center + Math.cos(angle) * distance,
        center + Math.sin(angle) * distance,
        radius,
      ),
    );
  }

  for (let i = 0; i < 4; i++) {
    const angle = rand() * Math.PI * 2;
    const distance = 28 + rand() * 62;
    body.push(
      circle(
        center + Math.cos(angle) * distance,
        center + Math.sin(angle) * distance,
        30 + rand() * 28,
      ),
    );
  }

  for (let i = 0; i < droplets; i++) {
    const angle = rand() * Math.PI * 2;
    const distance = 172 + Math.pow(rand(), 1.3) * 105;
    const radius = 1.5 + Math.pow(rand(), 2.05) * 11.5;
    body.push(
      circle(
        center + Math.cos(angle) * distance,
        center + Math.sin(angle) * distance,
        radius,
      ),
    );
  }

  const tendrils = 5;
  for (let i = 0; i < tendrils; i++) {
    const angle = rand() * Math.PI * 2;
    const distance = 128 + rand() * 92;
    const rx = 42 + rand() * 46;
    const ry = 7 + rand() * 8.5;
    const degrees = ((angle * 180) / Math.PI + rand() * 40 - 20).toFixed(1);
    const cx = (center + Math.cos(angle) * distance).toFixed(1);
    const cy = (center + Math.sin(angle) * distance).toFixed(1);
    body.push(
      `<ellipse cx="${cx}" cy="${cy}" rx="${rx.toFixed(1)}" ry="${ry.toFixed(1)}" transform="rotate(${degrees} ${cx} ${cy})"/>`,
    );
  }

  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${TILE_SIZE} ${TILE_SIZE}">` +
    `<defs>` +
    `<filter id="ink" x="-25%" y="-25%" width="150%" height="150%" color-interpolation-filters="sRGB">` +
    `<feTurbulence type="fractalNoise" baseFrequency="${frequency}" numOctaves="${octaves}" seed="${noiseSeed}" result="noise"/>` +
    `<feDisplacementMap in="SourceGraphic" in2="noise" scale="${roughness}" xChannelSelector="R" yChannelSelector="G"/>` +
    `</filter>` +
    `</defs>` +
    `<g fill="#000" filter="url(#ink)">${body.join("")}</g>` +
    `</svg>`;

  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

function maskStyleContent(maskUrl) {
  return (
    `::view-transition-new(root){` +
    `mask-image:url("${maskUrl}");` +
    `-webkit-mask-image:url("${maskUrl}");` +
    `mask-repeat:no-repeat;` +
    `-webkit-mask-repeat:no-repeat;` +
    `}`
  );
}

function writeMaskStyle(styleElement, maskUrl) {
  styleElement.textContent = maskStyleContent(maskUrl);
}

function createMaskStyleElement() {
  const styleElement = document.createElement("style");
  styleElement.id = `${MASK_STYLE_PREFIX}${(Math.random() * 0xffffffff) | 0}`;
  document.head.appendChild(styleElement);
  return styleElement;
}

let activeTransition = null;

function skipActiveTransition() {
  if (!activeTransition) return;
  try {
    activeTransition.skipTransition();
  } catch {
    // Transition already finished; nothing to clean up.
  }
  activeTransition = null;
}

const prefersReducedMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Reveals the next theme through an expanding ink-splash mask that grows from
 * the toggle button's position. Falls back to an instant switch when the
 * View Transitions API is unavailable or the user prefers reduced motion.
 *
 * @param {number} originX viewport x of the splash origin (button center)
 * @param {number} originY viewport y of the splash origin (button center)
 * @param {() => void} applyTheme mutates the theme (state + data attribute)
 * @param {object} [options]
 * @param {number} [options.duration=1100] ms
 * @param {number} [options.roughness=110] feDisplacementMap scale (edge raggedness)
 * @param {number} [options.droplets=26] number of splatter droplets around the rim
 * @param {boolean} [options.wobble=true] morph the turbulence seed while spreading
 */
export function startInkTransition(originX, originY, applyTheme, options = {}) {
  const { duration = 1100, roughness = 110, droplets = 26, wobble = true } =
    options;

  if (
    typeof document === "undefined" ||
    typeof document.startViewTransition !== "function" ||
    prefersReducedMotion()
  ) {
    applyTheme();
    return null;
  }

  skipActiveTransition();

  const shapeSeed = (Math.random() * 0x7fffffff) | 0;
  const noiseSeed = (Math.random() * 0x7fffffff) | 0;
  const maskAt = (seed) =>
    buildInkMask({ shapeSeed, noiseSeed: seed, roughness, droplets });

  const styleElement = createMaskStyleElement();
  writeMaskStyle(styleElement, maskAt(noiseSeed));

  let wobbleFrame = 0;
  let lastWobble = 0;
  let wobbleSeed = noiseSeed;

  const transition = document.startViewTransition(() => {
    flushSync(() => {
      applyTheme();
    });
  });

  activeTransition = transition;

  const keyframes = [
    {
      maskSize: "0px 0px",
      maskPosition: `${originX}px ${originY}px`,
      WebkitMaskSize: "0px 0px",
      WebkitMaskPosition: `${originX}px ${originY}px`,
    },
    {
      maskSize: `${FULL_MASK_SIZE}vmax ${FULL_MASK_SIZE}vmax`,
      maskPosition: `calc(${originX}px - ${FULL_MASK_SIZE / 2}vmax) calc(${originY}px - ${FULL_MASK_SIZE / 2}vmax)`,
      WebkitMaskSize: `${FULL_MASK_SIZE}vmax ${FULL_MASK_SIZE}vmax`,
      WebkitMaskPosition: `calc(${originX}px - ${FULL_MASK_SIZE / 2}vmax) calc(${originY}px - ${FULL_MASK_SIZE / 2}vmax)`,
    },
  ];

  let animation = null;
  transition.ready.then(
    () => {
      if (activeTransition !== transition) return;
      try {
        animation = document.documentElement.animate(keyframes, {
          duration,
          easing: "cubic-bezier(0.65, 0, 0.35, 1)",
          fill: "forwards",
          pseudoElement: "::view-transition-new(root)",
        });
        animation.finished.then(cleanup, cleanup);
      } catch {
        animation = null;
      }
    },
    () => {},
  );

  const cleanup = () => {
    if (wobbleFrame) cancelAnimationFrame(wobbleFrame);
    wobbleFrame = 0;
    styleElement.remove();
    if (animation) {
      try {
        animation.cancel();
      } catch {
        // Animation already finished.
      }
    }
    if (activeTransition === transition) activeTransition = null;
  };

  const step = (now) => {
    if (activeTransition !== transition) return;
    if (wobble && animation && now - lastWobble >= 95) {
      lastWobble = now;
      wobbleSeed = (wobbleSeed * 1664525 + 1013904223) | 0;
      writeMaskStyle(styleElement, maskAt(wobbleSeed & 0x7fffffff));
    }
    wobbleFrame = requestAnimationFrame(step);
  };

  if (wobble) {
    wobbleFrame = requestAnimationFrame(step);
  }

  transition.finished.then(cleanup, cleanup);

  return transition;
}
