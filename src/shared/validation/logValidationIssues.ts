import type { ZodError } from 'zod';

// logs only where and why validation failed, never the submitted values
export function logValidationIssues(context: string, error: ZodError): void {
  console.warn(
    `${context}: invalid input`,
    error.issues.map(issue => ({
      path: issue.path.join('.'),
      code: issue.code,
    }))
  );
}
