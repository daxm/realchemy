// Offers a reload when the site has a newer version than the page on screen.
// It asks when the game is opened, when you come back to it, and every half hour while it stays open.
// Pressing React never checks.
(() => {
  const button = document.getElementById("update");
  let last = 0;
  async function check() {
    if (document.hidden || Date.now() - last < 60000) return; // at most once a minute
    last = Date.now();
    try {
      const { version } = await (await fetch("version.json", { cache: "no-store" })).json();
      button.hidden = version === window.REALCHEMY_VERSION;
    } catch (_) {} // offline, or the host answered with something else: try again later
  }

  // Let the offline copy catch up first, or the reload would bring back the old page.
  button.onclick = async () => {
    button.disabled = true;
    try {
      const reg = await navigator.serviceWorker.getRegistration();
      await reg.update();
      const worker = reg.installing || reg.waiting || reg.active;
      if (worker.state !== "activated") {
        await new Promise((done) => {
          worker.addEventListener("statechange", () => /activated|redundant/.test(worker.state) && done());
          setTimeout(done, 15000);
        });
      }
    } catch (_) {} // no service worker: a plain reload is all there is to do
    location.reload();
  };

  if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js");
  document.addEventListener("visibilitychange", check);
  window.addEventListener("focus", check);
  setInterval(check, 30 * 60 * 1000);
  check();
})();
