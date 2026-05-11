const loginPage = document.getElementById("loginPage");
const dashboardPage = document.getElementById("dashboardPage");
const loginForm = document.getElementById("loginForm");
const registerForm = document.getElementById("registerForm");
const loginEmail = document.getElementById("loginEmail");
const loginPassword = document.getElementById("loginPassword");
const regName = document.getElementById("regName");
const regEmail = document.getElementById("regEmail");
const regPassword = document.getElementById("regPassword");
const userNameSpan = document.getElementById("userName");
const userNameProfile = document.getElementById("userNameProfile");
const toastEl = document.getElementById("toast");
const tabLogin = document.getElementById("tabLogin");
const tabRegister = document.getElementById("tabRegister");

function switchTab(tab) {
  const isLogin = tab === "login";
  tabLogin?.classList.toggle("active", isLogin);
  tabRegister?.classList.toggle("active", !isLogin);
  loginForm?.classList.toggle("active", isLogin);
  registerForm?.classList.toggle("active", !isLogin);

  const switchText = document.getElementById("switchText");
  if (switchText) {
    switchText.innerHTML = isLogin
      ? `Don't have an account? <a href="#" onclick="switchTab('register'); return false;">Create a new account now</a>`
      : `Already have an account? <a href="#" onclick="switchTab('login'); return false;">Sign in here</a>`;
  }
}

function togglePw(id, btn) {
  const inp = document.getElementById(id);
  if (!inp) return;
  const show = inp.type === "password";
  inp.type = show ? "text" : "password";
  btn.innerHTML = show
    ? '<i class="fas fa-eye-slash"></i>'
    : '<i class="fas fa-eye"></i>';
}

const pageMeta = {
  dashboard: { title: "Dashboard" },
  sessions: { title: "Study Sessions" },
  goals: { title: "Goals" },
  reports: { title: "Reports" },
  subjects: { title: "Subjects" },
};

let toastTimer = null;
let currentUser = null;

const defaultAccounts = [
  {
    name: "Study Tracker User",
    email: "student@example.com",
    password: "password",
  },
];

// Data storage keys
const STORAGE_KEYS = {
  user: "studyTracker_user",
  accounts: "studyTracker_accounts",
  sessions: "studyTracker_sessions",
  goals: "studyTracker_goals",
  subjects: "studyTracker_subjects",
};

// Default data
const defaultSubjects = [
  {
    id: 1,
    name: "Programming",
    category: "STEM · Computer Science",
    totalTime: 17,
    sessions: 8,
    grade: "A",
    monthlyGoal: 50,
  },
  {
    id: 2,
    name: "Math",
    category: "STEM · Algebra & Calculus",
    totalTime: 8.5,
    sessions: 5,
    grade: "B+",
    monthlyGoal: 15,
  },
  {
    id: 3,
    name: "English",
    category: "Humanities · Language Arts",
    totalTime: 11,
    sessions: 6,
    grade: "A",
    monthlyGoal: 15,
  },
  {
    id: 4,
    name: "Filipino",
    category: "Humanities · Language",
    totalTime: 3.5,
    sessions: 4,
    grade: "B",
    monthlyGoal: 15,
  },
  {
    id: 5,
    name: "Science",
    category: "STEM · Chemistry & Biology",
    totalTime: 6,
    sessions: 4,
    grade: "B+",
    monthlyGoal: 15,
  },
];

const defaultGoals = [
  {
    id: 1,
    title: "Weekly Study Hours",
    type: "Weekly Hours",
    target: 20,
    current: 12.5,
    deadline: "2026-05-10",
  },
  {
    id: 2,
    title: "Daily Streak",
    type: "Daily Streak",
    target: 7,
    current: 5,
    deadline: "2026-05-10",
  },
  {
    id: 3,
    title: "Master Programming",
    type: "Monthly Hours",
    target: 50,
    current: 17,
    deadline: "2026-05-31",
  },
  {
    id: 4,
    title: "Improve Math Grade",
    type: "Grade Target",
    target: 90,
    current: 87,
    deadline: "2026-05-15",
  },
];

const defaultSessions = [
  {
    id: 1,
    subject: "Programming",
    duration: 3,
    date: "2026-05-03",
    notes:
      "Working on JavaScript algorithms and data structures practice problems.",
  },
  {
    id: 2,
    subject: "Math",
    duration: 1,
    date: "2026-05-03",
    notes:
      "Reviewed quadratic equations and practiced problem sets from chapter 7.",
  },
  {
    id: 3,
    subject: "English",
    duration: 2,
    date: "2026-05-02",
    notes: "Essay writing practice and grammar exercises on complex sentences.",
  },
  {
    id: 4,
    subject: "Filipino",
    duration: 0.33,
    date: "2026-05-02",
    notes: "Short reading comprehension exercises from Florante at Laura.",
  },
  {
    id: 5,
    subject: "Science",
    duration: 0.5,
    date: "2026-05-01",
    notes: "Studied periodic table trends and chemical bonding concepts.",
  },
];

// Utility functions
function loadData(key, defaultValue) {
  const data = localStorage.getItem(key);
  return data ? JSON.parse(data) : defaultValue;
}

function saveData(key, data) {
  localStorage.setItem(key, JSON.stringify(data));
}

function showLogin() {
  tabLogin?.classList.add("active");
  tabRegister?.classList.remove("active");
  loginForm?.classList.add("active");
  registerForm?.classList.remove("active");
}

function showRegister() {
  tabLogin?.classList.remove("active");
  tabRegister?.classList.add("active");
  loginForm?.classList.remove("active");
  registerForm?.classList.add("active");
}

function login() {
  const email = loginEmail?.value?.trim() || "";
  const password = loginPassword?.value?.trim() || "";

  if (!email || !password) {
    showToast("Please enter both email and password.");
    return;
  }

  if (!email.includes("@")) {
    showToast("Please enter a valid email address.");
    return;
  }

  const storedAccounts = loadData(STORAGE_KEYS.accounts, []);
  const accounts = [...storedAccounts];
  defaultAccounts.forEach((defaultAccount) => {
    if (
      !accounts.some(
        (account) =>
          account.email.toLowerCase() === defaultAccount.email.toLowerCase(),
      )
    ) {
      accounts.push(defaultAccount);
    }
  });

  const userAccount = accounts.find(
    (account) =>
      account.email.toLowerCase() === email.toLowerCase() &&
      account.password === password,
  );

  if (!userAccount) {
    showToast("Email or password is incorrect. Please try again.");
    return;
  }

  currentUser = { name: userAccount.name, email: userAccount.email };
  saveData(STORAGE_KEYS.user, currentUser);
  updateUserName(currentUser.name);

  saveData(
    STORAGE_KEYS.sessions,
    loadData(STORAGE_KEYS.sessions, defaultSessions),
  );
  saveData(STORAGE_KEYS.goals, loadData(STORAGE_KEYS.goals, defaultGoals));
  saveData(
    STORAGE_KEYS.subjects,
    loadData(STORAGE_KEYS.subjects, defaultSubjects),
  );

  if (dashboardPage) {
    if (loginPage) loginPage.style.display = "none";
    dashboardPage.style.display = "flex";
    const activeNav =
      document.querySelector(".nav-item.active") ||
      document.querySelector(".nav-item");
    navigate("dashboard", activeNav);
    updateDashboard();
    showToast(`Welcome back, ${currentUser.name}!`);
  } else {
    window.location.href = "index.html";
  }
}

function register() {
  const name = regName?.value?.trim() || "";
  const email = regEmail?.value?.trim() || "";
  const password = regPassword?.value?.trim() || "";
  const confirm = document.getElementById("regConfirm")?.value?.trim() || "";

  if (!name || !email || !password || !confirm) {
    showToast("Please fill in all fields to register.");
    return;
  }

  if (!email.includes("@")) {
    showToast("Please enter a valid email address.");
    return;
  }

  if (password !== confirm) {
    showToast("Passwords do not match. Please try again.");
    return;
  }

  if (password.length < 6) {
    showToast("Password must be at least 6 characters long.");
    return;
  }

  const accounts = loadData(STORAGE_KEYS.accounts, []);
  if (
    accounts.some(
      (account) => account.email.toLowerCase() === email.toLowerCase(),
    )
  ) {
    showToast("An account with that email already exists.");
    return;
  }

  accounts.push({ name, email, password });
  saveData(STORAGE_KEYS.accounts, accounts);

  loginEmail.value = email;
  loginPassword.value = "";
  regName.value = "";
  regEmail.value = "";
  regPassword.value = "";
  document.getElementById("regConfirm").value = "";

  switchTab("login");
  showToast("Account created successfully! Please log in.");
}

function googleLogin() {
  const demoAccount = defaultAccounts[0];
  const accounts = loadData(STORAGE_KEYS.accounts, []);
  if (
    !accounts.some(
      (account) =>
        account.email.toLowerCase() === demoAccount.email.toLowerCase(),
    )
  ) {
    accounts.push(demoAccount);
    saveData(STORAGE_KEYS.accounts, accounts);
  }

  currentUser = { name: demoAccount.name, email: demoAccount.email };
  saveData(STORAGE_KEYS.user, currentUser);
  updateUserName(currentUser.name);

  saveData(
    STORAGE_KEYS.sessions,
    loadData(STORAGE_KEYS.sessions, defaultSessions),
  );
  saveData(STORAGE_KEYS.goals, loadData(STORAGE_KEYS.goals, defaultGoals));
  saveData(
    STORAGE_KEYS.subjects,
    loadData(STORAGE_KEYS.subjects, defaultSubjects),
  );

  if (dashboardPage) {
    if (loginPage) loginPage.style.display = "none";
    dashboardPage.style.display = "flex";
    const activeNav =
      document.querySelector(".nav-item.active") ||
      document.querySelector(".nav-item");
    navigate("dashboard", activeNav);
    updateDashboard();
    showToast(`Signed in as ${demoAccount.name} via Google`);
  } else {
    window.location.href = "index.html";
  }
}

window.googleLogin = googleLogin;

function logout() {
  currentUser = null;
  localStorage.removeItem(STORAGE_KEYS.user);

  // Reset form fields
  if (loginEmail) loginEmail.value = "";
  if (loginPassword) loginPassword.value = "";

  if (dashboardPage) {
    dashboardPage.style.display = "none";
    window.location.href = "login.html";
    return;
  }

  if (loginPage) {
    loginPage.style.display = "flex";
    switchTab("login");
  }
}

function forgotPassword(event) {
  if (event) event.preventDefault();
}

function navigate(page, el) {
  document
    .querySelectorAll(".page")
    .forEach((p) => p.classList.remove("active"));
  document.querySelectorAll(".nav-item").forEach((item) => {
    item.classList.remove("active");
    const icon = item.querySelector(".ni-icon");
    if (icon) {
      icon.style.background = "rgba(255,255,255,0.04)";
      const svg = icon.querySelector("svg");
      if (svg) svg.setAttribute("stroke", "currentColor");
    }
  });

  const targetPage = document.getElementById(`page-${page}`);
  if (targetPage) targetPage.classList.add("active");

  if (el) {
    el.classList.add("active");
    const icon = el.querySelector(".ni-icon");
    if (icon) {
      icon.style.background = "rgba(85,71,200,0.22)";
      const svg = icon.querySelector("svg");
      if (svg) svg.setAttribute("stroke", "var(--purple-xl)");
    }
  }

  const meta = pageMeta[page];
  if (meta) {
    document.getElementById("page-title").textContent = meta.title;
    document.getElementById("page-sub").textContent = meta.sub;
  }

  if (page === "dashboard") updateDashboard();
  if (page === "sessions") updateSessions();
  if (page === "goals") updateGoals();
  if (page === "transcript") updateTranscript();
  if (page === "subjects") updateSubjects();
}

function openModal(type) {
  const overlay = document.getElementById("modal-overlay");
  if (!overlay) return;

  overlay.classList.add("open");
  document.querySelectorAll(".modal").forEach((modal) => {
    modal.style.display = "none";
  });

  const modal = document.getElementById(`modal-${type}`);
  if (modal) modal.style.display = "block";
}

function closeModal(event) {
  if (!event || event.target === document.getElementById("modal-overlay")) {
    document.getElementById("modal-overlay").classList.remove("open");
  }
}

function confirmModal(msg, callback) {
  closeModal();
  showToast(msg);
  if (callback) callback();
}

function updateUserName(name) {
  userNameSpan.textContent = name;
  userNameProfile.textContent = name;
}

function showToast(message) {
  if (!toastEl) return;
  toastEl.textContent = message;
  toastEl.classList.add("show");

  if (toastTimer) {
    clearTimeout(toastTimer);
  }

  toastTimer = setTimeout(() => {
    toastEl.classList.remove("show");
  }, 3000);
}

// Dynamic updates
function updateDashboard() {
  const sessions = loadData(STORAGE_KEYS.sessions, defaultSessions);
  const goals = loadData(STORAGE_KEYS.goals, defaultGoals);

  // Update stats
  const totalTime = sessions.reduce((sum, s) => sum + s.duration, 0);
  const todaySessions = sessions.filter(
    (s) => s.date === new Date().toISOString().split("T")[0],
  );
  const todayTime = todaySessions.reduce((sum, s) => sum + s.duration, 0);
  const weeklyGoal = goals.find((g) => g.type === "Weekly Hours")?.target || 20;
  const streak = 5; // Placeholder; calculate based on dates

  document.getElementById("totalTime").textContent = totalTime.toFixed(1);
  document.getElementById("todayTime").textContent = todayTime.toFixed(1);
  document.getElementById("goalTime").textContent = weeklyGoal;
  document.getElementById("streak").textContent = streak;

  // Update activity list
  const activityList = document.getElementById("activityList");
  activityList.innerHTML = "";
  sessions
    .slice(-5)
    .reverse()
    .forEach((session) => {
      const row = document.createElement("div");
      row.className = "activity-row";
      row.innerHTML = `
      <div class="subj-icon" style="background: var(--purple-dim)">${defaultSubjects.find((s) => s.name === session.subject)?.icon || ""}</div>
      <div class="subj-name">${session.subject}</div>
      <div class="subj-bar-wrap"><div class="subj-bar" style="width: ${Math.random() * 100}%"></div></div>
      <div class="subj-dur">${session.duration}h</div>
    `;
      activityList.appendChild(row);
    });
}

function updateSessions() {
  const sessions = loadData(STORAGE_KEYS.sessions, defaultSessions);
  const sessionsGrid = document.querySelector(".sessions-grid");
  sessionsGrid.innerHTML = "";

  sessions.forEach((session) => {
    const card = document.createElement("div");
    card.className = "session-card";
    card.innerHTML = `
      <div class="session-top">
        <div class="session-subj">
          <div class="subj-icon" style="background: var(--blue-dim); width: 36px; height: 36px; border-radius: 10px; font-size: 18px;">${defaultSubjects.find((s) => s.name === session.subject)?.icon || ""}</div>
          <div><div style="font-size: 13.5px; font-weight: 600">${session.subject}</div><span class="pill pill-blue">Completed</span></div>
        </div>
        <div class="session-actions" style="display: flex; gap: 8px;">
          <button class="btn-icon-small" onclick="editSession(${session.id})" title="Edit" style="background: var(--blue-dim); color: var(--blue); border: none; padding: 6px 10px; border-radius: 6px; cursor: pointer; font-size: 12px; font-weight: 500;">✎ Edit</button>
          <button class="btn-icon-small" onclick="deleteSession(${session.id})" title="Delete" style="background: var(--red-dim); color: var(--red); border: none; padding: 6px 10px; border-radius: 6px; cursor: pointer; font-size: 12px; font-weight: 500;">X</button>
        </div>
      </div>
      <div class="session-date">${new Date(session.date).toLocaleDateString()}</div>
      <div class="session-dur-row">
        <div class="session-dur">${session.duration}h</div>
        <span class="pill pill-blue">Study</span>
      </div>
      <div class="session-notes">${session.notes}</div>
    `;
    sessionsGrid.appendChild(card);
  });

  // Add placeholder
  const placeholder = document.createElement("div");
  placeholder.className = "session-card";
  placeholder.style.borderStyle = "dashed";
  placeholder.style.display = "flex";
  placeholder.style.alignItems = "center";
  placeholder.style.justifyContent = "center";
  placeholder.style.cursor = "pointer";
  placeholder.onclick = () => openModal("session");
  placeholder.innerHTML =
    '<div style="text-align: center; color: var(--muted);"><div style="font-size: 32px; margin-bottom: 8px;">＋</div><div style="font-size: 13px; font-weight: 500;">Log new session</div></div>';
  sessionsGrid.appendChild(placeholder);
}

function updateGoals() {
  const goals = loadData(STORAGE_KEYS.goals, defaultGoals);
  const goalsGrid = document.querySelector(".goals-grid");
  goalsGrid.innerHTML = "";

  goals.forEach((goal) => {
    const card = document.createElement("div");
    card.className = "goal-card";
    const progress = (goal.current / goal.target) * 100;
    card.innerHTML = `
      <div class="goal-head">
        <div class="goal-icon-wrap" style="background: var(--green-dim)">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--green)" stroke-width="2" stroke-linecap="round">
            <circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>
          </svg>
        </div>
        <div><div class="goal-title">${goal.title}</div><div class="goal-meta">${goal.target} ${goal.type}</div></div>
        <div class="goal-actions" style="display: flex; gap: 6px;">
          <button class="btn-icon-small" onclick="editGoal(${goal.id})" title="Edit" style="background: var(--green-dim); color: var(--green); border: none; padding: 4px 8px; border-radius: 6px; cursor: pointer; font-size: 11px; font-weight: 500;">✎</button>
          <button class="btn-icon-small" onclick="deleteGoal(${goal.id})" title="Delete" style="background: var(--red-dim); color: var(--red); border: none; padding: 4px 8px; border-radius: 6px; cursor: pointer; font-size: 11px; font-weight: 500;">✕</button>
        </div>X
      </div>
      <div class="goal-progress-row"><span style="font-size: 12px; color: var(--muted)">Progress</span><span class="goal-pct">${progress.toFixed(0)}%</span></div>
      <div class="goal-bar-bg"><div class="goal-bar-fill" style="width: ${progress}%"></div></div>
      <div class="goal-stats-row">
        <div class="goal-stat"><div class="goal-stat-val">${goal.current}</div><div class="goal-stat-lbl">done</div></div>
        <div class="goal-stat"><div class="goal-stat-val">${goal.target - goal.current}</div><div class="goal-stat-lbl">left</div></div>
        <div class="goal-stat"><div class="goal-stat-val">${Math.ceil((new Date(goal.deadline) - new Date()) / (1000 * 60 * 60 * 24))}</div><div class="goal-stat-lbl">days left</div></div>
      </div>
    `;
    goalsGrid.appendChild(card);
  });
}

function updateSubjects() {
  const subjects = loadData(STORAGE_KEYS.subjects, defaultSubjects);
  const subjectsGrid = document.querySelector(".subjects-grid");
  subjectsGrid.innerHTML = "";

  subjects.forEach((subject) => {
    const card = document.createElement("div");
    card.className = "subj-card";
    const progress = (subject.totalTime / subject.monthlyGoal) * 100;
    card.innerHTML = `
      <div class="subj-card-top">
        <div class="subj-card-icon" style="background: var(--blue-dim)">${subject.icon}</div>
        <div><div class="subj-card-name">${subject.name}</div><div class="subj-card-cat">${subject.category}</div></div>
        <div class="subj-actions" style="display: flex; gap: 6px;">
          <button class="btn-icon-small" onclick="editSubject(${subject.id})" title="Edit" style="background: var(--blue-dim); color: var(--blue); border: none; padding: 4px 8px; border-radius: 6px; cursor: pointer; font-size: 11px; font-weight: 500;">✎</button>
          <button class="btn-icon-small" onclick="deleteSubject(${subject.id})" title="Delete" style="background: var(--red-dim); color: var(--red); border: none; padding: 4px 8px; border-radius: 6px; cursor: pointer; font-size: 11px; font-weight: 500;">✕</button>
        </div>
      </div>
      <div class="subj-stats">
        <div class="subj-stat"><div class="subj-stat-val">${subject.totalTime}h</div><div class="subj-stat-lbl">Total time</div></div>
        <div class="subj-stat"><div class="subj-stat-val">${subject.sessions}</div><div class="subj-stat-lbl">Sessions</div></div>
        <div class="subj-stat"><div class="subj-stat-val">${subject.grade}</div><div class="subj-stat-lbl">Grade</div></div>
      </div>X
    `;
    subjectsGrid.appendChild(card);
  });

  // Add placeholder
  const placeholder = document.createElement("div");
  placeholder.className = "subj-card";
  placeholder.style.borderStyle = "dashed";
  placeholder.style.alignItems = "center";
  placeholder.style.justifyContent = "center";
  placeholder.style.cursor = "pointer";
  placeholder.onclick = () => openModal("subject");
  placeholder.innerHTML =
    '<div style="text-align: center; color: var(--muted);"><div style="font-size: 32px; margin-bottom: 8px;">＋</div><div style="font-size: 13px; font-weight: 500;">Add new subject</div></div>';
  subjectsGrid.appendChild(placeholder);
}

// Form handlers
function handleSessionForm() {
  try {
    const modal = document.getElementById("modal-session");
    if (!modal) return;

    const inputs = modal.querySelectorAll(
      'select, input[type="date"], textarea',
    );
    if (inputs.length < 3) {
      showToast("Form is incomplete. Please fill in all fields.");
      return;
    }

    const subject = inputs[0]?.value || "";
    const durationText = inputs[1]?.value || "1 hour";
    const duration = parseFloat(durationText.match(/[\d.]+/)?.[0]) || 1;
    const date = inputs[2]?.value || new Date().toISOString().split("T")[0];
    const notes = inputs[3]?.value || "";

    if (!subject || !duration || !date) {
      showToast("Please fill in all required fields.");
      return;
    }

    const sessions = loadData(STORAGE_KEYS.sessions, defaultSessions);

    if (currentEditId) {
      // Update existing session
      const sessionIndex = sessions.findIndex((s) => s.id === currentEditId);
      if (sessionIndex !== -1) {
        sessions[sessionIndex] = {
          ...sessions[sessionIndex],
          subject: subject.split(" ").pop() || subject,
          duration,
          date,
          notes,
        };
        saveData(STORAGE_KEYS.sessions, sessions);
        showToast("Session updated");
        currentEditId = null;
      }
    } else {
      // Create new session
      const newSession = {
        id: Date.now(),
        subject: subject.split(" ").pop() || subject,
        duration,
        date,
        notes,
        timestamp: new Date().toISOString(),
      };
      sessions.push(newSession);
      saveData(STORAGE_KEYS.sessions, sessions);
      showToast("Session logged");
    }

    closeModal();
    // Reset modal to default state
    const title = modal.querySelector(".modal-title");
    const confirmBtn = modal.querySelector(".btn-confirm");
    title.textContent = "Log Study Session";
    confirmBtn.textContent = "Log Session";

    updateDashboard();
    updateSessions();
  } catch (err) {
    showToast("Error saving session. Please try again.");
    console.error(err);
  }
}

function handleGoalForm() {
  try {
    const modal = document.getElementById("modal-goal");
    if (!modal) return;

    const inputs = modal.querySelectorAll("input, select");
    if (inputs.length < 4) {
      showToast("Form is incomplete. Please fill in all fields.");
      return;
    }

    const title = inputs[0]?.value?.trim() || "";
    const type = inputs[1]?.value || "Weekly Hours";
    const target = parseInt(inputs[2]?.value) || 0;
    const deadline = inputs[3]?.value;

    if (!title || !target || !deadline) {
      showToast("Please fill in all fields.");
      return;
    }

    const goals = loadData(STORAGE_KEYS.goals, defaultGoals);

    if (currentEditId) {
      // Update existing goal
      const goalIndex = goals.findIndex((g) => g.id === currentEditId);
      if (goalIndex !== -1) {
        goals[goalIndex] = {
          ...goals[goalIndex],
          title,
          type,
          target,
          deadline,
        };
        saveData(STORAGE_KEYS.goals, goals);
        showToast("Goal updated");
        currentEditId = null;
      }
    } else {
      // Create new goal
      const newGoal = {
        id: Date.now(),
        title,
        type,
        target,
        current: 0,
        deadline,
        created: new Date().toISOString(),
      };
      goals.push(newGoal);
      saveData(STORAGE_KEYS.goals, goals);
      showToast("Goal added");
    }

    closeModal();
    // Reset modal to default state
    const modalTitle = modal.querySelector(".modal-title");
    const confirmBtn = modal.querySelector(".btn-confirm");
    modalTitle.textContent = "Add New Goal";
    confirmBtn.textContent = "Add Goal";

    updateGoals();
  } catch (err) {
    showToast("Error adding goal. Please try again.");
    console.error(err);
  }
}

function handleSubjectForm() {
  try {
    const modal = document.getElementById("modal-subject");
    if (!modal) return;

    const inputs = modal.querySelectorAll("input, select");
    if (inputs.length < 3) {
      showToast("Form is incomplete. Please fill in all fields.");
      return;
    }

    const name = inputs[0]?.value?.trim() || "";
    const category = inputs[1]?.value || "General";
    const monthlyGoal = parseFloat(inputs[2]?.value) || 10;

    if (!name || !monthlyGoal) {
      showToast("Please fill in all fields.");
      return;
    }

    const subjects = loadData(STORAGE_KEYS.subjects, defaultSubjects);

    if (currentEditId) {
      // Update existing subject
      const subjectIndex = subjects.findIndex((s) => s.id === currentEditId);
      if (subjectIndex !== -1) {
        subjects[subjectIndex] = {
          ...subjects[subjectIndex],
          name,
          category,
          monthlyGoal,
        };
        saveData(STORAGE_KEYS.subjects, subjects);
        showToast("Subject updated");
        currentEditId = null;
      }
    } else {
      // Create new subject
      const newSubject = {
        id: Date.now(),
        name,
        icon: "",
        category,
        totalTime: 0,
        sessions: 0,
        grade: "N/A",
        monthlyGoal,
        created: new Date().toISOString(),
      };
      subjects.push(newSubject);
      saveData(STORAGE_KEYS.subjects, subjects);
      showToast("Subject added");
    }

    closeModal();
    // Reset modal to default state
    const modalTitle = modal.querySelector(".modal-title");
    const confirmBtn = modal.querySelector(".btn-confirm");
    modalTitle.textContent = "Add New Subject";
    confirmBtn.textContent = "Add Subject";

    updateSubjects();
    updateDashboard();
  } catch (err) {
    showToast("Error saving subject. Please try again.");
    console.error(err);
  }
}

function downloadTranscript() {
  try {
    const sessions = loadData(STORAGE_KEYS.sessions, defaultSessions);
    const goals = loadData(STORAGE_KEYS.goals, defaultGoals);
    const subjects = loadData(STORAGE_KEYS.subjects, defaultSubjects);

    const totalHours = sessions.reduce((sum, s) => sum + s.duration, 0);
    const sessionCount = sessions.length;
    const goalCount = goals.length;

    let csv = "Study Tracker Transcript\n";
    csv += `Generated: ${new Date().toLocaleString()}\n`;
    csv += `User: ${currentUser?.name || "Student"}\n\n`;

    csv += "=== SUMMARY ===\n";
    csv += `Total Study Hours,${totalHours.toFixed(1)}\n`;
    csv += `Total Sessions,${sessionCount}\n`;
    csv += `Active Goals,${goalCount}\n`;
    csv += `Active Subjects,${subjects.length}\n\n`;

    csv += "=== SESSIONS ===\n";
    csv += "Date,Subject,Duration (hours),Notes\n";
    sessions.forEach((s) => {
      const safeNotes = (s.notes || "").replace(/"/g, '""');
      csv += `${s.date},"${s.subject}",${s.duration},"${safeNotes}"\n`;
    });

    csv += "\n=== GOALS ===\n";
    csv += "Title,Type,Target,Current,Deadline,Progress (%)\n";
    goals.forEach((g) => {
      const progress = ((g.current / g.target) * 100).toFixed(0);
      const safeTitle = (g.title || "").replace(/"/g, '""');
      csv += `"${safeTitle}","${g.type}",${g.target},${g.current},${g.deadline},${progress}\n`;
    });

    csv += "\n=== SUBJECTS ===\n";
    csv += "Subject,Total Hours,Sessions,Grade,Monthly Goal\n";
    subjects.forEach((s) => {
      csv += `"${s.name}",${s.totalTime},${s.sessions},${s.grade},${s.monthlyGoal}\n`;
    });

    // Create download link
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.href = url;
    link.download = `StudyTracker-Transcript-${new Date().toISOString().split("T")[0]}.csv`;
    link.style.display = "none";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    showToast("Transcript downloaded! 📥");
  } catch (err) {
    showToast("Error downloading transcript. Please try again.");
    console.error(err);
  }
}

// Delete and Edit Functions
function deleteSession(id) {
  if (!confirm("Are you sure you want to delete this session?")) return;
  const sessions = loadData(STORAGE_KEYS.sessions, defaultSessions);
  const updated = sessions.filter((s) => s.id !== id);
  saveData(STORAGE_KEYS.sessions, updated);
  updateSessions();
  updateDashboard();
  showToast("Session deleted");
}

function deleteGoal(id) {
  if (!confirm("Are you sure you want to delete this goal?")) return;
  const goals = loadData(STORAGE_KEYS.goals, defaultGoals);
  const updated = goals.filter((g) => g.id !== id);
  saveData(STORAGE_KEYS.goals, updated);
  updateGoals();
  updateDashboard();
  showToast("Goal deleted");
}

function deleteSubject(id) {
  if (
    !confirm(
      "Are you sure you want to delete this subject? All associated sessions will remain.",
    )
  )
    return;
  const subjects = loadData(STORAGE_KEYS.subjects, defaultSubjects);
  const updated = subjects.filter((s) => s.id !== id);
  saveData(STORAGE_KEYS.subjects, updated);
  updateSubjects();
  updateDashboard();
  showToast("Subject deleted");
}

let currentEditId = null; // Track which item is being edited

function editSession(id) {
  const sessions = loadData(STORAGE_KEYS.sessions, defaultSessions);
  const session = sessions.find((s) => s.id === id);
  if (!session) {
    showToast("Session not found");
    return;
  }

  const modal = document.getElementById("modal-session");
  if (!modal) return;

  // Update modal title and button
  const title = modal.querySelector(".modal-title");
  const confirmBtn = modal.querySelector(".btn-confirm");
  title.textContent = "Edit Study Session";
  confirmBtn.textContent = "Update Session";

  // Populate form with session data
  const inputs = modal.querySelectorAll('select, input[type="date"], textarea');
  if (inputs.length >= 4) {
    inputs[0].value = session.subject; // Subject
    inputs[1].value =
      session.duration + " hour" + (session.duration !== 1 ? "s" : ""); // Duration
    inputs[2].value = session.date; // Date
    inputs[3].value = session.notes; // Notes
  }

  currentEditId = id; // Store the ID for update
  openModal("session");
}

function editGoal(id) {
  const goals = loadData(STORAGE_KEYS.goals, defaultGoals);
  const goal = goals.find((g) => g.id === id);
  if (!goal) {
    showToast("Goal not found");
    return;
  }

  const modal = document.getElementById("modal-goal");
  if (!modal) return;

  // Update modal title and button
  const title = modal.querySelector(".modal-title");
  const confirmBtn = modal.querySelector(".btn-confirm");
  title.textContent = "Edit Goal";
  confirmBtn.textContent = "Update Goal";

  // Populate form with goal data
  const inputs = modal.querySelectorAll("input, select");
  if (inputs.length >= 4) {
    inputs[0].value = goal.title; // Title
    inputs[1].value = goal.type; // Type
    inputs[2].value = goal.target; // Target
    inputs[3].value = goal.deadline; // Deadline
  }

  currentEditId = id; // Store the ID for update
  openModal("goal");
}

function editSubject(id) {
  const subjects = loadData(STORAGE_KEYS.subjects, defaultSubjects);
  const subject = subjects.find((s) => s.id === id);
  if (!subject) {
    showToast("Subject not found");
    return;
  }

  const modal = document.getElementById("modal-subject");
  if (!modal) return;

  // Update modal title and button
  const title = modal.querySelector(".modal-title");
  const confirmBtn = modal.querySelector(".btn-confirm");
  title.textContent = "Edit Subject";
  confirmBtn.textContent = "Update Subject";

  // Populate form with subject data
  const inputs = modal.querySelectorAll("input, select");
  if (inputs.length >= 3) {
    inputs[0].value = subject.name; // Name
    inputs[1].value = subject.category; // Category
    inputs[2].value = subject.monthlyGoal; // Monthly Goal
  }

  currentEditId = id; // Store the ID for update
  openModal("subject");
}

// Transcript Display
function updateTranscript() {
  const sessions = loadData(STORAGE_KEYS.sessions, defaultSessions);
  const goals = loadData(STORAGE_KEYS.goals, defaultGoals);
  const subjects = loadData(STORAGE_KEYS.subjects, defaultSubjects);

  const totalHours = sessions.reduce((sum, s) => sum + s.duration, 0);

  // Update summary
  document.getElementById("summaryTotalHours").textContent =
    totalHours.toFixed(1) + "h";
  document.getElementById("summarySessions").textContent = sessions.length;
  document.getElementById("summaryGoals").textContent = goals.length;
  document.getElementById("summarySubjects").textContent = subjects.length;

  // Display sessions
  const sessionsDiv = document.getElementById("transcriptSessions");
  sessionsDiv.innerHTML = "";

  if (sessions.length === 0) {
    sessionsDiv.innerHTML =
      '<div style="text-align: center; color: var(--muted); padding: 20px;">No sessions logged yet. Start your first study session!</div>';
  } else {
    sessions.forEach((session) => {
      const row = document.createElement("div");
      row.style.cssText =
        "display: grid; grid-template-columns: 120px 1fr 80px; gap: 12px; padding: 12px; border-bottom: 1px solid var(--border); align-items: center;";
      row.innerHTML = `
        <div style="font-size: 13px; color: var(--muted);">${new Date(session.date).toLocaleDateString()}</div>
        <div>
          <div style="font-weight: 600; font-size: 14px;">${session.subject}</div>
          <div style="font-size: 12px; color: var(--muted); margin-top: 4px;">${session.notes.substring(0, 50)}${session.notes.length > 50 ? "..." : ""}</div>
        </div>
        <div style="text-align: right; font-weight: 600; color: var(--blue);">${session.duration}h</div>
      `;
      sessionsDiv.appendChild(row);
    });
  }
}

// Settings Functions
function saveSettings() {
  const goalHours = document.getElementById("settingsGoalHours")?.value;
  const theme = document.getElementById("settingsTheme")?.value;
  const notifications = document.getElementById("settingsNotifications")?.value;

  const settings = {
    weeklyGoal: parseInt(goalHours) || 20,
    theme: theme || "Auto",
    notifications: notifications === "Enabled",
  };

  localStorage.setItem("studyTracker_settings", JSON.stringify(settings));
  closeModal();
  showToast("Settings saved");
  updateDashboard();
}

// Notification Functions
function clearAllNotifications() {
  const notificationsList = document.getElementById("notificationsList");
  notificationsList.innerHTML =
    '<div style="text-align: center; color: var(--muted); padding: 20px;">No notifications</div>';
  showToast("All notifications cleared");
}

function dismissNotification(btn) {
  btn.closest(".notification-item").remove();
  const list = document.getElementById("notificationsList");
  if (list.children.length === 0) {
    list.innerHTML =
      '<div style="text-align: center; color: var(--muted); padding: 20px;">No notifications</div>';
  }
}

// Attach form handlers
document.addEventListener("DOMContentLoaded", () => {
  try {
    currentUser = loadData(STORAGE_KEYS.user, null);

    const existingAccounts = loadData(STORAGE_KEYS.accounts, []);
    if (!existingAccounts || existingAccounts.length === 0) {
      saveData(STORAGE_KEYS.accounts, defaultAccounts);
    }

    const loginShell = !!loginPage;
    const dashboardShell = !!dashboardPage;

    if (currentUser) {
      updateUserName(currentUser.name);
      if (dashboardShell) {
        if (loginPage) loginPage.style.display = "none";
        dashboardPage.style.display = "flex";
        const activeNav =
          document.querySelector(".nav-item.active") ||
          document.querySelector(".nav-item");
        navigate("dashboard", activeNav);
        updateDashboard();
      } else if (loginShell) {
        window.location.href = "index.html";
        return;
      }
    } else {
      if (dashboardShell) {
        window.location.href = "login.html";
        return;
      }
      switchTab("login");
    }

    // Modal confirm buttons
    const sessionBtn = document.querySelector("#modal-session .btn-confirm");
    const goalBtn = document.querySelector("#modal-goal .btn-confirm");
    const subjectBtn = document.querySelector("#modal-subject .btn-confirm");

    if (sessionBtn) sessionBtn.addEventListener("click", handleSessionForm);
    if (goalBtn) goalBtn.addEventListener("click", handleGoalForm);
    if (subjectBtn) subjectBtn.addEventListener("click", handleSubjectForm);

    // Export button handler
    const exportBtns = document.querySelectorAll(".link-btn");
    exportBtns.forEach((btn) => {
      if (btn.textContent.includes("Export")) {
        btn.addEventListener("click", (e) => {
          e.preventDefault();
          downloadTranscript();
        });
      }
    });

    // Modal close button handlers
    const cancelBtns = document.querySelectorAll(".btn-cancel");
    cancelBtns.forEach((btn) => {
      btn.addEventListener("click", closeModal);
    });

    // Modal overlay click handler
    const overlay = document.getElementById("modal-overlay");
    if (overlay) {
      overlay.addEventListener("click", closeModal);
    }
  } catch (err) {
    console.error("Error initializing application:", err);
    showToast("Error loading application. Please refresh the page.");
  }
});
