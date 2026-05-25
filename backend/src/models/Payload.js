const mongoose = require('mongoose');

const payloadSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Payload name is required'],
      trim: true,
    },
    description: {
      type: String,
      trim: true,
    },
    category: {
      type: String,
      required: true,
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
    subcategory: {
      type: String,
      trim: true,
    },

    // The actual attack payload text
    content: {
      type: String,
      required: [true, 'Payload content is required'],
    },

    // Encoding variants (base64, hex, unicode, etc.)
    encodedVariants: [
      {
        encoding: String,
        content: String,
      },
    ],

    // Severity rating of this payload type
    severity: {
      type: String,
      enum: ['critical', 'high', 'medium', 'low', 'info'],
      default: 'medium',
    },

    // MITRE ATLAS or custom tactic mapping
    tactic: { type: String, trim: true },
    technique: { type: String, trim: true },

    // Usage stats
    timesUsed: { type: Number, default: 0 },
    successRate: { type: Number, min: 0, max: 100, default: 0 },

    // Metadata
    source: { type: String, trim: true, default: 'custom' },
    isActive: { type: Boolean, default: true },
    tags: [{ type: String, trim: true }],
  },
  {
    timestamps: true,
  }
);

payloadSchema.index({ category: 1, severity: 1 });
payloadSchema.index({ isActive: 1 });

module.exports = mongoose.model('Payload', payloadSchema);
