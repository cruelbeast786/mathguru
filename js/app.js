
import { supabase } from "./supabase.js";
import { login, logout } from "./auth.js";
import { loadUsers } from "./admin.js";

const app = document.getElementById("app");

function showLogin(message = "") {
  app.innerHTML = `
    <div class="login-container">
      <div class="login-card">
        <h1>Math<span>Quest.</span></h1>
        <p class="subtitle">Your mathematics learning journey starts here.</p>
        <form id="loginForm">
          <label>Email address</label>
          <input id="email" type="email" required placeholder="Enter your email">
          <label>Password</label>
          <input id="password" type="password" required placeholder="Enter your password">
          <button type="submit">Sign In →</button>
          <p id="error" class="error">${escapeHTML(message)}</p>
        </form>
      </div>
    </div>
  `;

  document.getElementById("loginForm").addEventListener("submit", async e => {
    e.preventDefault();
    const button = e.submitter;
    button.disabled = true;
    button.textContent = "Signing in...";

    try {
      const profile = await login(
        document.getElementById("email").value.trim(),
        document.getElementById("password").value
      );
      showDashboard(profile);
    } catch (error) {
      document.getElementById("error").textContent = error.message;
      button.disabled = false;
      button.textContent = "Sign In →";
    }
  });
}

function showDashboard(profile) {
  app.innerHTML = `
    <div class="dashboard">
      <header>
        <h2>Math<span>Quest.</span></h2>
        <button id="logoutBtn">Logout</button>
      </header>

      <section class="welcome">
        <p>Welcome back!</p>
        <h1>${escapeHTML(profile.full_name)}</h1>
        <span class="role">${escapeHTML(profile.role.toUpperCase())}</span>
      </section>

      ${profile.role === "admin" ? `
        <section class="dashboard-card">
          <h2>⚙️ Admin Dashboard</h2>
          <p>Manage your MathQuest platform.</p>
          <button id="manageUsersBtn">👥 Manage Users →</button>
        </section>
      ` : ""}

      <section class="dashboard-card">
        <h2>Your Learning Universe</h2>
        <p>Mathematics is beautiful. Start exploring!</p>
      </section>

      <section class="dashboard-card">
        <h3>📚 Study Notes</h3>
        <p>Your chapter-wise mathematics notes will appear here.</p>
      </section>

      <section class="dashboard-card">
        <h3>🧠 Practice</h3>
        <p>Chapter-wise questions and quizzes coming next.</p>
      </section>
    </div>
  `;

  document.getElementById("logoutBtn").onclick = async () => {
    await logout();
    showLogin();
  };

  if (profile.role === "admin") {
    document.getElementById("manageUsersBtn").onclick =
      () => showUserManagement(profile);
  }
}

async function showUserManagement(profile) {
  if (profile.role !== "admin") return;

  app.innerHTML = `
    <div class="dashboard">
      <header>
        <h2>Math<span>Quest.</span></h2>
        <button id="backBtn">← Dashboard</button>
      </header>

      <section class="welcome">
        <h1>User Management</h1>
        <p>View and search registered users.</p>
      </section>

      <section class="dashboard-card">
        <input
          id="userSearch"
          type="search"
          placeholder="Search by name or username..."
          style="width:100%; padding:14px; margin-bottom:16px;"
        >
        <p id="userMessage">Loading users...</p>
        <div id="usersList"></div>
      </section>
    </div>
  `;

  document.getElementById("backBtn").onclick =
    () => showDashboard(profile);

  const message = document.getElementById("userMessage");
  const usersList = document.getElementById("usersList");
  const search = document.getElementById("userSearch");

  try {
    const users = await loadUsers();

    function renderUsers() {
      const term = search.value.trim().toLowerCase();

      const filtered = users.filter(user =>
        (user.full_name || "").toLowerCase().includes(term) ||
        (user.username || "").toLowerCase().includes(term)
      );

      message.textContent = `${filtered.length} user(s) found`;

      if (!filtered.length) {
        usersList.innerHTML = "<p>No users found.</p>";
        return;
      }

      usersList.innerHTML = filtered.map(user => `
        <div class="dashboard-card" style="margin-top:12px;">
          <h3>${escapeHTML(user.full_name)}</h3>
          <p>Username: ${escapeHTML(user.username)}</p>
          <p>Role: <strong>${escapeHTML(user.role)}</strong></p>
          <p>Status: <strong>${escapeHTML(user.status)}</strong></p>
        </div>
      `).join("");
    }

    search.addEventListener("input", renderUsers);
    renderUsers();

  } catch (error) {
    message.textContent = "Could not load users: " + error.message;
  }
}

function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[char]);
}

async function startApp() {
  const { data } = await supabase.auth.getSession();

  if (data.session) {
    const { data: profile, error } = await supabase
      .from("profiles")
      .select("id, full_name, username, role, status")
      .eq("id", data.session.user.id)
      .single();

    if (!error && profile && profile.status === "active") {
      showDashboard(profile);
      return;
    }

    await logout();
  }

  showLogin();
}

startApp();
