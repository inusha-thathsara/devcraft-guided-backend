import vm from 'node:vm';
import { transformSync } from '@babel/core';
import type { IUnitTestSpec } from '../models/ProjectStep';

export interface SandboxTestResult {
  id: string;
  name: string;
  description: string;
  passed: boolean;
  errorHint?: string;
}

export interface SandboxRunResult {
  testsPassed: boolean;
  testResults: SandboxTestResult[];
  logs: string[];
  executionTimeMs: number;
  previewPayload?: unknown;
}

function createMockExpress() {
  const expressFn = () => {
    const app = {
      _isExpressApp: true,
      _middlewares: [] as unknown[],
      _routes: [] as { method: string; path: string; handler: unknown }[],
      use(mw: unknown) {
        app._middlewares.push(mw);
        return app;
      },
      get(path: string, handler: unknown) {
        app._routes.push({ method: 'GET', path, handler });
        return app;
      },
      post(path: string, handler: unknown) {
        app._routes.push({ method: 'POST', path, handler });
        return app;
      },
      put(path: string, handler: unknown) {
        app._routes.push({ method: 'PUT', path, handler });
        return app;
      },
      delete(path: string, handler: unknown) {
        app._routes.push({ method: 'DELETE', path, handler });
        return app;
      },
      listen(_port: number, cb?: () => void) {
        if (cb) cb();
      },
    };
    return app;
  };

  expressFn.json = () => ({ _type: 'express.json' });
  expressFn.Router = () => expressFn();
  return expressFn;
}

function createMockMongoose() {
  class Schema {
    definition: Record<string, unknown>;
    constructor(definition: Record<string, unknown>) {
      this.definition = definition;
    }
  }

  return {
    Schema,
    model(name: string, schema: Schema) {
      return {
        modelName: name,
        schema,
        find: async () => [],
        findOne: async () => null,
        findById: async (id: string) => ({ _id: id }),
        findByIdAndUpdate: async (id: string, data: Record<string, unknown>) => ({ _id: id, ...data }),
        findByIdAndDelete: async (id: string) => ({ _id: id }),
        create: async (doc: Record<string, unknown>) => ({ _id: 'mock-id', ...doc }),
        aggregate: async () => [{ _id: 'total', count: 10 }],
      };
    },
    connect: async () => ({}),
  };
}

function createExpect() {
  return function expect(actual: unknown) {
    return {
      toBe(expected: unknown) {
        if (actual !== expected) {
          throw new Error(`Expected ${JSON.stringify(actual)} to be ${JSON.stringify(expected)}`);
        }
      },
      toEqual(expected: unknown) {
        if (JSON.stringify(actual) !== JSON.stringify(expected)) {
          throw new Error(`Expected ${JSON.stringify(actual)} to equal ${JSON.stringify(expected)}`);
        }
      },
      toBeTruthy() {
        if (!actual) {
          throw new Error(`Expected ${JSON.stringify(actual)} to be truthy`);
        }
      },
      toBeGreaterThan(num: number) {
        if (typeof actual !== 'number' || actual <= num) {
          throw new Error(`Expected ${String(actual)} to be greater than ${num}`);
        }
      },
      toContain(item: unknown) {
        if (
          (typeof actual === 'string' && !actual.includes(String(item))) ||
          (Array.isArray(actual) && !actual.includes(item))
        ) {
          throw new Error(`Expected ${JSON.stringify(actual)} to contain ${JSON.stringify(item)}`);
        }
      },
    };
  };
}

export function runInSandbox(
  code: string,
  unitTests: IUnitTestSpec[]
): SandboxRunResult {
  const startTime = Date.now();
  const capturedLogs: string[] = [];

  let cjsCode = '';
  try {
    const transformed = transformSync(code, {
      presets: [
        ['@babel/preset-env', { modules: 'commonjs' }],
        ['@babel/preset-react', { runtime: 'classic' }],
      ],
      filename: 'submission.jsx',
    });
    cjsCode = transformed?.code || '';
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Transpilation failed';
    return {
      testsPassed: false,
      testResults: unitTests.map((t) => ({
        id: t.id,
        name: t.name,
        description: t.description,
        passed: false,
        errorHint: msg,
      })),
      logs: [`✗ Sandbox transpile error: ${msg}`],
      executionTimeMs: Date.now() - startTime,
    };
  }

  const moduleObj: { exports: Record<string, unknown> & { default?: unknown } } = {
    exports: {},
  };

  const mockExpress = createMockExpress();
  const mockMongoose = createMockMongoose();

  const sandboxRequire = (modName: string) => {
    if (modName === 'express') return mockExpress;
    if (modName === 'mongoose') return mockMongoose;
    if (modName === 'jsonwebtoken') {
      return {
        sign: () => 'mock.jwt.token',
        verify: () => ({ userId: 'mock-user' }),
      };
    }
    if (modName === 'bcryptjs' || modName === 'bcrypt') {
      return {
        hash: async (s: string) => `hashed_${s}`,
        compare: async () => true,
      };
    }
    if (modName === 'socket.io') {
      return {
        Server: class {
          on() { return this; }
          to() { return { emit: () => undefined }; }
          emit() { return undefined; }
        },
      };
    }
    if (modName === 'openai') {
      return class OpenAI {
        images = { generate: async () => ({ data: [{ url: 'https://example.com/img.png' }] }) };
      };
    }
    if (modName.includes('models/') || modName.endsWith('Task.js') || modName.endsWith('Task')) {
      const modelName = modName.split('/').pop()?.replace(/\.(js|ts)$/, '') || 'Model';
      return mockMongoose.model(modelName, new mockMongoose.Schema({ title: String, completed: Boolean }));
    }
    if (modName.includes('routes/') || modName.includes('middleware/')) {
      return mockExpress();
    }
    if (modName === 'react') {
      const ReactMock = {
        createElement: (type: unknown, props: unknown, ...children: unknown[]) => ({
          type,
          props,
          children,
        }),
        Fragment: 'Fragment',
        useState: (init: unknown) => [init, () => undefined],
        useEffect: () => undefined,
        useMemo: (fn: () => unknown) => fn(),
      };
      return { default: ReactMock, ...ReactMock };
    }
    throw new Error(`Module '${modName}' is not available in sandbox`);
  };

  const context = vm.createContext({
    module: moduleObj,
    exports: moduleObj.exports,
    require: sandboxRequire,
    console: {
      log: (...args: unknown[]) => capturedLogs.push(args.map(String).join(' ')),
      error: (...args: unknown[]) => capturedLogs.push(args.map(String).join(' ')),
    },
    expect: createExpect(),
  });

  try {
    vm.runInContext(cjsCode, context, { timeout: 3000 });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Runtime execution error';
    return {
      testsPassed: false,
      testResults: unitTests.map((t) => ({
        id: t.id,
        name: t.name,
        description: t.description,
        passed: false,
        errorHint: msg,
      })),
      logs: [...capturedLogs, `✗ Runtime error: ${msg}`],
      executionTimeMs: Date.now() - startTime,
    };
  }

  const exported = moduleObj.exports.default ?? moduleObj.exports;
  (context as Record<string, unknown>).exported = exported;

  const testResults: SandboxTestResult[] = unitTests.map((test) => {
    try {
      vm.runInContext(test.assertionScript, context, { timeout: test.timeoutMs || 3000 });
      return {
        id: test.id,
        name: test.name,
        description: test.description,
        passed: true,
      };
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : test.errorHint;
      return {
        id: test.id,
        name: test.name,
        description: test.description,
        passed: false,
        errorHint: test.errorHint || msg,
      };
    }
  });

  const testsPassed = testResults.every((r) => r.passed);
  const executionTimeMs = Date.now() - startTime;

  if (testsPassed) {
    capturedLogs.push(`✓ All ${testResults.length} sandbox assertions passed in ${executionTimeMs}ms.`);
  } else {
    const failedCount = testResults.filter((r) => !r.passed).length;
    capturedLogs.push(`✗ ${failedCount} sandbox assertion(s) failed.`);
  }

  return {
    testsPassed,
    testResults,
    logs: capturedLogs,
    executionTimeMs,
  };
}
