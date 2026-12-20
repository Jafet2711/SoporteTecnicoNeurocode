"use strict";
function iniciarPractica(cases) {
  const options = document.querySelector("#options");
  const feedback = document.querySelector("#feedback");
  const next = document.querySelector("#next");
  let index = 0;
  let score = 0;

  function renderCase() {
    const item = cases[index];
    document.querySelector("#case").textContent = `Caso ${index + 1} de ${cases.length} · ${item.question}`;
    options.replaceChildren();
    next.hidden = true;
    feedback.textContent = "";
    item.options.forEach((label, i) => {
      const button = document.createElement("button");
      button.className = "btn";
      button.textContent = label;
      button.onclick = () => {
        const correct = i === item.answer;
        if (correct) score++;
        for (const choice of options.children) choice.disabled = true;
        button.setAttribute("aria-pressed", "true");
        const last = index === cases.length - 1;
        feedback.textContent = (correct ? "¡Correcto! " : "Revisa tu respuesta. ") + item.why
          + (last ? ` Acertaste ${score} de ${cases.length}.` : "");
        next.textContent = last ? "Repetir práctica" : "Siguiente caso →";
        next.hidden = false;
      };
      options.append(button);
    });
  }

  next.onclick = () => {
    index = (index + 1) % cases.length;
    if (!index) score = 0;
    renderCase();
    options.firstElementChild.focus();
  };
  renderCase();
}
