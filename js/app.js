
import { supabase } from "./supabase.js";
import { login, logout } from "./auth.js";
import {
  loadUsers,
  createUser,
  updateUserStatus,
  updateUserRole,
  loadGrades,
  createGrade,
  updateGrade,
  updateGradeStatus,
  deleteGrade
} from "./admin.js";

const app = document.getElementById("app");

// ==========================================
// LOGIN
// ==========================================

function showLogin(message = "") {
  app.innerHTML = `
    <div class="login-container">
      <div class="login-card">
        <h1>Math<span>Quest.</span></h1>
        <p class="subtitle">
          Your mathematics learning journey starts here.
        </p>

        <form id="loginForm">
          <label>Email address</label>
          <input id="email" type="email" required
            placeholder="Enter your email">

          <label>Password</label>
          <input id="password" type="password" required
            placeholder="Enter your password">

          <button type="submit">Sign In →</button>
          <p id="error" class="error">${escapeHTML(message)}</p>
        </form>
      </div>
    </div>
  `;

  document.getElementById("loginForm").addEventListener(
    "submit",
    async (e) => {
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
        document.getElementById("error").textContent =
          error.message;

        button.disabled = false;
        button.textContent = "Sign In →";
      }
    }
  );
}

// ==========================================
// DASHBOARD
// ==========================================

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
        <span class="role">
          ${escapeHTML(profile.role.toUpperCase())}
        </span>
      </section>

      ${profile.role === "admin" ? `
        <section class="dashboard-card">
          <h2>⚙️ Admin Dashboard</h2>
          <p>Manage your MathQuest platform.</p>
          <button id="manageUsersBtn">
            👥 Manage Users →
          </button>
          <button id="manageGradesBtn">
            📚 Manage Grades →
          </button>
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
    try {
      await logout();
      showLogin();
    } catch (error) {
      alert("Logout failed: " + error.message);
    }
  };

  if (profile.role === "admin") {
    document.getElementById("manageUsersBtn").onclick = () => {
      showUserManagement(profile);
    };
    document.getElementById("manageGradesBtn").onclick = () => {
  showGradeManagement(profile);
    };
  }
}

// ==========================================
// USER MANAGEMENT
// ==========================================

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
        <p>Create and manage student and teacher accounts.</p>
      </section>

      <section class="dashboard-card">
        <h2>➕ Add New User</h2>

        <form id="addUserForm">

          <label>Full Name</label>
          <input id="newFullName" required
            placeholder="Full name">
<label>Username</label>
          <input id="newUsername" type="text"
  required
  autocomplete="new-password"
  readonly
  onfocus="this.removeAttribute('readonly')"
  placeholder="Enter username">

          <label>Email Address</label>
          <input id="newEmail" type="email"
            required placeholder="Email">
<label>Password</label>
         <input id="newPassword" type="password"
  required
  autocomplete="new-password"
  placeholder="Create password">

          <label>Role</label>
          <select id="newRole">
            <option value="student">Student</option>
            <option value="teacher">Teacher</option>
          </select>

          <button type="submit" id="createUserBtn">
            Create Account →
          </button>

          <p id="createMessage"></p>
        </form>
      </section>

      <section class="dashboard-card">
        <h2>👥 Registered Users</h2>

        <input
          id="userSearch"
          type="search"
          placeholder="Search users..."
          style="width:100%;padding:14px;margin-bottom:16px;"
        >

        <p id="userMessage">Loading users...</p>
        <div id="usersList"></div>
      </section>

    </div>
  `;

  // Get HTML elements
  const form = document.getElementById("addUserForm");
  const message = document.getElementById("createMessage");
  const usersList = document.getElementById("usersList");
  const userMessage = document.getElementById("userMessage");
  const search = document.getElementById("userSearch");

  let users = [];

  // Back to dashboard
  document.getElementById("backBtn").onclick = () => {
    showDashboard(profile);
  };

  // ========================================
  // RENDER USERS
  // ========================================

  function renderUsers() {
    const term = search.value.trim().toLowerCase();

    const filtered = users.filter(user =>
      (user.full_name || "").toLowerCase().includes(term) ||
      (user.username || "").toLowerCase().includes(term) ||
      (user.role || "").toLowerCase().includes(term)
    );

    userMessage.textContent =
      `${filtered.length} user(s) found`;

    usersList.innerHTML = filtered.length
      ? filtered.map(user => `
          <div class="dashboard-card" style="margin-top:12px;">

            <h3>${escapeHTML(user.full_name)}</h3>

            <p>Username:
              ${escapeHTML(user.username)}
            </p>

            <p>Role:
              <strong>${escapeHTML(user.role)}</strong>
            </p>

            <p>Status:
              <strong>${escapeHTML(user.status)}</strong>
            </p>

            ${
              user.id !== profile.id && user.role !== "admin"
              ? `
                <button
                  class="status-btn"
                  data-user-id="${escapeHTML(user.id)}"
                  data-status="${user.status === "active" ? "blocked" : "active"}">

                  ${user.status === "active"
                    ? "🔒 Block User"
                    : "🔓 Unblock User"}
                </button>

                <select
                  class="role-select"
                  data-user-id="${escapeHTML(user.id)}">

                  <option value="student"
                    ${user.role === "student" ? "selected" : ""}>
                    Student
                  </option>

                  <option value="teacher"
                    ${user.role === "teacher" ? "selected" : ""}>
                    Teacher
                  </option>

                </select>
              `
              : "<p>Protected administrator account</p>"
            }

          </div>
        `).join("")
      : "<p>No users found.</p>";
  }

  // ========================================
  // LOAD USERS
  // ========================================

  async function refreshUsers() {
    users = await loadUsers();
    renderUsers();
  }

  // ========================================
  // ADD NEW USER
  // ========================================

  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const button = document.getElementById("createUserBtn");

    button.disabled = true;
    button.textContent = "Creating...";
    message.textContent = "";

    try {
      await createUser({
        full_name: document.getElementById("newFullName").value.trim(),
        username: document.getElementById("newUsername").value.trim(),
        email: document.getElementById("newEmail").value.trim(),
        password: document.getElementById("newPassword").value,
        role: document.getElementById("newRole").value
      });

      form.reset();

      message.textContent = "Account created successfully!";
      message.style.color = "green";

      await refreshUsers();

    } catch (error) {
      message.textContent = error.message;
      message.style.color = "red";

    } finally {
      button.disabled = false;
      button.textContent = "Create Account →";
    }
  });

  // ========================================
  // SEARCH USERS
  // ========================================

  search.addEventListener("input", renderUsers);

  // ========================================
  // BLOCK / UNBLOCK USERS
  // ========================================

  usersList.addEventListener("click", async (e) => {
    const button = e.target.closest(".status-btn");

    if (!button) return;

    const userId = button.dataset.userId;
    const status = button.dataset.status;

    button.disabled = true;
    button.textContent = "Updating...";

    try {
      await updateUserStatus(userId, status);
      await refreshUsers();

    } catch (error) {
      alert("Error: " + error.message);
      button.disabled = false;
      button.textContent =
        status === "blocked" ? "🔒 Block User" : "🔓 Unblock User";
    }
  });

  // ========================================
  // CHANGE USER ROLE
  // ========================================

  usersList.addEventListener("change", async (e) => {
    if (!e.target.matches(".role-select")) return;

    const select = e.target;
    const userId = select.dataset.userId;
    const role = select.value;

    select.disabled = true;

    try {
      await updateUserRole(userId, role);

      alert("User role updated successfully!");

      await refreshUsers();

    } catch (error) {
      alert("Role update failed: " + error.message);
      await refreshUsers();

    } finally {
      select.disabled = false;
    }
  });

  // Initial loading
  try {
    await refreshUsers();

  } catch (error) {
    userMessage.textContent =
      "Could not load users: " + error.message;
  }
}

// ==========================================
// HTML SECURITY HELPER
// ==========================================

function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[char]);
}

// ==========================================
// RESTORE SESSION
// ==========================================

async function startApp() {
  try {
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

  } catch (error) {
    showLogin("Unable to start MathQuest. Please refresh and try again.");
    console.error("App startup error:", error);
  }
}

startApp();
