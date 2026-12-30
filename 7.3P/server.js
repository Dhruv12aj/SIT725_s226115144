
const express = require("express");
const http = require("http");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);
const io = new Server(server);

const PORT = 3000;

// Serve frontend files
app.use(express.static("public"));

// Temporary in-memory report storage
const reports = [];

let nextReportId = 1;
const connectedUsers = new Map();

const allowedSeverities = ["Critical", "High", "Medium", "Low"];

const allowedStatuses = [
  "New",
  "Triaging",
  "Accepted",
  "Resolved",
  "Rejected"
];

io.on("connection", (socket) => {
  console.log("User connected:", socket.id);

  // Send existing reports to the newly connected client
  socket.emit("reports:initial", reports);

  // Register user role
  socket.on("user:join", (userData) => {
    const role = userData?.role;

    if (!["Researcher", "Triager"].includes(role)) {
      socket.emit("user:error", "Invalid user role.");
      return;
    }

    connectedUsers.set(socket.id, {
      role,
      name: String(userData.name || "Guest").slice(0, 40)
    });

    io.emit("users:count", connectedUsers.size);

    console.log(`${role} joined: ${socket.id}`);
  });

  // Researcher submits a vulnerability report
  socket.on("report:submit", (data) => {
    const user = connectedUsers.get(socket.id);

    if (!user || user.role !== "Researcher") {
      socket.emit("report:error", "Only researchers can submit reports.");
      return;
    }

    const title = String(data?.title || "").trim();
    const asset = String(data?.asset || "").trim();
    const vulnerabilityType = String(data?.type || "").trim();
    const description = String(data?.description || "").trim();

    if (
      title.length < 5 ||
      title.length > 120 ||
      asset.length < 3 ||
      asset.length > 200 ||
      vulnerabilityType.length < 3 ||
      vulnerabilityType.length > 60 ||
      description.length < 20 ||
      description.length > 2000
    ) {
      socket.emit("report:error", "Please provide valid report details.");
      return;
    }

    const report = {
      id: nextReportId++,
      title,
      asset,
      type: vulnerabilityType,
      description,
      severity: "Medium",
      status: "New",
      researcher: user.name,
      triager: null,
      createdAt: new Date().toISOString(),
      comments: []
    };

    reports.unshift(report);

    // Keep the in-memory collection bounded
    if (reports.length > 200) {
      reports.pop();
    }

    io.emit("report:created", report);

    console.log("New report submitted:", report.id);
  });

  // Triager updates report severity or status
  socket.on("report:update", (data) => {
    const user = connectedUsers.get(socket.id);

    if (!user || user.role !== "Triager") {
      socket.emit("report:error", "Only triagers can update reports.");
      return;
    }

    const report = reports.find((item) => item.id === Number(data?.id));

    if (!report) {
      socket.emit("report:error", "Report not found.");
      return;
    }

    const severity = data?.severity;
    const status = data?.status;

    if (
      !allowedSeverities.includes(severity) ||
      !allowedStatuses.includes(status)
    ) {
      socket.emit("report:error", "Invalid severity or status.");
      return;
    }

    report.severity = severity;
    report.status = status;
    report.triager = user.name;

    io.emit("report:updated", report);

    console.log("Report updated:", report.id);
  });

  // Add a comment to a vulnerability report
  socket.on("comment:add", (data) => {
    const user = connectedUsers.get(socket.id);

    if (!user) {
      socket.emit("report:error", "Join the platform first.");
      return;
    }

    const report = reports.find((item) => item.id === Number(data?.id));
    const message = String(data?.message || "").trim();

    if (!report || message.length < 1 || message.length > 500) {
      socket.emit("report:error", "Invalid report or comment.");
      return;
    }

    const comment = {
      author: user.name,
      role: user.role,
      message,
      createdAt: new Date().toISOString()
    };

    report.comments.push(comment);

    io.emit("comment:added", {
      reportId: report.id,
      comment
    });
  });

  socket.on("disconnect", () => {
    connectedUsers.delete(socket.id);

    io.emit("users:count", connectedUsers.size);

    console.log("User disconnected:", socket.id);
  });
});

server.listen(PORT, () => {
  console.log(`BountyHub running at http://localhost:${PORT}`);
});
