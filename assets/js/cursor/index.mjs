// @ts-check
// @ts-nocheck

/**
 * Blood cursor animation.
 */

const CONFIG = {
  smoothFactor: 0.45, // How fast cursor chases mouse (0–1, higher = snappier)
  trailMaxLength: 80, // Max trail dots
  scrollPauseMs: 140, // Pause trail for this long after scrolling
  pulsePeriodMs: 1200, // Heartbeat pulse period
  pulseScale: 0.3, // How much pulse swells the cursor
  clickScale: 0.7, // How much a click swells the cursor
  hoverScale: 0.35, // How much hovering a link swells the cursor
  clickDecay: 0.88, // Click intensity decay per frame
  color: {
    glow: "rgba(140,10,5,0.5)",
    core: "rgba(200,20,10,0.85)",
    center: "rgba(255,80,40,0.9)",
    trailBase: [160, 10, 5], // RGB for trail (dark blood)
  },
  sizes: { glow: 10, core: 5, center: 2 }, // Base radii in px
};

const canvas = document.getElementById("blood-cursor");
if (!canvas) throw new Error("cursor.mjs: #blood-cursor element not found");

const ctx = canvas.getContext("2d");
const dpr = Math.min(window.devicePixelRatio || 1, 2);

// --- State ---
let rafId;
let W = 0;
let H = 0;
const mouse = { x: -9999, y: -9999 }; // Real mouse position
const cursor = { x: -9999, y: -9999 }; // Smoothed/chased position
let trail = [];
let isActive = false;
let clickIntensity = 0;
let isHoveringLink = false;
let scrollPauseUntil = 0;

// --- Bail out for reduced motion / touch devices ---
const motionQuery = matchMedia("(prefers-reduced-motion: reduce)");
const touchQuery = matchMedia("(pointer: coarse)");

function bailOut() {
  if (rafId) cancelAnimationFrame(rafId);
  document.removeEventListener("pointermove", onPointerMove);
  document.removeEventListener("pointerdown", onPointerDown);
  window.removeEventListener("scroll", onScroll);
  window.removeEventListener("resize", resize);
  ctx.clearRect(0, 0, W, H);
  canvas.style.display = "none";
  trail.length = 0;
  isActive = false;
}

if (motionQuery.matches || touchQuery.matches) {
  canvas.style.display = "none";
  throw new Error("cursor.mjs: disabled for reduced motion or coarse pointer");
}

// --- Helpers ---
function resize() {
  W = window.innerWidth;
  H = window.innerHeight;
  canvas.width = W * dpr;
  canvas.height = H * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

function drawTrailDot(x, y, alpha) {
  const size = Math.max(
    3,
    (1 - Math.abs(alpha - 0.4) * 1.5) * 12 * (1 + clickIntensity * 0.6),
  );
  const brightness = 0.4 + alpha * 0.6;
  const [r, g, b] = CONFIG.color.trailBase;

  ctx.fillStyle = `rgba(${Math.round(r * brightness)},${Math.round(g * brightness)},${Math.round(b * brightness)},${0.3 + alpha * 0.4})`;
  ctx.beginPath();
  ctx.arc(x, y, size, 0, Math.PI * 2);
  ctx.fill();
}

function drawCursorBlob(x, y, scale) {
  const layers = [
    { radius: CONFIG.sizes.glow, color: CONFIG.color.glow },
    { radius: CONFIG.sizes.core, color: CONFIG.color.core },
    { radius: CONFIG.sizes.center, color: CONFIG.color.center },
  ];
  for (const layer of layers) {
    ctx.fillStyle = layer.color;
    ctx.beginPath();
    ctx.arc(x, y, layer.radius * scale, 0, Math.PI * 2);
    ctx.fill();
  }
}

function getPulse(now) {
  const t = (now % CONFIG.pulsePeriodMs) / CONFIG.pulsePeriodMs;
  return (
    Math.exp(-(t ** 2) / 0.004) + 0.5 * Math.exp(-((t - 0.17) ** 2) / 0.006)
  );
}

function getTotalScale(now) {
  const pulseScale = CONFIG.pulseScale * getPulse(now);
  return (
    1 +
    pulseScale +
    clickIntensity * CONFIG.clickScale +
    (isHoveringLink ? CONFIG.hoverScale : 0)
  );
}

// --- Event listeners ---
resize();
window.addEventListener("resize", resize, { passive: true });

function onPointerMove(e) {
  mouse.x = e.clientX;
  mouse.y = e.clientY;
  if (!isActive) {
    cursor.x = mouse.x;
    cursor.y = mouse.y;
    isActive = true;
  }
  isHoveringLink = !!e.target.closest('a, button, [role="button"]');
}

function onPointerDown() {
  clickIntensity = 1;
}

function onScroll() {
  trail.length = 0;
  scrollPauseUntil = performance.now() + CONFIG.scrollPauseMs;
}

document.addEventListener("pointermove", onPointerMove, { passive: true });
document.addEventListener("pointerdown", onPointerDown);
window.addEventListener("scroll", onScroll, { passive: true });

canvas.style.display = "block";

// React to live changes in accessibility / pointer settings
function onMediaChange() {
  if (motionQuery.matches || touchQuery.matches) bailOut();
}
motionQuery.addEventListener("change", onMediaChange);
touchQuery.addEventListener("change", onMediaChange);

// --- Main animation loop ---
function loop(now) {
  ctx.clearRect(0, 0, W, H);
  if (!isActive) {
    rafId = requestAnimationFrame(loop);
    return;
  }

  // Smooth cursor toward mouse
  cursor.x += (mouse.x - cursor.x) * CONFIG.smoothFactor;
  cursor.y += (mouse.y - cursor.y) * CONFIG.smoothFactor;

  // Fade click intensity
  clickIntensity *= CONFIG.clickDecay;

  // Record trail (paused during scroll)
  if (now > scrollPauseUntil) {
    trail.push({ x: cursor.x, y: cursor.y });
    if (trail.length > CONFIG.trailMaxLength) trail.shift();
  }

  // Draw trail (no ctx.filter — blur() on a full-viewport canvas breaks
  // pointer-events compositing in some browsers)
  for (let i = 0; i < trail.length; i++) {
    const alpha = i / trail.length;
    drawTrailDot(trail[i].x, trail[i].y, alpha);
  }

  // Draw cursor blob
  drawCursorBlob(cursor.x, cursor.y, getTotalScale(now));

  rafId = requestAnimationFrame(loop);
}

rafId = requestAnimationFrame(loop);
