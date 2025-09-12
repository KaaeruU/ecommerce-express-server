import express, { Request, Response, Router } from "express";
import { ApiResponse } from "../types";
import categoriesData from "../../data/categories.json";

const router: Router = express.Router();

type CategoryData = {
  slug: string;
  name: string;
  url: string;
};

// Use the original data structure directly
const categories: CategoryData[] = categoriesData;

// GET /api/categories - Get all categories
router.get("/", (req: Request, res: Response) => {
  try {
    const response: ApiResponse<CategoryData[]> = {
      success: true,
      data: categories,
    };

    res.json(response);
  } catch (error) {
    const errorMessage =
      error instanceof Error ? error.message : "Unknown error";
    res.status(500).json({
      success: false,
      error: "Failed to fetch categories",
      message: errorMessage,
    });
  }
});

export default router;
