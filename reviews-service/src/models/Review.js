import mongoose from 'mongoose';
const schema = new mongoose.Schema({
  displayName: { type: String, required: true, trim: true, minlength: 2, maxlength: 40 },
  rating: { type: Number, required: true, min: 1, max: 5, validate: Number.isInteger },
  comment: { type: String, required: true, trim: true, minlength: 5, maxlength: 500 },
}, { timestamps: true, versionKey: false });
schema.index({ createdAt: -1, _id: -1 });
export function getReviewModel(connection) {
  return connection.model('Review', schema);
}
