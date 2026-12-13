import mongoose from 'mongoose';

const roleSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, unique: true, trim: true },
    description: { type: String, default: '' },
    isOwner: { type: Boolean, default: false },
    permissions: [{ type: String }],
  },
  { timestamps: true },
);

export default mongoose.model('Role', roleSchema);
