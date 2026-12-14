import type { NextFunction, Request, Response } from "express";
import type { ZodType } from "zod";
import { ValidationError } from "../utils/app-error.js";

export interface ValidateSchemas<
  TBody = unknown,
  TQuery = unknown,
  TParams = unknown,
> {
  body?: ZodType<TBody>;
  query?: ZodType<TQuery>;
  params?: ZodType<TParams>;
}

function formatZodIssues(prefix: string, issues: { path: PropertyKey[]; message: string }[]): string[] {
  return issues.map((issue) => {
    const pathStr = issue.path.map(String).join(".");
    const fullPath = pathStr ? `${prefix ? `${prefix}.` : ""}${pathStr}` : prefix || "input";
    return `"${fullPath}" ${issue.message}`;
  });
}

export function validate<TBody = unknown, TQuery = unknown, TParams = unknown>(
  schemas: ValidateSchemas<TBody, TQuery, TParams>,
) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const errors: string[] = [];
    const validated: { body?: TBody; query?: TQuery; params?: TParams } = {};

    if (schemas.body) {
      const parsed = schemas.body.safeParse(req.body);
      if (!parsed.success) {
        errors.push(...formatZodIssues("", parsed.error.issues));
      } else {
        validated.body = parsed.data;
        req.body = parsed.data;
      }
    }

    if (schemas.query) {
      const parsed = schemas.query.safeParse(req.query);
      if (!parsed.success) {
        errors.push(...formatZodIssues("query", parsed.error.issues));
      } else {
        validated.query = parsed.data;
      }
    }

    if (schemas.params) {
      const parsed = schemas.params.safeParse(req.params);
      if (!parsed.success) {
        errors.push(...formatZodIssues("params", parsed.error.issues));
      } else {
        validated.params = parsed.data;
      }
    }

    if (errors.length > 0) {
      next(new ValidationError(errors));
      return;
    }

    res.locals.validated = validated;
    next();
  };
}
