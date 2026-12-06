
const API_BASE = "https://cloud-practice-6.kentkop746.workers.dev";

const tasksContainer = document.getElementById("tasks");
const statsContainer = document.getElementById("stats");
const message = document.getElementById("message");
const refreshBtn = document.getElementById("refreshBtn");
const searchInput = document.getElementById("searchInput");

let allTasks = [];

async function loadTasks() {
  message.textContent = "Завантаження завдань...";
  message.className = "";

  try {
    const response = await fetch(`${API_BASE}/api/tasks`);

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const data = await response.json();

    allTasks = data.tasks;
    renderTasks(allTasks);

    message.textContent = `Завантажено: ${data.count}`;
  } catch (error) {
    message.textContent = `Помилка: ${error.message}`;
    message.className = "error";
  }
}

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
      `<p class="error">Не вдалося завантажити статистику</p>`;
  }
}

function renderTasks(tasks) {
  tasksContainer.innerHTML = "";

  if (tasks.length === 0) {
    tasksContainer.textContent = "Завдань не знайдено.";
    return;
  }

  for (const task of tasks) {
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

function searchTasks() {
  const query = searchInput.value.trim().toLowerCase();

  const filteredTasks = allTasks.filter(task =>
    String(task.title).toLowerCase().includes(query)
  );

  renderTasks(filteredTasks);
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

async function loadAll() {
  await Promise.all([loadTasks(), loadStats()]);
}

searchInput.addEventListener("input", searchTasks);
refreshBtn.addEventListener("click", loadAll);

loadAll();
