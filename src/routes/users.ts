import express, { Request, Response, Router, NextFunction } from "express";
import { v4 as uuidv4 } from "uuid";
import { User, UserResponse, PublicUser, ApiResponse } from "../types";

const router: Router = express.Router();

// In-memory storage for users (in production, use a database)
const users = new Map<string, User>();

// Simple authentication middleware
const authenticateUser = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const { authorization } = req.headers;

  if (!authorization) {
    res.status(401).json({
      success: false,
      error: "Authorization header required",
    });
    return;
  }

  // Simple token validation (in production, use JWT or proper auth)
  const token = authorization.replace("Bearer ", "");
  const user = [...users.values()].find((u) => u.token === token);

  if (!user) {
    res.status(401).json({
      success: false,
      error: "Invalid token",
    });
    return;
  }

  (req as any).user = user;
  next();
};

// POST /api/users/register - Simple user registration
router.post("/register", (req: Request, res: Response) => {
  try {
    const { email, password, firstName, lastName } = req.body;

    if (!email || !password || !firstName || !lastName) {
      return res.status(400).json({
        success: false,
        error: "All fields are required: email, password, firstName, lastName",
      });
    }

    // Check if user already exists
    const existingUser = [...users.values()].find((u) => u.email === email);
    if (existingUser) {
      return res.status(409).json({
        success: false,
        error: "User with this email already exists",
      });
    }

    const userId = uuidv4();
    const token = uuidv4(); // Simple token generation

    const user: User = {
      id: userId,
      email,
      password, // In production, hash the password
      firstName,
      lastName,
      token,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    users.set(userId, user);

    // Don't return password in response
    const { password: _, ...userResponse } = user;

    const response: ApiResponse<UserResponse> = {
      success: true,
      message: "User registered successfully",
      data: userResponse,
    };

    res.status(201).json(response);
  } catch (error) {
    const errorMessage =
      error instanceof Error ? error.message : "Unknown error";
    res.status(500).json({
      success: false,
      error: "Failed to register user",
      message: errorMessage,
    });
  }
});

// POST /api/users/login - Simple user login
router.post("/login", (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        error: "Email and password are required",
      });
    }

    const user = [...users.values()].find(
      (u) => u.email === email && u.password === password
    );

    if (!user) {
      return res.status(401).json({
        success: false,
        error: "Invalid credentials",
      });
    }

    // Update last login
    user.lastLogin = new Date().toISOString();
    user.updatedAt = new Date().toISOString();

    // Don't return password in response
    const { password: _, ...userResponse } = user;

    const response: ApiResponse<UserResponse> = {
      success: true,
      message: "Login successful",
      data: userResponse,
    };

    res.json(response);
  } catch (error) {
    const errorMessage =
      error instanceof Error ? error.message : "Unknown error";
    res.status(500).json({
      success: false,
      error: "Failed to login",
      message: errorMessage,
    });
  }
});

// GET /api/users/profile - Get user profile (requires authentication)
router.get("/profile", authenticateUser, (req: Request, res: Response) => {
  try {
    const user = (req as any).user as User;
    const { password: _, ...userResponse } = user;

    const response: ApiResponse<UserResponse> = {
      success: true,
      data: userResponse,
    };

    res.json(response);
  } catch (error) {
    const errorMessage =
      error instanceof Error ? error.message : "Unknown error";
    res.status(500).json({
      success: false,
      error: "Failed to fetch profile",
      message: errorMessage,
    });
  }
});

// PUT /api/users/profile - Update user profile (requires authentication)
router.put("/profile", authenticateUser, (req: Request, res: Response) => {
  try {
    const { firstName, lastName } = req.body;

    if (!firstName || !lastName) {
      return res.status(400).json({
        success: false,
        error: "firstName and lastName are required",
      });
    }

    const currentUser = (req as any).user as User;
    const user = users.get(currentUser.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        error: "User not found",
      });
    }

    user.firstName = firstName;
    user.lastName = lastName;
    user.updatedAt = new Date().toISOString();

    users.set(currentUser.id, user);

    const { password: _, ...userResponse } = user;

    const response: ApiResponse<UserResponse> = {
      success: true,
      message: "Profile updated successfully",
      data: userResponse,
    };

    res.json(response);
  } catch (error) {
    const errorMessage =
      error instanceof Error ? error.message : "Unknown error";
    res.status(500).json({
      success: false,
      error: "Failed to update profile",
      message: errorMessage,
    });
  }
});

// GET /api/users/:id - Get user by ID (public endpoint)
router.get("/:id", (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const user = users.get(id);

    if (!user) {
      return res.status(404).json({
        success: false,
        error: "User not found",
      });
    }

    // Only return public information
    const publicUser: PublicUser = {
      id: user.id,
      firstName: user.firstName,
      lastName: user.lastName,
      createdAt: user.createdAt,
    };

    const response: ApiResponse<PublicUser> = {
      success: true,
      data: publicUser,
    };

    res.json(response);
  } catch (error) {
    const errorMessage =
      error instanceof Error ? error.message : "Unknown error";
    res.status(500).json({
      success: false,
      error: "Failed to fetch user",
      message: errorMessage,
    });
  }
});

export default router;
