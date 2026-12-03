const titles = [
  "Fundamentos de seguridad neonatal",
  "Vigilancia clínica del neonato",
  "Cuidados básicos seguros",
  "Dispositivos y prevención de infecciones",
  "Familia y Método Canguro",
  "Ejecución segura del Método Canguro",
  "Nutrición segura y lactancia",
  "Tamizaje y vacunación",
  "Registro clínico y egreso seguro",
  "Uso racional de antimicrobianos"
];
const shortTitles = [
  "Seguridad neonatal","Vigilancia clínica","Cuidados básicos","Dispositivos","Participación familiar",
  "Método Canguro","Nutrición","Tamizaje y vacuna","Registro y egreso","Antimicrobianos"
];
const subtitles = [
  "Protección, prevención y colaboración en la atención neonatal.",
  "Estabilidad, signos vitales y respuesta oportuna.",
  "Ambiente térmico, respiración, higiene y seguridad.",
  "Técnicas asépticas y manejo responsable de dispositivos.",
  "Cuidado centrado en la familia y práctica piel con piel.",
  "Preparación, posicionamiento y supervisión clínica.",
  "Lactancia materna, leche humana y trazabilidad.",
  "Detección temprana y esquema de vacunación.",
  "Documentación completa y transición al hogar.",
  "Gobernanza, vigilancia y uso responsable."
];
const moduleImages = [
  ["imagenes/modulo-01-seguridad.jpeg", "Equipo de salud colaborando en una unidad neonatal"],
  ["imagenes/modulo-02-vigilancia.jpeg", "Profesional de salud vigilando a un neonato en incubadora"],
  ["imagenes/modulo-03-cuidados-basicos.jpeg", "Profesional de salud atendiendo a un neonato en incubadora"],
  ["imagenes/modulo-04-infecciones.jpeg", "Ilustración sobre prevención de infecciones en neonatología"],
  ["imagenes/modulo-05-familia.jpeg", "Madre brindando cuidado piel con piel a su neonato"],
  ["imagenes/modulo-06-metodo-canguro.jpeg", "Posiciones seguras para el Método Canguro"],
  ["imagenes/modulo-07-lactancia.jpeg", "Infografía sobre extracción y conservación de leche materna"],
  ["imagenes/modulo-08-tamizaje.jpeg", "Portada de lineamientos para detección de enfermedades metabólicas"],
  ["imagenes/modulo-09-egreso.jpeg", "Equipo de salud orientando a una familia sobre el egreso neonatal"],
  ["imagenes/modulo-10-antimicrobianos.jpeg", "Equipo clínico revisando el cuidado de un neonato"]
];

let course, lessons = [], currentLesson = 0;
let completed = JSON.parse(localStorage.getItem("neonatalCompleted") || "[]");

async function loadCourse() {
  const json = await new Promise((resolve, reject) => {
    const script = document.createElement("script");
    const previousJsonp = window.__jsonp;
    let received = false;
    window.__jsonp = (_name, encoded) => {
      received = true;
      const payload = encoded.replace(/-/g, "+").replace(/_/g, "/");
      const bytes = Uint8Array.from(atob(payload), character => character.charCodeAt(0));
      resolve(new TextDecoder("utf-8").decode(bytes));
    };
    script.src = "runtime-data.js";
    script.onload = () => {
      if (!received) reject(new Error("No se encontraron los datos del curso."));
      if (previousJsonp === undefined) delete window.__jsonp;
      else window.__jsonp = previousJsonp;
    };
    script.onerror = () => {
      if (previousJsonp === undefined) delete window.__jsonp;
      else window.__jsonp = previousJsonp;
      reject(new Error("No fue posible abrir runtime-data.js. Abre index.html desde la carpeta content."));
    };
    document.head.appendChild(script);
  });
  course = JSON.parse(json).course;
  lessons = course.lessons;
  renderNavigation();
  renderLesson(0);
  updateProgress();
}

function renderNavigation() {
  const nav = document.getElementById("lessonNav");
  nav.innerHTML = lessons.map((lesson, i) => `
    <button class="lesson-link ${i === currentLesson ? "active" : ""} ${completed.includes(i) ? "done" : ""}" data-index="${i}">
      <span class="lesson-number">${String(i + 1).padStart(2, "0")}</span>
      <span class="lesson-name">${shortTitles[i] || "Módulo " + (i + 1)}</span>
      <span class="lesson-check">✓</span>
    </button>
  `).join("");
  nav.querySelectorAll(".lesson-link").forEach(button => button.addEventListener("click", () => {
    renderLesson(Number(button.dataset.index));
    document.getElementById("sidebar").classList.remove("open");
  }));
}

function stripHtml(value = "") {
  const div = document.createElement("div");
  div.innerHTML = value;
  return div.textContent || "";
}

function renderLesson(index) {
  currentLesson = index;
  renderNavigation();
  document.getElementById("moduleKicker").textContent = `MÓDULO ${index + 1} DE ${lessons.length}`;
  document.getElementById("moduleTitle").textContent = titles[index];
  document.getElementById("heroEyebrow").textContent = `MÓDULO ${String(index + 1).padStart(2, "0")} · CURSO NEONATAL`;
  document.getElementById("heroTitle").textContent = titles[index];
  document.getElementById("heroDescription").textContent = subtitles[index];
  const [image, imageDescription] = moduleImages[index];
  document.getElementById("heroImage").src = image;
  document.getElementById("heroImage").alt = imageDescription;

  const completeButton = document.getElementById("completeButton");
  completeButton.classList.toggle("done", completed.includes(index));
  completeButton.innerHTML = completed.includes(index)
    ? '<svg viewBox="0 0 24 24"><path d="m5 12 4 4 10-10"/></svg> Completado'
    : '<svg viewBox="0 0 24 24"><path d="m5 12 4 4 10-10"/></svg> Marcar como completado';
  document.getElementById("prevModule").disabled = index === 0;
  document.getElementById("nextModule").disabled = index === lessons.length - 1;

  const content = document.getElementById("lessonContent");
  const blocks = lessons[index].items;
  let html = "";

  blocks.forEach(block => {
    if (block.type === "text") {
      const heading = block.items.find(item => item.heading);
      const paragraphs = block.items.filter(item => item.paragraph).map(item => item.paragraph);
      if (heading || paragraphs.length) {
        html += `<section class="lesson-block"><h3>${stripHtml(heading?.heading || "")}</h3>${paragraphs.join("")}</section>`;
      }
    } else if (block.type === "list") {
      const cls = block.variant === "numbered" ? "numbered-list" : "";
      html += `<section class="lesson-block"><ol class="${cls}">${block.items.map(item => `<li>${item.paragraph || ""}</li>`).join("")}</ol></section>`;
    } else if (block.type === "interactive") {
      const variant = block.variant || "accordion";
      if (variant === "flashcard") {
        html += `<section class="lesson-block flashcard-section"><h3>${stripHtml(block.title || "Tarjetas de aprendizaje")}</h3><p class="interaction-hint">Selecciona una tarjeta para ver la explicación.</p><div class="flashcard-grid">`;
        html += block.items.map((item, itemIndex) => {
          const front = item.front?.description || item.title || `Tarjeta ${itemIndex + 1}`;
          const back = item.back?.description || item.description || "";
          return `<button type="button" class="flashcard" aria-pressed="false">
            <span class="flashcard-side flashcard-front">${front}<small>Ver explicación ↻</small></span>
            <span class="flashcard-side flashcard-back">${back || `<p>${stripHtml(front)}</p>`}<small>Volver ↻</small></span>
          </button>`;
        }).join("") + "</div></section>";
      } else if (variant === "process") {
        html += `<section class="lesson-block process-section"><h3>${stripHtml(block.title || "Proceso de atención")}</h3><ol class="process-list">`;
        html += block.items.filter(item => !item.isHidden).map(item =>
          `<li><div><strong>${stripHtml(item.title || "")}</strong>${item.description || ""}</div></li>`
        ).join("") + "</ol></section>";
      } else if (variant === "sorting") {
        html += `<section class="lesson-block sorting-section"><h3>${stripHtml(block.title || "Actividad: organiza los pasos")}</h3><p class="interaction-hint">Elementos de la actividad</p><ol class="sorting-list">`;
        html += block.items.map(item => `<li>${stripHtml(item.title || "")}</li>`).join("") + "</ol></section>";
      } else {
        html += `<section class="lesson-block accordion"><h3>${stripHtml(block.title || "Contenido clave")}</h3>`;
        html += block.items.map((item, itemIndex) => {
          const frontText = stripHtml(item.front?.description || "");
          const plainDescription = stripHtml(item.description || item.back?.description || "");
          const firstSentence = plainDescription.split(/[.!?]/)[0].trim();
          const fallbackTitle = item.title || frontText || (firstSentence ? firstSentence.slice(0, 90) : `Contenido clave ${itemIndex + 1}`);
          const title = stripHtml(fallbackTitle).trim();
          const description = item.description || item.back?.description || item.front?.description || `<p>${title}</p>`;
          return `<details><summary>${title}</summary>${description}</details>`;
        }).join("") + "</section>";
      }
    } else if (block.type === "knowledgeCheck") {
      block.items.forEach((question, qIndex) => {
        html += renderQuiz(question, index, qIndex);
      });
    }
  });
  content.innerHTML = html || '<div class="empty-state">Selecciona otro módulo para explorar el contenido.</div>';
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function renderQuiz(question, lessonIndex, questionIndex) {
  const qid = `q-${lessonIndex}-${questionIndex}`;
  return `<section class="lesson-block quiz" id="${qid}">
    <span class="eyebrow">COMPRUEBA TU APRENDIZAJE</span>
    <h3>${stripHtml(question.title)}</h3>
    <div class="answers">${question.answers.map((answer, i) =>
      `<button class="answer" data-correct="${answer.correct}" data-feedback="${encodeURIComponent(answer.feedback || "")}">${answer.title}</button>`
    ).join("")}</div>
    <p class="feedback"></p>
  </section>`;
}

document.addEventListener("click", event => {
  const flashcard = event.target.closest(".flashcard");
  if (flashcard) {
    const flipped = flashcard.classList.toggle("is-flipped");
    flashcard.setAttribute("aria-pressed", String(flipped));
    return;
  }
  const answer = event.target.closest(".answer");
  if (!answer) return;
  const group = answer.closest(".quiz");
  group.querySelectorAll(".answer").forEach(button => button.classList.remove("correct", "wrong"));
  const correct = answer.dataset.correct === "true";
  answer.classList.add(correct ? "correct" : "wrong");
  if (!correct) group.querySelector('.answer[data-correct="true"]')?.classList.add("correct");
  const feedback = group.querySelector(".feedback");
  feedback.textContent = decodeURIComponent(answer.dataset.feedback);
  feedback.classList.add("show");
});

function updateProgress() {
  const total = lessons.length;
  const count = completed.filter(i => i >= 0 && i < total).length;
  const percent = total ? Math.round(count / total * 100) : 0;
  document.getElementById("progressValue").textContent = percent + "%";
  document.getElementById("progressRing").style.setProperty("--p", percent * 3.6 + "deg");
  document.getElementById("progressLabel").textContent = `${count} de ${total} módulos`;
}

document.getElementById("completeButton").addEventListener("click", () => {
  if (completed.includes(currentLesson)) completed = completed.filter(i => i !== currentLesson);
  else completed.push(currentLesson);
  localStorage.setItem("neonatalCompleted", JSON.stringify(completed));
  renderLesson(currentLesson);
  updateProgress();
});
document.getElementById("prevModule").addEventListener("click", () => { if (currentLesson > 0) renderLesson(currentLesson - 1); });
document.getElementById("nextModule").addEventListener("click", () => { if (currentLesson < lessons.length - 1) renderLesson(currentLesson + 1); });
document.getElementById("menuButton").addEventListener("click", () => document.getElementById("sidebar").classList.toggle("open"));

const resources = [
 ["PDF","Guía Método Canguro","Guia_Metodo_Canguro_CUSN_20261111.pdf"],
 ["PDF","Guía de Lactancia","Guia-Lactancia.pdf"],
 ["PDF","Lineamiento EMC","Lineamiento EMC_Nuevas detecciones 2024.pdf"],
 ["PDF","Control de IAAS","manual_IAAS (1).pdf"],
 ["PDF","Uso de antimicrobianos","GuiaOptimizacionUsoAntimicrobianos2024.pdf"],
 ["PDF","Vacunación universal","LG_PVU_2026.pdf"]
];
document.getElementById("resourceList").innerHTML = resources.map(r =>
  `<a class="resource-link" href="${encodeURI(r[2])}" target="_blank"><span>${r[0]}</span><div><strong>${r[1]}</strong><small>Abrir documento</small></div></a>`
).join("");
const resourcesPanel = document.getElementById("resourcesPanel");
const overlay = document.getElementById("overlay");
function closeResources(){ resourcesPanel.classList.remove("open"); resourcesPanel.setAttribute("aria-hidden","true"); overlay.classList.remove("show"); }
document.getElementById("resourcesButton").addEventListener("click", () => { resourcesPanel.classList.add("open"); resourcesPanel.setAttribute("aria-hidden","false"); overlay.classList.add("show"); });
document.getElementById("closeResources").addEventListener("click", closeResources);
overlay.addEventListener("click", closeResources);

document.getElementById("searchInput").addEventListener("input", event => {
  const term = event.target.value.trim().toLowerCase();
  document.querySelectorAll(".lesson-link").forEach((button, i) => {
    const haystack = (titles[i] + " " + shortTitles[i]).toLowerCase();
    button.style.display = haystack.includes(term) ? "" : "none";
  });
});

const chatAvatar = document.getElementById("chatAvatar");
const chatPanel = document.getElementById("chatPanel");
const chatMessages = document.getElementById("chatMessages");
const micButton = document.getElementById("micButton");
let speechRecognition = null;
let voiceEnabled = true;

function openChat() {
  chatPanel.classList.add("open");
  chatPanel.setAttribute("aria-hidden", "false");
  chatAvatar.setAttribute("aria-expanded", "true");
  document.getElementById("chatInput").focus();
}
function closeChat() {
  chatPanel.classList.remove("open");
  chatPanel.setAttribute("aria-hidden", "true");
  chatAvatar.setAttribute("aria-expanded", "false");
}
chatAvatar.addEventListener("click", () => chatPanel.classList.contains("open") ? closeChat() : openChat());
document.getElementById("closeChat").addEventListener("click", closeChat);

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, character => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;"
  })[character]);
}
function addChatMessage(text, sender = "assistant", allowHtml = false) {
  const wrapper = document.createElement("div");
  wrapper.className = `chat-message ${sender}`;
  const bubble = document.createElement("div");
  bubble.className = "chat-bubble";
  bubble.innerHTML = allowHtml ? text : `<p>${escapeHtml(text)}</p>`;
  wrapper.appendChild(bubble);
  chatMessages.appendChild(wrapper);
  chatMessages.scrollTop = chatMessages.scrollHeight;
  return bubble;
}

addChatMessage("Hola. Soy tu asistente de cuidados neonatales. Pregúntame por seguridad, vigilancia, Método Canguro, lactancia o cualquier módulo del curso.");

function collectModuleText(moduleIndex) {
  const parts = [];
  function visit(value) {
    if (!value || typeof value !== "object") return;
    if (typeof value.heading === "string") parts.push(value.heading);
    if (typeof value.paragraph === "string") parts.push(stripHtml(value.paragraph));
    if (typeof value.title === "string") parts.push(value.title);
    if (typeof value.description === "string") parts.push(stripHtml(value.description));
    if (typeof value.title === "string" && value.feedback) parts.push(value.feedback);
    Object.values(value).forEach(child => {
      if (Array.isArray(child)) child.forEach(visit);
      else if (typeof child === "object") visit(child);
    });
  }
  visit(lessons[moduleIndex]);
  return [...new Set(parts.map(text => text.replace(/\s+/g, " ").trim()).filter(text => text.length > 20))];
}

function findCourseAnswer(question) {
  const normalized = question.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  const words = normalized.split(/[^a-z0-9]+/).filter(word => word.length > 3);
  if (!words.length) return null;

  const matches = [];
  lessons.forEach((lesson, moduleIndex) => {
    collectModuleText(moduleIndex).forEach(text => {
      const haystack = text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
      const score = words.reduce((total, word) => total + (haystack.includes(word) ? 1 : 0), 0);
      if (score > 0) matches.push({ moduleIndex, text, score });
    });
  });
  matches.sort((a, b) => b.score - a.score);
  return matches.slice(0, 3);
}

function buildChatAnswer(question) {
  const matches = findCourseAnswer(question);
  if (!matches) return "<p>Cuéntame un poco más: ¿te interesa vigilancia, cuidados básicos, infecciones, Método Canguro, lactancia, tamizaje, egreso o antimicrobianos?</p>";

  const unique = [...new Map(matches.map(match => [match.text, match])).values()];
  if (!unique.length) return "<p>No encontré una coincidencia exacta. Puedes elegir un tema:</p><ul><li><button data-module=\"1\">Seguridad neonatal</button></li><li><button data-module=\"4\">Método Canguro</button></li><li><button data-module=\"9\">Uso de antimicrobianos</button></li></ul>";

  const moduleNames = [...new Set(unique.map(match => match.moduleIndex))];
  let html = "<p>Relacioné tu pregunta con el curso:</p><ul>";
  unique.slice(0, 3).forEach(match => {
    html += `<li>${escapeHtml(match.text.slice(0, 220))}${match.text.length > 220 ? "..." : ""}</li>`;
  });
  html += "</ul>";
  html += moduleNames.slice(0, 2).map(index =>
    `<button data-module="${index}">Abrir módulo: ${escapeHtml(titles[index])}</button>`
  ).join(" · ");
  return html;
}

function speakText(htmlOrText) {
  if (!voiceEnabled || !("speechSynthesis" in window)) return;
  window.speechSynthesis.cancel();
  const temp = document.createElement("div");
  temp.innerHTML = htmlOrText;
  const utterance = new SpeechSynthesisUtterance(temp.textContent.replace(/\s+/g, " ").trim());
  utterance.lang = "es-MX";
  utterance.rate = 0.95;
  utterance.pitch = 1;
  window.speechSynthesis.speak(utterance);
}

function setupSpeechRecognition() {
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRecognition) {
    micButton.title = "Tu navegador no admite reconocimiento de voz";
    micButton.disabled = true;
    return;
  }
  speechRecognition = new SpeechRecognition();
  speechRecognition.lang = "es-MX";
  speechRecognition.interimResults = false;
  speechRecognition.continuous = false;

  speechRecognition.onstart = () => micButton.classList.add("listening");
  speechRecognition.onend = () => micButton.classList.remove("listening");
  speechRecognition.onerror = event => {
    micButton.classList.remove("listening");
    if (event.error === "not-allowed") {
      addChatMessage("Necesito permiso para usar el micrófono. Actívalo en el candado del navegador.");
    } else if (event.error !== "no-speech") {
      addChatMessage("No pude escuchar el audio. Intenta de nuevo.");
    }
  };
  speechRecognition.onresult = event => {
    const transcript = event.results[0][0].transcript.trim();
    if (!transcript) return;
    document.getElementById("chatInput").value = transcript;
    document.getElementById("chatForm").requestSubmit();
  };
}
setupSpeechRecognition();

micButton.addEventListener("click", () => {
  if (!speechRecognition) return;
  if (micButton.classList.contains("listening")) speechRecognition.stop();
  else {
    openChat();
    speechRecognition.start();
  }
});

const voiceToggle = document.getElementById("voiceToggle");
voiceToggle.addEventListener("click", () => {
  voiceEnabled = !voiceEnabled;
  voiceToggle.classList.toggle("muted", !voiceEnabled);
  voiceToggle.title = voiceEnabled ? "Respuesta por voz activada" : "Respuesta por voz desactivada";
  if (!voiceEnabled && "speechSynthesis" in window) window.speechSynthesis.cancel();
});

document.getElementById("chatForm").addEventListener("submit", event => {
  event.preventDefault();
  const input = document.getElementById("chatInput");
  const question = input.value.trim();
  if (!question) return;
  addChatMessage(question, "user");
  input.value = "";

  const typing = addChatMessage('<div class="typing"><i></i><i></i><i></i></div>', "assistant", true);
  setTimeout(() => {
    const answer = buildChatAnswer(question);
    typing.innerHTML = answer;
    speakText(answer);
  }, 420);
});

chatMessages.addEventListener("click", event => {
  const moduleButton = event.target.closest("[data-module]");
  if (!moduleButton) return;
  const index = Number(moduleButton.dataset.module);
  renderLesson(index);
  closeChat();
});

loadCourse().catch(error => {
  document.getElementById("lessonContent").innerHTML = `<div class="empty-state">No fue posible cargar el curso: ${error.message}</div>`;
});
