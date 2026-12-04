import mongoose, { Document, Schema } from 'mongoose';

export interface IStepFile {
  name: string;
  path: string;
  language: string;
  initialCode: string;
  solutionCode: string;
  readOnly?: boolean;
}

export interface IASTValidationRule {
  ruleId: string;
  targetNodeType:
    | 'CallExpression'
    | 'ImportDeclaration'
    | 'ExportDefaultDeclaration'
    | 'MemberExpression'
    | 'Identifier'
    | 'ObjectProperty'
    | 'JSXElement';
  requiredProperties: {
    calleeName?: string;
    calleeObject?: string;
    calleeProperty?: string;
    sourceValue?: string;
    identifierName?: string;
    propertyKey?: string;
    jsxElementName?: string;
  };
  errorMessage: string;
  hint?: string;
}

export interface IUnitTestSpec {
  id: string;
  name: string;
  description: string;
  assertionScript: string;
  errorHint: string;
  timeoutMs: number;
}

export interface IConceptCheckpoint {
  question: string;
  concept: string;
  explanation: string;
  options: { id: string; text: string }[];
  correctOptionId: string;
}

export interface IProjectStep extends Document {
  stepId: string;
  projectSlug: string;
  stepNumber: number;
  title: string;
  subtitle: string;
  estimatedMinutes: number;
  xpReward: number;
  objectives: { id: string; text: string }[];
  instructionsMarkdown: string[];
  codeSnippets: { title: string; code: string }[];
  hints: {
    level1: string;
    level2: string;
    solutionSnippet?: string;
  };
  files: IStepFile[];
  defaultActiveFile: string;
  conceptCheck?: IConceptCheckpoint;
  astRules: IASTValidationRule[];
  unitTests: IUnitTestSpec[];
}

const ProjectStepSchema = new Schema<IProjectStep>(
  {
    stepId: { type: String, required: true, unique: true, index: true },
    projectSlug: { type: String, required: true, index: true },
    stepNumber: { type: Number, required: true },
    title: { type: String, required: true },
    subtitle: { type: String, required: true },
    estimatedMinutes: { type: Number, default: 10 },
    xpReward: { type: Number, default: 50 },
    objectives: [
      {
        id: { type: String, required: true },
        text: { type: String, required: true },
        _id: false,
      },
    ],
    instructionsMarkdown: [{ type: String }],
    codeSnippets: [
      {
        title: { type: String, required: true },
        code: { type: String, required: true },
        _id: false,
      },
    ],
    hints: {
      level1: { type: String, required: true },
      level2: { type: String, required: true },
      solutionSnippet: { type: String },
    },
    files: [
      {
        name: { type: String, required: true },
        path: { type: String, required: true },
        language: { type: String, default: 'javascript' },
        initialCode: { type: String, required: true },
        solutionCode: { type: String, required: true },
        readOnly: { type: Boolean, default: false },
        _id: false,
      },
    ],
    defaultActiveFile: { type: String, required: true },
    conceptCheck: {
      question: String,
      concept: String,
      explanation: String,
      options: [{ id: String, text: String, _id: false }],
      correctOptionId: String,
    },
    astRules: [
      {
        ruleId: { type: String, required: true },
        targetNodeType: { type: String, required: true },
        requiredProperties: { type: Schema.Types.Mixed, default: {} },
        errorMessage: { type: String, required: true },
        hint: { type: String },
        _id: false,
      },
    ],
    unitTests: [
      {
        id: { type: String, required: true },
        name: { type: String, required: true },
        description: { type: String, required: true },
        assertionScript: { type: String, required: true },
        errorHint: { type: String, default: '' },
        timeoutMs: { type: Number, default: 3000 },
        _id: false,
      },
    ],
  },
  { timestamps: true }
);

ProjectStepSchema.index({ projectSlug: 1, stepNumber: 1 }, { unique: true });

export const ProjectStep = mongoose.model<IProjectStep>('ProjectStep', ProjectStepSchema);
