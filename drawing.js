const drawing = document.querySelector(".drawing");
const toggle = drawing.querySelector(".toggle");
const label = toggle.querySelector("span");
const title = document.querySelector("#drawing-title");
const explodedTitle = title.textContent;
const parts = drawing.querySelector(".parts");
const moving = [...parts.querySelectorAll("[data-travel]")].map(part => ({
  part,
  thread: part.querySelector(".through"),
  travel: Number(part.dataset.travel)
}));
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
let progress = 0;
let frame;

function renderAssembly(t) {
  progress = t;
  const position = t * t * (3 - 2 * t);
  parts.setAttribute("transform", `translate(${157 * position})`);
  for (const { part, thread, travel } of moving) {
    // Keep the thread fixed to the bolt as its opening slides over it.
    const offset = travel * position;
    part.setAttribute("transform", `translate(${-offset})`);
    thread.setAttribute("transform", `translate(${offset})`);
  }
}

function moveTo(target) {
  cancelAnimationFrame(frame);
  const start = progress;
  const direction = Math.sign(target - start);
  const started = performance.now();
  function tick(now) {
    const elapsed = Math.max(0, now - started);
    const distance = Math.abs(target - start);
    if (reducedMotion.matches || elapsed >= 760 * distance) {
      renderAssembly(target);
      return;
    }
    renderAssembly(start + direction * elapsed / 760);
    frame = requestAnimationFrame(tick);
  }
  tick(started);
}

toggle.addEventListener("click", () => {
  const assembled = drawing.classList.toggle("assembled");
  moveTo(assembled ? 1 : 0);
  label.textContent = assembled ? "Разобрать узел" : "Собрать узел";
  title.textContent = assembled ? "Болтовое соединение в сборе" : explodedTitle;
});
toggle.hidden = false;

// Keep the anchor links usable even if JavaScript never loads.
const menu = document.querySelector(".menu");
const header = menu.closest("header");
const navigation = document.querySelector("#navigation");
const compact = window.matchMedia("(max-width: 46rem)");
function setOpen(open) {
  header.classList.toggle("menu-open", open);
  navigation.inert = compact.matches && !open;
  menu.setAttribute("aria-expanded", String(open));
}
setOpen(false);
menu.hidden = false;
menu.addEventListener("click", () => setOpen(menu.getAttribute("aria-expanded") !== "true"));
header.addEventListener("click", event => {
  if (event.target.closest("a")) setOpen(false);
});
header.addEventListener("keydown", event => {
  if (event.key === "Escape" && menu.getAttribute("aria-expanded") === "true") {
    setOpen(false);
    menu.focus();
  }
});
header.addEventListener("focusout", event => {
  if (event.relatedTarget && !header.contains(event.relatedTarget)) setOpen(false);
});
document.addEventListener("click", event => {
  if (!header.contains(event.target)) setOpen(false);
});
compact.addEventListener("change", () => setOpen(false));
