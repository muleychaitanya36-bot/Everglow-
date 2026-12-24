(() => {
  const STORAGE_KEY = "everglow-christmas-activated-v1";
  const letterMessage = `To my favourite sister,

You make life more fun, chaotic and beautiful. Never stop smiling, never stop shining, and always remember how special you are.

Merry Christmas, Champ! ❤️

With love.`;

  function hasActivated() {
    try {
      return localStorage.getItem(STORAGE_KEY) === "true";
    } catch (error) {
      console.warn("Everglow could not read the saved celebration state.", error);
      return false;
    }
  }

  function saveActivated() {
    try {
      localStorage.setItem(STORAGE_KEY, "true");
    } catch (error) {
      console.warn("Everglow could not save the celebration state.", error);
    }
  }

  function fillLetter(target) {
    target.textContent = letterMessage;
  }

  window.ChristmasSurprise = Object.freeze({
    hasActivated,
    saveActivated,
    fillLetter,
    storageKey: STORAGE_KEY,
  });
})();
