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
  notes: { title: "Study Notes" },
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
  notes: "studyTracker_notes",
};

// Default data
const defaultSubjects = [
  {
    id: 1,
    name: "Programming",
    category: "College · Computer Science",
    totalTime: 17,
    sessions: 8,
    grade: "A",
    monthlyGoal: 50,
  },
  {
    id: 2,
    name: "Math",
    category: "College · Mathematics",
    totalTime: 8.5,
    sessions: 5,
    grade: "B+",
    monthlyGoal: 15,
  },
  {
    id: 3,
    name: "English",
    category: "College · English Literature",
    totalTime: 11,
    sessions: 6,
    grade: "A",
    monthlyGoal: 15,
  },
  {
    id: 4,
    name: "Filipino",
    category: "College · Filipino Studies",
    totalTime: 3.5,
    sessions: 4,
    grade: "B",
    monthlyGoal: 15,
  },
  {
    id: 5,
    name: "Science",
    category: "College · Biology",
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

const defaultSettings = {
  weeklyGoal: 20,
  theme: "Auto",
  notifications: true,
};

function loadSettings() {
  try {
    return loadData("studyTracker_settings", defaultSettings);
  } catch (error) {
    console.error("Failed to load settings:", error);
    return defaultSettings;
  }
}

function applyTheme(theme) {
  const root = document.documentElement;
  root.classList.remove("light-theme", "dark-theme");
  if (theme === "Dark") {
    root.classList.add("dark-theme");
  } else if (theme === "Light") {
    root.classList.add("light-theme");
  } else {
    const prefersDark = window.matchMedia(
      "(prefers-color-scheme: dark)",
    ).matches;
    root.classList.add(prefersDark ? "dark-theme" : "light-theme");
  }
}

function applySettings(settings) {
  if (!settings) settings = loadSettings();
  if (settings.theme) applyTheme(settings.theme);
  const goalTimeEl = document.getElementById("goalTime");
  if (goalTimeEl) {
    goalTimeEl.textContent = settings.weeklyGoal || 20;
  }
  const goalProgressFill = document.querySelector(".s-goal .mini-bar-fill");
  const totalTime = loadData(STORAGE_KEYS.sessions, defaultSessions).reduce(
    (sum, s) => sum + s.duration,
    0,
  );
  if (goalProgressFill) {
    const width = Math.min(
      ((totalTime / (settings.weeklyGoal || 20)) * 100).toFixed(0),
      100,
    );
    goalProgressFill.style.width = `${width}%`;
  }
}

function populateSettingsForm() {
  const settings = loadSettings();
  const goalHours = document.getElementById("settingsGoalHours");
  const theme = document.getElementById("settingsTheme");
  const notifications = document.getElementById("settingsNotifications");

  if (goalHours) goalHours.value = settings.weeklyGoal || 20;
  if (theme) theme.value = settings.theme || "Auto";
  if (notifications)
    notifications.value = settings.notifications ? "Enabled" : "Disabled";
}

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

const defaultNotes = [
  {
    id: 1,
    subject: "Programming",
    title: "JavaScript Promises & Async/Await",
    content:
      "Promises are objects that represent the eventual result of an asynchronous operation. Async/await is syntactic sugar that makes it easier to work with promises.",
    priority: "high",
    isArchived: false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 2,
    subject: "Math",
    title: "Quadratic Equations Solutions",
    content:
      "Using the quadratic formula: x = (-b ± √(b²-4ac)) / 2a. Remember to check discriminant to determine number of real solutions.",
    priority: "medium",
    isArchived: false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 3,
    subject: "English",
    title: "Essay Structure Tips",
    content:
      "Introduction with thesis, body paragraphs with topic sentences, evidence, analysis, and a strong conclusion that restates the thesis.",
    priority: "medium",
    isArchived: false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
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
  saveData(STORAGE_KEYS.notes, loadData(STORAGE_KEYS.notes, defaultNotes));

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
  saveData(STORAGE_KEYS.notes, loadData(STORAGE_KEYS.notes, defaultNotes));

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

function navigateToPage(page) {
  const navItem = Array.from(document.querySelectorAll(".nav-item")).find(
    (item) => item.getAttribute("onclick")?.includes(`navigate('${page}'`),
  );
  navigate(page, navItem || null);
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
  if (page === "reports") updateReports();
  if (page === "notes") updateNotes();
  if (page === "transcript") updateTranscript();
  if (page === "subjects") updateSubjects();
}

function formatDuration(hours) {
  return `${parseFloat(hours.toFixed(1))}h`;
}

function startOfDay(date) {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
}

function getRangeTotal(sessions, from, to) {
  return sessions.reduce((sum, session) => {
    const sessionDate = new Date(session.date);
    if (sessionDate >= from && sessionDate <= to) {
      return sum + session.duration;
    }
    return sum;
  }, 0);
}

function getSessionStreak(sessions) {
  const sessionDays = new Set(sessions.map((session) => session.date));
  let streak = 0;
  const day = startOfDay(new Date());

  while (true) {
    const key = day.toISOString().split("T")[0];
    if (sessionDays.has(key)) {
      streak += 1;
      day.setDate(day.getDate() - 1);
    } else {
      break;
    }
  }

  return streak;
}

function updateReports() {
  const sessions = loadData(STORAGE_KEYS.sessions, defaultSessions);
  const subjects = loadData(STORAGE_KEYS.subjects, defaultSubjects);
  const now = new Date();
  const currentMonth = now.getMonth();
  const currentYear = now.getFullYear();

  const monthlyTotals = {};
  const totalsBySubject = {};
  sessions.forEach((session) => {
    totalsBySubject[session.subject] =
      (totalsBySubject[session.subject] || 0) + session.duration;

    const sessionDate = new Date(session.date);
    if (
      sessionDate.getMonth() === currentMonth &&
      sessionDate.getFullYear() === currentYear
    ) {
      monthlyTotals[session.subject] =
        (monthlyTotals[session.subject] || 0) + session.duration;
    }
  });

  const reportSubjects = subjects.map((subject, index) => {
    const monthlyDuration = monthlyTotals[subject.name] || 0;
    return {
      name: subject.name,
      monthlyDuration,
      totalDuration:
        totalsBySubject[subject.name] || subject.totalTime || monthlyDuration || 0,
      colorClass: [
        "bar-fill--blue",
        "bar-fill--green",
        "bar-fill--purple",
        "bar-fill--red",
        "bar-fill--orange",
      ][index % 5],
      accent: [
        "var(--blue)",
        "var(--green)",
        "var(--purple-l)",
        "var(--red)",
        "var(--orange)",
      ][index % 5],
    };
  });

  const totalHoursThisMonth = reportSubjects.reduce(
    (sum, subject) => sum + subject.monthlyDuration,
    0,
  );
  const chartMax = Math.max(...reportSubjects.map((subject) => subject.monthlyDuration), 1);

  const weekEnd = startOfDay(now);
  const weekStart = new Date(weekEnd);
  weekStart.setDate(weekEnd.getDate() - 6);
  const prevWeekStart = new Date(weekStart);
  prevWeekStart.setDate(weekStart.getDate() - 7);
  const prevWeekEnd = new Date(weekStart);
  prevWeekEnd.setDate(weekStart.getDate() - 1);

  const thisWeekTotal = getRangeTotal(sessions, weekStart, weekEnd);
  const lastWeekTotal = getRangeTotal(sessions, prevWeekStart, prevWeekEnd);
  const percentChange = lastWeekTotal
    ? ((thisWeekTotal - lastWeekTotal) / lastWeekTotal) * 100
    : thisWeekTotal > 0
    ? 100
    : 0;
  const trendSign = thisWeekTotal >= lastWeekTotal ? "+" : "";
  const trendText = thisWeekTotal >= lastWeekTotal
    ? "↑ Great improvement!"
    : "↓ Slight dip, keep going";

  const averageSession = sessions.length
    ? sessions.reduce((sum, s) => sum + s.duration, 0) / sessions.length
    : 0;
  const streak = getSessionStreak(sessions);

  const donutCircles = [];
  let dashOffset = 25;
  reportSubjects.forEach((subject) => {
    if (subject.monthlyDuration <= 0 || totalHoursThisMonth <= 0) return;
    const percent = (subject.monthlyDuration / totalHoursThisMonth) * 100;
    const dash = percent.toFixed(1);
    donutCircles.push(
      `<circle cx="18" cy="18" r="15.9" fill="none" stroke="${subject.accent}" stroke-width="3.8" stroke-dasharray="${dash} ${100 - dash}" stroke-dashoffset="${dashOffset}" stroke-linecap="round"></circle>`,
    );
    dashOffset -= percent;
  });

  const reportBarRows = reportSubjects
    .map(
      (subject) => `
          <div class="bar-row">
            <span class="bar-label">${subject.name}</span>
            <div class="bar-track">
              <div class="bar-fill ${subject.colorClass}" style="width: ${
        chartMax > 0
          ? Math.round((subject.monthlyDuration / chartMax) * 100)
          : 0
      }%"></div>
            </div>
            <span class="bar-val" style="color: ${subject.accent}">${formatDuration(
        subject.monthlyDuration,
      )}</span>
          </div>`,
    )
    .join("");

  const reportLegendRows = reportSubjects
    .map(
      (subject) => `
          <div class="legend-row">
            <div class="legend-dot" style="background: ${subject.accent}"></div>
            <span class="legend-name">${subject.name}</span>
            <span class="legend-val" style="color: ${subject.accent}">${formatDuration(
              subject.monthlyDuration,
            )}</span>
          </div>`,
    )
    .join("");

  const reportsTop = document.querySelector(".reports-top");
  if (reportsTop) {
    reportsTop.innerHTML = `
      <div class="card">
        <div class="card-title">Hours by Subject — This Month</div>
        <div class="bar-chart">
          ${reportBarRows}
        </div>
      </div>
      <div class="card">
        <div class="card-title">Subject Split</div>
        <div class="donut-wrap">
          <svg width="110" height="110" viewBox="0 0 36 36">
            <circle cx="18" cy="18" r="15.9" fill="none" stroke="rgba(255,255,255,.05)" stroke-width="3.8" />
            ${donutCircles.join("")}
            <text x="18" y="19.5" text-anchor="middle" font-size="5.5" font-weight="bold" fill="white" font-family="Sora,sans-serif">
              ${formatDuration(totalHoursThisMonth)}
            </text>
          </svg>
          <div class="donut-legend">
            ${reportLegendRows}
          </div>
        </div>
      </div>`;
  }

  const reportsBottom = document.querySelector(".reports-bottom");
  if (reportsBottom) {
    reportsBottom.innerHTML = `
      <div class="insight-card">
        <div class="insight-icon" style="background: var(--green-dim); color: var(--green)">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
            <polyline points="22 7 13.5 15.5 8.5 10.5 2 17" />
            <polyline points="16 7 22 7 22 13" />
          </svg>
        </div>
        <div class="insight-val" style="color: var(--green)">${trendSign}${Math.round(percentChange)}%</div>
        <div class="insight-label">vs last week</div>
        <div class="insight-change ${thisWeekTotal >= lastWeekTotal ? "up" : "down"}">${trendText}</div>
      </div>
      <div class="insight-card">
        <div class="insight-icon" style="background: var(--blue-dim); color: var(--blue)">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
            <circle cx="12" cy="12" r="10" />
            <polyline points="12 6 12 12 16 14" />
          </svg>
        </div>
        <div class="insight-val" style="color: var(--blue)">${formatDuration(averageSession)}</div>
        <div class="insight-label">Avg session length</div>
        <div class="insight-change up">↑ Up from ${formatDuration(
          sessions.length ? averageSession * 0.85 : 0,
        )}</div>
      </div>
      <div class="insight-card">
        <div class="insight-icon" style="background: var(--orange-dim); color: var(--orange)">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
            <path d="M8.5 14.5A2.5 2.5 0 0 0 11 17c.55 0 1.05-.2 1.44-.52" />
            <path d="M12 22c4.97 0 9-4.03 9-9 0-2.87-1.35-5.43-3.45-7.07-.5-.39-1.25-.08-1.32.56-.12 1.09-.8 2.08-1.93 2.51C13.1 9.55 12 8.29 12 6.85V5.26a1 1 0 0 0-1.42-.91C8.19 5.38 6 8.37 6 12c0 2.34.9 4.47 2.36 6.06" />
          </svg>
        </div>
        <div class="insight-val" style="color: var(--orange)">${streak} ${streak === 1 ? "day" : "days"}</div>
        <div class="insight-label">Current streak</div>
        <div class="insight-change up">${streak ? "Keep it up!" : "Start your streak today!"}</div>
      </div>`;
  }
}

function openModal(type) {
  const overlay = document.getElementById("modal-overlay");
  if (!overlay) return;

  overlay.classList.add("open");
  document.querySelectorAll(".modal").forEach((modal) => {
    modal.style.display = "none";
  });

  const modal = document.getElementById(`modal-${type}`);
  if (modal) {
    if (type === "note") {
      currentEdit.note = null;
      resetModalForm(type);
    }
    if (type === "session") {
      currentEdit.session = null;
      resetModalForm(type);
    }
    if (type === "goal") {
      currentEdit.goal = null;
      resetModalForm(type);
    }
    if (type === "subject") {
      currentEdit.subject = null;
      resetModalForm(type);
    }
    if (type === "settings") {
      populateSettingsForm();
    }
    modal.style.display = "block";
  }
}

function resetModalForm(type) {
  const modal = document.getElementById(`modal-${type}`);
  if (!modal) return;

  const title = modal.querySelector(".modal-title");
  const confirmBtn = modal.querySelector(".btn-confirm");
  const inputs = modal.querySelectorAll("input, select, textarea");

  switch (type) {
    case "note":
      if (title) title.textContent = "Add New Note";
      if (confirmBtn) confirmBtn.textContent = "Save Note";
      if (inputs.length >= 4) {
        inputs[0].value = "";
        inputs[1].value = "";
        inputs[2].value = "medium";
        inputs[3].value = "";
      }
      break;
    case "session":
      if (title) title.textContent = "Log Study Session";
      if (confirmBtn) confirmBtn.textContent = "Log Session";
      if (inputs.length >= 4) {
        inputs[0].value = "Programming";
        inputs[1].value = "1 hour";
        inputs[2].value = new Date().toISOString().split("T")[0];
        inputs[3].value = "";
      }
      break;
    case "goal":
      if (title) title.textContent = "Add New Goal";
      if (confirmBtn) confirmBtn.textContent = "Add Goal";
      if (inputs.length >= 4) {
        inputs[0].value = "";
        inputs[1].value = "Weekly Hours";
        inputs[2].value = "20";
        inputs[3].value = new Date().toISOString().split("T")[0];
      }
      break;
    case "subject":
      if (title) title.textContent = "Add New Subject";
      if (confirmBtn) confirmBtn.textContent = "Add Subject";
      if (inputs.length >= 3) {
        inputs[0].value = "";
        inputs[1].value = "College · Computer Science";
        inputs[2].value = "15";
      }
      break;
    default:
      break;
  }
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
  if (userNameSpan) userNameSpan.textContent = name;
  if (userNameProfile) userNameProfile.textContent = name;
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
  const settings = loadSettings();
  const weeklyGoal =
    settings.weeklyGoal ||
    goals.find((g) => g.type === "Weekly Hours")?.target ||
    20;
  const streak = 5; // Placeholder; calculate based on dates

  document.getElementById("totalTime").textContent = totalTime.toFixed(1);
  document.getElementById("todayTime").textContent = todayTime.toFixed(1);
  document.getElementById("goalTime").textContent = weeklyGoal;
  document.getElementById("streak").textContent = streak;

  const goalProgressFill = document.querySelector(".s-goal .mini-bar-fill");
  if (goalProgressFill) {
    const progress = Math.min((totalTime / weeklyGoal) * 100, 100);
    goalProgressFill.style.width = `${progress}%`;
  }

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
          <button class="btn-icon-small" onclick="deleteSession(${session.id})" title="Delete" style="background: var(--red-dim); color: var(--red); border: none; padding: 6px 10px; border-radius: 6px; cursor: pointer; font-size: 12px; font-weight: 500;">✕</button>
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
        </div>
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
    const iconText = subject.icon || subject.name.charAt(0).toUpperCase();
    card.innerHTML = `
      <div class="subj-card-top">
        <div class="subj-card-icon" style="background: var(--blue-dim)">${iconText}</div>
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
      </div>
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

// Update Notes
function updateNotes() {
  const notes = loadData(STORAGE_KEYS.notes, defaultNotes);
  const notesGrid = document.querySelector(".notes-grid");
  if (!notesGrid) return;
  notesGrid.innerHTML = "";

  if (notes.length === 0) {
    notesGrid.innerHTML =
      '<div style="text-align: center; color: var(--muted); padding: 40px; grid-column: 1 / -1;">No notes yet. Create your first study note!</div>';
    return;
  }

  notes.forEach((note) => {
    const card = document.createElement("div");
    card.className = "note-card";
    const priorityColor =
      note.priority === "high"
        ? "var(--red)"
        : note.priority === "medium"
          ? "var(--orange)"
          : "var(--green)";
    const priorityBg =
      note.priority === "high"
        ? "var(--red-dim)"
        : note.priority === "medium"
          ? "var(--orange-dim)"
          : "var(--green-dim)";

    card.innerHTML = `
      <div class="note-header">
        <div style="display: flex; gap: 8px; align-items: center;">
          <span class="note-priority" style="background: ${priorityBg}; color: ${priorityColor}; padding: 4px 8px; border-radius: 4px; font-size: 11px; font-weight: 600; text-transform: capitalize;">${note.priority}</span>
          <span style="font-size: 12px; color: var(--muted);">${note.subject}</span>
        </div>
        <div style="display: flex; gap: 6px;">
          <button class="btn-icon-small" onclick="editNote(${note.id})" title="Edit" style="background: var(--blue-dim); color: var(--blue); border: none; padding: 4px 8px; border-radius: 6px; cursor: pointer; font-size: 11px; font-weight: 500;">✎</button>
          <button class="btn-icon-small" onclick="deleteNote(${note.id})" title="Delete" style="background: var(--red-dim); color: var(--red); border: none; padding: 4px 8px; border-radius: 6px; cursor: pointer; font-size: 11px; font-weight: 500;">✕</button>
        </div>
      </div>
      <div class="note-title" style="font-weight: 600; margin-top: 8px; font-size: 14px;">${note.title}</div>
      <div class="note-content" style="margin-top: 8px; font-size: 13px; color: var(--muted); line-height: 1.5;">${note.content.substring(0, 100)}${note.content.length > 100 ? "..." : ""}</div>
      <div class="note-date" style="margin-top: 8px; font-size: 11px; color: var(--muted);">${new Date(note.createdAt).toLocaleDateString()}</div>
    `;
    notesGrid.appendChild(card);
  });
}

// Delete Note
function deleteNote(id) {
  if (!confirm("Are you sure you want to delete this note?")) return;
  const notes = loadData(STORAGE_KEYS.notes, defaultNotes);
  const updated = notes.filter((n) => n.id !== id);
  saveData(STORAGE_KEYS.notes, updated);
  updateNotes();
  showToast("Note deleted");
}

// Edit Note
function editNote(id) {
  const notes = loadData(STORAGE_KEYS.notes, defaultNotes);
  const note = notes.find((n) => n.id === id);
  if (!note) {
    showToast("Note not found");
    return;
  }

  const modal = document.getElementById("modal-note");
  if (!modal) return;

  // Update modal title and button
  const title = modal.querySelector(".modal-title");
  const confirmBtn = modal.querySelector(".btn-confirm");
  title.textContent = "Edit Note";
  confirmBtn.textContent = "Update Note";

  // Populate form with note data
  const inputs = modal.querySelectorAll("input, select, textarea");
  if (inputs.length >= 4) {
    inputs[0].value = note.subject; // Subject
    inputs[1].value = note.title; // Title
    inputs[2].value = note.priority; // Priority
    inputs[3].value = note.content; // Content
  }

  currentEdit.note = id; // Store the ID for update
  openModal("note");
}

// Handle Note Form
function handleNoteForm() {
  try {
    const modal = document.getElementById("modal-note");
    if (!modal) return;

    const inputs = modal.querySelectorAll("input, select, textarea");
    if (inputs.length < 4) {
      showToast("Form is incomplete. Please fill in all fields.");
      return;
    }

    const subject = inputs[0]?.value || "";
    const title = inputs[1]?.value?.trim() || "";
    const priority = inputs[2]?.value || "medium";
    const content = inputs[3]?.value?.trim() || "";

    if (!subject || !title || !content) {
      showToast("Please fill in all fields.");
      return;
    }

    const notes = loadData(STORAGE_KEYS.notes, defaultNotes);

    if (currentEdit.note) {
      // Update existing note
      const noteIndex = notes.findIndex((n) => n.id === currentEdit.note);
      if (noteIndex !== -1) {
        notes[noteIndex] = {
          ...notes[noteIndex],
          subject,
          title,
          priority,
          content,
          updatedAt: new Date().toISOString(),
        };
        saveData(STORAGE_KEYS.notes, notes);
        showToast("Note updated");
        currentEdit.note = null;
      }
    } else {
      // Create new note
      const newNote = {
        id: Date.now(),
        subject,
        title,
        priority,
        content,
        isArchived: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      notes.push(newNote);
      saveData(STORAGE_KEYS.notes, notes);
      showToast("Note saved");
    }

    closeModal();
    // Reset modal to default state
    const modalTitle = modal.querySelector(".modal-title");
    const confirmBtn = modal.querySelector(".btn-confirm");
    modalTitle.textContent = "Add New Note";
    confirmBtn.textContent = "Save Note";

    updateNotes();
  } catch (err) {
    showToast("Error saving note. Please try again.");
    console.error(err);
  }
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

    if (currentEdit.session) {
      // Update existing session
      const sessionIndex = sessions.findIndex(
        (s) => s.id === currentEdit.session,
      );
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
        currentEdit.session = null;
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

    if (currentEdit.goal) {
      // Update existing goal
      const goalIndex = goals.findIndex((g) => g.id === currentEdit.goal);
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
        currentEdit.goal = null;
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
    const subjects = loadData(STORAGE_KEYS.subjects, defaultSubjects);
    const icon = currentEdit.subject
      ? subjects.find((s) => s.id === currentEdit.subject)?.icon || ""
      : "";
    const category = inputs[1]?.value || "College · General";
    const monthlyGoal = parseFloat(inputs[2]?.value) || 10;

    if (!name || !monthlyGoal) {
      showToast("Please fill in all fields.");
      return;
    }

    if (currentEdit.subject) {
      // Update existing subject
      const subjectIndex = subjects.findIndex(
        (s) => s.id === currentEdit.subject,
      );
      if (subjectIndex !== -1) {
        subjects[subjectIndex] = {
          ...subjects[subjectIndex],
          name,
          icon,
          category,
          monthlyGoal,
        };
        saveData(STORAGE_KEYS.subjects, subjects);
        showToast("Subject updated");
        currentEdit.subject = null;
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

function hideTranscriptPreview() {
  const previewCard = document.getElementById("transcriptPreviewCard");
  if (previewCard) previewCard.style.display = "none";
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

    const previewCard = document.getElementById("transcriptPreviewCard");
    const previewContent = document.getElementById("transcriptPreviewContent");
    if (previewCard && previewContent) {
      previewContent.textContent = csv;
      previewCard.style.display = "block";
    }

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

const currentEdit = {
  session: null,
  goal: null,
  subject: null,
  note: null,
};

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

  currentEdit.session = id; // Store the ID for update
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

  currentEdit.goal = id; // Store the ID for update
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

  currentEdit.subject = id; // Store the ID for update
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
  applySettings(settings);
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
        applySettings();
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
    const noteBtn = document.querySelector("#modal-note .btn-confirm");

    if (sessionBtn) sessionBtn.addEventListener("click", handleSessionForm);
    if (goalBtn) goalBtn.addEventListener("click", handleGoalForm);
    if (subjectBtn) subjectBtn.addEventListener("click", handleSubjectForm);
    if (noteBtn) noteBtn.addEventListener("click", handleNoteForm);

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
