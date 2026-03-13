const classList = [
  "Nursery",
  "KG",
  "Class 1",
  "Class 2",
  "Class 3",
  "Class 4",
  "Class 5",
  "Class 6",
  "Class 7",
  "Class 8",
  "Class 9",
  "Class 10"
];

const firstNames = [
  "Aarav",
  "Aanya",
  "Vivaan",
  "Anika",
  "Ishaan",
  "Diya",
  "Reyansh",
  "Saanvi",
  "Advait",
  "Myra",
  "Kabir",
  "Kiara",
  "Atharv",
  "Meera",
  "Arjun",
  "Siya",
  "Vihaan",
  "Riya"
];

const lastNames = [
  "Sharma",
  "Verma",
  "Gupta",
  "Nair",
  "Patel",
  "Singh",
  "Iyer",
  "Mishra",
  "Kapoor",
  "Rao"
];

const expenseCategories = ["Electricity", "Maintenance", "Stationery", "Staff Salary", "Transport"];

const state = {
  students: [],
  expenses: [],
  payments: [],
  sortKey: "name",
  sortDir: "asc",
  searchTerm: ""
};

function randomFrom(array) {
  return array[Math.floor(Math.random() * array.length)];
}

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function currency(value) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0
  }).format(value);
}

function formatDate(dateValue) {
  const date = new Date(dateValue);
  return new Intl.DateTimeFormat("en-IN", { day: "2-digit", month: "short", year: "numeric" }).format(date);
}

function isoDate(dateValue) {
  const date = new Date(dateValue);
  return date.toISOString().slice(0, 10);
}

function getOverdueDays(dueDate, paidAmount, feeAmount) {
  if (paidAmount >= feeAmount) {
    return 0;
  }
  const diff = Date.now() - new Date(dueDate).getTime();
  return Math.max(0, Math.floor(diff / (1000 * 60 * 60 * 24)));
}

function getRiskLevel(student) {
  const overdueDays = getOverdueDays(student.dueDate, student.paidAmount, student.feeAmount);
  if (overdueDays > 30) {
    return "High Risk";
  }
  if (overdueDays >= 15) {
    return "Medium Risk";
  }
  return "Low Risk";
}

function getStatus(student) {
  if (student.paidAmount >= student.feeAmount) {
    return "Paid";
  }
  const due = new Date(student.dueDate).getTime();
  return due < Date.now() ? "Overdue" : "Pending";
}

function statusBadgeClass(status) {
  if (status === "Paid") return "success";
  if (status === "Pending") return "warning";
  return "danger";
}

function riskBadgeClass(risk) {
  if (risk === "Low Risk") return "success";
  if (risk === "Medium Risk") return "warning";
  return "danger";
}

function generateStudents(total = 180) {
  const students = [];
  for (let index = 1; index <= total; index += 1) {
    const feeAmount = randomFrom([2500, 3000, 3500, 4000, 4500, 5000, 5500]);
    const payMode = randomFrom([1, 1, 1, 0.8, 0.65, 0.45, 0.25, 0]);
    const paidAmount = Math.min(feeAmount, Math.round(feeAmount * payMode));
    const dueOffsetDays = randomInt(-45, 22);
    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + dueOffsetDays);

    students.push({
      id: index,
      name: `${randomFrom(firstNames)} ${randomFrom(lastNames)}`,
      className: randomFrom(classList),
      feeAmount,
      paidAmount,
      dueDate: isoDate(dueDate)
    });
  }
  return students;
}

function generatePayments(students) {
  const payments = [];
  students.forEach((student) => {
    if (student.paidAmount <= 0) {
      return;
    }
    const paymentDate = new Date();
    paymentDate.setDate(paymentDate.getDate() - randomInt(0, 100));
    payments.push({
      studentId: student.id,
      name: student.name,
      amount: student.paidAmount,
      date: isoDate(paymentDate)
    });
  });
  return payments.sort((a, b) => new Date(b.date) - new Date(a.date));
}

function categoryAmount(category) {
  if (category === "Staff Salary") return randomInt(40000, 140000);
  if (category === "Electricity") return randomInt(6000, 28000);
  if (category === "Maintenance") return randomInt(5000, 30000);
  if (category === "Transport") return randomInt(7000, 45000);
  return randomInt(1200, 11000);
}

function generateExpenses(total = 95) {
  const records = [];
  for (let index = 1; index <= total; index += 1) {
    const category = randomFrom(expenseCategories);
    const date = new Date();
    date.setDate(date.getDate() - randomInt(0, 200));

    records.push({
      id: index,
      name: `${category} Expense ${index}`,
      category,
      amount: categoryAmount(category),
      date: isoDate(date)
    });
  }
  return records.sort((a, b) => new Date(b.date) - new Date(a.date));
}

function getMonthlyCollectionData() {
  const map = new Map();
  const today = new Date();

  for (let monthOffset = 11; monthOffset >= 0; monthOffset -= 1) {
    const date = new Date(today.getFullYear(), today.getMonth() - monthOffset, 1);
    const key = `${date.getFullYear()}-${date.getMonth()}`;
    map.set(key, 0);
  }

  state.payments.forEach((payment) => {
    const d = new Date(payment.date);
    const key = `${d.getFullYear()}-${d.getMonth()}`;
    if (map.has(key)) {
      map.set(key, map.get(key) + payment.amount);
    }
  });

  const labels = [];
  const values = [];

  map.forEach((value, key) => {
    const [year, month] = key.split("-").map(Number);
    labels.push(new Date(year, month, 1).toLocaleString("en-IN", { month: "short" }));
    values.push(value);
  });

  return { labels, values };
}

function getExpenseCategoryData() {
  const totals = {
    Electricity: 0,
    Maintenance: 0,
    Stationery: 0,
    "Staff Salary": 0,
    Transport: 0
  };

  state.expenses.forEach((expense) => {
    totals[expense.category] += expense.amount;
  });

  return totals;
}

function getMetrics() {
  const totalStudents = state.students.length;
  const totalFeeDemand = state.students.reduce((sum, item) => sum + item.feeAmount, 0);
  const feesCollected = state.students.reduce((sum, item) => sum + item.paidAmount, 0);
  const pendingFees = Math.max(totalFeeDemand - feesCollected, 0);
  const totalExpenses = state.expenses.reduce((sum, item) => sum + item.amount, 0);

  const currentMonth = new Date().getMonth();
  const currentYear = new Date().getFullYear();
  const monthlyExpenses = state.expenses
    .filter((expense) => {
      const d = new Date(expense.date);
      return d.getMonth() === currentMonth && d.getFullYear() === currentYear;
    })
    .reduce((sum, item) => sum + item.amount, 0);

  const feeCollectionRate = totalFeeDemand ? (feesCollected / totalFeeDemand) * 100 : 0;
  const pendingFeeRatio = totalFeeDemand ? (pendingFees / totalFeeDemand) * 100 : 0;
  const expenseEfficiency = feesCollected ? Math.max(0, Math.min(100, ((feesCollected - totalExpenses) / feesCollected) * 100)) : 0;

  const healthScore = Math.round(feeCollectionRate * 0.6 + expenseEfficiency * 0.4);

  return {
    totalStudents,
    totalFeeDemand,
    feesCollected,
    pendingFees,
    totalExpenses,
    monthlyExpenses,
    feeCollectionRate,
    pendingFeeRatio,
    expenseEfficiency,
    healthScore
  };
}

function healthTone(score) {
  if (score >= 75) return { label: "Healthy", className: "success" };
  if (score >= 50) return { label: "Moderate", className: "warning" };
  return { label: "Risk", className: "danger" };
}

function renderAnalyticsCards() {
  const metrics = getMetrics();
  const tone = healthTone(metrics.healthScore);

  const cards = [
    { label: "Total Students", value: metrics.totalStudents, sub: "Active enrolled" },
    { label: "Fees Collected", value: currency(metrics.feesCollected), sub: `${metrics.feeCollectionRate.toFixed(1)}% collection rate` },
    { label: "Pending Fees", value: currency(metrics.pendingFees), sub: `${metrics.pendingFeeRatio.toFixed(1)}% pending ratio` },
    { label: "Monthly Expenses", value: currency(metrics.monthlyExpenses), sub: "Current month burn" },
    {
      label: "School Financial Health Score",
      value: `${metrics.healthScore} / 100`,
      sub: `<span class="badge ${tone.className}">${tone.label}</span>`
    }
  ];

  const container = document.getElementById("analyticsCards");
  container.innerHTML = cards
    .map(
      (card) => `
      <article class="metric-card">
        <p>${card.label}</p>
        <h3>${card.value}</h3>
        <div class="metric-sub">${card.sub}</div>
      </article>
    `
    )
    .join("");

  requestAnimationFrame(() => {
    [...container.querySelectorAll(".metric-card")].forEach((card, index) => {
      setTimeout(() => card.classList.add("show"), 80 * index);
    });
  });

  document.getElementById("feesCards").innerHTML = `
    <article class="metric-card show"><p>Fee Collection Rate</p><h3>${metrics.feeCollectionRate.toFixed(1)}%</h3></article>
    <article class="metric-card show"><p>Pending Ratio</p><h3>${metrics.pendingFeeRatio.toFixed(1)}%</h3></article>
    <article class="metric-card show"><p>Total Fee Demand</p><h3>${currency(metrics.totalFeeDemand)}</h3></article>
    <article class="metric-card show"><p>Collected vs Expenses</p><h3>${currency(metrics.feesCollected - metrics.totalExpenses)}</h3></article>
  `;

  const highRiskCount = state.students.filter((student) => getRiskLevel(student) === "High Risk").length;
  const overdueCount = state.students.filter((student) => getStatus(student) === "Overdue").length;

  document.getElementById("aiCards").innerHTML = `
    <article class="metric-card show"><p>High Risk Students</p><h3>${highRiskCount}</h3></article>
    <article class="metric-card show"><p>Overdue Students</p><h3>${overdueCount}</h3></article>
    <article class="metric-card show"><p>Total Expenses</p><h3>${currency(metrics.totalExpenses)}</h3></article>
    <article class="metric-card show"><p>Net Balance</p><h3>${currency(metrics.feesCollected - metrics.totalExpenses)}</h3></article>
  `;
}

function drawBarChart(canvasId, labels, values, color = "#2563eb") {
  const canvas = document.getElementById(canvasId);
  const ctx = canvas.getContext("2d");
  const width = canvas.width;
  const height = canvas.height;

  ctx.clearRect(0, 0, width, height);

  const maxValue = Math.max(...values, 1);
  const leftPadding = 46;
  const chartHeight = height - 55;
  const chartWidth = width - leftPadding - 20;
  const barWidth = chartWidth / values.length - 10;

  ctx.strokeStyle = "#dbe2ee";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(leftPadding, 15);
  ctx.lineTo(leftPadding, chartHeight);
  ctx.lineTo(width - 12, chartHeight);
  ctx.stroke();

  values.forEach((value, index) => {
    const x = leftPadding + index * (barWidth + 10) + 5;
    const barHeight = (value / maxValue) * (chartHeight - 26);
    const y = chartHeight - barHeight;

    ctx.fillStyle = color;
    ctx.fillRect(x, y, barWidth, barHeight);

    ctx.fillStyle = "#64748b";
    ctx.font = "11px Inter";
    ctx.fillText(labels[index], x, chartHeight + 16);
  });
}

function drawDonutChart(canvasId, totals) {
  const canvas = document.getElementById(canvasId);
  const ctx = canvas.getContext("2d");
  const width = canvas.width;
  const height = canvas.height;
  const centerX = width / 2;
  const centerY = height / 2;
  const radius = 100;
  const innerRadius = 58;

  ctx.clearRect(0, 0, width, height);

  const palette = ["#2563eb", "#0ea5e9", "#22c55e", "#a855f7", "#f59e0b"];
  const entries = Object.entries(totals);
  const sum = entries.reduce((acc, [, value]) => acc + value, 0) || 1;
  let start = -Math.PI / 2;

  entries.forEach(([label, value], index) => {
    const angle = (value / sum) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(centerX, centerY);
    ctx.arc(centerX, centerY, radius, start, start + angle);
    ctx.closePath();
    ctx.fillStyle = palette[index % palette.length];
    ctx.fill();

    start += angle;

    ctx.fillStyle = "#334155";
    ctx.font = "12px Inter";
    ctx.fillRect(width - 175, 24 + index * 26, 14, 14);
    ctx.fillStyle = palette[index % palette.length];
    ctx.fillRect(width - 175, 24 + index * 26, 14, 14);
    ctx.fillStyle = "#334155";
    ctx.fillText(`${label}: ${currency(value)}`, width - 154, 36 + index * 26);
  });

  ctx.globalCompositeOperation = "destination-out";
  ctx.beginPath();
  ctx.arc(centerX, centerY, innerRadius, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalCompositeOperation = "source-over";

  ctx.fillStyle = "#0f172a";
  ctx.font = "600 13px Inter";
  ctx.fillText("Total", centerX - 18, centerY - 2);
  ctx.fillStyle = "#334155";
  ctx.fillText(currency(sum), centerX - 36, centerY + 18);
}

function renderDashboardTables() {
  const pendingRows = state.students
    .filter((student) => getStatus(student) !== "Paid")
    .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate))
    .slice(0, 8)
    .map((student) => {
      const pendingAmount = Math.max(student.feeAmount - student.paidAmount, 0);
      const risk = getRiskLevel(student);
      return `
        <tr>
          <td>${student.name}</td>
          <td>${student.className}</td>
          <td>${currency(pendingAmount)}</td>
          <td>${formatDate(student.dueDate)}</td>
          <td><span class="badge ${riskBadgeClass(risk)}">${risk}</span></td>
        </tr>
      `;
    })
    .join("");
  document.getElementById("pendingStudentsTable").innerHTML = pendingRows;

  const paymentRows = state.payments
    .slice(0, 10)
    .map(
      (payment) => `
      <tr>
        <td>${payment.name}</td>
        <td>${formatDate(payment.date)}</td>
        <td>${currency(payment.amount)}</td>
      </tr>
    `
    )
    .join("");
  document.getElementById("recentPaymentsTable").innerHTML = paymentRows;

  const recentExpenseRows = state.expenses
    .slice(0, 10)
    .map(
      (expense) => `
      <tr>
        <td>${expense.name}</td>
        <td>${expense.category}</td>
        <td>${formatDate(expense.date)}</td>
        <td>${currency(expense.amount)}</td>
      </tr>
    `
    )
    .join("");
  document.getElementById("recentExpensesTable").innerHTML = recentExpenseRows;
}

function getSortedFilteredStudents() {
  const term = state.searchTerm.toLowerCase();
  const filtered = state.students.filter((student) => {
    return student.name.toLowerCase().includes(term) || student.className.toLowerCase().includes(term);
  });

  return filtered.sort((a, b) => {
    const left = state.sortKey === "status" ? getStatus(a) : state.sortKey === "risk" ? getRiskLevel(a) : a[state.sortKey];
    const right = state.sortKey === "status" ? getStatus(b) : state.sortKey === "risk" ? getRiskLevel(b) : b[state.sortKey];

    if (typeof left === "number" && typeof right === "number") {
      return state.sortDir === "asc" ? left - right : right - left;
    }

    if (state.sortKey === "dueDate") {
      return state.sortDir === "asc" ? new Date(left) - new Date(right) : new Date(right) - new Date(left);
    }

    return state.sortDir === "asc"
      ? String(left).localeCompare(String(right))
      : String(right).localeCompare(String(left));
  });
}

function renderStudentsTable() {
  const rows = getSortedFilteredStudents()
    .map((student) => {
      const status = getStatus(student);
      const risk = getRiskLevel(student);
      return `
      <tr>
        <td>${student.name}</td>
        <td>${student.className}</td>
        <td>${currency(student.feeAmount)}</td>
        <td>${currency(student.paidAmount)}</td>
        <td>${formatDate(student.dueDate)}</td>
        <td><span class="badge ${statusBadgeClass(status)}">${status}</span></td>
        <td><span class="badge ${riskBadgeClass(risk)}">${risk}</span></td>
      </tr>
    `;
    })
    .join("");

  document.getElementById("studentsTableBody").innerHTML = rows;
}

function renderExpensesTable() {
  const rows = state.expenses
    .map(
      (expense) => `
      <tr>
        <td>${expense.name}</td>
        <td>${expense.category}</td>
        <td>${currency(expense.amount)}</td>
        <td>${formatDate(expense.date)}</td>
      </tr>
    `
    )
    .join("");
  document.getElementById("expensesTableBody").innerHTML = rows;

  const total = state.expenses.reduce((sum, item) => sum + item.amount, 0);
  document.getElementById("expenseTotalText").textContent = `Total Tracked Expenses: ${currency(total)}`;
}

function showToast(message) {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.classList.add("show");
  setTimeout(() => toast.classList.remove("show"), 2200);
}

function parseSmartExpenseInput(text) {
  const lower = text.toLowerCase();
  const amountMatch = lower.match(/(\d{3,7})/);
  if (!amountMatch) {
    return null;
  }

  const amount = Number(amountMatch[1]);

  const keywordMap = [
    { test: ["electricity", "power", "light"], category: "Electricity" },
    { test: ["maintenance", "repair", "plumbing", "paint"], category: "Maintenance" },
    { test: ["stationery", "books", "pens", "notebooks"], category: "Stationery" },
    { test: ["salary", "staff", "teacher wages", "payroll"], category: "Staff Salary" },
    { test: ["transport", "bus", "diesel", "fuel"], category: "Transport" }
  ];

  const mapped = keywordMap.find((entry) => entry.test.some((key) => lower.includes(key)));
  const category = mapped ? mapped.category : "Maintenance";

  return {
    name: `${category} AI Entry`,
    category,
    amount,
    date: isoDate(new Date())
  };
}

function addExpenseRecord(record) {
  state.expenses.unshift({
    id: state.expenses.length + 1,
    ...record
  });
  rerenderAll();
}

function generateReportHTML() {
  const metrics = getMetrics();
  const netBalance = metrics.feesCollected - metrics.totalExpenses;
  return `
    <div class="report-grid">
      <div class="report-item"><p>Total Fees Collected</p><h3>${currency(metrics.feesCollected)}</h3></div>
      <div class="report-item"><p>Total Pending Fees</p><h3>${currency(metrics.pendingFees)}</h3></div>
      <div class="report-item"><p>Total Expenses</p><h3>${currency(metrics.totalExpenses)}</h3></div>
      <div class="report-item"><p>Net Balance</p><h3>${currency(netBalance)}</h3></div>
    </div>
    <p class="hint" style="margin-top:12px;">Generated on ${formatDate(new Date())} using rule-based AI simulation.</p>
  `;
}

function renderAIInsights() {
  const highRiskStudents = state.students.filter((student) => getRiskLevel(student) === "High Risk").length;
  const overdueStudents = state.students.filter((student) => getStatus(student) === "Overdue").length;
  const metrics = getMetrics();
  const topExpenseCategory = Object.entries(getExpenseCategoryData()).sort((a, b) => b[1] - a[1])[0];

  document.getElementById("insightsList").innerHTML = `
    <li>${highRiskStudents} students are categorized as high fee default risk.</li>
    <li>${overdueStudents} students currently have overdue fee status requiring follow-up.</li>
    <li>Highest expense category is <strong>${topExpenseCategory[0]}</strong> at ${currency(topExpenseCategory[1])}.</li>
    <li>Fee collection rate is ${metrics.feeCollectionRate.toFixed(1)}% with financial health score ${metrics.healthScore}/100.</li>
  `;
}

function renderCharts() {
  const monthly = getMonthlyCollectionData();
  drawBarChart("feeCollectionChart", monthly.labels, monthly.values, "#2563eb");
  drawBarChart("feesSnapshotChart", monthly.labels, monthly.values, "#0ea5e9");
  drawDonutChart("expenseDistributionChart", getExpenseCategoryData());
}

function rerenderAll() {
  renderAnalyticsCards();
  renderCharts();
  renderDashboardTables();
  renderStudentsTable();
  renderExpensesTable();
  renderAIInsights();
}

function setupNavigation() {
  const subtitles = {
    dashboard: "Real-time school finance analytics and AI-powered insights",
    students: "Student fee status, overdue tracking, and risk predictions",
    fees: "Collection trends, demand overview, and recovery signals",
    expenses: "Track and manage school operational spend",
    reports: "Generate AI-style accounting report in one click",
    "ai-insights": "Rule-based intelligent insights for school finance",
    settings: "Configure future controls for your school dashboard"
  };

  document.querySelectorAll(".nav-item").forEach((button) => {
    button.addEventListener("click", () => {
      document.querySelectorAll(".nav-item").forEach((item) => item.classList.remove("active"));
      button.classList.add("active");

      const section = button.dataset.section;
      document.querySelectorAll(".content-section").forEach((content) => content.classList.remove("active"));
      document.getElementById(section).classList.add("active");

      document.getElementById("pageTitle").textContent = button.textContent;
      document.getElementById("pageSubtitle").textContent = subtitles[section] || "";
    });
  });
}

function setupStudentInteractions() {
  document.getElementById("studentSearch").addEventListener("input", (event) => {
    state.searchTerm = event.target.value.trim();
    renderStudentsTable();
  });

  document.querySelectorAll("#studentsTable th[data-sort]").forEach((header) => {
    header.addEventListener("click", () => {
      const key = header.dataset.sort;
      if (state.sortKey === key) {
        state.sortDir = state.sortDir === "asc" ? "desc" : "asc";
      } else {
        state.sortKey = key;
        state.sortDir = "asc";
      }
      renderStudentsTable();
    });
  });

  document.getElementById("sendReminderBtn").addEventListener("click", () => {
    showToast("Reminder sent to parent for pending school fee.");
  });
}

function setupExpenseInteractions() {
  document.getElementById("expenseDate").value = isoDate(new Date());

  document.getElementById("expenseForm").addEventListener("submit", (event) => {
    event.preventDefault();
    const name = document.getElementById("expenseName").value.trim();
    const category = document.getElementById("expenseCategory").value;
    const amount = Number(document.getElementById("expenseAmount").value);
    const date = document.getElementById("expenseDate").value;

    if (!name || !category || !amount || !date) {
      showToast("Please complete all expense fields.");
      return;
    }

    addExpenseRecord({ name, category, amount, date });
    event.target.reset();
    document.getElementById("expenseDate").value = isoDate(new Date());
    showToast("Expense added successfully.");
  });

  document.getElementById("smartParseBtn").addEventListener("click", () => {
    const input = document.getElementById("smartInput");
    const parsed = parseSmartExpenseInput(input.value);

    if (!parsed) {
      showToast("Could not detect amount. Try: Add electricity expense 8000");
      return;
    }

    addExpenseRecord(parsed);
    input.value = "";
    showToast(`AI entry added: ${parsed.category} - ${currency(parsed.amount)}`);
  });
}

function setupReportButtons() {
  const generate = () => {
    document.getElementById("reportPanel").innerHTML = generateReportHTML();
    showToast("AI financial report generated.");
  };

  document.getElementById("generateReportBtn").addEventListener("click", generate);
  document.getElementById("generateReportTop").addEventListener("click", generate);
}

function boot() {
  state.students = generateStudents(180);
  state.payments = generatePayments(state.students);
  state.expenses = generateExpenses(95);

  setupNavigation();
  setupStudentInteractions();
  setupExpenseInteractions();
  setupReportButtons();
  rerenderAll();

  document.getElementById("reportPanel").innerHTML =
    '<p class="hint">Click <strong>Generate AI Financial Report</strong> to compute report totals instantly.</p>';
}

boot();
