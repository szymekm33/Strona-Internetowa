(() => {
  "use strict";

  const MESSAGE = "see you soon here my darling ;)";
  const WORDS = ["Oliwusia", "Szymek", "razem.", "kocham Cię", "nasza wspólna przestrzeń"];
  const canvas = document.getElementById("heart");
  const sky = document.getElementById("sky");
  const context = canvas.getContext("2d");
  const skyContext = sky.getContext("2d");
  const typed = document.getElementById("typed");
  const root = document.documentElement;
  const preference = matchMedia("(prefers-reduced-motion: reduce)");
  if (!context || !skyContext) return;
  root.classList.add("has-canvas");

  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
  const smoothstep = (value) => value * value * (3 - 2 * value);
  const modulo = (value, length) => ((value % length) + length) % length;
  let seed = 72406;
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }

  const rows = [];
  const cellWidth = .036;
  const rowHeight = .064;
  let modelCenterY = 0;
  let modelRadiusX = 1;
  let modelRadiusY = 1;
  let width = 0;
  let height = 0;
  let viewportWidth = 0;
  let viewportHeight = 0;
  let elapsed = 0;
  let previousFrame = 0;
  let lastPaint = -Infinity;
  let frame = 0;
  let still = preference.matches;
  let typedCount = -1;
  let messageComplete = still;
  let touchPulse = 0;

  // Each horizontal tape is an unbroken numeric stream with occasional personal words.
  // The two surfaces share the same geometry and become equally bright when facing us.
  function surface(x, y, z) {
    const base = x * x + 2.25 * z * z + y * y - 1;
    return base ** 3 - x * x * y ** 3 - .1125 * z * z * y ** 3;
  }

  function buildHeart() {
    let minY = Infinity;
    let maxY = -Infinity;
    modelRadiusX = 0;
    for (let y = -1.08, rowIndex = 0; y <= 1.56; y += rowHeight, rowIndex++) {
      const points = [];
      for (let x = -1.35, column = 0; x <= 1.35; x += cellWidth, column++) {
        if (surface(x, y, 0) > 0) continue;
        let lower = 0;
        let upper = .85;
        for (let iteration = 0; iteration < 16; iteration++) {
          const middle = (lower + upper) / 2;
          if (surface(x, y, middle) > 0) upper = middle;
          else lower = middle;
        }
        points.push({x, y, z: lower, column, highlight: random() > .955});
        minY = Math.min(minY, y);
        maxY = Math.max(maxY, y);
        modelRadiusX = Math.max(modelRadiusX, Math.hypot(x, lower));
      }
      if (!points.length) continue;
      const words = WORDS.map((_, index) => WORDS[(index + rowIndex) % WORDS.length]);
      const tape = words.map(word => {
        const digits = Array.from({length: 16 + Math.floor(random() * 15)}, () => Math.floor(random() * 10)).join("");
        return digits + word.replace(/\s/g, "");
      }).join("");
      rows.push({points, tape: Array.from(tape), offset: rowIndex * 7, speed: 2.1 + (rowIndex % 5) * .14, phase: rowIndex * .37});
    }
    modelCenterY = (minY + maxY) / 2;
    modelRadiusY = (maxY - minY) / 2;
  }
  buildHeart();

  const letterPool = Array.from("OliwusiaSzymekrazem♡");
  const letters = Array.from({length: 58}, (_, index) => ({
    x: random(), y: random(), phase: random() * Math.PI * 2,
    speed: 4 + random() * 10, drift: 12 + random() * 30,
    size: index % 9 === 0 ? 14 + random() * 4 : 9 + random() * 5,
    text: letterPool[Math.floor(random() * letterPool.length)],
    opacity: .14 + random() * .24,
  }));
  const snowflakes = Array.from({length: 44}, () => ({
    x: random(), y: random(), phase: random() * Math.PI * 2,
    speed: 20 + random() * 29, drift: 8 + random() * 18,
    size: 4.2 + random() * 2.6, opacity: .16 + random() * .24,
    lines: [String(Math.floor(random() * 10)), String(Math.floor(random() * 1000)).padStart(3, "0"), String(Math.floor(random() * 10))],
  }));
  const typingTimes = [];
  let typingTime = 1100;
  for (const letter of MESSAGE) {
    typingTime += letter === " " ? 65 : 75 + random() * 85;
    typingTimes.push(typingTime);
  }

  function resize() {
    const bounds = canvas.getBoundingClientRect();
    width = Math.max(1, bounds.width);
    height = Math.max(1, bounds.height);
    viewportWidth = window.innerWidth;
    viewportHeight = window.innerHeight;
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    sky.width = Math.round(viewportWidth * ratio);
    sky.height = Math.round(viewportHeight * ratio);
    skyContext.setTransform(ratio, 0, 0, ratio, 0, 0);
    paint(still ? 2000 : elapsed);
  }

  function paintSky(seconds) {
    skyContext.clearRect(0, 0, viewportWidth, viewportHeight);
    skyContext.textBaseline = "middle";
    for (const letter of letters) {
      const x = modulo(letter.x * (viewportWidth + 180) + seconds * letter.speed + Math.sin(seconds * .3 + letter.phase) * letter.drift, viewportWidth + 180) - 90;
      const y = modulo(letter.y * (viewportHeight + 80) - seconds * letter.speed * .42, viewportHeight + 80) - 40;
      skyContext.font = `${letter.size.toFixed(1)}px Consolas, monospace`;
      skyContext.fillStyle = `rgba(255, 164, 205, ${letter.opacity})`;
      skyContext.fillText(letter.text, x, y);
    }
    // Numeric snow crystals: one digit above, three in the middle, one below.
    // Their vertical motion is always downward, independent of the drifting letters.
    skyContext.textAlign = "center";
    const count = viewportWidth < 600 ? 22 : snowflakes.length;
    for (let index = 0; index < count; index++) {
      const flake = snowflakes[index];
      const x = flake.x * viewportWidth + Math.sin(seconds * .45 + flake.phase) * flake.drift;
      const y = modulo(flake.y * (viewportHeight + 60) + seconds * flake.speed, viewportHeight + 60) - 30;
      skyContext.font = `${flake.size.toFixed(1)}px Consolas, monospace`;
      skyContext.fillStyle = `rgba(255, 228, 241, ${flake.opacity})`;
      for (let line = 0; line < flake.lines.length; line++) {
        skyContext.fillText(flake.lines[line], x, y + (line - 1) * flake.size * .95);
      }
    }
    skyContext.textAlign = "start";
  }

  function rotation(seconds) {
    // Five seconds front-on, a complete eased 360° turn, then three seconds front-on.
    const progress = clamp((modulo(seconds, 24) - 5) / 16, 0, 1);
    return smoothstep(progress) * Math.PI * 2;
  }

  function paint(time) {
    const seconds = still ? 0 : time / 1000;
    paintSky(seconds);
    context.clearRect(0, 0, width, height);
    const intro = still ? 1 : smoothstep(clamp(time / 1300, 0, 1));
    const beatPhase = modulo(seconds, 2.4) / 2.4;
    const beat = still ? 0 : Math.exp(-(((beatPhase - .16) / .07) ** 2)) * .018 + Math.exp(-(((beatPhase - .31) / .09) ** 2)) * .009;
    const yaw = rotation(seconds);
    const cosY = Math.cos(yaw);
    const sinY = Math.sin(yaw);
    // Fit the envelope of EVERY rotation, including type, heartbeat and the top lobes.
    // Orthographic projection keeps the size steady throughout a full turn.
    const padding = Math.max(12, Math.min(width, height) * .025);
    const scale = Math.min(
      (width - 2 * padding) / (2 * modelRadiusX + .06),
      (height - 2 * padding) / (2 * modelRadiusY + .10),
    ) / 1.055 * (.94 + intro * .06) * (1 + beat + touchPulse * .018);
    const centerX = width / 2;
    const centerY = height / 2;
    const fontSize = scale * cellWidth / .602;
    context.font = `500 ${fontSize.toFixed(2)}px "SFMono-Regular", Consolas, "Liberation Mono", monospace`;
    // Project positions only: every glyph is a screen-facing billboard.
    // Never rotate, skew, mirror or narrow the actual letter shapes.
    context.textAlign = "center";
    context.textBaseline = "middle";
    const projected = [];
    const screenCell = fontSize * .602;
    for (const row of rows) {
      const shift = Math.floor(seconds * row.speed);
      const textureTurn = Math.round(yaw / (Math.PI * 2) * row.tape.length);
      const visibleCells = new Map();
      for (const point of row.points) {
        for (const side of [-1, 1]) {
          const z = point.z * side;
          const x = point.x * cosY + z * sinY;
          const depth = -point.x * sinY + z * cosY;
          const cell = Math.round(x * scale / screenCell);
          const previous = visibleCells.get(cell);
          // One front-facing glyph per screen cell: the back and compressed edges
          // cannot overprint the visible letters, even when the heart is side-on.
          if (previous && previous.depth >= depth) continue;
          const facing = clamp(side * cosY + point.x * sinY * .6, 0, 1);
          const character = row.tape[modulo(cell + row.offset + shift + textureTurn, row.tape.length)];
          visibleCells.set(cell, {
            point, character, depth, x: centerX + cell * screenCell,
            y: centerY - (point.y - modelCenterY) * scale,
            facing, phase: row.phase,
          });
        }
      }
      projected.push(...visibleCells.values());
    }
    projected.sort((a, b) => a.depth - b.depth);
    for (const item of projected) {
      const shimmer = .94 + Math.sin(seconds * 1.1 + item.phase) * .06;
      const hue = 342 + (item.point.y - modelCenterY) * 17 + Math.sin(seconds * .4 + item.phase) * 5;
      const lightness = 56 + item.facing * 7 + Math.sin(item.phase + seconds * .7) * 3;
      context.globalAlpha = (.32 + item.facing * .68) * shimmer * intro;
      context.fillStyle = item.point.highlight && item.facing > .6 ? "#ffe2ee" : `hsl(${hue.toFixed(0)} 100% ${lightness.toFixed(0)}%)`;
      context.fillText(item.character, item.x, item.y);
    }
    context.globalAlpha = 1;
    // Only ambient light below the heart; no mirrored glyphs or artificial floor.
    root.style.setProperty("--heart-glow", String(.67 + beat * 14 + touchPulse * .15));
  }

  function updateMessage() {
    const count = still || messageComplete ? MESSAGE.length : typingTimes.filter(time => elapsed >= time).length;
    if (count === MESSAGE.length) messageComplete = true;
    if (count === typedCount) return;
    typedCount = count;
    typed.textContent = MESSAGE.slice(0, count);
    root.classList.toggle("is-typing", count < MESSAGE.length);
  }

  function animate(now) {
    frame = 0;
    if (document.hidden || still) return;
    const delta = previousFrame ? Math.min(now - previousFrame, 100) : 0;
    previousFrame = now;
    elapsed += delta;
    if (now - lastPaint >= 1000 / 30) {
      lastPaint = now;
      touchPulse *= .91;
      paint(elapsed);
      updateMessage();
    }
    frame = requestAnimationFrame(animate);
  }

  function start() {
    if (frame || still || document.hidden) return;
    previousFrame = 0;
    frame = requestAnimationFrame(animate);
  }

  function setReducedMotion(value) {
    still = value;
    root.classList.toggle("is-still", still);
    cancelAnimationFrame(frame);
    frame = 0;
    if (still) { paint(2000); updateMessage(); }
    else start();
  }

  canvas.addEventListener("pointerdown", () => { if (!still) touchPulse = 1; }, {passive: true});
  preference.addEventListener("change", event => setReducedMotion(event.matches));
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) { cancelAnimationFrame(frame); frame = 0; }
    else start();
  });
  window.addEventListener("pagehide", () => { cancelAnimationFrame(frame); frame = 0; });
  window.addEventListener("pageshow", start);
  new ResizeObserver(resize).observe(canvas.parentElement);
  window.addEventListener("resize", resize, {passive: true});
  resize();
  updateMessage();
  setReducedMotion(still);
})();
