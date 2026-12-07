

const API_BASE = "https://cloud-practice-6.kentkop746.workers.dev";

const tasksContainer = document.getElementById("tasks");
const statsContainer = document.getElementById("stats");
const message = document.getElementById("message");
const refreshBtn = document.getElementById("refreshBtn");
const newTasksBtn = document.getElementById("newTasksBtn");

let allTasks = [];
let showOnlyNew = false;

// Завантаження завдань
async function loadTasks() {
  message.textContent = "Завантаження завдань...";
  message.className = "";

  try {
    const response = await fetch(`${API_BASE}/api/tasks`);

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const data = await response.json();
    allTasks = data.tasks || [];

    renderTasks();

    message.textContent = `Завантажено: ${allTasks.length}`;
  } catch (error) {
    message.textContent = `Помилка: ${error.message}`;
    message.className = "error";
  }
}

// Завантаження статистики
async function loadStats() {
  try {
    const response = await fetch(`${API_BASE}/api/stats`);

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const data = await response.json();
    const s = data.stats;

    statsContainer.innerHTML = `
      <div class="stat"><strong>Усього</strong><br>${s.total}</div>
      <div class="stat"><strong>Нові</strong><br>${s.new}</div>
      <div class="stat"><strong>У роботі</strong><br>${s.in_progress}</div>
      <div class="stat"><strong>Виконані</strong><br>${s.done}</div>
      <div class="stat"><strong>Пріоритет 3</strong><br>${s.high_priority}</div>
    `;
  } catch (error) {
    statsContainer.innerHTML =
      '<p class="error">Не вдалося завантажити статистику</p>';
  }
}

// Відображення завдань
function renderTasks() {
  tasksContainer.innerHTML = "";

  const visibleTasks = showOnlyNew
    ? allTasks.filter(task => task.status === "new")
    : allTasks;

  if (visibleTasks.length === 0) {
    tasksContainer.textContent = "Завдань не знайдено.";
    return;
  }

  for (const task of visibleTasks) {
    const card = document.createElement("article");
    card.className = `task priority-${task.priority}`;

    const categoryName = task.category?.name || "Без категорії";

    card.innerHTML = `
      <h3>${escapeHtml(task.title)}</h3>
      <p><strong>Категорія:</strong> ${escapeHtml(categoryName)}</p>
      <p><strong>Статус:</strong> ${escapeHtml(task.status)}</p>
      <p><strong>Пріоритет:</strong> ${task.priority}</p>
    `;

    tasksContainer.appendChild(card);
  }
}

// Захист тексту від HTML-вставок
function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

// Перемикання відображення нових завдань
function toggleNewTasks() {
  showOnlyNew = !showOnlyNew;

  newTasksBtn.textContent = showOnlyNew
    ? "Показати всі"
    : "Тільки нові";

  renderTasks();
}

// Оновлення всіх даних
async function loadAll() {
  await Promise.all([
    loadTasks(),
    loadStats()
  ]);
}

// Обробники кнопок
newTasksBtn.addEventListener("click", toggleNewTasks);
refreshBtn.addEventListener("click", loadAll);

// Початкове завантаження
loadAll();

