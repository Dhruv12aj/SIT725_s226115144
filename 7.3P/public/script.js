
const socket = io();

let currentUser = null;
let reports = [];
let selectedReportId = null;
let pendingReport = null;

const $ = (id) => document.getElementById(id);

const el = {
  connectionStatus: $("connectionStatus"),
  connectionDot: $("connectionDot"),
  userCount: $("userCount"),
  userName: $("userName"),
  userRole: $("userRole"),
  joinButton: $("joinButton"),
  roleMessage: $("roleMessage"),
  researcherSection: $("researcherSection"),
  reportForm: $("reportForm"),
  reportMessage: $("reportMessage"),
  reportList: $("reportList"),
  statusFilter: $("statusFilter"),
  queueCount: $("queueCount"),
  totalReports: $("totalReports"),
  newReports: $("newReports"),
  reviewReports: $("reviewReports"),
  resolvedReports: $("resolvedReports"),
  reportDetails: $("reportDetails"),
  triageControls: $("triageControls"),
  severitySelect: $("severitySelect"),
  statusSelect: $("statusSelect"),
  updateReportButton: $("updateReportButton"),
  triageMessage: $("triageMessage"),
  commentList: $("commentList"),
  commentForm: $("commentForm"),
  commentInput: $("commentInput"),
  commentMessage: $("commentMessage")
};

function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[character]);
}

function showMessage(element, message, type = "success") {
  element.textContent = message;
  element.className = `form-message ${type}`;
}

function formatDate(value) {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "Date unavailable"
    : date.toLocaleString();
}

function resetSubmitButton() {
  const button = $("submitReportButton");
  button.disabled = false;
  button.textContent = "Submit report";
}

function findReport(id) {
  return reports.find((report) => Number(report.id) === Number(id));
}

function updateStatistics() {
  el.totalReports.textContent = reports.length;
  el.newReports.textContent =
    reports.filter((r) => r.status === "New").length;
  el.reviewReports.textContent =
    reports.filter((r) => r.status === "Triaging").length;
  el.resolvedReports.textContent =
    reports.filter((r) => r.status === "Resolved").length;
}

function renderReports() {
  const filter = el.statusFilter.value;
  const filtered = reports.filter((report) =>
    filter === "All" || report.status === filter
  );

  el.queueCount.textContent =
    `${filtered.length} ${filtered.length === 1 ? "report" : "reports"}`;

  if (!filtered.length) {
    el.reportList.innerHTML = `
      <div class="empty-state">
        <strong>No reports found</strong>
        <p>There are no reports matching this filter.</p>
      </div>`;
    return;
  }

  el.reportList.innerHTML = filtered.map((report) => `
    <article class="report-card">
      <div class="report-card-header">
        <div>
          <h4>#${escapeHTML(report.id)} – ${escapeHTML(report.title)}</h4>
          <p>${escapeHTML(report.type)}</p>
        </div>
        <div>
          <span class="badge severity-${escapeHTML(report.severity)}">
            ${escapeHTML(report.severity)}
          </span>
          <span class="badge status-${escapeHTML(report.status)}">
            ${escapeHTML(report.status)}
          </span>
        </div>
      </div>

      <div class="report-meta">
        <span>Researcher: ${escapeHTML(report.researcher)}</span>
        <span>Asset: ${escapeHTML(report.asset)}</span>
        <span>${escapeHTML(formatDate(report.createdAt))}</span>
      </div>

      <div class="report-actions">
        <button class="secondary-btn" type="button"
          data-report-id="${escapeHTML(report.id)}">
          View Details
        </button>
      </div>
    </article>
  `).join("");

  el.reportList.querySelectorAll("[data-report-id]").forEach((button) => {
    button.addEventListener("click", () => {
      const report = findReport(button.dataset.reportId);
      if (!report) return;

      selectedReportId = report.id;
      renderReportDetails(report);
      showWorkspace("collaborationView");
    });
  });
}

function showWorkspace(viewId) {
  document.querySelectorAll(".workspace-view").forEach((view) => {
    view.classList.toggle("hidden", view.id !== viewId);
  });

  document.querySelectorAll(".nav-item").forEach((button) => {
    button.classList.toggle("active", button.dataset.view === viewId);
  });

  const headings = {
    overviewView: "Programme Overview",
    reportsView: "Vulnerability Reports",
    collaborationView: "Collaboration"
  };

  $("pageHeading").textContent = headings[viewId];
}

function renderReportDetails(report) {
  el.reportDetails.innerHTML = `
    <h3>#${escapeHTML(report.id)} – ${escapeHTML(report.title)}</h3>
    <p><strong>Affected asset:</strong> ${escapeHTML(report.asset)}</p>
    <p><strong>Vulnerability type:</strong> ${escapeHTML(report.type)}</p>
    <p><strong>Description:</strong><br>${escapeHTML(report.description)}</p>
    <p><strong>Researcher:</strong> ${escapeHTML(report.researcher)}</p>
    <p><strong>Triager:</strong> ${escapeHTML(report.triager || "Not assigned")}</p>
    <p><strong>Severity:</strong>
      <span class="badge severity-${escapeHTML(report.severity)}">${escapeHTML(report.severity)}</span>
    </p>
    <p><strong>Status:</strong>
      <span class="badge status-${escapeHTML(report.status)}">${escapeHTML(report.status)}</span>
    </p>
    <p><strong>Submitted:</strong> ${escapeHTML(formatDate(report.createdAt))}</p>
  `;

  const canTriage = currentUser?.role === "Triager";
  el.triageControls.classList.toggle("hidden", !canTriage);

  if (canTriage) {
    el.severitySelect.value = report.severity;
    el.statusSelect.value = report.status;
  }

  renderComments(report);
}

function renderComments(report) {
  const comments = Array.isArray(report.comments) ? report.comments : [];

  if (!comments.length) {
    el.commentList.innerHTML = `
      <div class="empty-state">
        <strong>No discussion yet</strong>
        <p>Be the first to add a comment.</p>
      </div>`;
    return;
  }

  el.commentList.innerHTML = comments.map((comment) => `
    <div class="comment">
      <strong>${escapeHTML(comment.author)} (${escapeHTML(comment.role)})</strong>
      <p>${escapeHTML(comment.message)}</p>
      <small>${escapeHTML(formatDate(comment.createdAt))}</small>
    </div>
  `).join("");

  el.commentList.scrollTop = el.commentList.scrollHeight;
}

// Navigation
document.querySelectorAll(".nav-item").forEach((button) => {
  button.addEventListener("click", () => showWorkspace(button.dataset.view));
});

// Join workspace
el.joinButton.addEventListener("click", () => {
  const name = el.userName.value.trim();
  const role = el.userRole.value;

  if (name.length < 2 || name.length > 40) {
    showMessage(el.roleMessage, "Enter a name between 2 and 40 characters.", "error");
    return;
  }

  if (!socket.connected) {
    showMessage(el.roleMessage, "Server connection is unavailable.", "error");
    return;
  }

  currentUser = { name, role };
  socket.emit("user:join", currentUser);

  el.userName.disabled = true;
  el.userRole.disabled = true;
  el.joinButton.disabled = true;
  el.joinButton.textContent = "Joined";

  el.researcherSection.classList.toggle("hidden", role !== "Researcher");

  showMessage(el.roleMessage, `Welcome, ${name}. You joined as ${role}.`);
});

// Submit report
el.reportForm.addEventListener("submit", (event) => {
  event.preventDefault();

  if (!currentUser || currentUser.role !== "Researcher") {
    showMessage(el.reportMessage, "Join as a researcher first.", "error");
    return;
  }

  const report = {
    title: $("reportTitle").value.trim(),
    asset: $("reportAsset").value.trim(),
    type: $("reportType").value,
    description: $("reportDescription").value.trim()
  };

  if (!report.title || !report.asset || !report.type || !report.description) {
    showMessage(el.reportMessage, "Complete all report fields.", "error");
    return;
  }

  pendingReport = report;
  const button = $("submitReportButton");
  button.disabled = true;
  button.textContent = "Submitting...";

  socket.emit("report:submit", report);
});

// Server sends initial reports
socket.on("reports:initial", (initialReports) => {
  reports = Array.isArray(initialReports) ? initialReports : [];
  renderReports();
  updateStatistics();

  if (selectedReportId !== null) {
    const selected = findReport(selectedReportId);
    if (selected) renderReportDetails(selected);
  }
});

// New report broadcast
socket.on("report:created", (report) => {
  const index = reports.findIndex((item) => item.id === report.id);

  if (index === -1) reports.unshift(report);
  else reports[index] = report;

  renderReports();
  updateStatistics();

  // Match the pending submission to its broadcast.
  if (
    pendingReport &&
    currentUser &&
    report.researcher === currentUser.name &&
    report.title === pendingReport.title &&
    report.asset === pendingReport.asset
  ) {
    el.reportForm.reset();
    resetSubmitButton();
    pendingReport = null;
    showMessage(el.reportMessage, `Report #${report.id} submitted successfully.`);
  }
});

// Report updated broadcast
socket.on("report:updated", (updatedReport) => {
  const index = reports.findIndex((item) => item.id === updatedReport.id);

  if (index === -1) reports.unshift(updatedReport);
  else reports[index] = updatedReport;

  renderReports();
  updateStatistics();

  const selected = findReport(selectedReportId);
  if (selected) renderReportDetails(selected);
});

// Backend errors
socket.on("report:error", (message) => {
  resetSubmitButton();
  pendingReport = null;
  showMessage(el.reportMessage, message, "error");
});

socket.on("user:error", (message) => {
  currentUser = null;
  el.userName.disabled = false;
  el.userRole.disabled = false;
  el.joinButton.disabled = false;
  el.joinButton.textContent = "Join workspace";
  el.researcherSection.classList.add("hidden");
  el.triageControls.classList.add("hidden");
  showMessage(el.roleMessage, message, "error");
});

// Socket connection status
socket.on("connect", () => {
  el.connectionStatus.textContent = "Connected";
  el.connectionDot.classList.remove("disconnected");

  if (currentUser) {
    socket.emit("user:join", currentUser);
  }
});

socket.on("disconnect", () => {
  el.connectionStatus.textContent = "Disconnected";
  el.connectionDot.classList.add("disconnected");

  el.userName.disabled = false;
  el.userRole.disabled = false;
  el.joinButton.disabled = false;
  el.joinButton.textContent = "Join workspace";
  resetSubmitButton();
});

socket.on("users:count", (count) => {
  el.userCount.textContent = count;
});

// Triager updates report severity and status
el.updateReportButton.addEventListener("click", () => {
  if (!currentUser || currentUser.role !== "Triager") {
    showMessage(el.triageMessage, "Join as a triager first.", "error");
    return;
  }

  if (selectedReportId === null) {
    showMessage(el.triageMessage, "Select a report first.", "error");
    return;
  }

  el.updateReportButton.disabled = true;

  socket.emit("report:update", {
    id: selectedReportId,
    severity: el.severitySelect.value,
    status: el.statusSelect.value
  });

  setTimeout(() => {
    el.updateReportButton.disabled = false;
  }, 1000);
});

// Add comment
el.commentForm.addEventListener("submit", (event) => {
  event.preventDefault();

  if (!currentUser) {
    showMessage(el.commentMessage, "Join the workspace before commenting.", "error");
    return;
  }

  if (selectedReportId === null) {
    showMessage(el.commentMessage, "Select a report before commenting.", "error");
    return;
  }

  const message = el.commentInput.value.trim();
  if (!message) return;

  socket.emit("comment:add", {
    id: selectedReportId,
    message
  });

  el.commentInput.value = "";
});

// New comment broadcast
socket.on("comment:added", ({ reportId, comment }) => {
  const report = findReport(reportId);
  if (!report) return;

  if (!Array.isArray(report.comments)) report.comments = [];
  report.comments.push(comment);

  if (Number(selectedReportId) === Number(reportId)) {
    renderComments(report);
  }
});

// Filter reports
el.statusFilter.addEventListener("change", renderReports);
