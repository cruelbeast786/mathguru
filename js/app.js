
import { supabase } from "./supabase.js";
import { login, logout } from "./auth.js";

const app = document.getElementById("app");

function showLogin(message = "") {
  app.innerHTML = `
    <div class="login-container">
      <div class="login-card">
        <h1>Math<span>Quest.</span></h1>
        <p class="subtitle">Your mathematics learning journey starts here.</p>

        <form id="loginForm">
          <label>Email address</label>
          <input id="email" type="email" required
            placeholder="Enter your email">

          <label>Password</label>
          <input id="password" type="password" required
            placeholder="Enter your password">

          <button type="submit">Sign In →</button>
          <p id="error" class="error">${message}</p>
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

      <section class="dashboard-card">
        <h2>Your Learning Universe</h2>
        <p>Mathematics is beautiful. Start exploring!</p>
      </section>

      <div class="dashboard-card">
        <h3>📚 Study Notes</h3>
        <p>Your chapter-wise mathematics notes will appear here.</p>
      </div>

      <div class="dashboard-card">
        <h3>🧠 Practice</h3>
        <p>Chapter-wise questions and quizzes coming next.</p>
      </div>

      ${profile.role === "admin" ? `
        <div class="dashboard-card">
          <h3>⚙️ Admin Dashboard</h3>
          <p>Manage students, grades, chapters and learning materials.</p>
        </div>
      ` : ""}
    </div>
  `;

  document.getElementById("logoutBtn").onclick = async () => {
    await logout();
    showLogin();
  };
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, char => ({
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
    try {
      const { data: profile, error } = await supabase
        .from("profiles")
        .select("id, full_name, username, role, status")
        .eq("id", data.session.user.id)
        .single();

      if (!error && profile && profile.status === "active") {
        showDashboard(profile);
        return;
      }
    } catch (error) {
      console.error(error);
    }

    await logout();
  }

  showLogin();
}

startApp();
