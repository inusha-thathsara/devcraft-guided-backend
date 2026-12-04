import { parse } from '@babel/parser';
import traverse from '@babel/traverse';
import type { IASTValidationRule } from '../models/ProjectStep';

export interface EditorDiagnostic {
  line: number;
  column: number;
  endLine?: number;
  endColumn?: number;
  message: string;
  severity: 'error' | 'warning';
}

export interface ASTValidationResult {
  astPassed: boolean;
  failedRuleIds: string[];
  diagnostics: EditorDiagnostic[];
}

export function validateCodeWithAST(
  code: string,
  rules: IASTValidationRule[]
): ASTValidationResult {
  let ast;
  try {
    ast = parse(code, {
      sourceType: 'module',
      plugins: ['jsx', 'typescript'],
    });
  } catch (err: unknown) {
    const parseErr = err as { loc?: { line: number; column: number }; message?: string };
    const line = parseErr.loc?.line ?? 1;
    const column = (parseErr.loc?.column ?? 0) + 1;
    return {
      astPassed: false,
      failedRuleIds: ['syntax-error'],
      diagnostics: [
        {
          line,
          column,
          endLine: line,
          endColumn: column + 6,
          message: parseErr.message || 'JavaScript syntax error',
          severity: 'error',
        },
      ],
    };
  }

  const matchedRules = new Set<string>();

  traverse(ast, {
    CallExpression(path) {
      for (const rule of rules) {
        if (rule.targetNodeType !== 'CallExpression') continue;
        const { calleeName, calleeObject, calleeProperty } = rule.requiredProperties;
        const callee = path.node.callee;

        if (calleeName && callee.type === 'Identifier' && callee.name === calleeName) {
          matchedRules.add(rule.ruleId);
        }

        if (
          calleeObject &&
          calleeProperty &&
          callee.type === 'MemberExpression' &&
          callee.object.type === 'Identifier' &&
          callee.object.name === calleeObject &&
          callee.property.type === 'Identifier' &&
          callee.property.name === calleeProperty
        ) {
          matchedRules.add(rule.ruleId);
        }
      }
    },

    ImportDeclaration(path) {
      for (const rule of rules) {
        if (rule.targetNodeType !== 'ImportDeclaration') continue;
        if (
          rule.requiredProperties.sourceValue &&
          path.node.source.value === rule.requiredProperties.sourceValue
        ) {
          matchedRules.add(rule.ruleId);
        }
      }
    },

    ExportDefaultDeclaration(path) {
      for (const rule of rules) {
        if (rule.targetNodeType !== 'ExportDefaultDeclaration') continue;
        const reqId = rule.requiredProperties.identifierName;
        if (!reqId) {
          matchedRules.add(rule.ruleId);
          continue;
        }
        if (path.node.declaration.type === 'Identifier' && path.node.declaration.name === reqId) {
          matchedRules.add(rule.ruleId);
        }
      }
    },

    ObjectProperty(path) {
      for (const rule of rules) {
        if (rule.targetNodeType !== 'ObjectProperty') continue;
        const key = path.node.key;
        if (
          rule.requiredProperties.propertyKey &&
          key.type === 'Identifier' &&
          key.name === rule.requiredProperties.propertyKey
        ) {
          matchedRules.add(rule.ruleId);
        }
      }
    },

    Identifier(path) {
      for (const rule of rules) {
        if (rule.targetNodeType !== 'Identifier') continue;
        if (
          rule.requiredProperties.identifierName &&
          path.node.name === rule.requiredProperties.identifierName
        ) {
          matchedRules.add(rule.ruleId);
        }
      }
    },

    JSXElement(path) {
      for (const rule of rules) {
        if (rule.targetNodeType !== 'JSXElement') continue;
        const opening = path.node.openingElement.name;
        if (
          rule.requiredProperties.jsxElementName &&
          opening.type === 'JSXIdentifier' &&
          opening.name === rule.requiredProperties.jsxElementName
        ) {
          matchedRules.add(rule.ruleId);
        }
      }
    },
  });

  const failedRules = rules.filter((r) => !matchedRules.has(r.ruleId));
  const diagnostics: EditorDiagnostic[] = failedRules.map((rule, idx) => ({
    line: idx + 1,
    column: 1,
    message: rule.hint ? `${rule.errorMessage} (${rule.hint})` : rule.errorMessage,
    severity: 'error',
  }));

  return {
    astPassed: failedRules.length === 0,
    failedRuleIds: failedRules.map((r) => r.ruleId),
    diagnostics,
  };
}
