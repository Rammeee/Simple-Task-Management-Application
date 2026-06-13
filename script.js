const API_URL = 'http://localhost:3000/tasks';

const taskForm = document.getElementById('taskForm');
const taskIdInput = document.getElementById('taskId');
const titleInput = document.getElementById('title');
const descriptionInput = document.getElementById('description');
const statusInput = document.getElementById('status');
const tasksContainer = document.getElementById('tasksContainer');
const taskCount = document.getElementById('taskCount');
const statusSummary = document.getElementById('statusSummary');
const submitButton = document.getElementById('submitButton');
const cancelEditButton = document.getElementById('cancelEditButton');
const refreshButton = document.getElementById('refreshButton');
const messageBox = document.getElementById('message');

let tasks = [];

const statusLabels = {
  pending: 'Pending',
  in_progress: 'In Progress',
  completed: 'Completed'
};

document.addEventListener('DOMContentLoaded', fetchTasks);
taskForm.addEventListener('submit', handleFormSubmit);
cancelEditButton.addEventListener('click', resetForm);
refreshButton.addEventListener('click', fetchTasks);

async function fetchTasks() {
  setLoadingState(true);

  try {
    const response = await fetch(API_URL);
    tasks = await parseResponse(response);
    renderTasks();
    showMessage('Tasks loaded successfully.');
  } catch (error) {
    showMessage(error.message, true);
    renderEmptyState('Unable to load tasks. Make sure the backend is running on port 3000.');
  } finally {
    setLoadingState(false);
  }
}

async function handleFormSubmit(event) {
  event.preventDefault();

  const payload = {
    title: titleInput.value.trim(),
    description: descriptionInput.value.trim(),
    status: statusInput.value
  };

  if (!payload.title) {
    showMessage('Task title is required.', true);
    return;
  }

  const id = taskIdInput.value;
  const isEditing = Boolean(id);

  try {
    const response = await fetch(isEditing ? `${API_URL}/${id}` : API_URL, {
      method: isEditing ? 'PUT' : 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(payload)
    });

    await parseResponse(response);
    showMessage(isEditing ? 'Task updated successfully.' : 'Task created successfully.');
    resetForm();
    await fetchTasks();
  } catch (error) {
    showMessage(error.message, true);
  }
}

function renderTasks() {
  taskCount.textContent = tasks.length;
  updateStatusSummary();

  if (!tasks.length) {
    renderEmptyState('No tasks yet. Create your first task to start organizing the board.');
    return;
  }

  tasksContainer.innerHTML = tasks.map(createTaskCard).join('');
}

function createTaskCard(task) {
  const status = task.status || 'pending';
  const description = task.description || 'No description provided.';
  const createdAt = task.created_at ? formatDate(task.created_at) : 'New task';

  return `
    <article class="task-card">
      <div class="task-card-header">
        <h3>${escapeHtml(task.title)}</h3>
        <span class="status-badge status-${status}">${statusLabels[status] || status}</span>
      </div>
      <p class="task-description">${escapeHtml(description)}</p>
      <div class="task-meta">Created ${createdAt}</div>
      <div class="card-actions">
        <button class="btn edit-btn" type="button" onclick="startEdit(${task.id})">Edit</button>
        <button class="btn delete-btn" type="button" onclick="deleteTask(${task.id})">Delete</button>
      </div>
    </article>
  `;
}

function startEdit(id) {
  const task = tasks.find(item => Number(item.id) === Number(id));

  if (!task) {
    showMessage('Task not found.', true);
    return;
  }

  taskIdInput.value = task.id;
  titleInput.value = task.title || '';
  descriptionInput.value = task.description || '';
  statusInput.value = task.status || 'pending';
  submitButton.textContent = 'Update Task';
  cancelEditButton.classList.remove('hidden');
  titleInput.focus();
}

async function deleteTask(id) {
  const shouldDelete = confirm('Delete this task permanently?');

  if (!shouldDelete) {
    return;
  }

  try {
    const response = await fetch(`${API_URL}/${id}`, {
      method: 'DELETE'
    });

    await parseResponse(response);
    showMessage('Task deleted successfully.');
    await fetchTasks();
  } catch (error) {
    showMessage(error.message, true);
  }
}

function resetForm() {
  taskForm.reset();
  taskIdInput.value = '';
  statusInput.value = 'pending';
  submitButton.textContent = 'Create Task';
  cancelEditButton.classList.add('hidden');
}

function updateStatusSummary() {
  const counts = tasks.reduce((totals, task) => {
    totals[task.status] = (totals[task.status] || 0) + 1;
    return totals;
  }, {});

  statusSummary.textContent = `${counts.pending || 0} pending, ${counts.in_progress || 0} in progress, ${counts.completed || 0} completed`;
}

function renderEmptyState(text) {
  taskCount.textContent = tasks.length;
  updateStatusSummary();
  tasksContainer.innerHTML = `<div class="empty-state">${escapeHtml(text)}</div>`;
}

async function parseResponse(response) {
  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.error || 'Something went wrong. Please try again.');
  }

  return data;
}

function setLoadingState(isLoading) {
  refreshButton.disabled = isLoading;
  refreshButton.textContent = isLoading ? 'Loading...' : 'Refresh';
}

function showMessage(text, isError = false) {
  messageBox.textContent = text;
  messageBox.classList.toggle('error', isError);
  messageBox.classList.remove('hidden');

  clearTimeout(showMessage.timeout);
  showMessage.timeout = setTimeout(() => {
    messageBox.classList.add('hidden');
  }, 3000);
}

function formatDate(value) {
  return new Intl.DateTimeFormat('en', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  }).format(new Date(value));
}

function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}
