const API = (() => {
const BASE_URL = "http://localhost:5000/api";
  async function request(endpoint, options = {}) {
    const config = {
      method: options.method || "GET",
      headers: {
        "Content-Type": "application/json",
        ...options.headers,
      },
      credentials: "include", // Send HTTP-only cookies automatically
    };

    if (options.body) {
      config.body = JSON.stringify(options.body);
    }

    const response = await fetch(`${BASE_URL}${endpoint}`, config);
    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      const error = new Error(data.message || "Request failed");
      error.status = response.status;
      throw error;
    }

    return data;
  }

  return {
    register: (payload) => request("/auth/register", { method: "POST", body: payload }),
    login: (payload) => request("/auth/login", { method: "POST", body: payload }),
    logout: () => request("/auth/logout", { method: "POST" }),
    getMe: () => request("/auth/me"),

    getTasks: () => request("/tasks"),
    createTask: (payload) => request("/tasks", { method: "POST", body: payload }),
    updateTask: (id, payload) => request(`/tasks/${id}`, { method: "PUT", body: payload }),
    deleteTask: (id) => request(`/tasks/${id}`, { method: "DELETE" }),
  };
})();