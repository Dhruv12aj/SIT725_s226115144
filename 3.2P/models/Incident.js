const mongoose = require('mongoose');

// IncidentLens uses its own case and event field names rather than the Prac 4 example.
const eventSchema = new mongoose.Schema({
    eventCode: { type: String, required: true, trim: true },
    occurredAt: { type: String, required: true, trim: true },
    eventTitle: { type: String, required: true, trim: true },
    riskLevel: { type: String, required: true, enum: ['Low', 'Medium', 'High'] },
    investigationNote: { type: String, required: true, trim: true }
}, { _id: false });

const incidentSchema = new mongoose.Schema({
    caseNumber: { type: Number, required: true, unique: true, min: 1 },
    caseTitle: { type: String, required: true, trim: true },
    reportedOn: { type: String, required: true },
    workflowStatus: { type: String, required: true, trim: true },
    incidentType: { type: String, required: true, trim: true },
    events: { type: [eventSchema], validate: v => v.length > 0 }
}, { timestamps: true });

module.exports = mongoose.model('Incident', incidentSchema);
