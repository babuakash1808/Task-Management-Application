const App = (() => {
  const loader = document.getElementById("global-loader");
  const toastContainer = document.getElementById("toast-container");

  function toggleLoader(show) {
    loader.classList.toggle("hidden", !show);
  }

  function showToast(message, type = "info") {
    const toast = document.createElement("div");
    toast.className = `toast ${type}`;
    toast.textContent = message;
    toastContainer.appendChild(toast);

    setTimeout(() => {
      toast.remove();
    }, 3500);
  }

  function initMobileSidebar() {
    const sidebar = document.getElementById("sidebar");
    document.getElementById("open-sidebar-btn").addEventListener("click", () => {
      sidebar.classList.add("open");
    });
    document.getElementById("close-sidebar-btn").addEventListener("click", () => {
      sidebar.classList.remove("open");
    });
  }

  async function bootstrap() {
    initMobileSidebar();
    TasksModule.init();

    AuthModule.init((user) => {
      AuthModule.showDashboardScreen(user);
      TasksModule.loadTasks();
    });

    // Check active session on page load
    try {
      toggleLoader(true);
      const res = await API.getMe();
      AuthModule.showDashboardScreen(res.user);
      await TasksModule.loadTasks();
    } catch (err) {
      AuthModule.showAuthScreen();
    } finally {
      toggleLoader(false);
    }
  }

  document.addEventListener("DOMContentLoaded", bootstrap);

  return {
    toggleLoader,
    showToast,
  };
})();