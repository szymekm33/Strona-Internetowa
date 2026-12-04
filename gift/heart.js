(() => {
  "use strict";

  const MESSAGE = "see you soon here my darling ;)";
  const canvas = document.getElementById("heart");
  const sky = document.getElementById("sky");
  const context = canvas.getContext("2d");
  const skyContext = sky.getContext("2d");
  const typed = document.getElementById("typed");
  const motionButton = document.getElementById("motion");
  const root = document.documentElement;
  const motionPreference = matchMedia("(prefers-reduced-motion: reduce)");
  if (!context || !skyContext) return;
  root.classList.add("has-canvas");
  motionButton.hidden = false;

  // A fixed seed keeps the composition stable while resizing or taking screenshots.
  let seed = 72406;
  const random = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const clamp = (number, low, high) => Math.min(high, Math.max(low, number));
  const easeOut = (value) => 1 - (1 - value) ** 3;
  const particles = [];
  const stars = Array.from({ length: 92 }, () => ({
    x: random(), y: random(), radius: .45 + random() * 1.05,
    speed: .5 + random() * 1.5, phase: random() * Math.PI * 2,
    digit: String(Math.floor(random() * 10)), isDigit: random() > .83,
  }));
  const palette = Array.from({ length: 100 }, (_, index) => {
    const hue = 282 + index * .9;
    return `hsl(${hue} 95% ${66 + Math.sin(index * .13) * 6}%)`;
  });
  let width = 0;
  let height = 0;
  let viewportWidth = 0;
  let viewportHeight = 0;
  let elapsed = 0;
  let previousFrame = 0;
  let lastPaint = 0;
  let frame = 0;
  let paused = motionPreference.matches;
  let messageComplete = paused;
  let typedCount = -1;
  let tiltX = 0;
  let tiltY = 0;
  let targetX = 0;
  let targetY = 0;
  let touchPulse = 0;
  const typingTimes = [];
  let typingTime = 1350;
  for (const letter of MESSAGE) {
    typingTime += letter === " " ? 65 : 75 + random() * 85;
    typingTimes.push(typingTime);
  }

  // The implicit heart surface is sampled on both sides, then projected into 2D.
  // Each particle stays a real, independently changing numeric character.
  function surface(x, y, z) {
    const base = x * x + 2.25 * z * z + y * y - 1;
    return base ** 3 - x * x * y ** 3 - .1125 * z * z * y ** 3;
  }

  function buildHeart() {
    particles.length = 0;
    seed = 72406;
    const step = width < 500 ? .054 : .046;
    for (let y = -1.03; y < 1.28; y += step) {
      for (let x = -1.18; x < 1.18; x += step) {
        if (surface(x, y, 0) > 0) continue;
        let lower = 0;
        let upper = .85;
        for (let iteration = 0; iteration < 16; iteration++) {
          const middle = (lower + upper) / 2;
          if (surface(x, y, middle) > 0) upper = middle;
          else lower = middle;
        }
        for (const side of [-1, 1]) {
          if (side === -1 && random() > .6) continue;
          particles.push({
            x: x + (random() - .5) * step * .14,
            y: y + (random() - .5) * step * .12,
            z: lower * side,
            side,
            phase: random() * Math.PI * 2,
            digit: String(Math.floor(random() * 10)),
            changeAt: random() * 650,
            speed: 160 + random() * 780,
            glow: random(),
            originX: (random() - .5) * 6,
            originY: (random() - .5) * 5,
          });
        }
      }
    }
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
    buildHeart();
    paint(paused ? Math.max(elapsed, 1800) : elapsed);
  }

  function paintSky(time) {
    const seconds = time / 1000;
    skyContext.clearRect(0, 0, viewportWidth, viewportHeight);
    skyContext.font = "9px Consolas, monospace";
    for (const star of stars) {
      const x = star.x * viewportWidth;
      const y = ((star.y * viewportHeight - seconds * star.speed) % viewportHeight + viewportHeight) % viewportHeight;
      const opacity = .09 + (Math.sin(seconds * .45 + star.phase) + 1) * .075;
      skyContext.fillStyle = `rgba(224, 172, 220, ${opacity})`;
      if (star.isDigit) skyContext.fillText(star.digit, x, y);
      else {
        skyContext.beginPath();
        skyContext.arc(x, y, star.radius, 0, Math.PI * 2);
        skyContext.fill();
      }
    }
  }

  function paint(time) {
    paintSky(time);
    context.clearRect(0, 0, width, height);
    const seconds = time / 1000;
    const intro = motionPreference.matches ? 1 : easeOut(clamp(time / 1550, 0, 1));
    const phase = (seconds % 2.1) / 2.1;
    const beat = paused ? 0 : Math.exp(-(((phase - .13) / .06) ** 2)) * .022 + Math.exp(-(((phase - .28) / .085) ** 2)) * .014;
    const scale = Math.min(width / 2.62, height / 2.65) * (1 + beat + touchPulse * .035);
    const centerX = width * .5;
    const centerY = height * .465;
    const yaw = .14 + Math.sin(seconds * .24) * .16 + tiltX * .2;
    const pitch = Math.sin(seconds * .29) * .035 - tiltY * .12;
    const cosY = Math.cos(yaw);
    const sinY = Math.sin(yaw);
    const cosX = Math.cos(pitch);
    const sinX = Math.sin(pitch);
    const fontSize = Math.max(5.5, Math.min(12.5, scale * (width < 500 ? .049 : .045)));
    context.font = `500 ${fontSize.toFixed(2)}px "SFMono-Regular", Consolas, "Liberation Mono", monospace`;
    context.textAlign = "center";
    context.textBaseline = "middle";
    const projected = [];
    for (const point of particles) {
      if (!paused && time >= point.changeAt) {
        point.digit = String(Math.floor(random() * 10));
        point.changeAt = time + point.speed * (.6 + random() * .8);
      }
      const x = point.x * intro + point.originX * (1 - intro);
      const y = point.y * intro + point.originY * (1 - intro);
      const rotatedX = x * cosY + point.z * sinY;
      const rotatedZ = -x * sinY + point.z * cosY;
      const rotatedY = y * cosX - rotatedZ * sinX;
      const depth = y * sinX + rotatedZ * cosX;
      const perspective = 4.7 / (4.7 - depth);
      projected.push({
        point, depth,
        x: centerX + rotatedX * scale * perspective,
        y: centerY - rotatedY * scale * perspective,
        rotatedX,
      });
    }
    projected.sort((a, b) => a.depth - b.depth);
    for (const item of projected) {
      const p = item.point;
      const wave = Math.sin(seconds * .7 + p.x * 2 + p.phase) * 7;
      const colorIndex = clamp(Math.floor((p.y + 1.1) * 27 + p.x * 9 + wave + 12), 0, palette.length - 1);
      const shimmer = .91 + Math.sin(seconds * .9 + p.phase) * .09;
      const light = p.side > 0 ? .85 + p.z * .28 : .13;
      context.globalAlpha = clamp(light * shimmer * intro, 0, 1);
      context.fillStyle = p.glow > .97 ? "#ffd7ed" : palette[colorIndex];
      context.fillText(p.digit, item.x, item.y);
    }

    // A soft field of reflected digits gives the heart a floating, volumetric feel.
    const floor = centerY + scale * 1.15;
    context.fillStyle = "#d357d1";
    for (let index = 0; index < projected.length; index += 9) {
      const item = projected[index];
      if (item.point.side < 0) continue;
      const spread = item.point.y + 1.05;
      context.globalAlpha = Math.max(0, .08 - spread * .026) * intro;
      context.fillText(item.point.digit, centerX + item.rotatedX * scale * 1.1, floor + spread * scale * .15);
    }
    context.globalAlpha = 1;
  }

  function updateMessage() {
    const count = paused || messageComplete ? MESSAGE.length : typingTimes.filter((time) => elapsed >= time).length;
    if (count === MESSAGE.length) messageComplete = true;
    if (count === typedCount) return;
    typedCount = count;
    typed.textContent = MESSAGE.slice(0, count);
    root.classList.toggle("is-typing", count < MESSAGE.length);
  }

  function animate(now) {
    frame = 0;
    if (document.hidden || paused) return;
    const delta = previousFrame ? Math.min(now - previousFrame, 100) : 0;
    previousFrame = now;
    elapsed += delta;
    if (now - lastPaint >= 1000 / 30) {
      lastPaint = now;
      tiltX += (targetX - tiltX) * .065;
      tiltY += (targetY - tiltY) * .065;
      touchPulse *= .91;
      paint(elapsed);
      updateMessage();
    }
    frame = requestAnimationFrame(animate);
  }

  function start() {
    previousFrame = 0;
    if (!frame && !paused && !document.hidden) frame = requestAnimationFrame(animate);
  }

  function setPaused(value) {
    paused = value;
    root.classList.toggle("is-paused", paused);
    motionButton.setAttribute("aria-pressed", String(paused));
    motionButton.setAttribute("aria-label", paused ? "Play animation" : "Pause animation");
    if (paused) {
      elapsed = Math.max(elapsed, 1800);
      cancelAnimationFrame(frame);
      frame = 0;
      updateMessage();
      paint(Math.max(elapsed, 1800));
    } else start();
  }

  canvas.addEventListener("pointermove", (event) => {
    if (paused) return;
    const bounds = canvas.getBoundingClientRect();
    targetX = clamp(((event.clientX - bounds.left) / bounds.width - .5) * 2, -1, 1);
    targetY = clamp(((event.clientY - bounds.top) / bounds.height - .5) * 2, -1, 1);
  }, { passive: true });
  canvas.addEventListener("pointerleave", () => { targetX = 0; targetY = 0; });
  canvas.addEventListener("pointerdown", () => { if (!paused) touchPulse = 1; }, { passive: true });
  motionButton.addEventListener("click", () => setPaused(!paused));
  motionPreference.addEventListener("change", (event) => setPaused(event.matches));
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) { cancelAnimationFrame(frame); frame = 0; }
    else start();
  });
  window.addEventListener("pagehide", () => { cancelAnimationFrame(frame); frame = 0; });
  window.addEventListener("pageshow", start);
  new ResizeObserver(resize).observe(canvas.parentElement);
  window.addEventListener("resize", resize, { passive: true });
  resize();
  updateMessage();
  setPaused(paused);
})();
