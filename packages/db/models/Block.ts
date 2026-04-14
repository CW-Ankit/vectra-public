import mongoose from 'mongoose';

const BlockSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  type: {
    type: String,
    enum: ['file', 'note', 'tag'],
    required: true,
  },
  name: {
    type: String,
    required: true,
  },
  content: {
    type: String, // Markdown/JSON
  },
  fileInfo: {
    hash: String,
    size: Number,
    mimeType: String,
    telegramFileId: String,
    telegramMessageId: Number,
  },
  tags: [{
    type: String,
  }],
  links: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Block',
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

BlockSchema.pre('save', function(next) {
  this.updatedAt = new Date();
  next();
});

export default mongoose.models.Block || mongoose.model('Block', BlockSchema);
