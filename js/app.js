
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
  deleteGrade,
  loadChapters,
  createChapter,
  updateChapter,
  updateChapterStatus,
  deleteChapter,
  loadNotes,
  createNote,
  updateNote,
  updateNoteStatus,
  deleteNote,
  loadLessons,
createLesson,
updateLesson,
updateLessonStatus,
deleteLesson,
  loadQuestions,
createQuestion,
updateQuestion,
updateQuestionStatus,
deleteQuestion,
  loadPracticeQuestions,
checkPracticeAnswer,
   loadStudentProgress,
  loadStudentAchievements
} from "./admin.js";
import {
  renderLatexDocument,
  renderMathQuestGraphs
} from "./latex-renderer.js";

const app = document.getElementById("app");
// MATHQUEST PREMIUM LOADER

function showLoading(message = "Preparing your learning space...") {
  app.innerHTML = `
    <div class="mq-loader">
      <div class="mq-loader-logo">M<span>Q</span></div>
      <div class="mq-spinner"></div>
      <h2>MathQuest</h2>
      <p>${escapeHTML(message)}</p>

      <div class="mq-progress-track">
        <div class="mq-progress-bar"></div>
      </div>

      <small class="mq-loading-label">Getting everything ready...</small>
    </div>
  `;
}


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
  const isAdmin = profile.role === "admin";
  const isTeacher = profile.role === "teacher";

  app.innerHTML = `
    <div class="dashboard">
      <header>
  <h2>Math<span>Quest.</span></h2>

  <div class="header-actions">
    <button id="menuBtn" type="button">
      ☰ MENU
    </button>

    <button id="logoutBtn">Logout</button>
  </div>

<div id="menuPopup" class="menu-popup">
  <div class="menu-popup-header">
    <strong>MathQuest Menu</strong>
    <span>${escapeHTML(profile.role.toUpperCase())}</span>
  </div>

  <button id="menuDashboardBtn">🏠 Dashboard</button>
  ${profile.role === "admin" ? `
  <div class="menu-section-label">ADMINISTRATION</div>
  <button id="menuUsersBtn">👥 Manage Users</button>
  <button id="menuGradesBtn">🎓 Manage Grades</button>
  <button id="menuChaptersBtn">📚 Manage Chapters</button>
  <button id="menuNotesBtn">📝 Manage Notes</button>
  <button id="menuLessonsBtn">🎬 Manage Lessons</button>
  <button id="menuQuestionsBtn">❓ Manage Questions</button>
` : ""}
  ${profile.role === "teacher" ? `
  <div class="menu-section-label">TEACHER TOOLS</div>
  <button id="menuTeacherLessonsBtn">🎬 Manage Lessons</button>
` : ""}
  ${profile.role === "student" ? `
    <button id="menuCoursesBtn">📚 Browse Courses</button>
    <button id="menuPracticeBtn">🧠 Practice Quiz</button>
    <button id="menuProgressBtn">📊 My Progress</button>
    <button id="menuAchievementsBtn">🏆 Achievements</button>
  ` : ""}

  <button id="menuLogoutBtn">🚪 Logout</button>
</div>

</header>

      <section class="welcome">
        <p>Welcome back!</p>
        <h1>${escapeHTML(profile.full_name)}</h1>
        <span class="role">
          ${escapeHTML(profile.role.toUpperCase())}
        </span>
      </section>

      ${isAdmin ? `
        <section class="dashboard-card">
          <h2>⚙️ Admin Dashboard</h2>
          <p>Manage your MathQuest platform.</p>
          <button id="manageUsersBtn">👥 Manage Users →</button>
          <button id="manageGradesBtn">📚 Manage Grades →</button>
          <button id="manageChaptersBtn">📖 Manage Chapters →</button>
          <button id="manageNotesBtn">📝 Manage Notes →</button>
          <button id="manageLessonsBtn">🎥 Manage Lessons →</button>
          <button id="manageQuestionsBtn">🧠 Manage Questions →</button>
        </section>
      ` : ""}

      ${isTeacher ? `
        <section class="dashboard-card">
          <h2>👨‍🏫 Teacher Dashboard</h2>
          <p>Manage your educational video lessons.</p>
          <button id="manageLessonsBtn">🎥 Manage Lessons →</button>
        </section>
      ` : ""}

     

     <section class="dashboard-card">
  <h2>🌌 Your Learning Universe</h2>
  <p>Mathematics is beautiful. Start exploring!</p>
  <button id="browseChaptersBtn">
    📚 Browse Chapters →
  </button>
  </section>
<section class="dashboard-card">
  <h3>🧠 Practice</h3>
  <p>Test your mathematical knowledge with chapter-wise questions.</p>
  <button id="practiceBtn">Start Practice →</button>
</section>
${profile.role === "student" ? `
<section class="dashboard-card">
  <h3>📊 My Progress</h3>
  <p>Track your practice performance, accuracy and chapter-wise achievements.</p>
  <button id="progressBtn">View My Progress →</button>
</section>
<section class="dashboard-card">
  <h3>🏆 Achievements</h3>
  <p>Explore your milestones and unlock rewards through mathematics practice.</p>
  <button id="achievementsBtn">
    View Achievements →
  </button>
</section>
` : ""}
${profile.role === "student" ? `
<nav class="bottom-nav">
  <button id="navHomeBtn">
    <span>⌂</span>
    <small>Home</small>
  </button>

  <button id="navPracticeBtn">
    <span>🧠</span>
    <small>Practice</small>
  </button>

  <button id="navProgressBtn">
    <span>📊</span>
    <small>Progress</small>
  </button>

  <button id="navAwardsBtn">
    <span>🏆</span>
    <small>Awards</small>
  </button>

  <button id="navProfileBtn">
    <span>👤</span>
    <small>Profile</small>
  </button>
</nav>
` : ""}
    </div>
  `;
// MENU POPUP TOGGLE
const menuBtn = document.getElementById("menuBtn");
const menuPopup = document.getElementById("menuPopup");

menuBtn.onclick = () => {
  const isOpen = menuPopup.style.display === "block";

  menuPopup.style.display = isOpen ? "none" : "block";
  menuBtn.setAttribute("aria-expanded", String(!isOpen));
};
  // CLOSE MENU WHEN TAPPING OUTSIDE
document.addEventListener("click", (event) => {
  if (
    !menuPopup.contains(event.target) &&
    !menuBtn.contains(event.target)
  ) {
    menuPopup.style.display = "none";
    menuBtn.setAttribute("aria-expanded", "false");
  }
});
  // TEACHER MENU HANDLERS
if (profile.role === "teacher") {

  document.getElementById("menuTeacherLessonsBtn").onclick = () => {
    showLessonManagement(profile);
  };

}
// STUDENT MENU HANDLERS
if (profile.role === "student") {

  document.getElementById("menuCoursesBtn").onclick = () => {
    menuPopup.style.display = "none";
    menuBtn.setAttribute("aria-expanded", "false");
    showStudentGrades(profile);
  };

  document.getElementById("menuPracticeBtn").onclick = () => {
    menuPopup.style.display = "none";
    menuBtn.setAttribute("aria-expanded", "false");
    showPracticeGrades(profile);
  };

  document.getElementById("menuProgressBtn").onclick = () => {
    menuPopup.style.display = "none";
    menuBtn.setAttribute("aria-expanded", "false");
    showStudentProgress(profile);
  };

  document.getElementById("menuAchievementsBtn").onclick = () => {
    menuPopup.style.display = "none";
    menuBtn.setAttribute("aria-expanded", "false");
    showStudentAchievements(profile);
  };

}
// MENU DASHBOARD
document.getElementById("menuDashboardBtn").onclick = () => {
  menuPopup.style.display = "none";
  menuBtn.setAttribute("aria-expanded", "false");

  window.scrollTo({
    top: 0,
    behavior: "smooth"
  });
};
  // ADMIN MENU HANDLERS
if (profile.role === "admin") {

  document.getElementById("menuUsersBtn").onclick = () => {
    showUserManagement(profile);
  };

  document.getElementById("menuGradesBtn").onclick = () => {
    showGradeManagement(profile);
  };

  document.getElementById("menuChaptersBtn").onclick = () => {
    showChapterManagement(profile);
  };

  document.getElementById("menuNotesBtn").onclick = () => {
    showNotesManagement(profile);
  };

  document.getElementById("menuLessonsBtn").onclick = () => {
    showLessonManagement(profile);
  };

  document.getElementById("menuQuestionsBtn").onclick = () => {
    showQuestionManagement(profile);
  };

}
// MENU LOGOUT
document.getElementById("menuLogoutBtn").onclick = () => {
  document.getElementById("logoutBtn").click();
};
// STUDENT BOTTOM NAVIGATION
if (profile.role === "student") {

  const navButtons = document.querySelectorAll(".bottom-nav button");

  function setActiveNav(button) {
    navButtons.forEach(btn => btn.classList.remove("active"));
    button.classList.add("active");
  }

  document.getElementById("navHomeBtn").onclick = () => {
    setActiveNav(document.getElementById("navHomeBtn"));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  document.getElementById("navPracticeBtn").onclick = () => {
    setActiveNav(document.getElementById("navPracticeBtn"));
    showPracticeGrades(profile);
  };

  document.getElementById("navProgressBtn").onclick = () => {
    setActiveNav(document.getElementById("navProgressBtn"));
    showStudentProgress(profile);
  };

  document.getElementById("navAwardsBtn").onclick = () => {
    setActiveNav(document.getElementById("navAwardsBtn"));
    showStudentAchievements(profile);
  };

  document.getElementById("navProfileBtn").onclick = () => {
    setActiveNav(document.getElementById("navProfileBtn"));
    document.getElementById("menuBtn").click();
  };

  // Home is active by default
  setActiveNav(document.getElementById("navHomeBtn"));
}


  document.getElementById("logoutBtn").onclick = async () => {
    try {
      await logout();
      showLogin();
    } catch (error) {
      alert("Logout failed: " + error.message);
    }
  };
  const practiceBtn = document.getElementById("practiceBtn");

if (practiceBtn) {
  practiceBtn.onclick = () => {
    showPracticeGrades(profile);
  };
}
  const progressBtn = document.getElementById("progressBtn");

if (progressBtn) {
  progressBtn.onclick = () => {
    showStudentProgress(profile);
  };
}
  const achievementsBtn = document.getElementById("achievementsBtn");

if (achievementsBtn) {
  achievementsBtn.onclick = () => {
    showStudentAchievements(profile);
  };
}
const browseBtn = document.getElementById("browseChaptersBtn");

if (browseBtn) {
  browseBtn.onclick = () => {
    showStudentGrades(profile);
  };
}
  if (isAdmin) {
    document.getElementById("manageUsersBtn").onclick = () => {
      showUserManagement(profile);
    };

    document.getElementById("manageGradesBtn").onclick = () => {
      showGradeManagement(profile);
    };

    document.getElementById("manageChaptersBtn").onclick = () => {
      showChapterManagement(profile);
    };

    document.getElementById("manageNotesBtn").onclick = () => {
      showNotesManagement(profile);
    };
    document.getElementById("manageQuestionsBtn").onclick = () => {
  showQuestionManagement(profile);
};
  }

  if (isAdmin || isTeacher) {
    document.getElementById("manageLessonsBtn").onclick = () => {
      showLessonManagement(profile);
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
//MANAGE GRADES//
//===========================

async function showGradeManagement(profile) {
  if (profile.role !== "admin") return;

  app.innerHTML = `
    <div class="dashboard">
      <header>
        <h2>Math<span>Quest.</span></h2>
        <button id="gradeBackBtn">← Dashboard</button>
      </header>

      <section class="welcome">
        <h1>📚 Grade Management</h1>
        <p>Manage NEB and International grades.</p>
      </section>

      <section class="dashboard-card">
        <h2>➕ Add New Grade</h2>

        <form id="gradeForm">
          <label>Grade Name</label>
          <input id="gradeName" required
            placeholder="Example: Grade 10">

          <label>Curriculum</label>
          <select id="gradeCurriculum">
            <option value="NEB">NEB</option>
            <option value="International">International</option>
          </select>

          <label>Sort Order</label>
          <input id="gradeOrder" type="number"
            value="0" required>

          <button type="submit" id="addGradeBtn">
            Add Grade →
          </button>

          <p id="gradeMessage"></p>
        </form>
      </section>

      <section class="dashboard-card">
        <h2>Existing Grades</h2>
        <div id="gradesList">Loading grades...</div>
      </section>
    </div>
  `;

  document.getElementById("gradeBackBtn").onclick = () => {
    showDashboard(profile);
  };

  const form = document.getElementById("gradeForm");
  const message = document.getElementById("gradeMessage");
  const gradesList = document.getElementById("gradesList");

  let grades = [];

  function renderGrades() {
    gradesList.innerHTML = grades.length
      ? grades.map(grade => `
          <div class="dashboard-card" style="margin-top:12px;">
            <h3>${escapeHTML(grade.name)}</h3>

            <p>Curriculum: ${escapeHTML(grade.curriculum)}</p>
            <p>Order: ${escapeHTML(grade.sort_order)}</p>
            <p>Status: ${grade.is_active ? "Active" : "Inactive"}</p>

            <button class="edit-grade"
              data-id="${grade.id}">
              ✏️ Edit
            </button>

            <button class="toggle-grade"
              data-id="${grade.id}"
              data-active="${grade.is_active}">
              ${grade.is_active ? "Deactivate" : "Activate"}
            </button>

            <button class="delete-grade"
              data-id="${grade.id}">
              🗑️ Delete
            </button>
          </div>
        `).join("")
      : "<p>No grades added yet.</p>";
  }

  async function refreshGrades() {
    grades = await loadGrades();
    renderGrades();
  }

  // Add grade
  form.addEventListener("submit", async e => {
    e.preventDefault();

    const button = document.getElementById("addGradeBtn");
    button.disabled = true;
    button.textContent = "Adding...";

    try {
      await createGrade({
        name: document.getElementById("gradeName").value.trim(),
        curriculum: document.getElementById("gradeCurriculum").value,
        sort_order: Number(document.getElementById("gradeOrder").value)
      });

      form.reset();
      document.getElementById("gradeOrder").value = 0;

      message.textContent = "Grade added successfully!";
      message.style.color = "green";

      await refreshGrades();

    } catch (error) {
      message.textContent = error.message;
      message.style.color = "red";

    } finally {
      button.disabled = false;
      button.textContent = "Add Grade →";
    }
  });

  // Edit, activate, deactivate and delete
  gradesList.addEventListener("click", async e => {
    const button = e.target.closest("button");
    if (!button) return;

    const gradeId = button.dataset.id;
    const grade = grades.find(g => String(g.id) === gradeId);

    if (!grade) return;

    try {
      if (button.classList.contains("edit-grade")) {
        const name = prompt("Enter grade name:", grade.name);
        if (name === null || !name.trim()) return;

        const curriculum = prompt(
          "Enter curriculum (NEB or International):",
          grade.curriculum
        );

        if (curriculum === null) return;

        const normalizedCurriculum = curriculum.trim();

        if (!["NEB", "International"].includes(normalizedCurriculum)) {
          alert("Please enter NEB or International.");
          return;
        }

        const order = prompt("Enter sort order:", grade.sort_order);
        if (order === null || order.trim() === "" || !Number.isFinite(Number(order))) return;

        await updateGrade(gradeId, {
          name: name.trim(),
          curriculum: normalizedCurriculum,
          sort_order: Number(order)
        });

        alert("Grade updated successfully!");
      }

      if (button.classList.contains("toggle-grade")) {
        await updateGradeStatus(gradeId, !grade.is_active);
        alert("Grade status updated!");
      }

      if (button.classList.contains("delete-grade")) {
        if (!confirm(
          `Delete ${grade.name}? This may fail if chapters are attached.`
        )) return;

        await deleteGrade(gradeId);
        alert("Grade deleted successfully!");
      }

      await refreshGrades();

    } catch (error) {
      alert("Operation failed: " + error.message);
    }
  });

  try {
    await refreshGrades();
  } catch (error) {
    gradesList.textContent =
      "Could not load grades: " + error.message;
  }
}
//CHAPTER MANAGEMENT
async function showChapterManagement(profile) {
  if (profile.role !== "admin") return;

  app.innerHTML = `
    <div class="dashboard">
      <header>
        <h2>Math<span>Quest.</span></h2>
        <button id="chapterBackBtn">← Dashboard</button>
      </header>

      <section class="welcome">
        <h1>📖 Chapter Management</h1>
        <p>Manage chapters under each grade.</p>
      </section>

      <section class="dashboard-card">
        <h2>➕ Add New Chapter</h2>

        <form id="chapterForm">
          <label>Select Grade</label>
          <select id="chapterGrade" required>
            <option value="">Loading grades...</option>
          </select>

          <label>Chapter Name</label>
          <input id="chapterName" required
            placeholder="Example: Sets">

          <label>Description</label>
          <textarea id="chapterDescription"
            placeholder="Chapter description"></textarea>

          <label>Sort Order</label>
          <input id="chapterOrder" type="number"
            value="0" required>

          <button type="submit" id="addChapterBtn">
            Add Chapter →
          </button>

          <p id="chapterMessage"></p>
        </form>
      </section>

      <section class="dashboard-card">
        <h2>Existing Chapters</h2>

        <label>Filter by Grade</label>
        <select id="filterChapterGrade">
          <option value="">All Grades</option>
        </select>

        <div id="chaptersList">Loading chapters...</div>
      </section>
    </div>
  `;

  document.getElementById("chapterBackBtn").onclick = () => {
    showDashboard(profile);
  };

  const form = document.getElementById("chapterForm");
  const gradeSelect = document.getElementById("chapterGrade");
  const filterSelect = document.getElementById("filterChapterGrade");
  const message = document.getElementById("chapterMessage");
  const chaptersList = document.getElementById("chaptersList");

  let grades = [];
  let chapters = [];

  async function loadPageData() {
    grades = await loadGrades();
    chapters = await loadChapters();

    gradeSelect.innerHTML = `
      <option value="">Choose a grade</option>
      ${grades.map(g => `
        <option value="${g.id}">
          ${escapeHTML(g.name)} (${escapeHTML(g.curriculum)})
        </option>
      `).join("")}
    `;

    filterSelect.innerHTML = `
      <option value="">All Grades</option>
      ${grades.map(g => `
        <option value="${g.id}">
          ${escapeHTML(g.name)}
        </option>
      `).join("")}
    `;

    renderChapters();
  }

  function renderChapters() {
    const selectedGrade = filterSelect.value;

    const filtered = chapters.filter(chapter =>
      !selectedGrade || String(chapter.grade_id) === selectedGrade
    );

    chaptersList.innerHTML = filtered.length
      ? filtered.map(chapter => `
          <div class="dashboard-card" style="margin-top:12px;">
            <h3>${escapeHTML(chapter.name)}</h3>
            <p>Grade: ${escapeHTML(chapter.grades?.name || "Unknown")}</p>
            <p>Description: ${escapeHTML(chapter.description || "None")}</p>
            <p>Order: ${escapeHTML(chapter.sort_order)}</p>
            <p>Status: ${chapter.is_active ? "Active" : "Inactive"}</p>

            <button class="edit-chapter" data-id="${chapter.id}">
              ✏️ Edit
            </button>

            <button class="toggle-chapter" data-id="${chapter.id}">
              ${chapter.is_active ? "Deactivate" : "Activate"}
            </button>

            <button class="delete-chapter" data-id="${chapter.id}">
              🗑️ Delete
            </button>
          </div>
        `).join("")
      : "<p>No chapters found.</p>";
  }

  filterSelect.addEventListener("change", renderChapters);

  form.addEventListener("submit", async e => {
    e.preventDefault();

    const button = document.getElementById("addChapterBtn");
    button.disabled = true;
    button.textContent = "Adding...";

    try {
      await createChapter({
        grade_id: Number(gradeSelect.value),
        name: document.getElementById("chapterName").value.trim(),
        description: document.getElementById("chapterDescription").value.trim(),
        sort_order: Number(document.getElementById("chapterOrder").value)
      });

      form.reset();
      document.getElementById("chapterOrder").value = 0;

      message.textContent = "Chapter added successfully!";
      message.style.color = "green";

      await loadPageData();
    } catch (error) {
      message.textContent = error.message;
      message.style.color = "red";
    } finally {
      button.disabled = false;
      button.textContent = "Add Chapter →";
    }
  });

  chaptersList.addEventListener("click", async e => {
    const button = e.target.closest("button");
    if (!button) return;

    const chapter = chapters.find(
      c => String(c.id) === button.dataset.id
    );

    if (!chapter) return;

    try {
      if (button.classList.contains("edit-chapter")) {
        const name = prompt("Chapter name:", chapter.name);
        if (name === null || !name.trim()) return;

        const description = prompt(
          "Description:",
          chapter.description || ""
        );
        if (description === null) return;

        const gradeId = prompt(
          "Grade ID:",
          chapter.grade_id
        );
        if (gradeId === null || !grades.some(g => String(g.id) === gradeId.trim())) {
          alert("Invalid grade ID.");
          return;
        }

        const order = prompt("Sort order:", chapter.sort_order);
        if (order === null || !Number.isFinite(Number(order))) return;

        await updateChapter(chapter.id, {
          name: name.trim(),
          description: description.trim(),
          grade_id: Number(gradeId),
          sort_order: Number(order)
        });

        alert("Chapter updated!");
      }

      if (button.classList.contains("toggle-chapter")) {
        await updateChapterStatus(chapter.id, !chapter.is_active);
        alert("Chapter status updated!");
      }

      if (button.classList.contains("delete-chapter")) {
        if (!confirm(`Delete chapter "${chapter.name}"?`)) return;

        await deleteChapter(chapter.id);
        alert("Chapter deleted!");
      }

      await loadPageData();
    } catch (error) {
      alert("Operation failed: " + error.message);
    }
  });

  try {
    await loadPageData();
  } catch (error) {
    chaptersList.textContent =
      "Could not load chapters: " + error.message;
  }
}
//NOTES MANAGEMENT 
async function showNotesManagement(profile) {
  if (profile.role !== "admin") return;

  app.innerHTML = `
    <div class="dashboard">
      <header>
        <h2>Math<span>Quest.</span></h2>
        <button id="notesBackBtn">← Dashboard</button>
      </header>

      <section class="welcome">
       <h1>📚 Lesson Management</h1>
<p>Create and manage chapter-wise mathematics lessons.</p>
      </section>

      <section class="dashboard-card">
        <h2 id="noteFormTitle">➕ Create New Lesson</h2>

        <form id="noteForm">
          <label>Select Chapter</label>
          <select id="noteChapter" required>
            <option value="">Loading chapters...</option>
          </select>

          <label>Lesson Number</label>
<input
  type="number"
  id="noteLessonNumber"
  min="1"
  required
  placeholder="Example: 1"
>

<label>Lesson Title</label>
<input
  id="noteTitle"
  required
  placeholder="Example: Introduction to Sets"
>

<label>Video Link (Optional)</label>
<input
  type="url"
  id="noteVideoUrl"
  placeholder="https://www.youtube.com/watch?v=..."
>

          <label>Note Content</label>
          <div class="math-toolbar">
  <button type="button" data-latex="\\frac{}{}">Fraction</button>
  <button type="button" data-latex="\\sqrt{}">√ Root</button>
  <button type="button" data-latex="^{}">Power</button>
  <button type="button" data-latex="_{}">Subscript</button>
  <button type="button" data-latex="\\sum_{}^{}">Σ Sum</button>
  <button type="button" data-latex="\\int_{}^{}">∫ Integral</button>
  <button type="button" data-latex="\\lim_{x\\to}">Limit</button>
  <button type="button" data-latex="\\pi">π</button>
  <button type="button" data-latex="\\theta">θ</button>
  <button type="button" data-latex="\\begin{bmatrix}a&b\\\\c&d\\end{bmatrix}">Matrix</button>
</div>
          <textarea id="noteContent" required
            rows="12"
            placeholder="Write your mathematics notes here..."></textarea>
            <div class="latex-preview">
          <h3>Live Mathematics Preview</h3>
            <div id="latexPreview">
              Your equations will appear here.
            </div>
            </div>

          <button type="submit" id="saveNoteBtn">
  Save Lesson →
</button>

          <button type="button" id="cancelNoteBtn"
            style="display:none;">
            Cancel Editing
          </button>

          <p id="noteMessage"></p>
        </form>
      </section>

      <section class="dashboard-card">
        <h2>Existing Notes</h2>

        <div id="notesList">Loading notes...</div>
      </section>
    </div>
  `;

  document.getElementById("notesBackBtn").onclick = () => {
    showDashboard(profile);
  };

  const form = document.getElementById("noteForm");
  const chapterSelect = document.getElementById("noteChapter");
  const titleInput = document.getElementById("noteTitle");
  const lessonNumberInput = document.getElementById("noteLessonNumber");
const videoUrlInput = document.getElementById("noteVideoUrl");
  const contentInput = document.getElementById("noteContent");
  const message = document.getElementById("noteMessage");
  const latexPreview = document.getElementById("latexPreview");
 
let previewTimer;

async function updateLatexPreview() {
  const content = contentInput.value.trim();

  if (window.MathJax?.typesetClear) {
    window.MathJax.typesetClear([latexPreview]);
  }

  if (!content) {
    latexPreview.innerHTML =
      "Your equations will appear here.";
    return;
  }

  try {
    // Render the complete LaTeX document
    latexPreview.innerHTML =
      renderLatexDocument(content);

    // Render mathematical graphs
    await renderMathQuestGraphs(latexPreview);

    // Render mathematical expressions
    if (window.MathJax?.typesetPromise) {
      await window.MathJax.typesetPromise([
        latexPreview
      ]);
    }

  } catch (error) {
    console.error("LaTeX preview error:", error);
    latexPreview.textContent =
      "Preview error: " + error.message;
  }
}


contentInput.addEventListener("input", () => {
  clearTimeout(previewTimer);
  previewTimer = setTimeout(updateLatexPreview, 400);
});
   document.querySelectorAll(".math-toolbar button").forEach(button => {
  button.addEventListener("click", () => {
    const latex = button.dataset.latex;

    const start = contentInput.selectionStart;
    const end = contentInput.selectionEnd;

    const before = contentInput.value.substring(0, start);
    const after = contentInput.value.substring(end);

    contentInput.value = before + latex + after;

    const cursorPosition = start + latex.length;
    contentInput.focus();
    contentInput.setSelectionRange(cursorPosition, cursorPosition);

    contentInput.dispatchEvent(new Event("input"));
  });
});
  const notesList = document.getElementById("notesList");
  const saveButton = document.getElementById("saveNoteBtn");
  const cancelButton = document.getElementById("cancelNoteBtn");

  let chapters = [];
  let notes = [];
  let editingNoteId = null;

  async function loadPageData() {
    chapters = await loadChapters();
    notes = await loadNotes();

    chapterSelect.innerHTML = `
      <option value="">Choose a chapter</option>
      ${chapters.map(chapter => `
        <option value="${chapter.id}">
          ${escapeHTML(chapter.grades?.name || "Grade")} —
          ${escapeHTML(chapter.name)}
        </option>
      `).join("")}
    `;

    renderNotes();
  }

  function renderNotes() {
  notesList.innerHTML = notes.length
    ? notes.map(note => `
        <div class="dashboard-card" style="margin-top:12px;">

          <h3>
            Lesson ${note.lesson_number || "Unnumbered"}:
            ${escapeHTML(note.title)}
          </h3>

          <p>
            Grade:
            ${escapeHTML(note.chapters?.grades?.name || "Unknown")}
          </p>

          <p>
            Chapter:
            ${escapeHTML(note.chapters?.name || "Unknown")}
          </p>

          <p>
            Video:
            ${note.video_url ? "🎬 Video attached" : "No video"}
          </p>

          <p>
            Status:
            ${note.is_published ? "Published" : "Draft"}
          </p>

          <button class="edit-note" data-id="${note.id}">
            ✏️ Edit
          </button>

          <button class="toggle-note" data-id="${note.id}">
            ${note.is_published ? "Unpublish" : "Publish"}
          </button>

          <button class="delete-note" data-id="${note.id}">
            🗑️ Delete
          </button>

        </div>
      `).join("")
    : "<p>No lessons created yet.</p>";
}

function resetNoteForm() {
  form.reset();

  if (window.MathJax?.typesetClear) {
    window.MathJax.typesetClear([latexPreview]);
  }

  latexPreview.textContent = "Your equations will appear here.";

  editingNoteId = null;

  document.getElementById("noteFormTitle").textContent =
    "➕ Create New Lesson";

  saveButton.textContent = "Save Lesson →";
  cancelButton.style.display = "none";

  message.textContent = "";
  message.style.color = "";
}
  
  cancelButton.onclick = resetNoteForm;

  form.addEventListener("submit", async e => {
    e.preventDefault();

    saveButton.disabled = true;
    saveButton.textContent = "Saving...";

    const noteData = {
      chapter_id: chapterSelect.value,
      lesson_number: Number(lessonNumberInput.value),
      title: titleInput.value.trim(),
      content: contentInput.value,
      video_url: videoUrlInput.value.trim() || null
    };

    try {
      if (editingNoteId) {
        await updateNote(editingNoteId, noteData);
        message.textContent = "Lesson updated successfully!";
      } else {
        await createNote(noteData);
        message.textContent = "Lesson created successfully!";
      }

      await loadPageData();
      resetNoteForm();

    } catch (error) {
      message.textContent = error.message;
      message.style.color = "red";

    } finally {
      saveButton.disabled = false;
    }
  });

  notesList.addEventListener("click", async e => {
    const button = e.target.closest("button");
    if (!button) return;

    const note = notes.find(
      n => String(n.id) === button.dataset.id
    );

    if (!note) return;

    try {
      if (button.classList.contains("edit-note")) {
        editingNoteId = note.id;

        chapterSelect.value = String(note.chapter_id);
        lessonNumberInput.value = note.lesson_number || "";
        titleInput.value = note.title;
        videoUrlInput.value = note.video_url || "";
        contentInput.value = note.content;

        updateLatexPreview();

        document.getElementById("noteFormTitle").textContent =
          "✏️ Edit Lesson";

        saveButton.textContent = "Update Lesson →";
        cancelButton.style.display = "inline-block";

        window.scrollTo({ top: 0, behavior: "smooth" });
        return;
      }

      if (button.classList.contains("toggle-note")) {
        await updateNoteStatus(note.id, !note.is_published);
      }

      if (button.classList.contains("delete-note")) {
        if (!confirm(`Delete lesson "${note.title}"?`)) return;
        await deleteNote(note.id);
      }

      await loadPageData();

    } catch (error) {
      alert("Operation failed: " + error.message);
    }
  });

  try {
    await loadPageData();
  } catch (error) {
    notesList.textContent =
      "Could not load lessons: " + error.message;
  }
}

// Lesson Management 
async function showLessonManagement(profile) {
  if (!["admin", "teacher"].includes(profile.role)) {
  showDashboard(profile);
  return;
}

  document.getElementById("app").innerHTML = `
    <div class="dashboard">
      <h1>🎥 Manage Video Lessons</h1>
      <p>Add YouTube lessons to your chapters.</p>

      <button id="backToDashboard">← Back to Dashboard</button>

      <form id="lessonForm">
        <h2 id="lessonFormTitle">Add New Lesson</h2>

        <label>Chapter</label>
        <select id="lessonChapter" required>
          <option value="">Loading chapters...</option>
        </select>

        <label>Lesson Title</label>
        <input id="lessonTitle" type="text"
          placeholder="Enter lesson title" required>

        <label>YouTube Video URL</label>
        <input id="lessonUrl" type="url"
          placeholder="https://www.youtube.com/watch?v=..." required>

        <label>Description</label>
        <textarea id="lessonDescription" rows="3"
          placeholder="Enter lesson description"></textarea>

        <label>Display Order</label>
        <input id="lessonOrder" type="number" value="0">

        <button type="submit" id="saveLessonBtn">Save Lesson</button>
        <button type="button" id="cancelLessonEdit" hidden>Cancel Edit</button>

        <p id="lessonMessage"></p>
      </form>

      <h2>Existing Lessons</h2>
      <div id="lessonsList">Loading lessons...</div>
    </div>
  `;

  document.getElementById("backToDashboard").onclick = () => {
    showDashboard(profile);
  };

  const form = document.getElementById("lessonForm");
  const chapterSelect = document.getElementById("lessonChapter");
  const titleInput = document.getElementById("lessonTitle");
  const urlInput = document.getElementById("lessonUrl");
  const descriptionInput = document.getElementById("lessonDescription");
  const orderInput = document.getElementById("lessonOrder");
  const message = document.getElementById("lessonMessage");
  const lessonsList = document.getElementById("lessonsList");

  let lessons = [];
  let chapters = [];
  let editingLessonId = null;

  function resetForm() {
    form.reset();
    editingLessonId = null;
    document.getElementById("lessonFormTitle").textContent = "Add New Lesson";
    document.getElementById("saveLessonBtn").textContent = "Save Lesson";
    document.getElementById("cancelLessonEdit").hidden = true;
    orderInput.value = 0;
  }

  function renderLessons() {
    if (!lessons.length) {
      lessonsList.innerHTML = "<p>No lessons added yet.</p>";
      return;
    }

    lessonsList.innerHTML = lessons.map(lesson => `
      <div class="lesson-card">
        <h3>${escapeHTML(lesson.title)}</h3>
        <p>
          ${escapeHTML(lesson.chapters?.grades?.name || "")}
          — ${escapeHTML(lesson.chapters?.name || "Unknown chapter")}
        </p>
        <p>${escapeHTML(lesson.description || "")}</p>
        <p>
          Status:
          <strong>${lesson.is_published ? "Published" : "Draft"}</strong>
        </p>
        <p>
          <a href="${escapeHTML(lesson.youtube_url)}"
             target="_blank" rel="noopener noreferrer">
            Open YouTube Video
          </a>
        </p>

        <button data-action="edit" data-id="${lesson.id}">Edit</button>
        <button data-action="toggle" data-id="${lesson.id}">
          ${lesson.is_published ? "Unpublish" : "Publish"}
        </button>
        <button data-action="delete" data-id="${lesson.id}">Delete</button>
      </div>
    `).join("");
  }

  async function refreshLessons() {
    try {
      lessons = await loadLessons();
      renderLessons();
    } catch (error) {
      lessonsList.textContent = error.message;
    }
  }

  try {
    chapters = await loadChapters();

    chapterSelect.innerHTML = `
      <option value="">Select a chapter</option>
      ${chapters.map(chapter => `
        <option value="${chapter.id}">
          ${escapeHTML(chapter.grades?.name || "")}
          — ${escapeHTML(chapter.name)}
        </option>
      `).join("")}
    `;

    await refreshLessons();
  } catch (error) {
    message.textContent = error.message;
  }

  form.addEventListener("submit", async event => {
    event.preventDefault();

    const lessonData = {
      chapter_id: Number(chapterSelect.value),
      title: titleInput.value.trim(),
      youtube_url: urlInput.value.trim(),
      description: descriptionInput.value.trim(),
      sort_order: Number(orderInput.value) || 0
    };

    try {
      if (editingLessonId) {
        await updateLesson(editingLessonId, lessonData);
        message.textContent = "Lesson updated successfully!";
      } else {
        await createLesson(lessonData);
        message.textContent = "Lesson created successfully!";
      }

      resetForm();
      await refreshLessons();
    } catch (error) {
      message.textContent = error.message;
    }
  });

  document.getElementById("cancelLessonEdit").onclick = resetForm;

  lessonsList.addEventListener("click", async event => {
    const button = event.target.closest("button[data-action]");
    if (!button) return;

    const lessonId = Number(button.dataset.id);
    const action = button.dataset.action;
    const lesson = lessons.find(item => item.id === lessonId);

    if (!lesson) return;

    try {
      if (action === "edit") {
        editingLessonId = lessonId;
        chapterSelect.value = String(lesson.chapter_id);
        titleInput.value = lesson.title;
        urlInput.value = lesson.youtube_url;
        descriptionInput.value = lesson.description || "";
        orderInput.value = lesson.sort_order;

        document.getElementById("lessonFormTitle").textContent = "Edit Lesson";
        document.getElementById("saveLessonBtn").textContent = "Update Lesson";
        document.getElementById("cancelLessonEdit").hidden = false;

        form.scrollIntoView({ behavior: "smooth" });
      }

      if (action === "toggle") {
        await updateLessonStatus(lessonId, !lesson.is_published);
        await refreshLessons();
      }

      if (action === "delete") {
        if (!confirm("Are you sure you want to delete this lesson?")) return;

        await deleteLesson(lessonId);
        await refreshLessons();
      }
    } catch (error) {
      message.textContent = error.message;
    }
  });
}
async function showStudentGrades(profile) {
  app.innerHTML = `
    <div class="dashboard">
      <header>
        <h2>Math<span>Quest.</span></h2>
        <button id="backDashboardBtn">← Dashboard</button>
      </header>

      <section class="welcome">
        <h1>📚 Choose Your Grade</h1>
        <p>Select your grade to explore mathematics chapters.</p>
      </section>

      <section class="dashboard-card">
        <div id="gradesList">Loading grades...</div>
      </section>
    </div>
  `;

  document.getElementById("backDashboardBtn").onclick = () => {
    showDashboard(profile);
  };

  const gradesList = document.getElementById("gradesList");

  try {
    const grades = await loadGrades();

    if (!grades.length) {
      gradesList.textContent = "No grades are currently available.";
      return;
    }

    gradesList.innerHTML = grades.map(grade => `
      <div class="grade-card">
        <h2>${escapeHTML(grade.name)}</h2>
        <p>${escapeHTML(grade.curriculum || "NEB")}</p>
        <button
          class="selectGradeBtn"
          data-id="${grade.id}"
          data-name="${escapeHTML(grade.name)}">
          Explore Chapters →
        </button>
      </div>
    `).join("");

    gradesList.addEventListener("click", event => {
      const button = event.target.closest(".selectGradeBtn");
      if (!button) return;

      showStudentChapters(
        profile,
        Number(button.dataset.id),
        button.dataset.name
      );
    });

  } catch (error) {
    gradesList.textContent = "Error loading grades: " + error.message;
  }
}
async function showStudentChapters(profile, gradeId, gradeName) {
  app.innerHTML = `
    <div class="dashboard">
      <header>
        <h2>Math<span>Quest.</span></h2>
        <button id="backGradesBtn">← Grades</button>
      </header>

      <section class="welcome">
        <p>Selected Grade</p>
        <h1>${escapeHTML(gradeName)}</h1>
        <p>Explore your mathematics chapters.</p>
      </section>

      <section class="dashboard-card">
        <div id="chaptersList">Loading chapters...</div>
      </section>
    </div>
  `;

  document.getElementById("backGradesBtn").onclick = () => {
    showStudentGrades(profile);
  };

  const chaptersList = document.getElementById("chaptersList");

  try {
    const allChapters = await loadChapters();

    const chapters = allChapters.filter(
      chapter =>
        Number(chapter.grade_id) === Number(gradeId) &&
        chapter.is_active
    );

    if (!chapters.length) {
      chaptersList.textContent = "No chapters available for this grade yet.";
      return;
    }

    chaptersList.innerHTML = chapters.map((chapter, index) => `
      <div class="chapter-card">
        <h3>${index + 1}. ${escapeHTML(chapter.name)}</h3>
        <p>${escapeHTML(chapter.description || "Explore this chapter.")}</p>

        <button
          class="openChapterBtn"
          data-id="${chapter.id}"
          data-name="${escapeHTML(chapter.name)}">
          Open Chapter →
        </button>
      </div>
    `).join("");

    chaptersList.addEventListener("click", event => {
      const button = event.target.closest(".openChapterBtn");
      if (!button) return;

      showStudentChapter(
        profile,
        Number(button.dataset.id),
        button.dataset.name,
        gradeId,
        gradeName
      );
    });

  } catch (error) {
    chaptersList.textContent = "Error loading chapters: " + error.message;
  }
}

async function showStudentChapter(
  profile,
  chapterId,
  chapterName,
  gradeId,
  gradeName
) {
  app.innerHTML = `
    <div class="dashboard">
      <header>
        <h2>Math<span>Quest.</span></h2>
        <button id="backChaptersBtn">← Chapters</button>
      </header>

      <section class="welcome">
        <p>${escapeHTML(gradeName)}</p>
        <h1>${escapeHTML(chapterName)}</h1>
        <p>Learn, explore and master mathematics.</p>
      </section>

      <section class="dashboard-card" id="chapterLessonsSection">
        <h2>📚 Chapter Lessons</h2>
        <div id="studentLessonList">
          Loading lessons...
        </div>
      </section>

      <section
        class="dashboard-card"
        id="selectedLessonSection"
        style="display:none;"
      >
        <h2 id="selectedLessonTitle"></h2>

        <div id="selectedLessonVideo"></div>

        <div
          id="selectedLessonNotes"
          class="student-note-content"
        ></div>
      </section>
    </div>
  `;

  const backButton =
    document.getElementById("backChaptersBtn");

  const chapterLessonsSection =
    document.getElementById("chapterLessonsSection");

  const lessonListContainer =
    document.getElementById("studentLessonList");

  const selectedLessonSection =
    document.getElementById("selectedLessonSection");

  const selectedLessonTitle =
    document.getElementById("selectedLessonTitle");

  const selectedLessonVideo =
    document.getElementById("selectedLessonVideo");

  const selectedLessonNotes =
    document.getElementById("selectedLessonNotes");

  // Return to chapter list
  backButton.onclick = () => {
    showStudentChapters(profile, gradeId, gradeName);
  };

  try {
    const notes = await loadNotes();

    const chapterLessons = notes
      .filter(note =>
        Number(note.chapter_id) === Number(chapterId) &&
        note.is_published
      )
      .sort((a, b) =>
        Number(a.lesson_number || 0) -
        Number(b.lesson_number || 0)
      );

    if (!chapterLessons.length) {
      lessonListContainer.textContent =
        "No published lessons available yet.";
    } else {
      lessonListContainer.innerHTML =
        chapterLessons.map(note => `
          <article class="lesson-card">
            <h3>
              Lesson ${note.lesson_number || ""}:
              ${escapeHTML(note.title)}
            </h3>

            <button
              class="open-student-lesson"
              data-id="${escapeHTML(note.id)}"
            >
              Open Lesson →
            </button>
          </article>
        `).join("");
    }

    // Open selected lesson
    lessonListContainer.addEventListener(
      "click",
      async (e) => {
        const button = e.target.closest(
          ".open-student-lesson"
        );

        if (!button) return;

        const selectedNote = chapterLessons.find(
          note => String(note.id) === button.dataset.id
        );

        if (!selectedNote) return;

        selectedLessonSection.style.display = "block";
        chapterLessonsSection.style.display = "none";

        // Back to lessons
        backButton.textContent = "← Lessons";

        backButton.onclick = () => {
          selectedLessonSection.style.display = "none";
          chapterLessonsSection.style.display = "block";

          backButton.textContent = "← Chapters";

          backButton.onclick = () => {
            showStudentChapters(
              profile,
              gradeId,
              gradeName
            );
          };
        };

        selectedLessonTitle.textContent =
          `Lesson ${selectedNote.lesson_number || ""}: ${selectedNote.title}`;

        // Clear previous MathJax rendering
        if (window.MathJax?.typesetClear) {
          window.MathJax.typesetClear([
            selectedLessonNotes
          ]);
        }

        // Render complete LaTeX document
        selectedLessonNotes.innerHTML =
          renderLatexDocument(
            selectedNote.content || ""
          );

        // Render MathQuest graphs
renderMathQuestGraphs(selectedLessonNotes)
  .catch(error => {
    console.error("Graph rendering error:", error);
  });

        // Clear previous video
        selectedLessonVideo.innerHTML = "";

        // YouTube video support
        if (selectedNote.video_url) {
          try {
            const url = new URL(
              selectedNote.video_url
            );

            let videoId = "";

            if (url.hostname === "youtu.be") {
              videoId = url.pathname.split("/")[1];
            } else if (
              [
                "youtube.com",
                "www.youtube.com",
                "m.youtube.com"
              ].includes(url.hostname)
            ) {
              videoId =
                url.searchParams.get("v") ||
                url.pathname.split("/").filter(Boolean)[1];
            }

            if (
              /^[a-zA-Z0-9_-]{11}$/.test(videoId)
            ) {
              selectedLessonVideo.innerHTML = `
                <div class="video-container">
                  <iframe
                    src="https://www.youtube-nocookie.com/embed/${videoId}"
                    title="${escapeHTML(selectedNote.title)}"
                    loading="lazy"
                    allowfullscreen>
                  </iframe>
                </div>
              `;
            }
          } catch (error) {
            console.error(
              "Video URL error:",
              error
            );
          }
        }

        // Render mathematical expressions
        if (window.MathJax?.typesetPromise) {
          await window.MathJax.typesetPromise([
            selectedLessonNotes
          ]);
        }

        // Scroll to lesson
        selectedLessonSection.scrollIntoView({
          behavior: "smooth",
          block: "start"
        });
      }
    );

  } catch (error) {
    console.error("Student chapter error:", error);

    lessonListContainer.textContent =
      "Error loading lessons: " + error.message;
  }
}

//Questions Management

async function showQuestionManagement(profile) {
  if (profile.role !== "admin") {
    showDashboard(profile);
    return;
  }

  let questions = [];
  let chapters = [];
  let editingId = null;

  app.innerHTML = `
    <div class="dashboard">
      <header>
        <h2>Math<span>Quest.</span></h2>
        <button id="backBtn">← Dashboard</button>
      </header>

      <section class="dashboard-card">
        <h2>🧠 Question Management</h2>
        <p>Create and manage chapter-wise practice questions.</p>

        <form id="questionForm">
          <label>Chapter</label>
          <select id="questionChapter" required>
            <option value="">Select Chapter</option>
          </select>

          <label>Question</label>
          <textarea id="questionText" required></textarea>

          <label>Option A</label>
          <input id="optionA" required>

          <label>Option B</label>
          <input id="optionB" required>

          <label>Option C</label>
          <input id="optionC" required>

          <label>Option D</label>
          <input id="optionD" required>

          <label>Correct Answer</label>
          <select id="correctOption" required>
            <option value="A">Option A</option>
            <option value="B">Option B</option>
            <option value="C">Option C</option>
            <option value="D">Option D</option>
          </select>

          <label>Explanation</label>
          <textarea id="questionExplanation"></textarea>

          <label>Difficulty</label>
          <select id="questionDifficulty">
            <option value="easy">Easy</option>
            <option value="medium">Medium</option>
            <option value="hard">Hard</option>
          </select>

          <button type="submit" id="saveQuestionBtn">
            Save Question
          </button>
          <button type="button" id="cancelEditBtn" hidden>
            Cancel Edit
          </button>
        </form>
      </section>

      <section class="dashboard-card">
        <h2>Existing Questions</h2>
        <div id="questionList">Loading questions...</div>
      </section>
    </div>
  `;

  document.getElementById("backBtn").onclick = () => {
    showDashboard(profile);
  };

  const form = document.getElementById("questionForm");
  const chapterSelect = document.getElementById("questionChapter");
  const questionList = document.getElementById("questionList");
  const saveBtn = document.getElementById("saveQuestionBtn");
  const cancelBtn = document.getElementById("cancelEditBtn");

  function resetForm() {
    form.reset();
    editingId = null;
    saveBtn.textContent = "Save Question";
    cancelBtn.hidden = true;
  }

  function renderQuestions() {
    if (!questions.length) {
      questionList.innerHTML = "<p>No questions created yet.</p>";
      return;
    }

    questionList.innerHTML = questions.map(q => {
      const chapter = chapters.find(
        c => String(c.id) === String(q.chapter_id)
      );

      return `
        <div class="dashboard-card">
          <h3>${escapeHTML(chapter?.name || "Unknown Chapter")}</h3>
          <p>${escapeHTML(q.question_text)}</p>
          <p>A. ${escapeHTML(q.option_a)}</p>
          <p>B. ${escapeHTML(q.option_b)}</p>
          <p>C. ${escapeHTML(q.option_c)}</p>
          <p>D. ${escapeHTML(q.option_d)}</p>
          <p>Correct: ${escapeHTML(q.correct_option)}</p>
          <p>Difficulty: ${escapeHTML(q.difficulty)}</p>
          <p>Status: ${q.is_published ? "Published" : "Draft"}</p>

          <button data-action="edit" data-id="${q.id}">
            Edit
          </button>

          <button data-action="toggle" data-id="${q.id}">
            ${q.is_published ? "Unpublish" : "Publish"}
          </button>

          <button data-action="delete" data-id="${q.id}">
            Delete
          </button>
        </div>
      `;
    }).join("");
  }

  async function refreshQuestions() {
    questions = await loadQuestions();
    renderQuestions();
  }

  try {
    const grades = await loadGrades();
chapters = await loadChapters();

    chapterSelect.innerHTML =
  '<option value="">Select Grade & Chapter</option>' +
  chapters.map(c => {
    const grade = grades.find(
      g => String(g.id) === String(c.grade_id)
    );

    return `
      <option value="${c.id}">
        ${escapeHTML(grade?.name || "Unknown Grade")} → ${escapeHTML(c.name)}
      </option>
    `;
  }).join("");

    await refreshQuestions();
  } catch (error) {
    questionList.textContent =
      "Loading failed: " + error.message;
    return;
  }

  form.addEventListener("submit", async event => {
    event.preventDefault();

    const questionData = {
      chapter_id: chapterSelect.value,
      question_text: document.getElementById("questionText").value.trim(),
      option_a: document.getElementById("optionA").value.trim(),
      option_b: document.getElementById("optionB").value.trim(),
      option_c: document.getElementById("optionC").value.trim(),
      option_d: document.getElementById("optionD").value.trim(),
      correct_option: document.getElementById("correctOption").value,
      explanation: document.getElementById("questionExplanation").value.trim(),
      difficulty: document.getElementById("questionDifficulty").value
    };

    try {
      saveBtn.disabled = true;
      saveBtn.textContent = "Saving...";

      if (editingId !== null) {
        await updateQuestion(editingId, questionData);
      } else {
        await createQuestion(questionData);
      }

      resetForm();
      await refreshQuestions();
      alert("Question saved successfully!");
    } catch (error) {
      alert("Error: " + error.message);
    } finally {
      saveBtn.disabled = false;
      saveBtn.textContent =
        editingId !== null ? "Update Question" : "Save Question";
    }
  });

  cancelBtn.onclick = resetForm;

  questionList.addEventListener("click", async event => {
    const button = event.target.closest("button[data-action]");
    if (!button) return;

    const id = button.dataset.id;
    const action = button.dataset.action;
    const question = questions.find(q => String(q.id) === id);

    if (!question) return;

    try {
      if (action === "edit") {
        editingId = question.id;

        chapterSelect.value = question.chapter_id;
        document.getElementById("questionText").value = question.question_text;
        document.getElementById("optionA").value = question.option_a;
        document.getElementById("optionB").value = question.option_b;
        document.getElementById("optionC").value = question.option_c;
        document.getElementById("optionD").value = question.option_d;
        document.getElementById("correctOption").value = question.correct_option;
        document.getElementById("questionExplanation").value =
          question.explanation || "";
        document.getElementById("questionDifficulty").value =
          question.difficulty || "easy";

        saveBtn.textContent = "Update Question";
        cancelBtn.hidden = false;
        form.scrollIntoView({ behavior: "smooth" });
      }

      if (action === "toggle") {
        await updateQuestionStatus(id, !question.is_published);
        await refreshQuestions();
      }

      if (action === "delete") {
        if (!confirm("Delete this question permanently?")) return;

        await deleteQuestion(id);
        await refreshQuestions();
      }
    } catch (error) {
      alert("Action failed: " + error.message);
    }
  });
}

async function showPracticeGrades(profile) {
  if (profile.role !== "student") {
    showDashboard(profile);
    return;
  }

  app.innerHTML = `
    <div class="dashboard">
      <header>
        <h2>Math<span>Quest.</span></h2>
        <button id="backBtn">← Dashboard</button>
      </header>

      <section class="welcome">
        <p>Practice Arena</p>
        <h1>Select Your Grade</h1>
        <p>Choose a grade to explore practice questions.</p>
      </section>

      <section id="practiceGradeList" class="dashboard-card">
        Loading grades...
      </section>
    </div>
  `;

  document.getElementById("backBtn").onclick = () => {
    showDashboard(profile);
  };

  const container = document.getElementById("practiceGradeList");

  try {
    const grades = await loadGrades();
    const activeGrades = grades.filter(g => g.is_active);

    if (!activeGrades.length) {
      container.innerHTML = "<p>No active grades available.</p>";
      return;
    }

    container.innerHTML = activeGrades.map(grade => `
      <div class="dashboard-card">
        <h3>${escapeHTML(grade.name)}</h3>
        <button data-grade-id="${grade.id}">
          Practice This Grade →
        </button>
      </div>
    `).join("");

    container.addEventListener("click", event => {
      const button = event.target.closest("[data-grade-id]");
      if (!button) return;

      showPracticeChapters(
        profile,
        button.dataset.gradeId,
        activeGrades.find(g => String(g.id) === button.dataset.gradeId)?.name
      );
    });

  } catch (error) {
    container.textContent = "Error loading grades: " + error.message;
  }
}
async function showStudentProgress(profile) {
  if (profile.role !== "student") {
    showDashboard(profile);
    return;
  }

  app.innerHTML = `
    <div class="dashboard">
      <header>
        <h2>Math<span>Quest.</span></h2>
        <div class="progress-header-actions">
  <button id="refreshProgressBtn">↻ Refresh</button>
  <button id="backBtn">← Dashboard</button>
</div>
      </header>

      <section class="welcome">
        <p>Student Performance</p>
        <h1>My Progress 📊</h1>
        <p>Track your mathematical learning journey.</p>
      </section>

     <section id="progressContent">
  <div class="progress-skeleton"></div>
  <div class="progress-skeleton"></div>
  <div class="progress-skeleton"></div>
</section>
    </div>
  `;

  document.getElementById("backBtn").onclick = () => {
    showDashboard(profile);
  };
  const refreshBtn = document.getElementById("refreshProgressBtn");

if (refreshBtn) {
  refreshBtn.onclick = async () => {
    refreshBtn.disabled = true;
    refreshBtn.textContent = "↻ Refreshing...";

    await showStudentProgress(profile);
  };
}

  const container = document.getElementById("progressContent");

  try {
    const progress = await loadStudentProgress();
    const recentActivity = [...progress]
  .sort((a, b) =>
    new Date(b.last_activity) - new Date(a.last_activity)
  )
  .slice(0, 5);

    if (!progress.length) {
      container.innerHTML = `
        <h3>No progress yet</h3>
        <p>Start practicing questions to see your performance here.</p>
      `;
      return;
    }

    const attempted = progress.reduce(
      (sum, item) => sum + item.questions_attempted, 0
    );

    const correct = progress.reduce(
      (sum, item) => sum + item.correct_answers, 0
    );

    const score = progress.reduce(
      (sum, item) => sum + item.total_score, 0
    );

    const accuracy = attempted
      ? Math.round((correct / attempted) * 100)
      : 0;

    const chapters = await loadChapters();

   const chapterCards = progress.map(item => {
  const chapter = chapters.find(
    ch => String(ch.id) === String(item.chapter_id)
  );

  const chapterAccuracy = item.questions_attempted
    ? Math.round(
        (item.correct_answers / item.questions_attempted) * 100
      )
    : 0;

  return `
    <div class="chapter-progress-card">
      <div class="chapter-progress-header">
        <h3>${escapeHTML(chapter?.name || "Chapter " + item.chapter_id)}</h3>
        <strong>${chapterAccuracy}%</strong>
      </div>

      <div class="progress-track">
        <div class="progress-fill"
             style="width: ${chapterAccuracy}%"></div>
      </div>

      <p>${item.correct_answers} correct out of ${item.questions_attempted} attempted</p>
    </div>
  `;
}).join("");
const recentActivityCards = recentActivity.map(item => {
  const chapter = chapters.find(
    ch => String(ch.id) === String(item.chapter_id)
  );

  const activityDate = item.last_activity
    ? new Date(item.last_activity).toLocaleString()
    : "Date unavailable";

  return `
    <div class="recent-activity-card">
      <div>
        <h3>${escapeHTML(chapter?.name || "Chapter " + item.chapter_id)}</h3>
        <p>${item.correct_answers} correct out of ${item.questions_attempted} attempted</p>
        <small>${activityDate}</small>
      </div>
      <span>📚</span>
    </div>
  `;
}).join("");
   container.innerHTML = `
   <div class="accuracy-ring-card">
  <h2>Overall Accuracy</h2>

  <div class="accuracy-ring"
       style="--accuracy: ${accuracy}%">
    <div class="accuracy-ring-inner">
      <strong>${accuracy}%</strong>
      <span>Accuracy</span>
    </div>
  </div>

  <p>Your practice performance so far</p>
</div>
  <div class="progress-overview">

    <div class="progress-stat-card">
      <div class="stat-icon">📝</div>
      <div class="stat-info">
        <h2>${attempted}</h2>
        <p>Questions Attempted</p>
      </div>
    </div>

    <div class="progress-stat-card">
      <div class="stat-icon">✅</div>
      <div class="stat-info">
        <h2>${correct}</h2>
        <p>Correct Answers</p>
      </div>
    </div>

    <div class="progress-stat-card">
      <div class="stat-icon">🎯</div>
      <div class="stat-info">
        <h2>${accuracy}%</h2>
        <p>Accuracy</p>
      </div>
    </div>

    <div class="progress-stat-card">
      <div class="stat-icon">🏆</div>
      <div class="stat-info">
        <h2>${score}</h2>
        <p>Total Score</p>
      </div>
    </div>

  </div>

  <div class="chapter-progress-section">
    <h2>📚 Chapter-wise Progress</h2>
    <div class="chapter-progress-list">
      ${chapterCards}
    </div>
    <div class="chapter-chart-container">
    <canvas id="chapterProgressChart"></canvas>
    </div>
  </div>
  <div class="recent-activity-section">
  <h2>🕒 Recent Practice Activity</h2>
  <div class="recent-activity-list">
    ${recentActivityCards || "<p>No recent activity.</p>"}
  </div>
</div>
`;
    const chartCanvas = document.getElementById("chapterProgressChart");

if (chartCanvas) {
  new Chart(chartCanvas, {
    type: "bar",
    data: {
      labels: progress.map(item => {
        const chapter = chapters.find(
          ch => String(ch.id) === String(item.chapter_id)
        );
        return chapter?.name || "Chapter " + item.chapter_id;
      }),
      datasets: [{
        label: "Accuracy (%)",
        data: progress.map(item =>
          item.questions_attempted
            ? Math.round(
                (item.correct_answers / item.questions_attempted) * 100
              )
            : 0
        ),
        backgroundColor: "#8b5cf6",
        borderRadius: 8,
        maxBarThickness: 45
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        y: {
          beginAtZero: true,
          max: 100,
          ticks: {
            callback: value => value + "%"
          }
        }
      },
      plugins: {
        legend: {
          display: false
        }
      }
    }
  });
}

  } catch (error) {
    container.textContent =
      "Error loading progress: " + error.message;
  }
}
async function showStudentAchievements(profile) {
  if (profile.role !== "student") return;

  const app = document.getElementById("app");

  app.innerHTML = `
    <div class="dashboard-container">
      <div class="dashboard-header">
        <div>
          <h2>🏆 My Achievements</h2>
          <p>Celebrate your mathematics learning milestones.</p>
        </div>
        <button id="backBtn">← Back to Dashboard</button>
      </div>

      <div id="achievementSummary"></div>

<div class="achievement-filters">
  <button class="achievement-filter active" data-filter="all">All</button>
  <button class="achievement-filter" data-filter="earned">Unlocked</button>
  <button class="achievement-filter" data-filter="locked">Locked</button>
</div>

<div id="achievementContent">
        <p>Loading achievements...</p>
      </div>
    </div>
  `;

  document.getElementById("backBtn").onclick = () => {
    showDashboard(profile);
  };

  const container = document.getElementById("achievementContent");
  const summary = document.getElementById("achievementSummary");

  try {
    const result = await loadStudentAchievements();

    const achievements = result.achievements || [];
    const earned = result.earned || [];
let currentAchievementFilter = "all";
    const earnedMap = new Map(
      earned.map(item => [item.achievement_id, item])
    );

    const earnedCount = earned.length;
    const totalCount = achievements.length;
    const totalPoints = achievements
      .filter(a => earnedMap.has(a.id))
      .reduce((sum, a) => sum + (a.points || 0), 0);

    summary.innerHTML = `
      <div class="dashboard-card">
        <h3>🏅 Achievement Summary</h3>
        <h2>${earnedCount} / ${totalCount}</h2>

<div class="achievement-progress-track">
  <div class="achievement-progress-fill"
       style="width: ${totalCount ? (earnedCount / totalCount) * 100 : 0}%">
  </div>
</div>

<p>${totalCount ? Math.round((earnedCount / totalCount) * 100) : 0}% completed</p>
        <p>Achievements unlocked</p>
        <h3>⭐ ${totalPoints} Points</h3>
      </div>
    `;

    const categories = {};

    achievements.forEach(achievement => {
      const category = achievement.name.split(" - ")[0];

      if (!categories[category]) {
        categories[category] = [];
      }

      categories[category].push(achievement);
    });

function renderAchievements() {
  container.innerHTML = Object.entries(categories).map(
    ([category, items]) => {

      const filteredItems = items.filter(achievement => {
        const isEarned = earnedMap.has(achievement.id);

        if (currentAchievementFilter === "earned") return isEarned;
        if (currentAchievementFilter === "locked") return !isEarned;

        return true;
      });

      if (!filteredItems.length) return "";

      const cards = filteredItems.map(achievement => {
        const isEarned = earnedMap.has(achievement.id);

        const earnedDate = isEarned
          ? new Date(earnedMap.get(achievement.id).earned_at)
              .toLocaleDateString()
          : "Not unlocked yet";

        return `
          <div class="dashboard-card achievement-card">
            <div class="achievement-icon">
              ${escapeHTML(achievement.icon || "🏆")}
            </div>
            <h3>${escapeHTML(achievement.name)}</h3>
            <p>${escapeHTML(achievement.description || "")}</p>
            <p>⭐ ${achievement.points || 0} Points</p>
            <span>${isEarned ? "✅ Unlocked" : "🔒 Locked"}</span>
            <small>${earnedDate}</small>
          </div>
        `;
      }).join("");

      return `
        <section class="achievement-category">
          <h2>${escapeHTML(category)}</h2>
          <div class="achievement-grid">${cards}</div>
        </section>
      `;
    }
  ).join("");

  if (!container.innerHTML) {
    container.innerHTML = "<p>No achievements in this category.</p>";
  }
}

renderAchievements();

document.querySelectorAll(".achievement-filter").forEach(button => {
  button.onclick = () => {
    currentAchievementFilter = button.dataset.filter;

    document.querySelectorAll(".achievement-filter").forEach(item => {
      item.classList.toggle("active", item === button);
    });

    renderAchievements();
  };
});

  } catch (error) {
    console.error("Achievement loading error:", error);
    container.innerHTML = `
      <p>Unable to load achievements. Please try again.</p>
    `;
  }
}
async function showPracticeChapters(profile, gradeId, gradeName) {
  app.innerHTML = `
    <div class="dashboard">
      <header>
  <h2>Math<span>Quest.</span></h2>

  <div class="progress-header-actions">
    <button id="refreshProgressBtn">↻ Refresh</button>
    <button id="backBtn">← Grades</button>
  </div>
</header>

      <section class="welcome">
        <p>Practice Arena</p>
        <h1>${escapeHTML(gradeName || "Grade")}</h1>
        <p>Select a chapter to begin.</p>
      </section>

      <section id="practiceChapterList" class="dashboard-card">
        Loading chapters...
      </section>
    </div>
  `;

  document.getElementById("backBtn").onclick = () => {
    showPracticeGrades(profile);
  };
  document.getElementById("refreshProgressBtn").onclick = () => {
  showStudentProgress(profile);
};

  const container = document.getElementById("practiceChapterList");

  try {
    const chapters = await loadChapters();

    const activeChapters = chapters.filter(chapter =>
      String(chapter.grade_id) === String(gradeId) &&
      chapter.is_active
    );

    if (!activeChapters.length) {
      container.innerHTML = "<p>No active chapters available.</p>";
      return;
    }

    container.innerHTML = activeChapters.map(chapter => `
      <div class="dashboard-card">
        <h3>${escapeHTML(chapter.name)}</h3>
        <button data-chapter-id="${chapter.id}">
          Start Practice →
        </button>
      </div>
    `).join("");

    container.addEventListener("click", event => {
      const button = event.target.closest("[data-chapter-id]");
      if (!button) return;

      const chapter = activeChapters.find(
        c => String(c.id) === button.dataset.chapterId
      );

      showPracticeQuestions(profile, chapter.id, chapter.name, gradeId, gradeName);
    });

  } catch (error) {
    container.textContent = "Error loading chapters: " + error.message;
  }
}


async function showPracticeQuestions(profile, chapterId, chapterName, gradeId, gradeName) {
  if (profile.role !== "student") {
    showDashboard(profile);
    return;
  }

  let questions = [];
  let currentIndex = 0;
  let score = 0;
  let answered = false;
  let selectedOption = null;
  let checking = false;

  app.innerHTML = `
    <div class="practice-arena">
      <header class="practice-header">
        <div class="practice-brand">Math<span>Quest.</span></div>
        <button id="exitPracticeBtn" class="practice-exit">
          ✕ Exit
        </button>
      </header>

      <main class="practice-main">
        <div class="practice-meta">
          <div>
            <span class="practice-label">PRACTICE ARENA</span>
            <h1>${escapeHTML(chapterName)}</h1>
            <p>${escapeHTML(gradeName || "")}</p>
          </div>
          <div class="practice-score">
            <span>YOUR SCORE</span>
            <strong id="liveScore">0</strong>
          </div>
        </div>

        <div class="practice-progress-info">
          <span id="questionCounter">Preparing questions...</span>
          <span id="progressPercent">0%</span>
        </div>

        <div class="practice-progress-track">
          <div id="practiceProgress" class="practice-progress-fill"></div>
        </div>

        <section id="practiceQuestionCard" class="practice-question-card">
          <div class="practice-loading">
            <div class="practice-spinner"></div>
            <p>Preparing your questions...</p>
          </div>
        </section>
      </main>
    </div>
  `;

  const style = document.createElement("style");
  style.id = "practiceArenaStyles";

  style.textContent = `
    .practice-arena {
      min-height: 100vh;
      background: #090b18;
      color: #f5f3ff;
      padding: 0 20px 50px;
      font-family: inherit;
    }

    .practice-header {
      max-width: 1000px;
      margin: auto;
      height: 76px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      border-bottom: 1px solid #25243b;
    }

    .practice-brand {
      font-size: 25px;
      font-weight: 850;
      letter-spacing: -1px;
    }

    .practice-brand span {
      color: #a78bfa;
    }

    .practice-exit {
      background: #191a30;
      border: 1px solid #33314e;
      color: #c4b5fd;
      padding: 10px 17px;
      border-radius: 12px;
      cursor: pointer;
    }

    .practice-main {
      max-width: 780px;
      margin: 48px auto;
    }

    .practice-meta {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 15px;
      margin-bottom: 32px;
    }

    .practice-label {
      color: #a78bfa;
      font-size: 11px;
      font-weight: 800;
      letter-spacing: 2px;
    }

    .practice-meta h1 {
      font-size: clamp(25px, 5vw, 36px);
      margin: 8px 0 3px;
    }

    .practice-meta p {
      color: #9291aa;
      margin: 0;
    }

    .practice-score {
      background: #19172d;
      border: 1px solid #393052;
      border-radius: 16px;
      padding: 13px 20px;
      text-align: center;
      min-width: 105px;
    }

    .practice-score span {
      display: block;
      font-size: 10px;
      color: #a8a3bd;
      letter-spacing: 1px;
    }

    .practice-score strong {
      font-size: 29px;
      color: #c4b5fd;
    }

    .practice-progress-info {
      display: flex;
      justify-content: space-between;
      color: #aaa7c0;
      font-size: 13px;
      margin-bottom: 10px;
    }

    .practice-progress-track {
      height: 7px;
      border-radius: 20px;
      background: #24233b;
      overflow: hidden;
      margin-bottom: 30px;
    }

    .practice-progress-fill {
      height: 100%;
      width: 0%;
      background: linear-gradient(90deg,#8054e8,#c4b5fd);
      border-radius: inherit;
      transition: width .4s ease;
    }

    .practice-question-card {
      background: #131528;
      border: 1px solid #292a43;
      border-radius: 24px;
      padding: clamp(20px, 5vw, 38px);
      box-shadow: 0 20px 60px #0004;
      animation: practiceEnter .35s ease;
    }

    @keyframes practiceEnter {
      from { opacity: 0; transform: translateY(12px); }
      to { opacity: 1; transform: translateY(0); }
    }

    .practice-question-number {
      color: #a78bfa;
      font-size: 12px;
      font-weight: 800;
      letter-spacing: 1.5px;
    }

    .practice-question-text {
      font-size: clamp(19px, 4vw, 25px);
      line-height: 1.65;
      margin: 20px 0 28px;
      overflow-wrap: anywhere;
    }

    .practice-options {
      display: grid;
      gap: 13px;
    }

    .practice-answer {
      display: flex;
      align-items: center;
      gap: 15px;
      width: 100%;
      text-align: left;
      background: #1a1c32;
      border: 1px solid #343550;
      border-radius: 15px;
      padding: 17px;
      color: #f4f1ff;
      font-size: 16px;
      cursor: pointer;
      transition: .2s ease;
    }

    .practice-answer:hover:not(:disabled) {
      border-color: #9b7af5;
      background: #25203e;
      transform: translateY(-2px);
    }

    .practice-answer.selected {
      border-color: #a78bfa;
      background: #302650;
      box-shadow: 0 0 0 2px #a78bfa22;
    }

    .practice-answer.correct {
      border-color: #34d399;
      background: #12352f;
    }

    .practice-answer.wrong {
      border-color: #fb7185;
      background: #3a202c;
    }

    .practice-answer:disabled {
      cursor: default;
      opacity: 1;
    }

    .practice-option-letter {
      width: 34px;
      height: 34px;
      flex-shrink: 0;
      display: grid;
      place-items: center;
      background: #292a43;
      border-radius: 10px;
      color: #c4b5fd;
      font-weight: 800;
    }

    .practice-answer.selected .practice-option-letter {
      background: #8054e8;
      color: white;
    }

    .practice-answer.correct .practice-option-letter {
      background: #059669;
      color: white;
    }

    .practice-answer.wrong .practice-option-letter {
      background: #e11d48;
      color: white;
    }

    .practice-submit, .practice-next {
      width: 100%;
      margin-top: 25px;
      padding: 17px;
      border: 0;
      border-radius: 14px;
      background: linear-gradient(110deg,#7545db,#a78bfa);
      color: white;
      font-weight: 800;
      font-size: 16px;
      cursor: pointer;
      transition: .2s ease;
    }

    .practice-submit:hover:not(:disabled),
    .practice-next:hover {
      transform: translateY(-2px);
      filter: brightness(1.12);
    }

    .practice-submit:disabled {
      opacity: .4;
      cursor: not-allowed;
    }

    .practice-feedback {
      margin-top: 22px;
      padding: 19px;
      border-radius: 15px;
      background: #1c2940;
      border: 1px solid #36516c;
      animation: practiceEnter .3s ease;
    }

    .practice-feedback.good {
      background: #12352f;
      border-color: #27785e;
    }

    .practice-feedback.bad {
      background: #39232e;
      border-color: #814054;
    }

    .practice-feedback h3 {
      margin: 0 0 10px;
    }

    .practice-feedback p {
      color: #e0ddeb;
      line-height: 1.65;
      margin: 8px 0;
    }

    .practice-loading {
      text-align: center;
      padding: 60px 10px;
      color: #aaa7c0;
    }

    .practice-spinner {
      width: 34px;
      height: 34px;
      border: 3px solid #34304e;
      border-top-color: #a78bfa;
      border-radius: 50%;
      margin: auto auto 15px;
      animation: practiceSpin .8s linear infinite;
    }

    @keyframes practiceSpin {
      to { transform: rotate(360deg); }
    }
.result-celebration {
  font-size: 55px;
  margin-bottom: 18px;
  animation: practiceEnter .6s ease;
}

.result-ring {
  width: 180px;
  height: 180px;
  margin: 28px auto;
  border-radius: 50%;
  display: grid;
  place-items: center;
  background: conic-gradient(
    #a78bfa var(--result-percent),
    #292a43 var(--result-percent)
  );
  animation: practiceEnter .7s ease;
}

.result-ring-inner {
  width: 150px;
  height: 150px;
  border-radius: 50%;
  background: #131528;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
}

.result-ring-inner strong {
  font-size: 42px;
  color: #c4b5fd;
}

.result-ring-inner span {
  font-size: 10px;
  letter-spacing: 2px;
  color: #aaa7c0;
}

.result-stats {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 12px;
  margin: 25px 0;
}

.result-stat {
  background: #1a1c32;
  border: 1px solid #343550;
  border-radius: 14px;
  padding: 17px 8px;
}

.result-stat strong {
  display: block;
  font-size: 27px;
  color: #c4b5fd;
}

.result-stat span {
  font-size: 12px;
  color: #aaa7c0;
}

.result-message {
  color: #aaa7c0;
  line-height: 1.7;
}

.result-back {
  display: block;
  width: 100%;
  margin-top: 12px;
  padding: 15px;
  border: 1px solid #393052;
  border-radius: 14px;
  background: #19172d;
  color: #c4b5fd;
  font-weight: 700;
  cursor: pointer;
}
    .practice-result {
      text-align: center;
      padding: 30px 10px;
    }

    .practice-result-icon {
      font-size: 55px;
      margin-bottom: 15px;
    }

    .practice-result h2 {
      font-size: 30px;
      margin-bottom: 8px;
    }

    .practice-result-score {
      font-size: 52px;
      font-weight: 900;
      color: #c4b5fd;
      margin: 20px 0;
    }

    .practice-result p {
      color: #aaa7c0;
      line-height: 1.7;
    }

    @media(max-width:600px) {
      .practice-arena { padding: 0 13px 35px; }
      .practice-main { margin: 28px auto; }
      .practice-question-card { border-radius: 18px; }
      .practice-answer { padding: 13px; font-size: 14px; }
      .practice-meta h1 { font-size: 25px; }
    }
  `;

  document.getElementById("practiceArenaStyles")?.remove();
  document.head.appendChild(style);

  const area = document.getElementById("practiceQuestionCard");

  document.getElementById("exitPracticeBtn").onclick = () => {
    showPracticeChapters(profile, gradeId, gradeName);
  };

  function updateProgress() {
    const percent = Math.round(
      (currentIndex / questions.length) * 100
    );

    document.getElementById("questionCounter").textContent =
      `QUESTION ${currentIndex + 1} OF ${questions.length}`;

    document.getElementById("progressPercent").textContent =
      percent + "%";

    document.getElementById("practiceProgress").style.width =
      percent + "%";

    document.getElementById("liveScore").textContent = score;
  }

  
function renderResults() {
  const total = questions.length;
  const percentage = Math.round((score / total) * 100);
  const incorrect = total - score;

  const message = percentage >= 80
    ? "Outstanding performance!"
    : percentage >= 60
      ? "Great work! Keep it up."
      : percentage >= 40
        ? "Good effort! Keep practising."
        : "Every practice makes you better!";

  const emoji = percentage >= 80 ? "🏆"
    : percentage >= 60 ? "🌟"
    : percentage >= 40 ? "💪" : "🚀";

  area.innerHTML = `
    <div class="practice-result">
      <div class="result-celebration">${emoji}</div>
      <span class="practice-label">PRACTICE COMPLETED</span>
      <h2>${message}</h2>

      <div class="result-ring"
        style="--result-percent:${percentage}%">
        <div class="result-ring-inner">
          <strong>${percentage}%</strong>
          <span>YOUR SCORE</span>
        </div>
      </div>

      <div class="result-stats">
        <div class="result-stat">
          <strong>${score}</strong>
          <span>Correct</span>
        </div>
        <div class="result-stat">
          <strong>${incorrect}</strong>
          <span>Incorrect</span>
        </div>
        <div class="result-stat">
          <strong>${total}</strong>
          <span>Total</span>
        </div>
      </div>

      <p class="result-message">
        You completed ${total} questions in
        ${escapeHTML(chapterName)}.
      </p>

      <button id="retryPracticeBtn" class="practice-next">
        ↻ Practice Again
      </button>

      <button id="resultChapterBtn" class="result-back">
        ← Back to Chapters
      </button>
    </div>
  `;

  document.getElementById("questionCounter").textContent = "COMPLETED";
  document.getElementById("progressPercent").textContent = "100%";
  document.getElementById("practiceProgress").style.width = "100%";

  document.getElementById("retryPracticeBtn").onclick = () => {
    currentIndex = 0;
    score = 0;
    renderQuestion();
  };

  document.getElementById("resultChapterBtn").onclick = () => {
    showPracticeChapters(profile, gradeId, gradeName);
  };
}
  function renderQuestion() {
    answered = false;
    checking = false;
    selectedOption = null;

    if (currentIndex >= questions.length) {
      renderResults();
      return;
    }

    const q = questions[currentIndex];
    updateProgress();

    area.innerHTML = `
      <span class="practice-question-number">
        QUESTION ${String(currentIndex + 1).padStart(2, "0")}
      </span>

      <div class="practice-question-text">
        ${escapeHTML(q.question_text)}
      </div>

      <div class="practice-options">
        ${["A", "B", "C", "D"].map(option => `
          <button type="button"
            class="practice-answer"
            data-option="${option}">
            <span class="practice-option-letter">${option}</span>
            <span>${escapeHTML(q["option_" + option.toLowerCase()])}</span>
          </button>
        `).join("")}
      </div>

      <button id="submitPracticeAnswer" class="practice-submit" disabled>
        Check Answer →
      </button>

      <div id="practiceFeedback"></div>
    `;

    area.querySelectorAll(".practice-answer").forEach(button => {
      button.onclick = () => {
        if (answered || checking) return;

        selectedOption = button.dataset.option;

        area.querySelectorAll(".practice-answer").forEach(item => {
          item.classList.toggle(
            "selected",
            item.dataset.option === selectedOption
          );
        });

        document.getElementById("submitPracticeAnswer").disabled = false;
      };
    });

    document.getElementById("submitPracticeAnswer").onclick =
      submitAnswer;

    if (window.MathJax?.typesetPromise) {
      window.MathJax.typesetPromise([area]).catch(console.error);
    }
  }

  async function submitAnswer() {
    if (!selectedOption || answered || checking) return;

    checking = true;

    const submitBtn = document.getElementById("submitPracticeAnswer");
    submitBtn.disabled = true;
    submitBtn.textContent = "Checking answer...";

    try {
      const result = await checkPracticeAnswer(
        questions[currentIndex].id,
        selectedOption
      );

      answered = true;
      checking = false;

      if (result.is_correct) score++;

      area.querySelectorAll(".practice-answer").forEach(button => {
        button.disabled = true;

        if (button.dataset.option === result.correct_option) {
          button.classList.add("correct");
        } else if (
          button.dataset.option === selectedOption &&
          !result.is_correct
        ) {
          button.classList.add("wrong");
        }
      });

      document.getElementById("liveScore").textContent = score;

      document.getElementById("practiceFeedback").innerHTML = `
        <div class="practice-feedback ${result.is_correct ? "good" : "bad"}">
          <h3>${result.is_correct ? "✓ Excellent! Correct answer." : "✕ Not quite. Keep learning!"}</h3>
          <p>Correct answer: <strong>${escapeHTML(result.correct_option)}</strong></p>
          <p>${escapeHTML(result.explanation || "No explanation available.")}</p>
        </div>
      `;

      submitBtn.textContent = "Answer Submitted";
      submitBtn.style.display = "none";

      const nextButton = document.createElement("button");
      nextButton.className = "practice-next";
      nextButton.textContent =
        currentIndex === questions.length - 1
          ? "View Results →"
          : "Next Question →";

      nextButton.onclick = () => {
        currentIndex++;
        renderQuestion();
      };

      area.appendChild(nextButton);

    } catch (error) {
      checking = false;
      submitBtn.disabled = false;
      submitBtn.textContent = "Try Again";
      alert("Could not check answer: " + error.message);
    }
  }

  try {
    questions = await loadPracticeQuestions(chapterId);

    if (!questions || !questions.length) {
      area.innerHTML = `
        <div class="practice-result">
          <h2>No questions available</h2>
          <p>There are no published questions in this chapter yet.</p>
        </div>
      `;
      return;
    }

    renderQuestion();

  } catch (error) {
    area.textContent = "Unable to load questions: " + error.message;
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
  showLoading("Preparing your learning space...");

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
    console.error("App startup error:", error);
    showLogin("Unable to start MathQuest. Please refresh and try again.");
  }
}

startApp();
