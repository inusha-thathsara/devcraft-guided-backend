import mongoose, { Document, Schema } from 'mongoose';

export interface IUserStepAttempt extends Document {
  userId: string;
  progressId?: mongoose.Types.ObjectId;
  projectSlug: string;
  stepId: string;
  fileName: string;
  submittedCode: string;
  passStatus: boolean;
  astPassed: boolean;
  testsPassed: boolean;
  failedRuleIds: string[];
  executionTimeMs: number;
  attemptTimestamp: Date;
}

const UserStepAttemptSchema = new Schema<IUserStepAttempt>(
  {
    userId: { type: String, required: true, index: true },
    progressId: { type: Schema.Types.ObjectId, ref: 'UserProjectProgress' },
    projectSlug: { type: String, required: true },
    stepId: { type: String, required: true, index: true },
    fileName: { type: String, required: true },
    submittedCode: { type: String, required: true },
    passStatus: { type: Boolean, required: true },
    astPassed: { type: Boolean, required: true },
    testsPassed: { type: Boolean, required: true },
    failedRuleIds: [{ type: String }],
    executionTimeMs: { type: Number, default: 0 },
    attemptTimestamp: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

export const UserStepAttempt = mongoose.model<IUserStepAttempt>(
  'UserStepAttempt',
  UserStepAttemptSchema
);
