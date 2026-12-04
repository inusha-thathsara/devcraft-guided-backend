import mongoose, { Document, Schema } from 'mongoose';

export interface IAntiBoredomMeme extends Document {
  memeId: string;
  subreddit: string;
  author: string;
  timeAgo: string;
  captionTemplate: string;
  codeLines?: { label: string; text: string; color: string }[];
  imageUrl?: string;
  categories: string[];
  triggerTags: string[];
  upvotesCount: number;
  commentsCount: number;
}

const AntiBoredomMemeSchema = new Schema<IAntiBoredomMeme>(
  {
    memeId: { type: String, required: true, unique: true },
    subreddit: { type: String, required: true },
    author: { type: String, required: true },
    timeAgo: { type: String, default: '3h ago' },
    captionTemplate: { type: String, required: true },
    codeLines: [
      {
        label: { type: String, required: true },
        text: { type: String, required: true },
        color: { type: String, required: true },
        _id: false,
      },
    ],
    imageUrl: { type: String },
    categories: [{ type: String, index: true }],
    triggerTags: [{ type: String, index: true }],
    upvotesCount: { type: Number, default: 100 },
    commentsCount: { type: Number, default: 25 },
  },
  { timestamps: true }
);

export const AntiBoredomMeme = mongoose.model<IAntiBoredomMeme>(
  'AntiBoredomMeme',
  AntiBoredomMemeSchema
);
