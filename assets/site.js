// The saved theme is applied by the inline script in <head>, before first paint.
const store = {
  get(key) { try { return localStorage.getItem(key); } catch { return null; } },
  set(key, value) { try { localStorage.setItem(key, value); } catch { /* storage blocked */ } },
};

const root = document.documentElement;
const systemDark = matchMedia("(prefers-color-scheme: dark)");
const themeButton = document.getElementById("theme");

// Without a saved choice there is no data-theme, and the page follows the system.
const isDark = () => (root.dataset.theme ? root.dataset.theme === "dark" : systemDark.matches);

// The button shows the theme it switches to: moon in light theme, sun in dark theme.
function updateThemeButton() {
  const dark = isDark();
  themeButton.classList.toggle("dark", dark);
  themeButton.title = dark ? themeButton.dataset.toLight : themeButton.dataset.toDark;
  themeButton.setAttribute("aria-label", themeButton.title);
}

updateThemeButton();
themeButton.hidden = false;
systemDark.addEventListener("change", updateThemeButton);
themeButton.addEventListener("click", () => {
  root.dataset.theme = isDark() ? "light" : "dark";
  store.set("theme", root.dataset.theme);
  updateThemeButton();
});

// Remember the language for the root page.
document.querySelectorAll("[data-lang]").forEach((a) => a.addEventListener("click", () => store.set("lang", a.dataset.lang)));

// Menu button on phones.
const burger = document.getElementById("burger");
const setMenu = (open) => burger.setAttribute("aria-expanded", String(open));

burger.addEventListener("click", () => setMenu(burger.getAttribute("aria-expanded") === "false"));
document.addEventListener("click", (event) => { if (!burger.contains(event.target)) setMenu(false); });
document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape" || burger.getAttribute("aria-expanded") === "false") return;
  setMenu(false);
  burger.focus();
});

// Smooth scrolling for in-page links. Done here because browsers skip the CSS version
// when system animations are off. Any wheel, touch or key press gives control back.
let stopScroll = () => {};

function scrollToSection(target) {
  stopScroll();
  const from = scrollY;
  const distance = target.getBoundingClientRect().top;
  const duration = Math.min(1000, 500 + Math.abs(distance) * 0.25);
  const start = performance.now();
  const events = ["wheel", "touchstart", "keydown", "mousedown"];
  let frame = 0;

  stopScroll = () => {
    cancelAnimationFrame(frame);
    events.forEach((e) => removeEventListener(e, stopScroll));
  };
  events.forEach((e) => addEventListener(e, stopScroll, { passive: true }));

  function step(now) {
    const p = Math.min(1, Math.max(0, (now - start) / duration));
    const eased = p < 0.5 ? 4 * p ** 3 : 1 - (-2 * p + 2) ** 3 / 2;
    scrollTo(0, from + distance * eased);
    if (p < 1) frame = requestAnimationFrame(step);
    else stopScroll();
  }
  frame = requestAnimationFrame(step);
}

document.querySelectorAll('a[href^="#"]').forEach((a) => a.addEventListener("click", (event) => {
  if (event.ctrlKey || event.metaKey || event.shiftKey) return;
  const target = document.querySelector(a.getAttribute("href"));
  event.preventDefault();
  history.pushState(null, "", a.getAttribute("href"));
  target.tabIndex = -1; // keyboard users continue from the section
  target.focus({ preventScroll: true });
  scrollToSection(target);
}));

// Teaser video: plays on its own, controls only while the mouse is over it.
// They also appear on tap and on keyboard focus. Without JavaScript they stay visible.
const video = document.querySelector(".teaser");
const showControls = () => { video.controls = true; };
const hideControls = () => { if (document.fullscreenElement !== video) video.controls = false; };

video.tabIndex = 0;
hideControls();
video.play().catch(showControls); // autoplay refused by the browser

video.addEventListener("pointerenter", showControls);
video.addEventListener("pointerleave", (event) => {
  if (event.pointerType !== "mouse") return; // after a tap, controls stay until the next tap elsewhere
  if (event.buttons) {
    // still dragging the progress bar: wait for the button to be released
    addEventListener("pointerup", () => { if (!video.matches(":hover")) hideControls(); }, { once: true });
  } else hideControls();
});
video.addEventListener("focus", showControls);
video.addEventListener("blur", hideControls);
document.addEventListener("pointerdown", (event) => { if (event.target !== video) hideControls(); });
document.addEventListener("fullscreenchange", () => { if (!video.matches(":hover")) hideControls(); });
