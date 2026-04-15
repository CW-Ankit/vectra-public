import mongoose from 'mongoose';

/**
 * Mongoose schema definition for folder metadata and hierarchy.
 */
const FolderSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  parentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Folder',
    default: null,
  },
  name: {
    type: String,
    required: true,
  },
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
  color: {
    type: String,
    default: '#3b82f6', // Default blue-500
    match: /^#(?:[0-9a-fA-F]{3}){1,2}$/,
  },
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
FolderSchema.pre('save', function() {
  this.updatedAt = new Date();
});

// TTL Index for automatic deletion of trashed items (90 days)
FolderSchema.index({ trashedAt: 1 }, { expireAfterSeconds: 90 * 24 * 60 * 60 });
FolderSchema.index({ userId: 1, parentId: 1, status: 1 });
FolderSchema.index({ userId: 1, isStarred: 1, updatedAt: -1 });
FolderSchema.index({ userId: 1, color: 1 });

export default mongoose.models.Folder || mongoose.model('Folder', FolderSchema);
