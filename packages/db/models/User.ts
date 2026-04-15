import mongoose from 'mongoose';

/**
 * Mongoose schema definition for user credentials and Telegram linkage.
 */
const UserSchema = new mongoose.Schema({
  username: {
    type: String,
    required: [true, 'Please provide a username'],
    unique: true,
  },
  password: {
    type: String,
    required: [true, 'Please provide a password'],
  },
  telegramId: {
    type: String,
    unique: true,
    sparse: true, // Only if linked
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

export default mongoose.models.User || mongoose.model('User', UserSchema);
