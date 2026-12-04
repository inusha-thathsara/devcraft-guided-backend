import mongoose, { Document, Schema } from 'mongoose';

export interface IRoadmapStep {
  id: number;
  title: string;
  description: string;
  status: 'done' | 'current' | 'locked';
}

export interface IGuidedProject extends Document {
  slug: string;
  title: string;
  description: string;
  overview: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  type: 'Full Stack' | 'Web App' | 'API';
  duration: string;
  minutes: number;
  totalSteps: number;
  xp: number;
  technologies: string[];
  skills: string[];
  image: string;
  popularity: number;
  rating: number;
  reviewsCount: number;
  roadmap: IRoadmapStep[];
}

const RoadmapStepSchema = new Schema<IRoadmapStep>(
  {
    id: { type: Number, required: true },
    title: { type: String, required: true },
    description: { type: String, required: true },
    status: { type: String, enum: ['done', 'current', 'locked'], default: 'locked' },
  },
  { _id: false }
);

const GuidedProjectSchema = new Schema<IGuidedProject>(
  {
    slug: { type: String, required: true, unique: true, index: true },
    title: { type: String, required: true },
    description: { type: String, required: true },
    overview: { type: String, required: true },
    difficulty: { type: String, enum: ['Beginner', 'Intermediate', 'Advanced'], required: true },
    type: { type: String, enum: ['Full Stack', 'Web App', 'API'], required: true },
    duration: { type: String, required: true },
    minutes: { type: Number, required: true },
    totalSteps: { type: Number, required: true },
    xp: { type: Number, required: true },
    technologies: [{ type: String }],
    skills: [{ type: String }],
    image: { type: String, default: '' },
    popularity: { type: Number, default: 0 },
    rating: { type: Number, default: 4.5 },
    reviewsCount: { type: Number, default: 0 },
    roadmap: [RoadmapStepSchema],
  },
  { timestamps: true }
);

export const GuidedProject = mongoose.model<IGuidedProject>('GuidedProject', GuidedProjectSchema);
