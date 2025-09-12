import { Request, Response, NextFunction } from "express";

// Logging middleware
export const requestLogger = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const start = Date.now();

  res.on("finish", () => {
    const duration = Date.now() - start;
    console.log(
      `${req.method} ${req.path} - ${res.statusCode} - ${duration}ms`
    );
  });

  next();
};

// Validation middleware
export const validateRequest = (schema: any) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    const { error } = schema.validate(req.body);
    if (error) {
      res.status(400).json({
        success: false,
        error: "Validation error",
        details: error.details.map((detail: any) => detail.message),
      });
      return;
    }
    next();
  };
};

// Rate limiting middleware (simple implementation)
const rateLimitStore = new Map<string, { count: number; resetTime: number }>();

export const rateLimit = (
  maxRequests: number = 100,
  windowMs: number = 15 * 60 * 1000
) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    const clientId = req.ip || req.socket.remoteAddress || "unknown";
    const now = Date.now();

    if (!rateLimitStore.has(clientId)) {
      rateLimitStore.set(clientId, { count: 1, resetTime: now + windowMs });
      next();
      return;
    }

    const clientData = rateLimitStore.get(clientId)!;

    if (now > clientData.resetTime) {
      // Reset the window
      rateLimitStore.set(clientId, { count: 1, resetTime: now + windowMs });
      next();
      return;
    }

    if (clientData.count >= maxRequests) {
      res.status(429).json({
        success: false,
        error: "Too many requests",
        retryAfter: Math.ceil((clientData.resetTime - now) / 1000),
      });
      return;
    }

    clientData.count++;
    next();
  };
};

// Error handling middleware
export const errorHandler = (
  err: Error,
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  console.error("Error:", err);

  // Default error
  let error = {
    success: false,
    error: "Internal server error",
  };

  // Custom error with status code
  if ("statusCode" in err && typeof (err as any).statusCode === "number") {
    res.status((err as any).statusCode).json({
      success: false,
      error: err.message,
    });
    return;
  }

  // Development environment - return full error
  if (process.env.NODE_ENV === "development") {
    res.status(500).json({
      ...error,
      message: err.message,
      stack: err.stack,
    });
    return;
  }

  res.status(500).json(error);
};
