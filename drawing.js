const drawing = document.querySelector("[data-drawing]");
const assemblyToggle = drawing.querySelector("[data-toggle-assembly]");
const assemblyLabel = assemblyToggle.querySelector("span");
const drawingTitle = drawing.querySelector("title");

assemblyToggle.addEventListener("click", () => {
  const assembled = drawing.classList.toggle("is-assembled");
  assemblyLabel.textContent = assembled ? "Разобрать узел" : "Собрать узел";
  drawingTitle.textContent = assembled
    ? "Болтовое соединение в сборе"
    : "Чертёж болтового соединения с шайбой и гайкой";
});

assemblyToggle.hidden = false;
