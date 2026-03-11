/**
 * query.js – Mongoose Schema for Patient Queries
 * Stores each user question + AI response in MongoDB.
 */

const mongoose = require('mongoose');

const QuerySchema = new mongoose.Schema({
  // The patient's question
  userMessage: {
    type: String,
    required: true,
    trim: true,
    maxlength: 2000,
  },

  // The AI's response
  aiReply: {
    type: String,
    required: true,
  },

  // Optional session identifier (could be a user ID later)
  sessionId: {
    type: String,
    default: 'anonymous',
  },

  // Auto-timestamp
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

// Index for fast retrieval by session
QuerySchema.index({ sessionId: 1, createdAt: -1 });

module.exports = mongoose.model('Query', QuerySchema);
