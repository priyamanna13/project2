// ==========================================================================
// Daybook — Interactive To-Do List with LocalStorage
// Architecture: single centralized `tasks` array, `load()` / `save()`,
// `render()` rebuilding the DOM from state, and event delegation on the list.
// ==========================================================================

const STORAGE_KEY = "tasks";

// DOM element references
const form = document.getElementById("form");
const input = document.getElementById("text");
const list = document.getElementById("list");
const countEl = document.getElementById("count");
const clearCompletedBtn = document.getElementById("clear-completed");
const filterButtons = document.querySelectorAll(".filter-btn");
const emptyState = document.getElementById("empty-state");
const emptyTitle = document.getElementById("empty-title");
const emptySubtitle = document.getElementById("empty-subtitle");

// Application state
let tasks = load();
let currentFilter = "all"; // "all" | "active" | "done"

/**
 * Load saved tasks from LocalStorage on startup.
 * Uses try/catch so corrupted or invalid JSON never crashes the app.
 */
function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    // Keep only valid task objects with expected shape
    return parsed.filter(
      (item) =>
        item &&
        typeof item.id === "number" &&
        typeof item.text === "string" &&
        typeof item.done === "boolean"
    );
  } catch (error) {
    return [];
  }
}

/**
 * Save the current `tasks` array to LocalStorage as a JSON string.
 */
function save() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

/**
 * Generate a unique numeric ID for a new task.
 * Prevents collisions if multiple tasks are added within the same millisecond.
 */
function createTaskId() {
  let id = Date.now();
  while (tasks.some((task) => task.id === id)) {
    id += 1;
  }
  return id;
}

/**
 * Return the subset of tasks matching `currentFilter`.
 */
function getVisibleTasks() {
  if (currentFilter === "active") {
    return tasks.filter((task) => !task.done);
  }
  if (currentFilter === "done") {
    return tasks.filter((task) => task.done);
  }
  return tasks;
}

/**
 * Update the empty-state message depending on whether any tasks exist
 * or whether the active filter simply has no matches.
 */
function updateEmptyState(visibleCount) {
  if (visibleCount > 0) {
    emptyState.hidden = true;
    return;
  }

  emptyState.hidden = false;

  if (tasks.length === 0) {
    emptyTitle.textContent = "Your list is clear";
    emptySubtitle.textContent = "Add a task above or press Enter to begin.";
  } else if (currentFilter === "active") {
    emptyTitle.textContent = "No active tasks";
    emptySubtitle.textContent = "Everything on your list is completed.";
  } else {
    emptyTitle.textContent = "No completed tasks yet";
    emptySubtitle.textContent = "Mark a task done to see it here.";
  }
}

/**
 * Rebuild the task list DOM, remaining counter, and toolbar state
 * directly from the `tasks` array.
 */
function render() {
  list.innerHTML = "";

  const visibleTasks = getVisibleTasks();

  visibleTasks.forEach((task) => {
    const li = document.createElement("li");
    li.dataset.id = String(task.id);
    li.className = task.done ? "task-item done" : "task-item";

    // Checkbox-style toggle button
    const checkbox = document.createElement("button");
    checkbox.type = "button";
    checkbox.className = "toggle-btn";
    checkbox.dataset.action = "toggle";
    checkbox.textContent = task.done ? "✓" : "";
    checkbox.setAttribute(
      "aria-label",
      task.done ? `Mark "${task.text}" as active` : `Mark "${task.text}" as done`
    );

    // Task label — textContent safely escapes any HTML/script characters
    const label = document.createElement("span");
    label.className = "task-text";
    label.textContent = task.text;

    // Action buttons wrapper
    const actions = document.createElement("div");
    actions.className = "task-actions";

    const statusBtn = document.createElement("button");
    statusBtn.type = "button";
    statusBtn.className = "status-btn";
    statusBtn.dataset.action = "toggle";
    statusBtn.textContent = task.done ? "Undo" : "Done";

    const deleteBtn = document.createElement("button");
    deleteBtn.type = "button";
    deleteBtn.className = "delete-btn";
    deleteBtn.dataset.action = "delete";
    deleteBtn.textContent = "Delete";
    deleteBtn.setAttribute("aria-label", `Delete "${task.text}"`);

    actions.append(statusBtn, deleteBtn);
    li.append(checkbox, label, actions);
    list.append(li);
  });

  // Update remaining-tasks counter
  const remainingCount = tasks.filter((task) => !task.done).length;
  countEl.textContent =
    remainingCount === 1 ? "1 task left" : `${remainingCount} tasks left`;

  // Enable Clear Completed only when at least one task is done
  const completedCount = tasks.length - remainingCount;
  clearCompletedBtn.disabled = completedCount === 0;

  updateEmptyState(visibleTasks.length);
}

/**
 * Handle form submission (Add button click or Enter key).
 * Rejects empty or whitespace-only input.
 */
form.addEventListener("submit", (event) => {
  event.preventDefault();
  const text = input.value.trim();
  if (!text) {
    input.value = "";
    input.focus();
    return;
  }

  tasks.push({
    id: createTaskId(),
    text,
    done: false
  });

  input.value = "";
  input.focus();
  save();
  render();
});

/**
 * Event delegation: one click listener on the task list handles
 * toggling completion and deleting individual tasks by ID.
 */
list.addEventListener("click", (event) => {
  const actionButton = event.target.closest("[data-action]");
  if (!actionButton) return;

  const listItem = actionButton.closest("li");
  if (!listItem) return;

  const id = Number(listItem.dataset.id);
  const action = actionButton.dataset.action;

  if (action === "delete") {
    tasks = tasks.filter((task) => task.id !== id);
  } else if (action === "toggle") {
    tasks = tasks.map((task) =>
      task.id === id ? { ...task, done: !task.done } : task
    );
  }

  save();
  render();
});

/**
 * Filter controls: switch between All, Active, and Done views.
 */
filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    currentFilter = button.dataset.filter;

    filterButtons.forEach((btn) => {
      const isSelected = btn === button;
      btn.classList.toggle("is-active", isSelected);
      btn.setAttribute("aria-pressed", String(isSelected));
    });

    render();
  });
});

/**
 * Clear Completed button: removes all tasks marked as done.
 */
clearCompletedBtn.addEventListener("click", () => {
  tasks = tasks.filter((task) => !task.done);
  save();
  render();
});

// Initial render on page load
render();
