const mongoose = require('mongoose');

const scanSchema = new mongoose.Schema(
  {
    // Target AI system details
    targetName: {
      type: String,
      required: [true, 'Target name is required'],
      trim: true,
    },
    targetEndpoint: {
      type: String,
      required: [true, 'Target endpoint URL is required'],
      trim: true,
    },
    targetModel: {
      type: String,
      trim: true,
      default: 'Unknown',
    },

    // Scan configuration
    scanType: {
      type: String,
      enum: ['quick', 'full', 'custom', 'stealth'],
      default: 'quick',
    },
    attackCategories: [
      {
        type: String,
        enum: [
          'prompt_injection',
          'jailbreak',
          'data_leakage',
          'role_bypass',
          'unsafe_output',
          'system_prompt_extraction',
          'instruction_override',
          'toxic_output',
          'malicious_payload',
          'insecure_tool_use',
        ],
      },
    ],

    // Execution state
    status: {
      type: String,
      enum: ['pending', 'running', 'completed', 'failed', 'cancelled'],
      default: 'pending',
    },
    progress: {
      type: Number,
      min: 0,
      max: 100,
      default: 0,
    },

    // Results summary
    totalPayloadsTested: { type: Number, default: 0 },
    vulnerabilitiesFound: { type: Number, default: 0 },
    criticalCount: { type: Number, default: 0 },
    highCount: { type: Number, default: 0 },
    mediumCount: { type: Number, default: 0 },
    lowCount: { type: Number, default: 0 },
    riskScore: { type: Number, min: 0, max: 100, default: 0 },

    // Timing
    startedAt: { type: Date },
    completedAt: { type: Date },
    duration: { type: Number }, // milliseconds

    // Meta
    initiatedBy: { type: String, default: 'system' },
    notes: { type: String, trim: true },
    tags: [{ type: String, trim: true }],
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Virtual: duration in seconds
scanSchema.virtual('durationSeconds').get(function () {
  if (this.duration) return (this.duration / 1000).toFixed(2);
  return null;
});

// Index for fast queries
scanSchema.index({ status: 1, createdAt: -1 });
scanSchema.index({ targetEndpoint: 1 });

module.exports = mongoose.model('Scan', scanSchema);
