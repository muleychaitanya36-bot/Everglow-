(() => {
  const intro = document.getElementById("intro-screen");
  const celebration = document.getElementById("celebration");
  const flash = document.getElementById("ceremony-flash");
  const giftButton = document.getElementById("gift-button");
  const letter = document.getElementById("letter");
  const announcement = document.getElementById("announcement");
  const soundButton = document.getElementById("sound-toggle");
  let activated = false;
  let ceremonyTimers = [];
  let stopCountdown = () => {};

  function clearCeremonyTimers() {
    ceremonyTimers.forEach(window.clearTimeout);
    ceremonyTimers = [];
    window.ChristmasEffects.cancelCeremony();
    flash.classList.remove("is-dimming", "is-glowing");
  }

  function setCountdown(values) {
    for (const [unit, value] of Object.entries(values)) {
      if (unit === "complete") continue;
      const element = document.querySelector(`[data-time="${unit}"]`);
      if (element) element.textContent = String(value).padStart(2, "0");
    }
  }

  function showCelebrationImmediately() {
    activated = true;
    intro.hidden = true;
    celebration.classList.add("is-visible");
    celebration.setAttribute("aria-hidden", "false");
    celebration.classList.add("is-entering");
    window.ChristmasEffects.setCelebrating(true);
    window.ChristmasSurprise.fillLetter(document.getElementById("letter-copy"));
  }

  function activate({ persist = true, replay = false } = {}) {
    if (activated && !replay) return;
    activated = true;
    stopCountdown();
    clearCeremonyTimers();
    if (persist) window.ChristmasSurprise.saveActivated();
    intro.classList.add("is-exiting");
    intro.setAttribute("aria-hidden", "true");
    window.ChristmasEffects.setCelebrating(true);
    flash.classList.add("is-dimming");

    ceremonyTimers.push(window.setTimeout(() => {
      flash.classList.remove("is-dimming");
      flash.classList.add("is-glowing");
      window.ChristmasEffects.ceremonyBurst();
    }, 780));

    ceremonyTimers.push(window.setTimeout(() => {
      intro.hidden = true;
      celebration.classList.add("is-visible");
      celebration.setAttribute("aria-hidden", "false");
      celebration.classList.remove("is-entering", "is-replay");
      void celebration.offsetWidth;
      celebration.classList.add(replay ? "is-replay" : "is-entering");
      window.ChristmasSurprise.fillLetter(document.getElementById("letter-copy"));
      announcement.textContent = "Merry Christmas, Champ! Your surprise is here.";
    }, 1350));
  }

  giftButton.addEventListener("click", () => {
    const isOpen = giftButton.classList.toggle("is-open");
    letter.classList.toggle("is-open", isOpen);
    celebration.classList.toggle("is-opened", isOpen);
    giftButton.setAttribute("aria-expanded", String(isOpen));
    letter.setAttribute("aria-hidden", String(!isOpen));
    if (isOpen) window.ChristmasEffects.burst(window.innerWidth / 2, window.innerHeight * .58, 68);
  });

  document.getElementById("replay-button").addEventListener("click", () => {
    giftButton.classList.remove("is-open");
    giftButton.setAttribute("aria-expanded", "false");
    letter.classList.remove("is-open");
    letter.setAttribute("aria-hidden", "true");
    celebration.classList.remove("is-opened");
    activate({ persist: false, replay: true });
  });

  document.getElementById("preview-button").addEventListener("click", () => activate({ persist: false }));

  soundButton.addEventListener("click", () => {
    try {
      const enabled = window.ChristmasEffects.audio.toggle();
      soundButton.classList.toggle("is-on", enabled);
      soundButton.setAttribute("aria-pressed", String(enabled));
      soundButton.setAttribute("aria-label", enabled ? "Turn off gentle holiday ambience" : "Turn on gentle holiday ambience");
      soundButton.querySelector(".sound-toggle__label").textContent = enabled ? "Sound on" : "Sound off";
    } catch (error) {
      announcement.textContent = "Holiday ambience is unavailable in this browser.";
      console.error("Could not toggle holiday ambience.", error);
    }
  });

  const isPreviewMode = new URLSearchParams(window.location.search).has("preview");
  if (isPreviewMode) {
    window.setTimeout(() => activate({ persist: false }), 600);
  } else if (window.ChristmasSurprise.hasActivated() || window.ChristmasCountdown.getRemaining().complete) {
    showCelebrationImmediately();
    if (!window.ChristmasSurprise.hasActivated()) window.ChristmasSurprise.saveActivated();
  } else {
    stopCountdown = window.ChristmasCountdown.start((values) => {
      setCountdown(values);
      if (values.complete) activate();
    });
  }
})();
