import mongoose from 'mongoose';

/**
 * Mongoose schema definition for persisted file metadata.
 */
const FileSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  folderId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Folder',
    default: null,
  },
  name: {
    type: String,
    required: true,
  },
  mimeType: {
    type: String,
  },
  size: {
    type: Number,
  },
  hash: {
    type: String,
  },
  chunks: [{
    fileId: String,
    messageId: Number,
    chunkIndex: Number,
  }],
  previewUrl: {
    type: String,
    default: null,
  },
  qualities: {
    '144p': { fileId: String, messageId: Number },
    '360p': { fileId: String, messageId: Number },
    '720p': { fileId: String, messageId: Number },
  },
  hlsUrl: String,
  status: {
    type: String,
    enum: ['active', 'trashed', 'deleted'],
    default: 'active',
  },
  isStarred: {
    type: Boolean,
    default: false,
  },
  trashedAt: {
    type: Date,
    default: null,
  },
  tags: [{
    type: String,
    trim: true,
  }],
  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
});

/**
 * Ensures the update timestamp is refreshed on save.
 */
FileSchema.pre('save', function() {
  this.updatedAt = new Date();
});

// TTL Index for automatic deletion of trashed items (90 days)
FileSchema.index({ trashedAt: 1 }, { expireAfterSeconds: 90 * 24 * 60 * 60 });
FileSchema.index({ userId: 1, folderId: 1, status: 1 });
FileSchema.index({ userId: 1, isStarred: 1, updatedAt: -1 });
FileSchema.index({ userId: 1, tags: 1 });

export default mongoose.models.File || mongoose.model('File', FileSchema);
