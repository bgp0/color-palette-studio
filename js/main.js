"use strict";
/* HueForge — harmony-based palette generation, all client-side. */

const NAMES = [
  [15, "Coral"], [45, "Amber"], [75, "Chartreuse"], [105, "Leaf"], [145, "Emerald"],
  [175, "Teal"], [200, "Sky"], [225, "Azure"], [255, "Violet"], [285, "Orchid"],
  [315, "Magenta"], [345, "Rose"], [361, "Crimson"],
];

function hslToHex(h, s, l) {
  h = ((h % 360) + 360) % 360; s /= 100; l /= 100;
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = l - c / 2;
  let r, g, b;
  if (h < 60) [r, g, b] = [c, x, 0];
  else if (h < 120) [r, g, b] = [x, c, 0];
  else if (h < 180) [r, g, b] = [0, c, x];
  else if (h < 240) [r, g, b] = [0, x, c];
  else if (h < 300) [r, g, b] = [x, 0, c];
  else [r, g, b] = [c, 0, x];
  const to = (v) => Math.round((v + m) * 255).toString(16).padStart(2, "0");
  return `#${to(r)}${to(g)}${to(b)}`.toUpperCase();
}

function hexToRgb(hex) {
  return [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
}

/* WCAG 2.x relative luminance + contrast ratio. */
function luminance(hex) {
  const [r, g, b] = hexToRgb(hex).map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
function contrastRatio(a, b) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}
function colourName(h) {
  return (NAMES.find(([limit]) => h < limit) || NAMES[NAMES.length - 1])[1];
}

const rand = (min, max) => min + Math.random() * (max - min);

function harmonyHues(mode, base) {
  switch (mode) {
    case "analogous": return [base - 40, base - 20, base, base + 20, base + 40];
    case "complementary": return [base, base + 15, base + 180, base + 195, base + 165];
    case "triadic": return [base, base + 120, base + 240, base + 135, base + 255];
    case "monochrome": return [base, base, base, base, base];
    default: return Array.from({ length: 5 }, () => rand(0, 360));
  }
}

let state = { colours: [], locked: [false, false, false, false, false] };

function generate() {
  const mode = document.getElementById("harmony").value;
  const base = rand(0, 360);
  const hues = harmonyHues(mode, base);
  const lightness = mode === "monochrome" ? [22, 38, 54, 70, 86] : null;
  state.colours = hues.map((h, i) => {
    if (state.locked[i] && state.colours[i]) return state.colours[i];
    const s = Math.round(rand(52, 82));
    const l = lightness ? lightness[i] : Math.round(rand(38, 68));
    return { h: Math.round(((h % 360) + 360) % 360), s, l, hex: hslToHex(h, s, l) };
  });
  render();
}

function textOn(hex) {
  return contrastRatio(hex, "#FFFFFF") >= contrastRatio(hex, "#111111") ? "#FFFFFF" : "#111111";
}

function render() {
  const wrap = document.getElementById("palette");
  wrap.innerHTML = "";
  state.colours.forEach((c, i) => {
    const el = document.createElement("article");
    el.className = "swatch";
    el.style.background = c.hex;
    el.style.color = textOn(c.hex);
    el.title = "Click to copy " + c.hex;
    el.innerHTML = `<button class="lock" aria-pressed="${state.locked[i]}">${state.locked[i] ? "Locked" : "Lock"}</button>
      <div class="hex">${c.hex}</div>
      <div class="name">${colourName(c.h)} · hsl(${c.h}, ${c.s}%, ${c.l}%)</div>`;
    el.querySelector(".lock").addEventListener("click", (e) => {
      e.stopPropagation();
      state.locked[i] = !state.locked[i];
      render();
    });
    el.addEventListener("click", () => copy(c.hex, `${c.hex} copied to clipboard.`));
    wrap.appendChild(el);
  });

  document.getElementById("cssOut").textContent =
    ":root {\n" + state.colours.map((c, i) => `  --colour-${i + 1}: ${c.hex};`).join("\n") + "\n}";

  document.getElementById("contrast").innerHTML = state.colours.map((c) => {
    const onWhite = contrastRatio(c.hex, "#FFFFFF");
    const onBlack = contrastRatio(c.hex, "#111111");
    const best = Math.max(onWhite, onBlack);
    const label = onWhite >= onBlack ? "white text" : "black text";
    return `<div class="line"><span class="dot" style="background:${c.hex}"></span>
      <span>${c.hex} · best with ${label}</span>
      <span class="badge ${best >= 4.5 ? "pass" : "fail"}">${best.toFixed(2)}:1 ${best >= 4.5 ? "AA ✓" : "AA ✗"}</span></div>`;
  }).join("");
  renderSaved();
}

function toast(msg) {
  const t = document.getElementById("toast");
  t.textContent = msg;
  clearTimeout(toast._timer);
  toast._timer = setTimeout(() => (t.textContent = ""), 2600);
}

async function copy(text, msg) {
  try {
    await navigator.clipboard.writeText(text);
    toast(msg);
  } catch {
    toast("Clipboard unavailable in this browser — copy it manually: " + text);
  }
}

const STORE_KEY = "hueforge-palettes";
function loadSaved() {
  try { return JSON.parse(localStorage.getItem(STORE_KEY)) || []; } catch { return []; }
}
function renderSaved() {
  const saved = loadSaved();
  const wrap = document.getElementById("saved");
  if (!saved.length) {
    wrap.innerHTML = '<p class="empty">No saved palettes yet — generate one you like and press “Save palette”.</p>';
    return;
  }
  wrap.innerHTML = "";
  saved.forEach((palette) => {
    const btn = document.createElement("button");
    btn.className = "item";
    btn.title = palette.map((c) => c.hex).join("  ");
    btn.innerHTML = palette.map((c) => `<span style="background:${c.hex}"></span>`).join("");
    btn.addEventListener("click", () => {
      state.colours = palette;
      state.locked = [false, false, false, false, false];
      render();
      toast("Saved palette loaded.");
    });
    wrap.appendChild(btn);
  });
}

document.getElementById("generate").addEventListener("click", generate);
document.getElementById("harmony").addEventListener("change", generate);
document.getElementById("save").addEventListener("click", () => {
  const saved = loadSaved();
  saved.unshift(state.colours);
  localStorage.setItem(STORE_KEY, JSON.stringify(saved.slice(0, 12)));
  renderSaved();
  toast("Palette saved in this browser.");
});
document.getElementById("copyCss").addEventListener("click", () =>
  copy(document.getElementById("cssOut").textContent, "CSS variables copied."));
document.getElementById("downloadJson").addEventListener("click", () => {
  const blob = new Blob([JSON.stringify({ palette: state.colours }, null, 2)], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "hueforge-palette.json";
  a.click();
  URL.revokeObjectURL(a.href);
});
document.addEventListener("keydown", (e) => {
  if (e.code === "Space" && !/INPUT|SELECT|TEXTAREA|BUTTON/.test(document.activeElement.tagName)) {
    e.preventDefault();
    generate();
  }
});

/* Deterministic starter palette so first paint always looks composed. */
state.colours = [
  { h: 222, s: 64, l: 32 }, { h: 199, s: 72, l: 46 }, { h: 168, s: 62, l: 42 },
  { h: 42, s: 88, l: 58 }, { h: 12, s: 76, l: 58 },
].map((c) => ({ ...c, hex: hslToHex(c.h, c.s, c.l) }));
render();
