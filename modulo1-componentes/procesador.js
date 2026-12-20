"use strict";
{
  const cores = document.querySelector("#cores");
  const job = document.querySelector("#job");
  const photos = document.querySelector("#photos");

  for (let i = 1; i <= 8; i++) {
    const photo = document.createElement("span");
    photo.textContent = i;
    photos.append(photo);
  }

  function simulate() {
    const parallel = job.value === "parallel";
    const active = parallel ? Number(cores.value) : 1;
    const turns = Math.ceil(photos.children.length / active);
    photos.style.gridTemplateColumns = `repeat(${active}, 1fr)`;
    const reason = parallel
      ? "Cada foto se puede editar por separado. Prueba a cambiar el número de núcleos."
      : "Cada foto necesita el resultado de la anterior. Aunque haya más núcleos, solo puede avanzar una foto por turno.";
    document.querySelector("#estimate").textContent =
      `${turns} ${turns === 1 ? "turno" : "turnos"}. ${reason}`;
  }
  cores.addEventListener("change", simulate);
  job.addEventListener("change", simulate);
  simulate();

  const cases = [
    {
      question: "Una PC con un Core i5-14400F no muestra imagen por el HDMI de la placa. ¿Qué revisas primero?",
      options: ["Si el monitor está conectado a una tarjeta gráfica dedicada", "La frecuencia del procesador"],
      answer: 0,
      why: "El sufijo F indica que este procesador carece de gráficos integrados. En una PC convencional, conecta el monitor a la tarjeta gráfica dedicada."
    },
    {
      question: "El procesador nuevo encaja en el zócalo. ¿Cómo confirmas que funcionará?",
      options: ["Basta con que encaje", "Consulto la lista de CPU y la versión de BIOS del fabricante de la placa"],
      answer: 1,
      why: "Dos procesadores con el mismo zócalo pueden necesitar versiones distintas del firmware de la placa."
    },
    {
      question: "Una aplicación procesa las fotos en cadena. ¿Qué ocurrirá en el simulador al pasar de dos a ocho núcleos?",
      options: ["Tardará un turno", "Seguirá necesitando ocho turnos"],
      answer: 1,
      why: "Cada paso espera el resultado del anterior. Los núcleos adicionales ayudan cuando hay trabajo independiente."
    }
  ];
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
