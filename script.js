// ===== 1. Data: yehi single source of truth hai =====
const STATUSES = ['todo', 'doing', 'done'];

const STORAGE_KEY = 'taskflow-tasks';

// Saved tasks load karo. Kuch saved na ho ya data kharab ho to khali array
function loadTasks() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (Array.isArray(saved)) {
      return saved.filter(task =>
        task && typeof task.title === 'string' && STATUSES.includes(task.status)
      );
    }
  } catch (error) {
    // kharab data ho to ignore karo
  }
  return [];
}

function saveTasks() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  } catch (error) {
    // storage band ho to bhi app chalta rahe
  }
}

let tasks = loadTasks();

const form = document.querySelector('#task-form');
const titleInput = document.querySelector('#task-input');
const prioritySelect = document.querySelector('#task-priority');
const noteInput = document.querySelector('#task-note');
const dateInput = document.querySelector('#task-date');
const board = document.querySelector('.board');
const searchInput = document.querySelector('#search-input');
const priorityFilterSelect = document.querySelector('#filter-priority');
const importBtn = document.querySelector('#import-btn');
const clearBtn = document.querySelector('#clear-btn');
const statusText = document.querySelector('#status');

// Search aur filter ki values (ye sirf dikhane ke liye hain, saved data nahi badalte)
let searchText = '';
let priorityFilter = 'all';

// ===== 2. Ek card banana (data -> HTML) =====
function formatDate(iso) {
  if (!iso) return 'Not set';
  return new Date(iso + 'T00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}

// Aaj ki date "YYYY-MM-DD" form mein (apne timezone ke hisaab se)
function todayISO() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${now.getFullYear()}-${month}-${day}`;
}

// Due date nikal gayi aur task Done nahi hai to overdue
function isOverdue(task) {
  return Boolean(task.due) && task.status !== 'done' && task.due < todayISO();
}

function createCard(task) {
  const index = STATUSES.indexOf(task.status);
  const card = document.createElement('li');
  card.className = 'task-card';
  card.draggable = true;
  card.dataset.id = task.id;

  const title = document.createElement('h3');
  title.className = 'task-title';
  title.textContent = task.title;           // textContent = safe, HTML inject nahi hoga

  const badge = document.createElement('span');
  badge.className = `priority priority-${task.priority}`;
  badge.textContent = task.priority[0].toUpperCase() + task.priority.slice(1);

  card.append(title, badge);

  if (isOverdue(task)) {
    card.classList.add('overdue');
    const warning = document.createElement('span');
    warning.className = 'overdue-badge';
    warning.textContent = '⚠ Overdue';
    card.append(warning);
  }

  if (task.note) {
    const note = document.createElement('p');
    note.className = 'task-note';
    note.textContent = task.note;
    card.append(note);
  }

  const due = document.createElement('p');
  due.className = 'task-due';
  due.textContent = `Due: ${formatDate(task.due)}`;

  const actions = document.createElement('div');
  actions.className = 'task-actions';
  actions.innerHTML = `
    <button type="button" data-action="left"  data-id="${task.id}" ${index === 0 ? 'disabled' : ''}>← Left</button>
    <button type="button" data-action="right" data-id="${task.id}" ${index === STATUSES.length - 1 ? 'disabled' : ''}>Right →</button>
    <button type="button" data-action="delete" data-id="${task.id}" class="delete-btn">Delete</button>
  `;
  actions.querySelectorAll('button:not(.delete-btn)').forEach(b => b.classList.add('move-btn'));

  card.append(due, actions);
  return card;
}

// ===== 3. render(): data se poora board dobara banata hai =====
function matchesFilters(task) {
  return task.title.toLowerCase().includes(searchText) &&
    (priorityFilter === 'all' || task.priority === priorityFilter);
}

function filtersActive() {
  return searchText !== '' || priorityFilter !== 'all';
}

function render() {
  document.querySelectorAll('.column').forEach(column => {
    const status = column.dataset.status;
    const list = column.querySelector('.task-list');
    const columnTasks = tasks.filter(task => task.status === status && matchesFilters(task));

    list.innerHTML = '';
    columnTasks.forEach(task => list.append(createCard(task)));
    if (columnTasks.length === 0) {
      const empty = document.createElement('li');
      empty.className = 'empty-msg';
      empty.textContent = tasks.length === 0 ? 'No tasks yet'
        : filtersActive() ? 'No matching tasks' : 'Nothing here yet';
      list.append(empty);
    }
    column.querySelector('.task-count').textContent = `(${columnTasks.length})`;
  });
  saveTasks();
}

// ===== 4. Add task =====
form.addEventListener('submit', event => {
  event.preventDefault();
  const title = titleInput.value.trim();
  if (!title) {
    titleInput.focus();
    return;                                  // khali title reject
  }
  tasks.push({
    id: Date.now(),
    title,
    priority: prioritySelect.value,
    status: 'todo',
    note: noteInput.value.trim(),
    due: dateInput.value,
  });
  form.reset();
  prioritySelect.value = 'medium';
  // Naya task dikhe, isliye search aur filter saaf karo
  searchText = '';
  priorityFilter = 'all';
  searchInput.value = '';
  priorityFilterSelect.value = 'all';
  render();
});

// ===== 5. Move aur Delete: ek hi click listener (event delegation) =====
board.addEventListener('click', event => {
  const button = event.target.closest('button[data-action]');
  if (!button) return;

  const id = Number(button.dataset.id);
  const task = tasks.find(t => t.id === id);
  if (!task) return;

  const index = STATUSES.indexOf(task.status);

  if (button.dataset.action === 'left' && index > 0) {
    task.status = STATUSES[index - 1];
  } else if (button.dataset.action === 'right' && index < STATUSES.length - 1) {
    task.status = STATUSES[index + 1];
  } else if (button.dataset.action === 'delete') {
    if (!confirm(`"${task.title}" delete karna hai?`)) return;
    tasks = tasks.filter(t => t.id !== id);
  }
  render();
});

// ===== 6. Stretch goal: title par double-click se edit =====
board.addEventListener('dblclick', event => {
  const title = event.target.closest('.task-title');
  if (!title) return;

  const card = title.closest('.task-card');
  const task = tasks.find(t => t.id === Number(card.dataset.id));
  const editBox = document.createElement('input');
  editBox.className = 'edit-input';
  editBox.value = task.title;
  title.replaceWith(editBox);
  editBox.focus();
  editBox.select();

  let finished = false;
  function finish(save) {
    if (finished) return;
    finished = true;
    const newTitle = editBox.value.trim();
    if (save && newTitle) task.title = newTitle;   // khali ho to purana rahega
    render();
  }
  editBox.addEventListener('keydown', e => {
    if (e.key === 'Enter') finish(true);
    if (e.key === 'Escape') finish(false);
  });
  editBox.addEventListener('blur', () => finish(true));
});

// ===== 7. Drag and drop (bonus): sirf status badalta hai =====
let draggedId = null;

board.addEventListener('dragstart', event => {
  const card = event.target.closest('.task-card');
  if (!card) return;
  draggedId = Number(card.dataset.id);
  event.dataTransfer.setData('text/plain', String(draggedId));
  card.classList.add('dragging');
});

board.addEventListener('dragend', () => {
  draggedId = null;
  document.querySelectorAll('.drag-over, .dragging').forEach(el => el.classList.remove('drag-over', 'dragging'));
});

document.querySelectorAll('.column').forEach(column => {
  column.addEventListener('dragover', event => {
    if (draggedId === null) return;
    event.preventDefault();
    column.classList.add('drag-over');
  });
  column.addEventListener('dragleave', event => {
    if (!column.contains(event.relatedTarget)) column.classList.remove('drag-over');
  });
  column.addEventListener('drop', event => {
    if (draggedId === null) return;
    event.preventDefault();
    const task = tasks.find(t => t.id === draggedId);
    if (task) task.status = column.dataset.status;
    // render() card ko naya bana deta hai, isliye dragend nahi chalta: yahin saaf karo
    draggedId = null;
    document.querySelectorAll('.drag-over, .dragging').forEach(el => el.classList.remove('drag-over', 'dragging'));
    render();
  });
});

// ===== 8. Week 3: search, filter, import, clear =====
function setStatus(message, isError = false) {
  statusText.textContent = message;
  statusText.classList.toggle('status-error', isError);
}

searchInput.addEventListener('input', () => {
  searchText = searchInput.value.trim().toLowerCase();
  render();
});

priorityFilterSelect.addEventListener('change', () => {
  priorityFilter = priorityFilterSelect.value;
  render();
});

async function importTasks() {
  importBtn.disabled = true;
  importBtn.textContent = 'Importing...';
  setStatus('');
  try {
    const response = await fetch('https://jsonplaceholder.typicode.com/todos?_limit=5');
    if (!response.ok) throw new Error(`Server error ${response.status}`);
    const items = await response.json();

    const imported = items.map((item, i) => ({
      id: Date.now() + i,                         // har task ka alag id
      title: String(item.title),
      priority: 'medium',
      status: item.completed ? 'done' : 'todo',
      note: '',
      due: '',
    }));
    tasks.push(...imported);
    render();
    setStatus(`${imported.length} tasks imported ✅`);
  } catch (error) {
    setStatus('Import nahi ho paya. Internet check karke dobara try karein.', true);
  } finally {
    importBtn.disabled = false;
    importBtn.textContent = 'Import sample tasks';
  }
}

importBtn.addEventListener('click', importTasks);

clearBtn.addEventListener('click', () => {
  if (tasks.length === 0) {
    setStatus('Board pehle se khali hai.');
    return;
  }
  if (!confirm('Poora board saaf karna hai? Saare tasks delete ho jayenge.')) return;
  tasks = [];
  render();
  setStatus('Board saaf ho gaya.');
});

// ===== 9. Dark mode =====
const themeButton = document.querySelector('#theme-toggle');

function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  themeButton.textContent = theme === 'dark' ? '☀️' : '🌙';
}

function getSavedTheme() {
  try {
    const saved = localStorage.getItem('taskflow-theme');
    if (saved) return saved;
  } catch (error) {}
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

themeButton.addEventListener('click', () => {
  const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  applyTheme(next);
  try { localStorage.setItem('taskflow-theme', next); } catch (error) {}
});

applyTheme(getSavedTheme());
render();