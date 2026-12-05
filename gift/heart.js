(() => {
  "use strict";

  const MESSAGES = ["see you soon here my darling ;)", "love u my little princess Olivia hihi"];
  const WORDS = ["Oliwusia", "Szymek", "razem.", "kocham Cię", "nasza wspólna przestrzeń", "KC<3", "Oliweńcia", "słoneczko", "skarb"];
  const canvas = document.getElementById("heart");
  const sky = document.getElementById("sky");
  const context = canvas.getContext("2d");
  const skyContext = sky.getContext("2d");
  const typed = document.getElementById("typed");
  const typedTail = document.getElementById("typed-tail");
  const messageHeading = typed.closest("h1");
  const messageInk = typed.closest(".message-ink");
  const scene = canvas.parentElement;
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
  let lastMessageText = null;
  let lastMessageIndex = -1;
  let heartBounds = {left: 0, top: 0};
  let textBounds = [];
  let textBoundsDirty = true;
  let touchPulse = 0;
  let lastPhysicsAt = 0;
  const pointer = {x: 0, y: 0, active: false};
  const sparks = [];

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
        // Stable scattered origins, without consuming the stream's random seed.
        const noise = value => modulo(Math.sin(value) * 43758.5453, 1);
        points.push({x, y, z: lower, column, highlight: random() > .955,
          originX: noise(rowIndex * 127.1 + column * 311.7),
          originY: noise(rowIndex * 269.5 + column * 183.3),
        });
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

  const snowflakes = Array.from({length: 46}, () => ({
    offsetX: 0, offsetY: 0, vx: 0, vy: 0,
    x: random(), y: random(), phase: random() * Math.PI * 2,
    speed: 18 + random() * 24, drift: 8 + random() * 16,
    radius: 3 + random() * 5, opacity: .26 + random() * .35,
  }));
  const fallingHearts = Array.from({length: 12}, () => ({
    offsetX: 0, offsetY: 0, vx: 0, vy: 0,
    x: random(), y: random(), phase: random() * Math.PI * 2,
    speed: 24 + random() * 20, radius: 4 + random() * 5,
    opacity: .18 + random() * .20,
  }));
  const messagePlans = MESSAGES.map(text => {
    const letters = Array.from(text);
    let duration = 0;
    const times = letters.map(letter => {
      duration += letter === " " ? 65 : 75 + random() * 65;
      return duration;
    });
    const holdEnd = duration + 3000;
    const eraseEnd = holdEnd + letters.length * 42;
    return {letters, times, typingEnd: duration, holdEnd, eraseEnd, duration: eraseEnd + 600};
  });
  const messageCycleDuration = messagePlans.reduce((total, plan) => total + plan.duration, 0);

  function messageStateAt(time) {
    if (still) return {index: 0, text: MESSAGES[0], phase: "hold"};
    if (time < 1100) return {index: 0, text: "", phase: "waiting"};
    let position = modulo(time - 1100, messageCycleDuration);
    for (let index = 0; index < messagePlans.length; index++) {
      const plan = messagePlans[index];
      if (position >= plan.duration) { position -= plan.duration; continue; }
      if (position < plan.typingEnd) {
        const count = plan.times.filter(at => position >= at).length;
        return {index, text: plan.letters.slice(0, count).join(""), phase: "typing"};
      }
      if (position < plan.holdEnd) return {index, text: MESSAGES[index], phase: "hold"};
      if (position < plan.eraseEnd) {
        const count = Math.max(0, plan.letters.length - Math.floor((position - plan.holdEnd) / 42));
        return {index, text: plan.letters.slice(0, count).join(""), phase: "deleting"};
      }
      return {index, text: "", phase: "waiting"};
    }
    return {index: 0, text: "", phase: "waiting"};
  }

  function resize() {
    const bounds = canvas.getBoundingClientRect();
    heartBounds = bounds;
    textBoundsDirty = true;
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
    skyContext.lineCap = "round";
    const snowCount = viewportWidth < 600 ? 26 : snowflakes.length;
    for (let index = 0; index < snowCount; index++) {
      const flake = snowflakes[index];
      const {x, y} = particlePosition(flake, seconds);
      skyContext.strokeStyle = `rgba(255, 235, 248, ${flake.opacity})`;
      skyContext.lineWidth = flake.radius > 6 ? 1 : .8;
      paintSnowflake(x, y, flake.radius, flake.phase + seconds * .10);
    }
    const heartCount = viewportWidth < 600 ? 7 : fallingHearts.length;
    for (let index = 0; index < heartCount; index++) {
      const flake = fallingHearts[index];
      const {x, y} = particlePosition(flake, seconds);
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
    for (const spark of sparks) {
      const opacity = Math.max(0, 1 - spark.age / spark.life) * .75;
      skyContext.strokeStyle = `rgba(255, 193, 224, ${opacity})`;
      skyContext.lineWidth = .9;
      if (spark.heart) {
        skyContext.font = "14px Consolas, monospace";
        skyContext.fillStyle = `rgba(255, 148, 204, ${opacity})`;
        skyContext.fillText("♡", spark.x - 4, spark.y + 4);
      } else paintSnowflake(spark.x, spark.y, 3.5, spark.age);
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

  function particlePosition(particle, seconds) {
    return {
      x: particle.x * viewportWidth + Math.sin(seconds * .3 + particle.phase) * (particle.drift || 10) + particle.offsetX,
      y: modulo(particle.y * (viewportHeight + 40) + seconds * particle.speed, viewportHeight + 40) - 20 + particle.offsetY,
    };
  }

  function advanceParticles(dt, seconds) {
    if (still || dt <= 0) return;
    const radius = viewportWidth < 600 ? 75 : 95;
    for (const particle of [...snowflakes, ...fallingHearts]) {
      const at = particlePosition(particle, seconds);
      const dx = at.x - pointer.x;
      const dy = at.y - pointer.y;
      const distance = Math.hypot(dx, dy);
      if (pointer.active && distance < radius) {
        const force = (1 - distance / radius) * 1500;
        particle.vx += (distance > 1 ? dx / distance : 1) * force * dt;
        particle.vy += (distance > 1 ? dy / distance : 0) * force * dt * .7;
      }
      particle.vx = (particle.vx - particle.offsetX * 3.2 * dt) * Math.exp(-3.4 * dt);
      particle.vy = (particle.vy - particle.offsetY * 3.2 * dt) * Math.exp(-3.4 * dt);
      particle.offsetX = clamp(particle.offsetX + particle.vx * dt, -350, 350);
      particle.offsetY = clamp(particle.offsetY + particle.vy * dt, -250, 250);
    }
    for (let index = sparks.length - 1; index >= 0; index--) {
      const spark = sparks[index];
      spark.age += dt;
      if (spark.age >= spark.life) { sparks.splice(index, 1); continue; }
      spark.x += spark.vx * dt;
      spark.y += spark.vy * dt;
      spark.vx *= Math.exp(-1.5 * dt);
      spark.vy += 32 * dt;
    }
  }

  function burstAt(x, y) {
    if (still) return;
    for (const particle of [...snowflakes, ...fallingHearts]) {
      const at = particlePosition(particle, elapsed / 1000);
      const dx = at.x - x;
      const dy = at.y - y;
      const distance = Math.hypot(dx, dy);
      if (distance > 190) continue;
      const strength = (1 - distance / 190) * 580;
      particle.vx = clamp(particle.vx + (distance > 1 ? dx / distance : 1) * strength * 1.25, -650, 650);
      particle.vy = clamp(particle.vy + (distance > 1 ? dy / distance : -.3) * strength * .7, -450, 450);
    }
    for (let index = 0; index < 10; index++) {
      const angle = index * Math.PI * 2 / 10;
      const speed = 80 + random() * 70;
      sparks.push({x, y, vx: Math.cos(angle) * speed * 1.2, vy: Math.sin(angle) * speed, age: 0, life: 1.1 + random() * .3, heart: index % 2 === 0});
    }
    if (sparks.length > 80) sparks.splice(0, sparks.length - 80);
  }

  function highlightWholeWords(items, cell) {
    const scanlines = new Map();
    for (const item of items) {
      if (!scanlines.has(item.y)) scanlines.set(item.y, []);
      scanlines.get(item.y).push(item);
    }
    const lines = [...scanlines.entries()].sort((a, b) => a[0] - b[0]);
    const targets = [.14, .31, .48, .65, .80];
    const words = WORDS.map(word => word.replace(/\s/g, ""));
    for (let slot = 0; slot < targets.length; slot++) {
      const line = lines[Math.floor((lines.length - 1) * targets[slot])]?.[1];
      if (!line) continue;
      line.sort((a, b) => a.x - b.x);
      const segments = [];
      let segment = [];
      for (const item of line) {
        if (segment.length && item.x - segment[segment.length - 1].x > cell * 1.2) {
          segments.push(segment);
          segment = [];
        }
        segment.push(item);
      }
      if (segment.length) segments.push(segment);
      let best = null;
      for (const run of segments) {
        const text = run.map(item => item.character).join("");
        for (const word of words) {
          let start = text.indexOf(word);
          while (start !== -1) {
            const characters = run.slice(start, start + word.length);
            const distance = Math.abs((characters[0].x + characters[characters.length - 1].x) / 2 - width / 2);
            if (!best || distance < best.distance) best = {characters, word, distance};
            start = text.indexOf(word, start + 1);
          }
        }
      }
      // Color an existing complete word in the tape. Its letters, positions,
      // speed and typeface remain exactly the same as the surrounding stream.
      if (!best) continue;
      for (const item of best.characters) {
        item.emphasis = slot;
        item.word = best.word;
      }
    }
  }

  function maskBackground(items, cell, rowSpacing) {
    // Canvas characters have transparent gaps: erase background particles from
    // the whole projected shell, including gaps BETWEEN its letters and rows.
    const scanlines = new Map();
    for (const item of items) {
      if (!scanlines.has(item.y)) scanlines.set(item.y, []);
      scanlines.get(item.y).push(item);
    }
    skyContext.save();
    skyContext.globalCompositeOperation = "destination-out";
    skyContext.fillStyle = "#000";
    for (const [y, line] of scanlines) {
      const groups = line[0].point.y > 1 ? [line.filter(item => item.point.x < 0), line.filter(item => item.point.x >= 0)] : [line];
      const ranges = groups.filter(group => group.length).map(group => ({
        left: Math.min(...group.map(item => item.x)) - cell * .62,
        right: Math.max(...group.map(item => item.x)) + cell * .62,
      })).sort((a, b) => a.left - b.left);
      if (ranges.length === 2 && ranges[0].right >= ranges[1].left) {
        ranges[0].right = Math.max(ranges[0].right, ranges[1].right);
        ranges.pop();
      }
      for (const range of ranges) skyContext.fillRect(heartBounds.left + range.left, heartBounds.top + y - rowSpacing * .55, range.right - range.left, rowSpacing * 1.1);
    }
    if (textBoundsDirty) {
      textBounds = Array.from(messageInk.getClientRects());
      textBoundsDirty = false;
    }
    // Inline rectangles follow both typing and deletion, including wrapped lines.
    for (const bounds of textBounds) skyContext.fillRect(bounds.left - 3, bounds.top - 3, bounds.width + 6, bounds.height + 6);
    skyContext.restore();
  }

  function paint(time) {
    const seconds = still ? 0 : time / 1000;
    paintSky(seconds);
    context.clearRect(0, 0, width, height);
    // The original entrance: scattered code gathers into the heart once on load.
    const intro = still ? 1 : 1 - (1 - clamp(time / 1550, 0, 1)) ** 3;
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
    highlightWholeWords(projected, screenCell);
    if (intro < 1) {
      for (const item of projected) {
        const originX = padding + item.point.originX * (width - 2 * padding);
        const originY = padding + item.point.originY * (height - 2 * padding);
        item.x = originX + (item.x - originX) * intro;
        item.y = originY + (item.y - originY) * intro;
      }
    }
    if (intro > .02) maskBackground(projected, screenCell, rowHeight * scale);
    const floorY = Math.min(height - 13, centerY + modelRadiusY * scale + Math.max(14, height * .028));
    scene.style.setProperty("--floor-y", `${floorY.toFixed(2)}px`);
    scene.style.setProperty("--floor-width", `${(modelRadiusX * scale * 1.12).toFixed(2)}px`);
    scene.style.setProperty("--floor-opacity", String(intro * (.50 + Math.sin(seconds * .8) * .06 + beat * 2)));
    projected.sort((a, b) => a.depth - b.depth);
    for (const item of projected) {
      const shimmer = .94 + Math.sin(seconds * 1.1 + item.phase) * .06;
      const hue = 342 + (item.point.y - modelCenterY) * 17 + Math.sin(seconds * .4 + item.phase) * 5;
      const lightness = 56 + item.facing * 7 + Math.sin(item.phase + seconds * .7) * 3;
      const emphasized = item.emphasis !== undefined;
      const flash = flashStrength(seconds, (item.x - centerX) / scale);
      context.globalAlpha = Math.min(1, (.32 + item.facing * .68) * shimmer + flash * .15) * intro;
      context.fillStyle = emphasized ? "#ff91d0" : item.point.highlight && item.facing > .6 ? "#ffe2ee" : `hsl(${hue.toFixed(0)} 100% ${lightness.toFixed(0)}%)`;
      context.fillText(item.character, item.x, item.y);
    }
    context.globalAlpha = 1;
    // Only ambient light below the heart; no mirrored glyphs or artificial floor.
    root.style.setProperty("--heart-glow", String(.67 + beat * 14 + touchPulse * .15));
  }

  function updateMessage() {
    const state = messageStateAt(elapsed);
    if (state.index !== lastMessageIndex) {
      messageHeading.setAttribute("aria-label", MESSAGES[state.index]);
      lastMessageIndex = state.index;
    }
    if (state.text !== lastMessageText) {
      // Keep the last visible word and cursor inseparable while typing/deleting.
      const split = state.text.lastIndexOf(" ") + 1;
      typed.textContent = state.text.slice(0, split);
      typedTail.textContent = state.text.slice(split);
      const finalWordStart = MESSAGES[1].lastIndexOf(" ") + 1;
      messageInk.classList.toggle("message-final-word", state.index === 1 && state.text.length >= finalWordStart);
      lastMessageText = state.text;
      textBoundsDirty = true;
    }
    root.classList.toggle("is-typing", state.phase === "typing" || state.phase === "deleting");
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
      advanceParticles(Math.min((elapsed - lastPhysicsAt) / 1000, .08), elapsed / 1000);
      lastPhysicsAt = elapsed;
      updateMessage();
      paint(elapsed);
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
    if (still) { updateMessage(); paint(2000); }
    else start();
  }

  window.addEventListener("pointermove", event => {
    pointer.x = event.clientX;
    pointer.y = event.clientY;
    pointer.active = event.pointerType !== "touch";
  }, {passive: true});
  window.addEventListener("pointerout", event => { if (!event.relatedTarget) pointer.active = false; }, {passive: true});
  window.addEventListener("blur", () => { pointer.active = false; });
  window.addEventListener("pointerdown", event => burstAt(event.clientX, event.clientY), {passive: true});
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
  window.addEventListener("scroll", () => {
    heartBounds = canvas.getBoundingClientRect();
    textBoundsDirty = true;
  }, {passive: true});
  resize();
  updateMessage();
  setReducedMotion(still);
})();
