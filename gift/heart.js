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
  let heartBounds = {left: 0, top: 0};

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
        points.push({x, y, z: lower, column});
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
      rows.push({points, tape: Array.from(tape), offset: rowIndex * 7, speed: 1.1 + (rowIndex % 5) * .1, phase: rowIndex * .37});
    }
    modelCenterY = (minY + maxY) / 2;
    modelRadiusY = (maxY - minY) / 2;
  }
  buildHeart();

  const ENDEARMENTS = ["KC<3", "Oliweńcia", "słoneczko", "skarb", "kocham Cię", "Oliwusia", "razem."];
  const driftingWords = Array.from({length: 11}, (_, index) => ({
    x: random(), y: .07 + random() * .84,
    speed: 22 + random() * 18, size: 15 + random() * 8,
    text: ENDEARMENTS[index % ENDEARMENTS.length], opacity: .20 + random() * .17,
  }));
  const snowflakes = Array.from({length: 46}, () => ({
    x: random(), y: random(), phase: random() * Math.PI * 2,
    speed: 18 + random() * 24, drift: 8 + random() * 16,
    radius: 3 + random() * 5, opacity: .26 + random() * .35,
  }));
  const fallingHearts = Array.from({length: 12}, () => ({
    x: random(), y: random(), phase: random() * Math.PI * 2,
    speed: 24 + random() * 20, radius: 4 + random() * 5,
    opacity: .18 + random() * .20,
  }));
  const typingTimes = [];
  let typingTime = 1100;
  for (const letter of MESSAGE) {
    typingTime += letter === " " ? 65 : 75 + random() * 85;
    typingTimes.push(typingTime);
  }

  function resize() {
    const bounds = canvas.getBoundingClientRect();
    heartBounds = bounds;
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

  function paintSnowflake(x, y, radius, angle) {
    skyContext.beginPath();
    for (let arm = 0; arm < 6; arm++) {
      const direction = angle + arm * Math.PI / 3;
      const ux = Math.cos(direction);
      const uy = Math.sin(direction);
      skyContext.moveTo(x, y);
      skyContext.lineTo(x + ux * radius, y + uy * radius);
      for (const distance of [.48, .73]) {
        const bx = x + ux * radius * distance;
        const by = y + uy * radius * distance;
        for (const branch of [-1, 1]) {
          const twig = direction + branch * Math.PI / 3;
          skyContext.moveTo(bx, by);
          skyContext.lineTo(bx + Math.cos(twig) * radius * .26, by + Math.sin(twig) * radius * .26);
        }
      }
    }
    skyContext.stroke();
  }

  function paintSky(seconds) {
    skyContext.clearRect(0, 0, viewportWidth, viewportHeight);
    skyContext.textBaseline = "middle";
    skyContext.textAlign = "left";
    const wordCount = viewportWidth < 600 ? 7 : driftingWords.length;
    for (let index = 0; index < wordCount; index++) {
      const word = driftingWords[index];
      const x = modulo(word.x * (viewportWidth + 400) + seconds * word.speed, viewportWidth + 400) - 200;
      const y = word.y * viewportHeight;
      const size = word.size * (viewportWidth < 600 ? .8 : 1);
      skyContext.font = `500 ${size.toFixed(1)}px Consolas, monospace`;
      skyContext.fillStyle = `rgba(255, 164, 213, ${word.opacity})`;
      skyContext.fillText(word.text, x, y);
    }
    skyContext.lineCap = "round";
    const snowCount = viewportWidth < 600 ? 26 : snowflakes.length;
    for (let index = 0; index < snowCount; index++) {
      const flake = snowflakes[index];
      const x = flake.x * viewportWidth + Math.sin(seconds * .3 + flake.phase) * flake.drift;
      const y = modulo(flake.y * (viewportHeight + 40) + seconds * flake.speed, viewportHeight + 40) - 20;
      skyContext.strokeStyle = `rgba(255, 235, 248, ${flake.opacity})`;
      skyContext.lineWidth = flake.radius > 6 ? 1 : .8;
      paintSnowflake(x, y, flake.radius, flake.phase + seconds * .10);
    }
    const heartCount = viewportWidth < 600 ? 7 : fallingHearts.length;
    for (let index = 0; index < heartCount; index++) {
      const flake = fallingHearts[index];
      const x = flake.x * viewportWidth + Math.sin(seconds * .25 + flake.phase) * 10;
      const y = modulo(flake.y * (viewportHeight + 40) + seconds * flake.speed, viewportHeight + 40) - 20;
      const r = flake.radius;
      skyContext.beginPath();
      skyContext.moveTo(x, y - r * .12);
      skyContext.bezierCurveTo(x - r * .75, y - r, x - r * 1.4, y + r * .10, x, y + r);
      skyContext.bezierCurveTo(x + r * 1.4, y + r * .10, x + r * .75, y - r, x, y - r * .12);
      skyContext.closePath();
      skyContext.fillStyle = `rgba(255, 117, 184, ${flake.opacity * .45})`;
      skyContext.strokeStyle = `rgba(255, 152, 202, ${flake.opacity})`;
      skyContext.lineWidth = .9;
      skyContext.fill();
      skyContext.stroke();
    }
  }

  function rotation(seconds) {
    // Eight seconds front-on, a slow 36-second turn, eight seconds after returning.
    const progress = clamp((modulo(seconds, 52) - 8) / 36, 0, 1);
    return smoothstep(progress) * Math.PI * 2;
  }

  function flashStrength(seconds, x) {
    if (still) return 0;
    const cycle = modulo(seconds, 52);
    const left = Math.exp(-(((cycle - 4.8) / .32) ** 2)) * Math.exp(-(((x + .62) / .32) ** 2));
    const center = Math.exp(-(((cycle - 6.3) / .38) ** 2)) * Math.exp(-((x / .36) ** 2));
    return Math.max(left, center);
  }

  function hideBackgroundBehindHeart(items, cell, rowSpacing) {
    // Opaque silhouette for the background only: affectionate words, snow and
    // hearts pass BEHIND the transparent code shell rather than across its text.
    const scanlines = new Map();
    for (const item of items) {
      if (!scanlines.has(item.y)) scanlines.set(item.y, []);
      scanlines.get(item.y).push(item.x);
    }
    skyContext.save();
    skyContext.globalCompositeOperation = "destination-out";
    skyContext.fillStyle = "#000";
    for (const [y, positions] of scanlines) {
      positions.sort((a, b) => a - b);
      let start = positions[0];
      let end = start;
      const erase = () => skyContext.fillRect(heartBounds.left + start - cell * .6, heartBounds.top + y - rowSpacing * .55, end - start + cell * 1.2, rowSpacing * 1.1);
      for (let index = 1; index < positions.length; index++) {
        if (positions[index] - end > cell * 2.2) { erase(); start = positions[index]; }
        end = positions[index];
      }
      erase();
    }
    skyContext.restore();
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
    const rear = [];
    const screenCell = fontSize * .602;
    for (const row of rows) {
      const shift = Math.floor(seconds * row.speed);
      const textureTurn = Math.round(yaw / (Math.PI * 2) * row.tape.length);
      const visibleCells = new Map();
      const rearCells = new Map();
      for (const point of row.points) {
        for (const side of [-1, 1]) {
          const z = point.z * side;
          const x = point.x * cosY + z * sinY;
          const depth = -point.x * sinY + z * cosY;
          const cell = Math.round(x * scale / screenCell);
          const facing = clamp(side * cosY + point.x * sinY * .6, 0, 1);
          const character = row.tape[modulo(cell + row.offset + shift + textureTurn, row.tape.length)];
          const candidate = {
            point, character, depth, x: centerX + cell * screenCell,
            y: centerY - (point.y - modelCenterY) * scale,
            facing, phase: row.phase,
          };
          const previous = visibleCells.get(cell);
          if (!previous || previous.depth < depth) visibleCells.set(cell, candidate);
          const back = rearCells.get(cell);
          if (!back || back.depth > depth) rearCells.set(cell, {
            ...candidate,
            character: row.tape[modulo(cell + row.offset + shift - textureTurn + 37, row.tape.length)],
          });
        }
      }
      projected.push(...visibleCells.values());
      for (const [cell, back] of rearCells) {
        if (visibleCells.get(cell).depth - back.depth > .06) rear.push(back);
      }
    }
    if (intro > .2) hideBackgroundBehindHeart(projected, screenCell, rowHeight * scale);
    const turning = Math.abs(sinY);
    context.font = `400 ${(fontSize * .82).toFixed(2)}px "SFMono-Regular", Consolas, "Liberation Mono", monospace`;
    context.fillStyle = "#f56cbf";
    context.globalAlpha = (.025 + turning * .16) * intro;
    context.shadowColor = "#ed439d";
    context.shadowBlur = 2;
    for (const item of rear) context.fillText(item.character, item.x, item.y + fontSize * .20);
    context.shadowBlur = 0;
    projected.sort((a, b) => a.depth - b.depth);
    let lastWord = null;
    for (const item of projected) {
      const isWord = !/^\d$/.test(item.character);
      if (lastWord !== isWord) {
        context.font = `${isWord ? 700 : 500} ${fontSize.toFixed(2)}px "SFMono-Regular", Consolas, "Liberation Mono", monospace`;
        lastWord = isWord;
      }
      const flash = flashStrength(seconds, (item.x - centerX) / scale);
      const inner = 1 - clamp(Math.abs(item.x - centerX) / (modelRadiusX * scale), 0, 1);
      const hollow = 1 - turning * inner * .42;
      // Personal words keep their own pink, independent of digit shading.
      // No random white highlights: numbers are red; names and phrases are pink.
      context.fillStyle = isWord ? (flash > .2 ? "#ffb1e6" : "#ff91d9") : (flash > .2 ? "#ff6a7c" : "#ff344f");
      context.globalAlpha = isWord ? (.91 + item.facing * .09) * intro : Math.min(1, (.56 + item.facing * .32 + flash * .28) * hollow) * intro;
      context.shadowColor = isWord ? "#ff4cb4" : "#ff254b";
      context.shadowBlur = flash * 3;
      context.fillText(item.character, item.x, item.y);
    }
    context.shadowBlur = 0;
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
  window.addEventListener("scroll", () => { heartBounds = canvas.getBoundingClientRect(); }, {passive: true});
  resize();
  updateMessage();
  setReducedMotion(still);
})();
