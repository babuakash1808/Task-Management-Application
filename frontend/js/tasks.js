const TasksModule = (() => {
  let tasks = [];
  let filterState = {
    search: "",
    status: "All",
    priority: "All",
    sort: "created-desc",
  };

  const tasksGrid = document.getElementById("tasks-grid");
  const emptyState = document.getElementById("empty-state");
  const taskModal = document.getElementById("task-modal");
  const taskForm = document.getElementById("task-form");

  function isTaskOverdue(task) {
    if (!task.dueDate || task.status === "Completed") return false;
    const due = new Date(task.dueDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return due < today;
  }

  function updateDashboardStats() {
    const total = tasks.length;
    const pending = tasks.filter((t) => t.status === "Pending").length;
    const progress = tasks.filter((t) => t.status === "In Progress").length;
    const completed = tasks.filter((t) => t.status === "Completed").length;
    const overdue = tasks.filter((t) => isTaskOverdue(t)).length;

    document.getElementById("stat-total").textContent = total;
    document.getElementById("stat-pending").textContent = pending;
    document.getElementById("stat-progress").textContent = progress;
    document.getElementById("stat-completed").textContent = completed;
    document.getElementById("stat-overdue").textContent = overdue;

    document.getElementById("nav-count-all").textContent = total;
    document.getElementById("nav-count-pending").textContent = pending;
    document.getElementById("nav-count-progress").textContent = progress;
    document.getElementById("nav-count-completed").textContent = completed;
  }

  function getFilteredAndSortedTasks() {
    return tasks
      .filter((task) => {
        const matchesSearch = task.title
          .toLowerCase()
          .includes(filterState.search.toLowerCase());
        const matchesStatus =
          filterState.status === "All" || task.status === filterState.status;
        const matchesPriority =
          filterState.priority === "All" || task.priority === filterState.priority;

        return matchesSearch && matchesStatus && matchesPriority;
      })
      .sort((a, b) => {
        if (filterState.sort === "created-asc") {
          return new Date(a.createdAt) - new Date(b.createdAt);
        }
        if (filterState.sort === "due-asc") {
          if (!a.dueDate) return 1;
          if (!b.dueDate) return -1;
          return new Date(a.dueDate) - new Date(b.dueDate);
        }
        if (filterState.sort === "due-desc") {
          if (!a.dueDate) return 1;
          if (!b.dueDate) return -1;
          return new Date(b.dueDate) - new Date(a.dueDate);
        }
        return new Date(b.createdAt) - new Date(a.createdAt);
      });
  }

  function renderTasks() {
    updateDashboardStats();
    const filtered = getFilteredAndSortedTasks();
    tasksGrid.innerHTML = "";

    if (filtered.length === 0) {
      emptyState.classList.remove("hidden");
      return;
    }

    emptyState.classList.add("hidden");
    const fragment = document.createDocumentFragment();

    filtered.forEach((task) => {
      const overdue = isTaskOverdue(task);
      const card = document.createElement("article");
      card.className = `task-card ${task.status === "Completed" ? "completed" : ""} ${overdue ? "overdue" : ""}`;

      // Top Badges
      const topRow = document.createElement("div");
      topRow.className = "task-card-top";

      const statusBadge = document.createElement("span");
      statusBadge.className = `badge badge-status-${task.status.replace(/\s+/g, "-")}`;
      statusBadge.textContent = task.status;

      const priorityBadge = document.createElement("span");
      priorityBadge.className = `badge badge-priority-${task.priority}`;
      priorityBadge.textContent = `${task.priority} Priority`;

      topRow.appendChild(statusBadge);
      topRow.appendChild(priorityBadge);

      // Title & Description (XSS-safe textContent)
      const titleEl = document.createElement("h3");
      titleEl.className = "task-title";
      titleEl.textContent = task.title;

      const descEl = document.createElement("p");
      descEl.className = "task-desc";
      descEl.textContent = task.description || "No description provided.";

      // Footer
      const footer = document.createElement("div");
      footer.className = "task-footer";

      const dateSpan = document.createElement("span");
      if (task.dueDate) {
        const formatted = new Date(task.dueDate).toLocaleDateString(undefined, {
          month: "short",
          day: "numeric",
          year: "numeric",
        });
        dateSpan.textContent = overdue ? `Overdue: ${formatted}` : `Due: ${formatted}`;
        if (overdue) dateSpan.style.color = "var(--danger)";
      } else {
        dateSpan.textContent = "No due date";
      }

      const actions = document.createElement("div");
      actions.className = "task-actions";

      const editBtn = document.createElement("button");
      editBtn.type = "button";
      editBtn.className = "btn btn-outline btn-sm";
      editBtn.textContent = "Edit";
      editBtn.addEventListener("click", () => openModalForEdit(task));

      const deleteBtn = document.createElement("button");
      deleteBtn.type = "button";
      deleteBtn.className = "btn btn-danger btn-sm";
      deleteBtn.textContent = "Delete";
      deleteBtn.addEventListener("click", () => handleDeleteTask(task._id));

      actions.appendChild(editBtn);
      actions.appendChild(deleteBtn);

      footer.appendChild(dateSpan);
      footer.appendChild(actions);

      card.appendChild(topRow);
      card.appendChild(titleEl);
      card.appendChild(descEl);
      card.appendChild(footer);

      fragment.appendChild(card);
    });

    tasksGrid.appendChild(fragment);
  }

  function openModalForCreate() {
    taskForm.reset();
    document.getElementById("task-id").value = "";
    document.getElementById("modal-title").textContent = "Create New Task";
    taskModal.classList.remove("hidden");
    document.getElementById("task-title").focus();
  }

  function openModalForEdit(task) {
    document.getElementById("task-id").value = task._id;
    document.getElementById("modal-title").textContent = "Edit Task";
    document.getElementById("task-title").value = task.title;
    document.getElementById("task-desc").value = task.description || "";
    document.getElementById("task-priority").value = task.priority;
    document.getElementById("task-status").value = task.status;
    document.getElementById("task-due-date").value = task.dueDate
      ? new Date(task.dueDate).toISOString().split("T")[0]
      : "";
    taskModal.classList.remove("hidden");
    document.getElementById("task-title").focus();
  }

  function closeModal() {
    taskModal.classList.add("hidden");
  }

  async function loadTasks() {
    try {
      App.toggleLoader(true);
      const res = await API.getTasks();
      tasks = res.data || [];
      renderTasks();
    } catch (err) {
      if (err.status === 401) {
        AuthModule.showAuthScreen();
      } else {
        App.showToast(err.message, "error");
      }
    } finally {
      App.toggleLoader(false);
    }
  }

  async function handleDeleteTask(id) {
    if (!window.confirm("Are you sure you want to delete this task?")) return;

    try {
      App.toggleLoader(true);
      await API.deleteTask(id);
      tasks = tasks.filter((t) => t._id !== id);
      renderTasks();
      App.showToast("Task deleted", "success");
    } catch (err) {
      App.showToast(err.message, "error");
    } finally {
      App.toggleLoader(false);
    }
  }

  function init() {
    // Modal triggers
    document.getElementById("open-create-modal-btn").addEventListener("click", openModalForCreate);
    document.getElementById("close-modal-btn").addEventListener("click", closeModal);
    document.getElementById("cancel-modal-btn").addEventListener("click", closeModal);

    // Save Task (Create or Update)
    taskForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const id = document.getElementById("task-id").value;
      const payload = {
        title: document.getElementById("task-title").value.trim(),
        description: document.getElementById("task-desc").value.trim(),
        priority: document.getElementById("task-priority").value,
        status: document.getElementById("task-status").value,
        dueDate: document.getElementById("task-due-date").value || null,
      };

      if (!payload.title) {
        App.showToast("Task title is required", "error");
        return;
      }

      try {
        App.toggleLoader(true);
        if (id) {
          const res = await API.updateTask(id, payload);
          tasks = tasks.map((t) => (t._id === id ? res.data : t));
          App.showToast("Task updated successfully", "success");
        } else {
          const res = await API.createTask(payload);
          tasks.unshift(res.data);
          App.showToast("Task created successfully", "success");
        }
        closeModal();
        renderTasks();
      } catch (err) {
        App.showToast(err.message, "error");
      } finally {
        App.toggleLoader(false);
      }
    });

    // Search & Filter Listeners
    document.getElementById("search-input").addEventListener("input", (e) => {
      filterState.search = e.target.value;
      renderTasks();
    });

    document.getElementById("filter-status").addEventListener("change", (e) => {
      filterState.status = e.target.value;
      syncSidebarActiveState(e.target.value);
      renderTasks();
    });

    document.getElementById("filter-priority").addEventListener("change", (e) => {
      filterState.priority = e.target.value;
      renderTasks();
    });

    document.getElementById("sort-by").addEventListener("change", (e) => {
      filterState.sort = e.target.value;
      renderTasks();
    });

    document.getElementById("clear-filters-btn").addEventListener("click", () => {
      filterState = { search: "", status: "All", priority: "All", sort: "created-desc" };
      document.getElementById("search-input").value = "";
      document.getElementById("filter-status").value = "All";
      document.getElementById("filter-priority").value = "All";
      document.getElementById("sort-by").value = "created-desc";
      syncSidebarActiveState("All");
      renderTasks();
    });

    // Sidebar status filtering
    document.querySelectorAll(".nav-item").forEach((btn) => {
      btn.addEventListener("click", () => {
        const status = btn.dataset.filterStatus;
        filterState.status = status;
        document.getElementById("filter-status").value = status;
        syncSidebarActiveState(status);
        renderTasks();
        document.getElementById("sidebar").classList.remove("open");
      });
    });
  }

  function syncSidebarActiveState(status) {
    document.querySelectorAll(".nav-item").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.filterStatus === status);
    });
  }

  return {
    init,
    loadTasks,
  };
})();