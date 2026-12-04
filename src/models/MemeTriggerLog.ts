import mongoose, { Document, Schema } from 'mongoose';

export interface IMemeTriggerLog extends Document {
  userId: string;
  memeId: string;
  projectSlug: string;
  stepId: string;
  triggerReason: 'consecutive_failures' | 'fatigue_timer';
  userReaction: 'shown' | 'dismiss' | 'snooze' | 'upvote';
  triggeredAt: Date;
}

const MemeTriggerLogSchema = new Schema<IMemeTriggerLog>(
  {
    userId: { type: String, required: true, index: true },
    memeId: { type: String, required: true, index: true },
    projectSlug: { type: String, required: true },
    stepId: { type: String, required: true },
    triggerReason: {
      type: String,
      enum: ['consecutive_failures', 'fatigue_timer'],
      required: true,
    },
    userReaction: {
      type: String,
      enum: ['shown', 'dismiss', 'snooze', 'upvote'],
      default: 'shown',
    },
    triggeredAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

export const MemeTriggerLog = mongoose.model<IMemeTriggerLog>(
  'MemeTriggerLog',
  MemeTriggerLogSchema
);
