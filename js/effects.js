(() => {
  const canvas = document.getElementById("effects-canvas");
  const context = canvas.getContext("2d", { alpha: true });
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const colors = ["#f4d98c", "#e7c780", "#f7efdb", "#c65c5b", "#9ec69d"];
  const flakes = [];
  const particles = [];
  const fireworks = [];
  let width = 0;
  let height = 0;
  let pixelRatio = 1;
  let frameId = 0;
  let previousFrame = 0;
  let active = true;
  let celebrating = false;
  let nextFireworkAt = 0;
  let ceremonyTimeouts = [];
  let pointerX = -100;
  let pointerY = -100;

  const random = (min, max) => Math.random() * (max - min) + min;

  function resize() {
    pixelRatio = Math.min(window.devicePixelRatio || 1, 1.5);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * pixelRatio);
    canvas.height = Math.floor(height * pixelRatio);
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    const flakeCount = Math.min(95, Math.max(32, Math.floor(width / 13)));
    while (flakes.length < flakeCount) {
      flakes.push({
        x: random(0, width),
        y: random(0, height),
        radius: random(.7, 2.1),
        speed: random(.35, 1.25),
        drift: random(-.28, .28),
        phase: random(0, Math.PI * 2),
      });
    }
    flakes.length = Math.min(flakes.length, flakeCount);
  }

  function burst(x, y, amount = 38, palette = colors) {
    for (let index = 0; index < amount; index += 1) {
      const angle = random(0, Math.PI * 2);
      const speed = random(1.1, 4.6);
      particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: random(45, 95),
        maxLife: 95,
        size: random(1, 3.2),
        color: palette[Math.floor(random(0, palette.length))],
        gravity: random(.012, .045),
      });
    }
  }

  function launchFirework() {
    const x = random(width * .15, width * .85);
    const y = random(height * .15, height * .48);
    const color = colors[Math.floor(random(0, colors.length))];
    fireworks.push({ x, y, radius: 0, maxRadius: random(35, 85), alpha: 1, color });
    burst(x, y, width <= 540 ? 14 : 24, [color, "#fff3d4", "#e7c780"]);
  }

  function draw(now) {
    if (!active || reducedMotion.matches) {
      frameId = 0;
      return;
    }
    const delta = Math.min((now - previousFrame) / 16.67 || 1, 2);
    previousFrame = now;
    context.clearRect(0, 0, width, height);

    for (const flake of flakes) {
      flake.y += flake.speed * delta;
      flake.x += (flake.drift + Math.sin(now / 1700 + flake.phase) * .28) * delta;
      if (flake.y > height + 5) { flake.y = -5; flake.x = random(0, width); }
      if (flake.x < -5) flake.x = width + 5;
      if (flake.x > width + 5) flake.x = -5;
      context.beginPath();
      context.fillStyle = `rgba(246, 239, 216, ${.26 + flake.radius * .15})`;
      context.arc(flake.x, flake.y, flake.radius, 0, Math.PI * 2);
      context.fill();
    }

    if (celebrating && now >= nextFireworkAt) {
      launchFirework();
      nextFireworkAt = now + random(width <= 540 ? 6500 : 4400, width <= 540 ? 10500 : 8200);
    }

    for (let index = fireworks.length - 1; index >= 0; index -= 1) {
      const firework = fireworks[index];
      firework.radius += 1.6 * delta;
      firework.alpha -= .012 * delta;
      context.beginPath();
      context.strokeStyle = `${firework.color}${Math.floor(Math.max(0, firework.alpha) * 255).toString(16).padStart(2, "0")}`;
      context.lineWidth = 1.4;
      context.arc(firework.x, firework.y, firework.radius, 0, Math.PI * 2);
      context.stroke();
      if (firework.alpha <= 0) fireworks.splice(index, 1);
    }

    for (let index = particles.length - 1; index >= 0; index -= 1) {
      const particle = particles[index];
      particle.x += particle.vx * delta;
      particle.y += particle.vy * delta;
      particle.vy += particle.gravity * delta;
      particle.vx *= .986;
      particle.life -= delta;
      const opacity = Math.max(0, particle.life / particle.maxLife);
      context.globalAlpha = opacity;
      context.fillStyle = particle.color;
      context.beginPath();
      context.arc(particle.x, particle.y, particle.size * opacity, 0, Math.PI * 2);
      context.fill();
      if (particle.life <= 0) particles.splice(index, 1);
    }
    context.globalAlpha = 1;

    if (pointerX >= 0 && pointerY >= 0) {
      context.beginPath();
      context.fillStyle = "rgba(255, 225, 161, .68)";
      context.arc(pointerX, pointerY, 1.3, 0, Math.PI * 2);
      context.fill();
    }
    frameId = window.requestAnimationFrame(draw);
  }

  function start() {
    active = true;
    if (!frameId && !reducedMotion.matches) {
      previousFrame = performance.now();
      frameId = window.requestAnimationFrame(draw);
    }
  }

  function pause() {
    active = false;
    if (frameId) window.cancelAnimationFrame(frameId);
    frameId = 0;
  }

  function setCelebrating(value) {
    celebrating = value;
    if (value) nextFireworkAt = performance.now() + 2800;
  }

  function ceremonyBurst() {
    cancelCeremony();
    for (let index = 0; index < 7; index += 1) {
      ceremonyTimeouts.push(window.setTimeout(() => {
        burst(random(width * .22, width * .78), random(height * .22, height * .68), 50);
      }, index * 190));
    }
    for (let index = 0; index < 3; index += 1) {
      ceremonyTimeouts.push(window.setTimeout(launchFirework, 420 + index * 510));
    }
  }

  function cancelCeremony() {
    ceremonyTimeouts.forEach(window.clearTimeout);
    ceremonyTimeouts = [];
  }

  const pointer = document.getElementById("cursor-glow");
  const interactiveSelector = "button, a";
  if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    pointer.classList.add("is-active");
    window.addEventListener("pointermove", (event) => {
      pointer.style.left = `${event.clientX}px`;
      pointer.style.top = `${event.clientY}px`;
      pointerX = event.clientX;
      pointerY = event.clientY;
    }, { passive: true });
    document.addEventListener("pointerover", (event) => {
      if (event.target.closest(interactiveSelector)) pointer.classList.add("is-hover");
    });
    document.addEventListener("pointerout", (event) => {
      if (event.target.closest(interactiveSelector)) pointer.classList.remove("is-hover");
    });
  }

  const audio = {
    context: null,
    master: null,
    oscillators: [],
    enabled: false,
    toggle() {
      if (!this.context) {
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        if (!AudioContext) throw new Error("Web Audio is not supported in this browser.");
        this.context = new AudioContext();
        this.master = this.context.createGain();
        this.master.gain.value = 0;
        this.master.connect(this.context.destination);
        [220, 329.63, 440].forEach((frequency, index) => {
          const oscillator = this.context.createOscillator();
          const gain = this.context.createGain();
          oscillator.type = index === 1 ? "sine" : "triangle";
          oscillator.frequency.value = frequency;
          gain.gain.value = index === 0 ? .045 : .022;
          oscillator.connect(gain);
          gain.connect(this.master);
          oscillator.start();
          this.oscillators.push(oscillator);
        });
      }
      this.enabled = !this.enabled;
      const target = this.enabled ? .18 : 0;
      this.context.resume().then(() => {
        this.master.gain.cancelScheduledValues(this.context.currentTime);
        this.master.gain.setTargetAtTime(target, this.context.currentTime, .35);
      });
      return this.enabled;
    },
  };

  resize();
  start();
  window.addEventListener("resize", resize, { passive: true });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) pause();
    else start();
  });
  reducedMotion.addEventListener?.("change", () => {
    if (reducedMotion.matches) pause();
    else start();
  });

  window.ChristmasEffects = Object.freeze({ burst, ceremonyBurst, cancelCeremony, setCelebrating, audio });
})();
