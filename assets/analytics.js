// Google Analytics 4, loaded only after the visitor accepts.
(() => {
  const ID = "G-V0GYQV1DNJ";
  const ASK_AGAIN_AFTER = 180 * 24 * 3600 * 1000; // ask again after 6 months
  const banner = document.getElementById("consent");
  const manage = document.getElementById("manage-cookies");
  const isLocal = ["localhost", "127.0.0.1"].includes(location.hostname);
  let loaded = false;

  function readChoice() {
    try {
      const saved = JSON.parse(localStorage.getItem("consent"));
      return saved && Date.now() - saved.at < ASK_AGAIN_AFTER ? saved.value : null;
    } catch { return null; }
  }

  function saveChoice(value) {
    try { localStorage.setItem("consent", JSON.stringify({ value, at: Date.now() })); } catch { /* storage blocked */ }
  }

  function gtag() { window.dataLayer.push(arguments); }

  function enable() {
    window[`ga-disable-${ID}`] = false;
    if (loaded || isLocal) return; // local previews are not counted
    loaded = true;
    window.dataLayer = window.dataLayer || [];
    gtag("js", new Date());
    gtag("config", ID, {
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
      cookie_expires: 390 * 24 * 3600, // 13 months at most
      cookie_update: false,
    });
    const script = document.createElement("script");
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${ID}`;
    document.head.append(script);
  }

  function disable() {
    window[`ga-disable-${ID}`] = true;
    for (const name of document.cookie.split("; ").map((c) => c.split("=")[0]).filter((n) => /^_ga(_|$)/.test(n))) {
      document.cookie = `${name}=; max-age=0; path=/`;
      document.cookie = `${name}=; max-age=0; path=/; domain=${location.hostname}`;
      document.cookie = `${name}=; max-age=0; path=/; domain=${location.hostname.split(".").slice(-2).join(".")}`;
    }
  }

  banner.querySelectorAll("[data-consent]").forEach((button) => button.addEventListener("click", () => {
    const value = button.dataset.consent;
    saveChoice(value);
    banner.hidden = true;
    if (value === "granted") enable();
    else disable();
  }));

  manage.hidden = false;
  manage.addEventListener("click", () => {
    banner.hidden = false;
    banner.querySelector("button").focus();
  });

  // Clicks on the install buttons, easy to follow in the reports.
  document.querySelectorAll('a[href^="https://chromewebstore.google.com/"]').forEach((a) => a.addEventListener("click", () => {
    if (loaded) gtag("event", "install_click", { position: a.closest("header") ? "top" : "bottom" });
  }));

  const choice = readChoice();
  if (choice === "granted") enable();
  else if (choice === null) banner.hidden = false;
})();
