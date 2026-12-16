if(document.querySelector(".drawing")){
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
let target = 0;

// Path positions depend only on progress, so a second click reverses the same trajectory.
function renderAssembly(t) {
  progress = t;
  const position = t * t * (3 - 2 * t);
  parts.setAttribute("transform", "translate(" + 157 * position + ")");
  for (const { part, thread, travel } of moving) {
    // The washer seats first. Keep the exposed thread registered to the bolt.
    const lead = part.classList.contains("washer") ? .36 : -.20;
    const offset = travel * position * (1 + lead * (1 - position));
    part.setAttribute("transform", "translate(" + -offset + ")");
    thread.setAttribute("transform", "translate(" + offset + ")");
  }
}
function moveTo(goal) {
  cancelAnimationFrame(frame);
  target = goal;
  const start = progress;
  const started = performance.now();
  const duration = Math.abs(goal - start) * 780;
  drawing.classList.add("moving");
  function tick(now) {
    const elapsed = Math.max(0, now - started);
    if (reducedMotion.matches || elapsed >= duration) {
      renderAssembly(goal);
      drawing.classList.remove("moving");
      return;
    }
    renderAssembly(start + (goal - start) * elapsed / duration);
    frame = requestAnimationFrame(tick);
  }
  tick(started);
}
function stopDraft() {
  drawing.classList.remove("drafting");
}
function assemble() {
  stopDraft();
  const assembled = drawing.classList.toggle("assembled");
  moveTo(assembled ? 1 : 0);
  label.textContent = assembled ? "Разобрать узел" : "Собрать узел";
  title.textContent = assembled ? "Болтовое соединение в сборе" : explodedTitle;
}
toggle.addEventListener("click", assemble);
drawing.querySelector("#assembly").addEventListener("click", assemble);
toggle.hidden = false;
if (!reducedMotion.matches && (!location.hash || location.hash === "#top")) {
  let first = true;
  try {
    first = !sessionStorage.getItem("danta:sketch");
    sessionStorage.setItem("danta:sketch", "1");
  } catch { /* Storage is optional for local previews. */ }
  if (first) {
    drawing.classList.add("drafting");
    setTimeout(stopDraft, 950);
  }
}
reducedMotion.addEventListener("change", () => {
  stopDraft();
  if (reducedMotion.matches) moveTo(target);
});

}
const feedback = document.querySelector(".feedback");
let feedbackTimeout;
for (const button of document.querySelectorAll("[data-copy]")) {
  if (!navigator.clipboard?.writeText) continue;
  button.hidden = false;
  button.addEventListener("click", async () => {
    clearTimeout(feedbackTimeout);
    document.querySelector(".copied, .denied")?.classList.remove("copied", "denied");
    try {
      await navigator.clipboard.writeText(button.dataset.copy);
      button.classList.add("copied");
      feedback.textContent = button.dataset.copy.includes("@") ? "Почта скопирована" : "Номер скопирован";
    } catch {
      button.classList.add("denied");
      const range = document.createRange();
      range.selectNodeContents(button.parentNode.querySelector("strong"));
      const selection = getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      feedback.textContent = "Текст выделен. Выберите «Копировать».";
    }
    feedbackTimeout = setTimeout(() => {
      button.classList.remove("copied", "denied");
      feedback.textContent = "";
    }, 2400);
  });
}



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
