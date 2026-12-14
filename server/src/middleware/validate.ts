import type { NextFunction, Request, Response } from "express";
import type { ZodError, ZodType } from "zod";
import { ValidationError } from "../utils/app-error.js";

export interface ValidationSchemas {
  body?: ZodType;
  query?: ZodType;
  params?: ZodType;
}

function formatZodIssues(err: ZodError): string[] {
  return err.issues.map((issue) => {
    const path = issue.path.length > 0 ? `"${issue.path.join(".")}" ` : "";
    return `${path}${issue.message}`;
  });
}

export function validate(schemas: ValidationSchemas) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (schemas.params) {
      const parsed = schemas.params.safeParse(req.params);
      if (!parsed.success) {
        next(
          new ValidationError(
            formatZodIssues(parsed.error),
            "Invalid path parameters",
          ),
        );
        return;
      }
      req.params = parsed.data as Request["params"];
    }

    if (schemas.query) {
      const parsed = schemas.query.safeParse(req.query);
      if (!parsed.success) {
        next(
          new ValidationError(
            formatZodIssues(parsed.error),
            "Invalid query parameters",
          ),
        );
        return;
      }
      Object.assign(req.query, parsed.data);
    }

    if (schemas.body) {
      const parsed = schemas.body.safeParse(req.body);
      if (!parsed.success) {
        next(
          new ValidationError(
            formatZodIssues(parsed.error),
            "Invalid request body",
          ),
        );
        return;
      }
      req.body = parsed.data;
    }

    next();
  };
}
