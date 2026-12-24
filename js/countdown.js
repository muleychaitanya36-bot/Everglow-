(() => {
  // 2026-12-25 00:00:00 Asia/Kolkata is 2026-12-24 18:30:00 UTC.
  // Set to false to restore the original Christmas countdown.
  const UNLOCK_IMMEDIATELY = true;
  const TARGET_TIMESTAMP = UNLOCK_IMMEDIATELY ? 0 : Date.UTC(2026, 11, 24, 18, 30, 0);
  const SECOND = 1000;
  const MINUTE = 60 * SECOND;
  const HOUR = 60 * MINUTE;
  const DAY = 24 * HOUR;

  function getRemaining(now = Date.now()) {
    const remaining = Math.max(0, TARGET_TIMESTAMP - now);
    return {
      days: Math.floor(remaining / DAY),
      hours: Math.floor((remaining % DAY) / HOUR),
      minutes: Math.floor((remaining % HOUR) / MINUTE),
      seconds: Math.floor((remaining % MINUTE) / SECOND),
      complete: now >= TARGET_TIMESTAMP,
    };
  }

  function start(onTick) {
    let intervalId;
    let lastSecond = -1;

    const tick = () => {
      const currentSecond = Math.floor(Date.now() / SECOND);
      if (currentSecond === lastSecond) return;
      lastSecond = currentSecond;
      onTick(getRemaining());
    };
    const onVisibilityChange = () => {
      if (!document.hidden) tick();
    };

    tick();
    intervalId = window.setInterval(tick, 250);
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => {
      window.clearInterval(intervalId);
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }

  window.ChristmasCountdown = Object.freeze({ TARGET_TIMESTAMP, getRemaining, start });
})();
