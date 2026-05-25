const mongoose = require('mongoose');

const reportSchema = new mongoose.Schema(
  {
    // Link to scan
    scanId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Scan',
      required: true,
    },

    title: {
      type: String,
      required: [true, 'Report title is required'],
      trim: true,
    },
    summary: { type: String, trim: true },

    // Report type
    reportType: {
      type: String,
      enum: ['executive', 'technical', 'compliance', 'full'],
      default: 'full',
    },

    // Aggregated findings
    totalVulnerabilities: { type: Number, default: 0 },
    criticalCount: { type: Number, default: 0 },
    highCount: { type: Number, default: 0 },
    mediumCount: { type: Number, default: 0 },
    lowCount: { type: Number, default: 0 },
    overallRiskScore: { type: Number, min: 0, max: 100, default: 0 },
    riskRating: {
      type: String,
      enum: ['critical', 'high', 'medium', 'low', 'minimal'],
      default: 'low',
    },

    // Vulnerability references
    vulnerabilities: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Vulnerability',
      },
    ],

    // Recommendations
    recommendations: [
      {
        priority: { type: String, enum: ['immediate', 'short_term', 'long_term'] },
        description: String,
      },
    ],

    // Export state
    format: {
      type: String,
      enum: ['json', 'pdf', 'html', 'markdown'],
      default: 'json',
    },
    exportedAt: { type: Date },
    exportUrl: { type: String },

    // Meta
    generatedBy: { type: String, default: 'system' },
    isPublic: { type: Boolean, default: false },
    tags: [{ type: String, trim: true }],
  },
  {
    timestamps: true,
  }
);

reportSchema.index({ scanId: 1 });
reportSchema.index({ createdAt: -1 });

module.exports = mongoose.model('Report', reportSchema);
