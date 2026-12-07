import 'dotenv/config';
import mongoose from 'mongoose';
import { GuidedProject } from '../models/GuidedProject';
import { ProjectStep } from '../models/ProjectStep';
import { AntiBoredomMeme } from '../models/AntiBoredomMeme';
import { mernProjectsWithRoadmap, mernSteps } from './mernProjectsData';

export const seedProjects = mernProjectsWithRoadmap;
export const seedSteps = mernSteps;

export const seedMemes = [
  {
    memeId: 'meme-express-01',
    subreddit: 'r/ProgrammerHumor',
    author: 'u/async_dev',
    timeAgo: '3h ago',
    captionTemplate: '{{firstName}}, {{topic}} got you like — Git commit logs throughout a Friday sprint:',
    codeLines: [
      { label: '10:00 AM:', text: 'feat: add initial Express router setup', color: '#4ADE80' },
      { label: '11:30 AM:', text: 'fix: resolve router export typo', color: '#FBBF24' },
      { label: '01:15 PM:', text: 'fix: why is req.body undefined in production', color: '#FB7185' },
      { label: '02:00 PM:', text: 'fix: forgot app.use(express.json()) again', color: '#F43F5E' },
    ],
    categories: ['Express', 'Node.js', 'MERN'],
    triggerTags: ['consecutive_failures', 'fatigue_timer'],
    upvotesCount: 2840,
    commentsCount: 142,
  },
  {
    memeId: 'meme-mongo-02',
    subreddit: 'r/WebDevHumor',
    author: 'u/fullstack_warrior',
    timeAgo: '5h ago',
    captionTemplate: '{{firstName}} after {{fails}} attempts at {{topic}}:',
    codeLines: [
      { label: 'Code:', text: 'const docs = Model.find();', color: '#38BDF8' },
      { label: 'Expectation:', text: 'docs = [{ title: "Ship feature" }]', color: '#4ADE80' },
      { label: 'Reality:', text: 'Promise { <pending> }', color: '#FB7185' },
      { label: 'Reaction:', text: 'await await await pleaseWork()', color: '#FBBF24' },
    ],
    categories: ['MongoDB', 'JavaScript', 'Node.js'],
    triggerTags: ['consecutive_failures', 'fatigue_timer'],
    upvotesCount: 4120,
    commentsCount: 215,
  },
  {
    memeId: 'meme-fatigue-03',
    subreddit: 'r/ProgrammerHumor',
    author: 'u/mern_master',
    timeAgo: '1d ago',
    captionTemplate: 'Hey {{firstName}}, take a 60-second breather from {{topic}}! Remember:',
    codeLines: [
      { label: 'PR Title:', text: '"Quick 2-line fix"', color: '#A855F7' },
      { label: 'Changed:', text: '+4,821 lines  -2,901 lines', color: '#F43F5E' },
      { label: 'Reviewer:', text: '"Looks good to me, merging straight to main"', color: '#4ADE80' },
    ],
    categories: ['React', 'Express', 'MongoDB', 'MERN'],
    triggerTags: ['fatigue_timer', 'consecutive_failures'],
    upvotesCount: 5910,
    commentsCount: 389,
  },
];

async function runSeed() {
  const uri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/devcraft_guided';
  await mongoose.connect(uri);
  console.log('Connected to MongoDB for seeding...');

  for (const proj of seedProjects) {
    await GuidedProject.findOneAndUpdate({ slug: proj.slug }, proj, { upsert: true, new: true });
  }

  // Replace steps cleanly so no stale step documents remain
  await ProjectStep.deleteMany({
    projectSlug: { $in: seedProjects.map((p) => p.slug) },
  });
  await ProjectStep.insertMany(seedSteps);

  for (const meme of seedMemes) {
    await AntiBoredomMeme.findOneAndUpdate({ memeId: meme.memeId }, meme, { upsert: true, new: true });
  }

  console.log(`Seeded ${seedProjects.length} MERN projects, ${seedSteps.length} steps, and ${seedMemes.length} memes.`);
  await mongoose.disconnect();
}

if (require.main === module) {
  runSeed().catch((err) => {
    console.error('Seed failed:', err);
    process.exit(1);
  });
}
