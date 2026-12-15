import postgres from "postgres";
import { ZodError } from "zod";

class ActionErrorHandler {
  static handleDatabase(error: unknown) {
    if (error instanceof postgres.PostgresError) {
      switch (error.code) {
        case "23505": {
          const detail = error.detail ?? "";
          return {
            status: false,
            message: detail || "Unique constraint failed.",
            errors: {
              code: 409,
              description: detail || "A record with this value already exists.",
            },
          };
        }

        case "23503":
          return {
            status: false,
            message: error.detail || "Foreign key constraint failed.",
            errors: {
              code: 400,
              description: "Referenced record does not exist.",
            },
          };

        case "22P02":
          return {
            status: false,
            message: "Invalid input syntax.",
            errors: {
              code: 400,
              description: error.message,
            },
          };

        default:
          return this.handleDefault(error);
      }
    }

    return this.handleDefault(error);
  }

  static handleAuth(error: unknown) {
    if (error instanceof Error) {
      return {
        status: false,
        message: error.message || "Authentication failed",
        errors: null,
      };
    }
    return {
      status: false,
      message: "Unknown authentication error",
      errors: null,
    };
  }

  static handleZod(error: ZodError) {
    const errors = error.issues.reduce(
      (acc, issue) => {
        const path = issue.path.at(-1)?.toString() ?? "unknown";
        acc[path] = issue.message;
        return acc;
      },
      {} as Record<string, string>,
    );

    // console.log(error);

    return {
      status: false as const,
      message: "Validation error",
      errors,
    };
  }

  static handleDefault(error: unknown) {
    return {
      status: false,
      message:
        typeof error === "string"
          ? error
          : error instanceof Error
            ? error.message
            : "An unexpected error occurred. Please try again later.",
      errors: {
        code: 500,
        description: "Internal server error.",
      },
    };
  }
}

export default ActionErrorHandler;
