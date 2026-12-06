const API = "/api/tasks";
const list = document.querySelector("#task-list");
const form = document.querySelector("#task-form");
const filter = document.querySelector("#filter");
const labels = {todo: "À faire", in_progress: "En cours", done: "Terminée"};

async function request(url, options = {}) {
  const response = await fetch(url, {
    headers: {"Content-Type": "application/json"},
    ...options
  });
  if (!response.ok) {
    let message = `Erreur HTTP ${response.status}`;
    try { message = (await response.json()).detail || message; } catch {}
    throw new Error(message);
  }
  return response.status === 204 ? null : response.json();
}

function updateStats(tasks) {
  document.querySelector("#total-count").textContent = tasks.length;
  document.querySelector("#todo-count").textContent = tasks.filter(t => t.status === "todo").length;
  document.querySelector("#progress-count").textContent = tasks.filter(t => t.status === "in_progress").length;
  document.querySelector("#done-count").textContent = tasks.filter(t => t.status === "done").length;
}

function renderTasks(tasks) {
  updateStats(tasks);
  if (!tasks.length) {
    list.innerHTML = '<p class="empty">Aucune tâche ici pour le moment. Ajoutez-en une pour commencer.</p>';
    return;
  }
  list.innerHTML = tasks.map(task => `
    <article class="task-card">
      <div class="task-content">
        <h3>${escapeHtml(task.title)}</h3>
        ${task.description ? `<p>${escapeHtml(task.description)}</p>` : ""}
        <div class="task-actions">
          <span class="pill ${task.status}">${labels[task.status]}</span>
          <select aria-label="Statut de ${escapeHtml(task.title)}" data-status-id="${task.id}">
            <option value="todo" ${task.status === "todo" ? "selected" : ""}>À faire</option>
            <option value="in_progress" ${task.status === "in_progress" ? "selected" : ""}>En cours</option>
            <option value="done" ${task.status === "done" ? "selected" : ""}>Terminée</option>
          </select>
          <button class="delete" data-delete-id="${task.id}">Supprimer</button>
        </div>
      </div>
    </article>`).join("");
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;"
  }[char]));
}

async function loadTasks() {
  try {
    const query = filter.value ? `?status_filter=${encodeURIComponent(filter.value)}` : "";
    const tasks = await request(API + query);
    renderTasks(tasks);
  } catch (error) {
    list.innerHTML = `<p class="empty">Impossible de charger les tâches : ${escapeHtml(error.message)}</p>`;
  }
}

form.addEventListener("submit", async event => {
  event.preventDefault();
  const errorBox = document.querySelector("#form-error");
  errorBox.textContent = "";
  const data = {
    title: document.querySelector("#title").value.trim(),
    description: document.querySelector("#description").value.trim()
  };
  try {
    await request(API, {method: "POST", body: JSON.stringify(data)});
    form.reset();
    await loadTasks();
  } catch (error) {
    errorBox.textContent = error.message;
  }
});

filter.addEventListener("change", loadTasks);

list.addEventListener("change", async event => {
  const id = event.target.dataset.statusId;
  if (!id) return;
  try {
    await request(`${API}/${id}`, {
      method: "PATCH",
      body: JSON.stringify({status: event.target.value})
    });
    await loadTasks();
  } catch (error) {
    alert(error.message);
    await loadTasks();
  }
});

list.addEventListener("click", async event => {
  const id = event.target.dataset.deleteId;
  if (!id || !confirm("Supprimer cette tâche ?")) return;
  try {
    await request(`${API}/${id}`, {method: "DELETE"});
    await loadTasks();
  } catch (error) {
    alert(error.message);
  }
});

loadTasks();
