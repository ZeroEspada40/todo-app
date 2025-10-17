// ====== todo-app: исправленный полный script.js ======

// Элементы страницы
const input = document.getElementById("task-input");
const addBtn = document.getElementById("add-btn");
const taskList = document.getElementById("task-list");
const clearBtn = document.getElementById("clear-btn");
const filterButtons = document.querySelectorAll(".filter-btn");
const themeToggle = document.getElementById("theme-toggle");

// Состояние
let tasks = JSON.parse(localStorage.getItem("tasks")) || [];
let currentFilter = "all";

// ====== УВЕДОМЛЕНИЕ ======
function showToast(message) {
  const toast = document.createElement("div");
  toast.classList.add("toast");
  toast.textContent = message;
  document.body.appendChild(toast);
  setTimeout(() => {
    toast.style.opacity = "0";
    toast.style.transform = "translateY(40px)";
  }, 2000);
  setTimeout(() => toast.remove(), 2500);
}

// ====== СОХРАНЕНИЕ ======
function saveTasks() {
  localStorage.setItem("tasks", JSON.stringify(tasks));
  renderTasks();
}

// ====== РЕНДЕР ======
function renderTasks() {
  taskList.innerHTML = "";

  tasks.forEach((task, index) => {
    if (currentFilter === "active" && task.completed) return;
    if (currentFilter === "completed" && !task.completed) return;

    const li = document.createElement("li");
    li.className = task.completed ? "completed" : "";
    li.innerHTML = `
      <span class="task-text">${escapeHtml(task.text)}</span>
      <button class="delete-btn" aria-label="Удалить задачу">✖</button>
    `;
    li.dataset.index = index;

    // Переключение выполненности
    li.addEventListener("click", (e) => {
      if (e.target.closest("button")) return;
      const idx = Number(li.dataset.index);
      tasks[idx].completed = !tasks[idx].completed;
      saveTasks();
    });

    // Удаление
    li.querySelector(".delete-btn").addEventListener("click", (e) => {
      e.stopPropagation();
      li.classList.add("removed");
      setTimeout(() => {
        const idx = Number(li.dataset.index);
        tasks.splice(idx, 1);
        saveTasks();
        showToast("Задача удалена ❌");
      }, 300);
    });

    taskList.appendChild(li);
  });
}

// ====== БЕЗОПАСНОСТЬ ТЕКСТА ======
function escapeHtml(text) {
  const map = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;" };
  return text.replace(/[&<>"']/g, (m) => map[m]);
}

// ====== ДОБАВЛЕНИЕ ЗАДАЧ ======
addBtn.addEventListener("click", () => {
  const text = input.value.trim();
  if (!text) return;
  tasks.push({ text, completed: false });
  input.value = "";
  saveTasks();
  showToast("Задача добавлена ✅");
});

// Enter добавляет задачу
input.addEventListener("keydown", (e) => {
  if (e.key === "Enter") addBtn.click();
});

// ====== ОЧИСТИТЬ ВСЕ ======
clearBtn.addEventListener("click", () => {
  if (tasks.length === 0) {
    showToast("Список пуст 😅");
    return;
  }
  document.querySelectorAll("#task-list li").forEach(li => li.classList.add("removed"));
  setTimeout(() => {
    tasks = [];
    saveTasks();
    showToast("Все задачи очищены 🗑️");
  }, 250);
});

// ====== ФИЛЬТРЫ ======
filterButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    filterButtons.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    currentFilter = btn.dataset.filter;
    renderTasks();
  });
});

// ====== ТЕМА ======
themeToggle.addEventListener("click", () => {
  document.body.classList.toggle("light-theme");
  const isLight = document.body.classList.contains("light-theme");
  themeToggle.textContent = isLight ? "☀️" : "🌙";
  localStorage.setItem("theme", isLight ? "light" : "dark");
});

window.addEventListener("load", () => {
  const saved = localStorage.getItem("theme");
  if (saved === "light") {
    document.body.classList.add("light-theme");
    themeToggle.textContent = "☀️";
  }
  renderTasks();
});
