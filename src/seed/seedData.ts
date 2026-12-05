import 'dotenv/config';
import mongoose from 'mongoose';
import { GuidedProject } from '../models/GuidedProject';
import { ProjectStep } from '../models/ProjectStep';
import { AntiBoredomMeme } from '../models/AntiBoredomMeme';

export const seedProjects = [
  {
    slug: 'mern-task-manager',
    title: 'Full-Stack MERN Task Manager',
    description:
      'Build a complete task management application with user authentication, CRUD operations, and a responsive UI.',
    overview:
      'Build a complete task management application with user authentication, CRUD operations, and a responsive UI. Learn how to integrate frontend and backend with real-world best practices.',
    difficulty: 'Beginner',
    type: 'Full Stack',
    duration: '45 mins',
    minutes: 45,
    totalSteps: 4,
    xp: 250,
    technologies: ['React', 'Node.js', 'MongoDB', 'Express'],
    skills: ['REST APIs', 'CRUD Operations', 'Mongoose Schemas', 'React State'],
    image: '/368bf567-4a7f-4bf0-a92e-615d5e0fb52c.jpg',
    popularity: 98,
    rating: 4.8,
    reviewsCount: 24,
    roadmap: [
      { id: 1, title: 'Express Server Setup', description: 'Initialize Express app and JSON middleware.', status: 'current' },
      { id: 2, title: 'Mongoose Task Schema', description: 'Define the Task schema and model.', status: 'locked' },
      { id: 3, title: 'Express Task Routes', description: 'Create GET and POST /api/tasks endpoints.', status: 'locked' },
      { id: 4, title: 'React Task UI', description: 'Build the React TaskList component.', status: 'locked' },
    ],
  },
];

export const seedSteps = [
  {
    stepId: 'step-1-express-server',
    projectSlug: 'mern-task-manager',
    stepNumber: 1,
    title: 'Express Server Setup',
    subtitle: 'Initialize Express app and attach JSON parsing middleware',
    estimatedMinutes: 10,
    xpReward: 50,
    objectives: [
      { id: 'obj-1-1', text: 'Import express framework in server.js' },
      { id: 'obj-1-2', text: 'Instantiate the Express app instance' },
      { id: 'obj-1-3', text: 'Register express.json() middleware for body parsing' },
      { id: 'obj-1-4', text: 'Export the configured app instance' },
    ],
    instructionsMarkdown: [
      'In a MERN stack application, the Node.js backend serves as the REST API engine.',
      'Start by importing `express` and creating your application instance with `const app = express()`.',
      'Ensure incoming requests with JSON payloads are parsed by applying `app.use(express.json())`.',
      'Finally, export `app` so our automated test suite and entrypoint can mount it safely.',
    ],
    codeSnippets: [
      {
        title: 'Express Boilerplate Example',
        code: "import express from 'express';\nconst app = express();\napp.use(express.json());\nexport default app;",
      },
    ],
    hints: {
      level1: 'Check if you have exported the express application as default.',
      level2: 'Make sure express.json() is called as a function inside app.use().',
      solutionSnippet:
        "import express from 'express';\n\nconst app = express();\n\napp.use(express.json());\n\nexport default app;",
    },
    defaultActiveFile: 'server.js',
    files: [
      {
        name: 'server.js',
        path: '/server.js',
        language: 'javascript',
        initialCode:
          "import express from 'express';\n\n// TODO: Initialize express app\nconst app = null;\n\n// TODO: Register express.json() middleware\n\n\nexport default app;\n",
        solutionCode:
          "import express from 'express';\n\nconst app = express();\n\napp.use(express.json());\n\nexport default app;\n",
      },
    ],
    conceptCheck: {
      question: 'What is the primary role of Express.js middleware like express.json() in a Node.js server?',
      concept: 'Express Server Architecture',
      explanation:
        'express.json() parses incoming request bodies containing JSON payloads and attaches the parsed JavaScript object to req.body before route handlers execute.',
      options: [
        { id: 'opt-1-a', text: 'A. Compiles TypeScript into JavaScript at runtime' },
        { id: 'opt-1-b', text: 'B. Parses incoming request bodies with JSON payloads before route handlers execute' },
        { id: 'opt-1-c', text: 'C. Connects automatically to external MongoDB database instances' },
        { id: 'opt-1-d', text: 'D. Packages and minifies frontend React client code' },
      ],
      correctOptionId: 'opt-1-b',
    },
    astRules: [
      {
        ruleId: 'test-1-1',
        targetNodeType: 'CallExpression',
        requiredProperties: { calleeName: 'express' },
        errorMessage: 'Must call express() to initialize the Express app.',
        hint: 'Replace `const app = null;` with `const app = express();`',
      },
      {
        ruleId: 'test-1-2',
        targetNodeType: 'CallExpression',
        requiredProperties: { calleeObject: 'app', calleeProperty: 'use' },
        errorMessage: 'Must register middleware using app.use(express.json()).',
        hint: 'Call `app.use(express.json());` before exporting.',
      },
      {
        ruleId: 'test-1-3',
        targetNodeType: 'ExportDefaultDeclaration',
        requiredProperties: { identifierName: 'app' },
        errorMessage: 'Must export the Express app as default (`export default app`).',
      },
    ],
    unitTests: [
      {
        id: 'test-1-1',
        name: 'Express Instance Created',
        description: 'Verify express() produces a valid callable application',
        assertionScript:
          "expect(exported).toBeTruthy(); expect(typeof exported.use).toBe('function');",
        errorHint: 'app must be defined using express()',
        timeoutMs: 3000,
      },
      {
        id: 'test-1-2',
        name: 'JSON Middleware Registered',
        description: 'app.use(express.json()) must be registered in server.js',
        assertionScript:
          "expect(exported._middlewares.length).toBeGreaterThan(0);",
        errorHint: 'Call app.use(express.json())',
        timeoutMs: 3000,
      },
      {
        id: 'test-1-3',
        name: 'Default Export Present',
        description: 'server.js exports the configured Express app',
        assertionScript: "expect(exported._isExpressApp).toBe(true);",
        errorHint: 'Ensure `export default app;` is at the bottom of server.js',
        timeoutMs: 3000,
      },
    ],
  },
  {
    stepId: 'step-2-mongoose-model',
    projectSlug: 'mern-task-manager',
    stepNumber: 2,
    title: 'Mongoose Task Schema',
    subtitle: 'Define the Task schema with title and completed fields',
    estimatedMinutes: 12,
    xpReward: 60,
    objectives: [
      { id: 'obj-2-1', text: 'Define taskSchema with title (String) and completed (Boolean)' },
      { id: 'obj-2-2', text: 'Set completed default value to false' },
      { id: 'obj-2-3', text: 'Create and export the Task Mongoose model' },
    ],
    instructionsMarkdown: [
      'Mongoose schemas define the shape and validation rules of documents in a MongoDB collection.',
      'Create a `taskSchema` using `new mongoose.Schema({ title: { type: String, required: true }, completed: { type: Boolean, default: false } })`.',
      'Export the compiled model with `export default mongoose.model("Task", taskSchema);`.',
    ],
    codeSnippets: [
      {
        title: 'Mongoose Model Pattern',
        code: "import mongoose from 'mongoose';\nconst taskSchema = new mongoose.Schema({ title: String, completed: { type: Boolean, default: false } });\nexport default mongoose.model('Task', taskSchema);",
      },
    ],
    hints: {
      level1: 'Make sure `completed` has `default: false` inside the schema.',
      level2: "Use `mongoose.model('Task', taskSchema)` and export it as default.",
      solutionSnippet:
        "import mongoose from 'mongoose';\n\nconst taskSchema = new mongoose.Schema({\n  title: { type: String, required: true },\n  completed: { type: Boolean, default: false },\n});\n\nexport default mongoose.model('Task', taskSchema);\n",
    },
    defaultActiveFile: 'Task.js',
    files: [
      {
        name: 'Task.js',
        path: '/models/Task.js',
        language: 'javascript',
        initialCode:
          "import mongoose from 'mongoose';\n\nconst taskSchema = new mongoose.Schema({\n  // TODO: add title and completed fields\n});\n\nexport default null;\n",
        solutionCode:
          "import mongoose from 'mongoose';\n\nconst taskSchema = new mongoose.Schema({\n  title: { type: String, required: true },\n  completed: { type: Boolean, default: false },\n});\n\nexport default mongoose.model('Task', taskSchema);\n",
      },
    ],
    astRules: [
      {
        ruleId: 'test-2-1',
        targetNodeType: 'ObjectProperty',
        requiredProperties: { propertyKey: 'title' },
        errorMessage: 'Schema must include a `title` property.',
      },
      {
        ruleId: 'test-2-2',
        targetNodeType: 'ObjectProperty',
        requiredProperties: { propertyKey: 'completed' },
        errorMessage: 'Schema must include a `completed` property.',
      },
      {
        ruleId: 'test-2-3',
        targetNodeType: 'CallExpression',
        requiredProperties: { calleeObject: 'mongoose', calleeProperty: 'model' },
        errorMessage: "Must call mongoose.model('Task', taskSchema).",
      },
    ],
    unitTests: [
      {
        id: 'test-2-1',
        name: 'Task Model Exported',
        description: 'Default export is a Mongoose model named Task',
        assertionScript: "expect(exported.modelName).toBe('Task');",
        errorHint: "Export `mongoose.model('Task', taskSchema)`",
        timeoutMs: 3000,
      },
      {
        id: 'test-2-2',
        name: 'Schema Fields Defined',
        description: 'Schema defines title and completed fields',
        assertionScript:
          "expect(exported.schema.definition.title).toBeTruthy(); expect(exported.schema.definition.completed).toBeTruthy();",
        errorHint: 'Include both `title` and `completed` in taskSchema',
        timeoutMs: 3000,
      },
    ],
  },
  {
    stepId: 'step-3-express-routes',
    projectSlug: 'mern-task-manager',
    stepNumber: 3,
    title: 'Express GET Route',
    subtitle: 'Create a GET /api/tasks route handler',
    estimatedMinutes: 12,
    xpReward: 70,
    objectives: [
      { id: 'obj-3-1', text: 'Create an Express router instance' },
      { id: 'obj-3-2', text: 'Define GET /api/tasks route handler' },
      { id: 'obj-3-3', text: 'Return JSON response using res.json()' },
    ],
    instructionsMarkdown: [
      'Create an Express router with `const router = express.Router()`.',
      'Register `router.get("/api/tasks", async (req, res) => { ... })` and return tasks with `res.json(...)`.',
      'Export `router` as default.',
    ],
    codeSnippets: [
      {
        title: 'Route Handler Pattern',
        code: "import express from 'express';\nconst router = express.Router();\nrouter.get('/api/tasks', async (req, res) => {\n  res.json([]);\n});\nexport default router;",
      },
    ],
    hints: {
      level1: "Make sure you register `router.get('/api/tasks', ...)`.",
      level2: 'Call `res.json(...)` inside your route handler and `export default router;`.',
      solutionSnippet:
        "import express from 'express';\n\nconst router = express.Router();\n\nrouter.get('/api/tasks', async (req, res) => {\n  res.json([{ title: 'Learn MERN', completed: false }]);\n});\n\nexport default router;\n",
    },
    defaultActiveFile: 'routes/tasks.js',
    files: [
      {
        name: 'routes/tasks.js',
        path: '/routes/tasks.js',
        language: 'javascript',
        initialCode:
          "import express from 'express';\n\nconst router = express.Router();\n\n// TODO: Add GET /api/tasks route\n\nexport default router;\n",
        solutionCode:
          "import express from 'express';\n\nconst router = express.Router();\n\nrouter.get('/api/tasks', async (req, res) => {\n  res.json([{ title: 'Learn MERN', completed: false }]);\n});\n\nexport default router;\n",
      },
    ],
    astRules: [
      {
        ruleId: 'test-3-1',
        targetNodeType: 'CallExpression',
        requiredProperties: { calleeObject: 'router', calleeProperty: 'get' },
        errorMessage: "Must define a `router.get('/api/tasks', ...)` route.",
      },
      {
        ruleId: 'test-3-2',
        targetNodeType: 'CallExpression',
        requiredProperties: { calleeObject: 'res', calleeProperty: 'json' },
        errorMessage: 'Route handler must return JSON via `res.json(...)`.',
      },
      {
        ruleId: 'test-3-3',
        targetNodeType: 'ExportDefaultDeclaration',
        requiredProperties: { identifierName: 'router' },
        errorMessage: 'Must export `router` as default.',
      },
    ],
    unitTests: [
      {
        id: 'test-3-1',
        name: 'GET /api/tasks Route Registered',
        description: 'Router registers a GET /api/tasks handler',
        assertionScript:
          "expect(exported._routes.some(r => r.method === 'GET' && r.path === '/api/tasks')).toBe(true);",
        errorHint: "Call router.get('/api/tasks', ...)",
        timeoutMs: 3000,
      },
      {
        id: 'test-3-2',
        name: 'Router Exported',
        description: 'Default export is an Express router',
        assertionScript: "expect(exported._isExpressApp).toBe(true);",
        errorHint: 'Ensure `export default router;` is present',
        timeoutMs: 3000,
      },
    ],
  },
  {
    stepId: 'step-4-react-ui',
    projectSlug: 'mern-task-manager',
    stepNumber: 4,
    title: 'React UI & Live Preview',
    subtitle: 'Build a TaskList React component',
    estimatedMinutes: 15,
    xpReward: 70,
    objectives: [
      { id: 'obj-4-1', text: 'Define a TaskList React component' },
      { id: 'obj-4-2', text: 'Render a list element in JSX' },
      { id: 'obj-4-3', text: 'Export TaskList as default' },
    ],
    instructionsMarkdown: [
      'Create a functional React component `TaskList({ tasks = [] })` that renders a `<ul>` list of tasks.',
      'Export `TaskList` as default.',
    ],
    codeSnippets: [
      {
        title: 'TaskList Component',
        code: "export default function TaskList({ tasks = [] }) {\n  return <ul>{tasks.map(t => <li key={t.id}>{t.title}</li>)}</ul>;\n}",
      },
    ],
    hints: {
      level1: 'Return a `<ul>` element inside your `TaskList` component.',
      level2: 'Export `TaskList` as default.',
      solutionSnippet:
        "export default function TaskList({ tasks = [] }) {\n  return (\n    <ul>\n      {tasks.map((t) => (\n        <li key={t.id}>{t.title}</li>\n      ))}\n    </ul>\n  );\n}\n",
    },
    defaultActiveFile: 'TaskList.jsx',
    files: [
      {
        name: 'TaskList.jsx',
        path: '/components/TaskList.jsx',
        language: 'javascript',
        initialCode:
          "export default function TaskList({ tasks = [] }) {\n  // TODO: Render <ul> with task items\n  return null;\n}\n",
        solutionCode:
          "export default function TaskList({ tasks = [] }) {\n  return (\n    <ul>\n      {tasks.map((t) => (\n        <li key={t.id}>{t.title}</li>\n      ))}\n    </ul>\n  );\n}\n",
      },
    ],
    astRules: [
      {
        ruleId: 'test-4-1',
        targetNodeType: 'JSXElement',
        requiredProperties: { jsxElementName: 'ul' },
        errorMessage: 'Component must render a `<ul>` JSX element.',
      },
      {
        ruleId: 'test-4-2',
        targetNodeType: 'ExportDefaultDeclaration',
        requiredProperties: {},
        errorMessage: 'Must export the component as default.',
      },
    ],
    unitTests: [
      {
        id: 'test-4-1',
        name: 'TaskList Component Exported',
        description: 'Default export is a React function component',
        assertionScript: "expect(typeof exported).toBe('function');",
        errorHint: 'Export `function TaskList` as default',
        timeoutMs: 3000,
      },
    ],
  },
];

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
    triggerTags: ['consecutive_failures', 'test-1-2', 'test-1-3'],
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
      { label: 'Code:', text: 'const tasks = Task.find();', color: '#38BDF8' },
      { label: 'Expectation:', text: 'tasks = [{ title: "Ship feature" }]', color: '#4ADE80' },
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
  for (const step of seedSteps) {
    await ProjectStep.findOneAndUpdate({ stepId: step.stepId }, step, { upsert: true, new: true });
  }
  for (const meme of seedMemes) {
    await AntiBoredomMeme.findOneAndUpdate({ memeId: meme.memeId }, meme, { upsert: true, new: true });
  }

  console.log('Seeded GuidedProjects, ProjectSteps, and AntiBoredomMemes successfully.');
  await mongoose.disconnect();
}

if (require.main === module) {
  runSeed().catch((err) => {
    console.error('Seed failed:', err);
    process.exit(1);
  });
}
