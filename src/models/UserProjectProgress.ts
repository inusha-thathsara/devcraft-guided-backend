import mongoose, { Document, Schema } from 'mongoose';

export interface IUserProjectProgress extends Document {
  userId: string;
  userRole: 'student' | 'mentor' | 'admin';
  projectSlug: string;
  currentStepIndex: number;
  completedSteps: string[];
  clearedConceptChecks: string[];
  fileBuffers: Record<string, string>;
  totalXpEarned: number;
  status: 'in_progress' | 'completed';
  lastActiveTimestamp: Date;
}

const UserProjectProgressSchema = new Schema<IUserProjectProgress>(
  {
    userId: { type: String, required: true, index: true },
    userRole: { type: String, enum: ['student', 'mentor', 'admin'], default: 'student' },
    projectSlug: { type: String, required: true, index: true },
    currentStepIndex: { type: Number, default: 0 },
    completedSteps: [{ type: String }],
    clearedConceptChecks: [{ type: String }],
    fileBuffers: { type: Schema.Types.Mixed, default: {} },
    totalXpEarned: { type: Number, default: 0 },
    status: { type: String, enum: ['in_progress', 'completed'], default: 'in_progress' },
    lastActiveTimestamp: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

UserProjectProgressSchema.index({ userId: 1, projectSlug: 1 }, { unique: true });

export const UserProjectProgress = mongoose.model<IUserProjectProgress>(
  'UserProjectProgress',
  UserProjectProgressSchema
);
