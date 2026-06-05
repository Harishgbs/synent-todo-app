(function () {
  'use strict';

  // ============================================================
  // State
  // ============================================================
  let tasks = [];
  let currentFilter = 'all';
  let editingId = null;

  // ============================================================
  // DOM References
  // ============================================================
  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => document.querySelectorAll(sel);

  const taskForm = $('#task-form');
  const taskInput = $('#task-input');
  const taskList = $('#task-list');
  const emptyState = $('#empty-state');
  const emptyFilter = $('#empty-filter');
  const totalCounter = $('#total-counter');
  const activeCounter = $('#active-counter');
  const completedCounter = $('#completed-counter');
  const filterBtns = $$('.filter-btn');
  const clearCompletedBtn = $('#clear-completed');
  const progressBar = $('#progress-bar');
  const modalOverlay = $('#modal-overlay');
  const modalConfirm = $('#modal-confirm');
  const modalCancel = $('#modal-cancel');
  const toast = $('#toast');
  const themeToggle = $('#theme-toggle');

  let deleteTargetId = null;

  // ============================================================
  // localStorage
  // ============================================================
  const STORAGE_KEY = 'synent_todo_tasks';

  function loadTasks() {
    try {
      const data = localStorage.getItem(STORAGE_KEY);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  }

  function saveTasks() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  }

  // ============================================================
  // Helpers
  // ============================================================
  function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  }

  function getFilteredTasks() {
    if (currentFilter === 'active') return tasks.filter(t => !t.completed);
    if (currentFilter === 'completed') return tasks.filter(t => t.completed);
    return tasks;
  }

  function formatDate(ts) {
    const d = new Date(ts);
    const now = new Date();
    const diff = now - d;
    if (diff < 60000) return 'Just now';
    if (diff < 3600000) return Math.floor(diff / 60000) + 'm ago';
    if (diff < 86400000) return Math.floor(diff / 3600000) + 'h ago';
    return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
  }

  // ============================================================
  // Toast
  // ============================================================
  let toastTimer = null;

  function showToast(msg) {
    toast.textContent = msg;
    toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { toast.hidden = true; }, 2200);
  }

  // ============================================================
  // Modal
  // ============================================================
  function showModal(taskId) {
    deleteTargetId = taskId;
    modalOverlay.hidden = false;
    modalConfirm.focus();
  }

  function hideModal() {
    modalOverlay.hidden = true;
    deleteTargetId = null;
  }

  modalConfirm.addEventListener('click', function () {
    if (deleteTargetId !== null) {
      deleteTask(deleteTargetId);
      hideModal();
    }
  });

  modalCancel.addEventListener('click', hideModal);

  modalOverlay.addEventListener('click', function (e) {
    if (e.target === modalOverlay) hideModal();
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !modalOverlay.hidden) hideModal();
  });

  // ============================================================
  // Render
  // ============================================================
  function render() {
    const filtered = getFilteredTasks();
    const hasTasks = tasks.length > 0;
    const hasVisible = filtered.length > 0;

    // Empty states
    emptyState.style.display = (hasTasks || currentFilter !== 'all') ? 'none' : 'flex';
    emptyFilter.style.display = (hasTasks && !hasVisible) ? 'flex' : 'none';

    // Counters
    const active = tasks.filter(t => !t.completed).length;
    const completed = tasks.filter(t => t.completed).length;
    totalCounter.textContent = tasks.length;
    activeCounter.textContent = active;
    completedCounter.textContent = completed;

    // Progress bar
    const pct = tasks.length > 0 ? Math.round((completed / tasks.length) * 100) : 0;
    progressBar.style.width = pct + '%';

    // Render tasks
    const existing = taskList.querySelectorAll('.task-item');
    existing.forEach(el => el.remove());

    filtered.forEach(task => {
      taskList.insertAdjacentHTML('beforeend', createTaskHTML(task));
    });

    // Attach events to new tasks
    filtered.forEach(task => {
      const el = taskList.querySelector(`[data-id="${task.id}"]`);
      if (!el) return;
      attachTaskEvents(el, task);
    });

    // Filter buttons
    filterBtns.forEach(btn => {
      const filter = btn.dataset.filter;
      const isActive = filter === currentFilter;
      btn.classList.toggle('filter-btn--active', isActive);
      btn.setAttribute('aria-pressed', isActive);
    });
  }

  function createTaskHTML(task) {
    const checked = task.completed ? 'checked' : '';
    const completedClass = task.completed ? 'task-item--completed' : '';
    return `
      <div class="task-item ${completedClass}" data-id="${task.id}" role="listitem">
        <label class="task-item__checkbox" aria-label="${task.completed ? 'Mark as incomplete' : 'Mark as complete'}">
          <input type="checkbox" ${checked} class="task-checkbox">
          <span class="task-item__check">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
          </span>
        </label>
        <span class="task-item__text" data-editable>${escapeHtml(task.text)}</span>
        <span class="task-item__date">${formatDate(task.createdAt)}</span>
        <div class="task-item__actions">
          <button class="task-item__btn task-item__btn--edit" aria-label="Edit task">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
          </button>
          <button class="task-item__btn task-item__btn--delete" aria-label="Delete task">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
          </button>
        </div>
      </div>
    `;
  }

  function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  // ============================================================
  // Task Events
  // ============================================================
  function attachTaskEvents(el, task) {
    // Checkbox
    const checkbox = el.querySelector('.task-checkbox');
    checkbox.addEventListener('change', function () {
      toggleTask(task.id);
    });

    // Delete
    const deleteBtn = el.querySelector('.task-item__btn--delete');
    deleteBtn.addEventListener('click', function () {
      showModal(task.id);
    });

    // Edit
    const editBtn = el.querySelector('.task-item__btn--edit');
    const textEl = el.querySelector('[data-editable]');

    editBtn.addEventListener('click', function () {
      startEditing(task.id, textEl);
    });
  }

  // ============================================================
  // CRUD Operations
  // ============================================================
  function addTask(text) {
    const trimmed = text.trim();
    if (!trimmed) return;

    const task = {
      id: generateId(),
      text: trimmed,
      completed: false,
      createdAt: Date.now()
    };

    tasks.unshift(task);
    saveTasks();
    render();
    showToast('Task added');
    taskInput.value = '';
    taskInput.focus();
  }

  function deleteTask(id) {
    tasks = tasks.filter(t => t.id !== id);
    saveTasks();
    render();
    showToast('Task deleted');
  }

  function toggleTask(id) {
    const task = tasks.find(t => t.id === id);
    if (task) {
      task.completed = !task.completed;
      saveTasks();
      render();
      showToast(task.completed ? 'Task completed' : 'Task reopened');
    }
  }

  function updateTaskText(id, newText) {
    const trimmed = newText.trim();
    if (!trimmed) return;
    const task = tasks.find(t => t.id === id);
    if (task) {
      task.text = trimmed;
      saveTasks();
      render();
      showToast('Task updated');
    }
  }

  function clearCompleted() {
    const completed = tasks.filter(t => t.completed);
    if (completed.length === 0) {
      showToast('No completed tasks');
      return;
    }
    tasks = tasks.filter(t => !t.completed);
    saveTasks();
    render();
    showToast('Cleared completed tasks');
  }

  // ============================================================
  // Inline Editing
  // ============================================================
  function startEditing(id, textEl) {
    if (editingId === id) return;
    editingId = id;

    const original = textEl.textContent;
    textEl.contentEditable = 'true';
    textEl.focus();

    // Select all text
    const range = document.createRange();
    range.selectNodeContents(textEl);
    const sel = window.getSelection();
    sel.removeAllRanges();
    sel.addRange(range);

    function finish(save) {
      if (editingId !== id) return;
      editingId = null;
      textEl.contentEditable = 'false';
      if (save && textEl.textContent.trim()) {
        updateTaskText(id, textEl.textContent);
      } else {
        textEl.textContent = original;
      }
    }

    textEl.addEventListener('keydown', function handler(e) {
      if (e.key === 'Enter') {
        e.preventDefault();
        finish(true);
      }
      if (e.key === 'Escape') {
        finish(false);
      }
      textEl.removeEventListener('keydown', handler);
    });

    textEl.addEventListener('blur', function handler() {
      finish(true);
      textEl.removeEventListener('blur', handler);
    }, { once: true });
  }

  // ============================================================
  // Event Listeners
  // ============================================================
  taskForm.addEventListener('submit', function (e) {
    e.preventDefault();
    addTask(taskInput.value);
  });

  filterBtns.forEach(btn => {
    if (btn.dataset.filter) {
      btn.addEventListener('click', function () {
        currentFilter = btn.dataset.filter;
        render();
      });
    }
  });

  clearCompletedBtn.addEventListener('click', clearCompleted);

  // ============================================================
  // Theme
  // ============================================================
  const THEME_KEY = 'synent_todo_theme';

  function getSavedTheme() {
    try {
      return localStorage.getItem(THEME_KEY);
    } catch { return null; }
  }

  function saveTheme(theme) {
    try { localStorage.setItem(THEME_KEY, theme); } catch { }
  }

  function setTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    themeToggle.setAttribute('aria-label', theme === 'light' ? 'Switch to dark theme' : 'Switch to light theme');
    saveTheme(theme);
  }

  const savedTheme = getSavedTheme();
  if (savedTheme === 'light') {
    setTheme('light');
  } else {
    setTheme('dark');
  }

  themeToggle.addEventListener('click', function () {
    const current = document.documentElement.getAttribute('data-theme');
    setTheme(current === 'light' ? 'dark' : 'light');
  });

  // ============================================================
  // Loading
  // ============================================================
  const appCard = $('.app__card');
  appCard.classList.add('app__card--loading');

  // ============================================================
  // Init
  // ============================================================
  tasks = loadTasks();
  render();

  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      appCard.classList.remove('app__card--loading');
    });
  });

})();
