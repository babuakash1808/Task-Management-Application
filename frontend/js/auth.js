const AuthModule = (() => {
  const authView = document.getElementById("auth-view");
  const dashboardView = document.getElementById("dashboard-view");
  const loginForm = document.getElementById("login-form");
  const registerForm = document.getElementById("register-form");
  const authTabs = document.querySelectorAll(".auth-tab");
  const authSubtitle = document.getElementById("auth-subtitle");

  function switchTab(target) {
    authTabs.forEach((tab) => {
      tab.classList.toggle("active", tab.dataset.authTab === target);
    });

    if (target === "login") {
      loginForm.classList.remove("hidden");
      registerForm.classList.add("hidden");
      authSubtitle.textContent = "Sign in to manage your workspace";
    } else {
      registerForm.classList.remove("hidden");
      loginForm.classList.add("hidden");
      authSubtitle.textContent = "Create an account to get started";
    }
  }

  function showAuthScreen() {
    dashboardView.classList.add("hidden");
    authView.classList.remove("hidden");
  }

  function showDashboardScreen(user) {
    authView.classList.add("hidden");
    dashboardView.classList.remove("hidden");

    document.getElementById("user-display-name").textContent = user.name;
    document.getElementById("user-display-email").textContent = user.email;
    document.getElementById("user-avatar").textContent = user.name.charAt(0).toUpperCase();
  }

  function init(onAuthenticated) {
    // Tab switching
    authTabs.forEach((tab) => {
      tab.addEventListener("click", () => switchTab(tab.dataset.authTab));
    });

    // Login submission
    loginForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const email = document.getElementById("login-email").value.trim();
      const password = document.getElementById("login-password").value;

      try {
        App.toggleLoader(true);
        const res = await API.login({ email, password });
        loginForm.reset();
        App.showToast("Welcome back!", "success");
        onAuthenticated(res.user);
      } catch (err) {
        App.showToast(err.message, "error");
      } finally {
        App.toggleLoader(false);
      }
    });

    // Registration submission
    registerForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const name = document.getElementById("reg-name").value.trim();
      const email = document.getElementById("reg-email").value.trim();
      const password = document.getElementById("reg-password").value;
      const confirmPassword = document.getElementById("reg-confirm").value;

      if (password !== confirmPassword) {
        App.showToast("Passwords do not match", "error");
        return;
      }

      try {
        App.toggleLoader(true);
        const res = await API.register({ name, email, password, confirmPassword });
        registerForm.reset();
        App.showToast("Account created successfully!", "success");
        onAuthenticated(res.user);
      } catch (err) {
        App.showToast(err.message, "error");
      } finally {
        App.toggleLoader(false);
      }
    });

    // Logout button
    document.getElementById("logout-btn").addEventListener("click", async () => {
      try {
        App.toggleLoader(true);
        await API.logout();
        showAuthScreen();
        App.showToast("Logged out successfully", "success");
      } catch (err) {
        App.showToast(err.message, "error");
      } finally {
        App.toggleLoader(false);
      }
    });
  }

  return {
    init,
    showAuthScreen,
    showDashboardScreen,
  };
})();