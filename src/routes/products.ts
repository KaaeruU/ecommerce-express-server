import express, { Request, Response, Router } from "express";
import { Product, ApiResponse, ProductFilters } from "../types";
import products from "../../data/products.json";

const router: Router = express.Router();

// Static product data - PASTE YOUR MOCKOON DATA HERE
const mockProducts: Product[] = products;
// GET /api/products - Get all products with filtering, sorting, and skip-based pagination
router.get("/", (req: Request, res: Response) => {
  try {
    // Use static product data
    let products: Product[] = [...mockProducts];

    const { category, sortBy, order, skip, limit } = req.query;

    // Filter by category
    if (category) {
      products = products.filter(
        (product) =>
          product.category.toLowerCase() === (category as string).toLowerCase()
      );
    }

    // Sort products
    if (sortBy && ["price", "title", "rating"].includes(sortBy as string)) {
      const sortOrder = order || "asc";

      products.sort((a, b) => {
        let aValue: any = a[sortBy as keyof Product];
        let bValue: any = b[sortBy as keyof Product];

        // Handle string comparison (for title)
        if (typeof aValue === "string" && typeof bValue === "string") {
          aValue = aValue.toLowerCase();
          bValue = bValue.toLowerCase();
        }

        if (sortOrder === "desc") {
          return aValue < bValue ? 1 : aValue > bValue ? -1 : 0;
        } else {
          return aValue > bValue ? 1 : aValue < bValue ? -1 : 0;
        }
      });
    }

    // Store total items after filtering/sorting but before pagination
    const totalItems = products.length;

    // DummyJSON style pagination - direct skip and limit
    const skipCount = parseInt(skip as string) || 0;
    const limitCount = parseInt(limit as string) || 10; // DummyJSON default

    const paginatedProducts = products.slice(skipCount, skipCount + limitCount);

    // Response format to match your frontend expectations
    res.json({
      products: paginatedProducts,
      total: totalItems,
      skip: skipCount,
      limit: limitCount,
    });
  } catch (error) {
    const errorMessage =
      error instanceof Error ? error.message : "Unknown error";
    res.status(500).json({
      success: false,
      error: "Failed to fetch products",
      message: errorMessage,
    });
  }
});

// GET /api/products/category/:category - Get products by category with pagination
router.get("/category/:category", (req: Request, res: Response) => {
  try {
    // Use static product data
    let products: Product[] = [...mockProducts];

    const { sortBy, order, skip, limit } = req.query;
    const category = req.params.category;

    // Filter by category
    products = products.filter(
      (product) => product.category.toLowerCase() === category.toLowerCase()
    );

    // Sort products
    if (sortBy && ["price", "title", "rating"].includes(sortBy as string)) {
      const sortOrder = order || "asc";

      products.sort((a, b) => {
        let aValue: any = a[sortBy as keyof Product];
        let bValue: any = b[sortBy as keyof Product];

        // Handle string comparison (for title)
        if (typeof aValue === "string" && typeof bValue === "string") {
          aValue = aValue.toLowerCase();
          bValue = bValue.toLowerCase();
        }

        if (sortOrder === "desc") {
          return aValue < bValue ? 1 : aValue > bValue ? -1 : 0;
        } else {
          return aValue > bValue ? 1 : aValue < bValue ? -1 : 0;
        }
      });
    }

    // Store total items after filtering/sorting but before pagination
    const totalItems = products.length;

    // DummyJSON style pagination - direct skip and limit
    const skipCount = parseInt(skip as string) || 0;
    const limitCount = parseInt(limit as string) || 10; // DummyJSON default

    const paginatedProducts = products.slice(skipCount, skipCount + limitCount); // Response format to match your frontend expectations
    res.json({
      products: paginatedProducts,
      total: totalItems,
      skip: skipCount,
      limit: limitCount,
    });
  } catch (error) {
    const errorMessage =
      error instanceof Error ? error.message : "Unknown error";
    res.status(500).json({
      success: false,
      error: "Failed to fetch products by category",
      message: errorMessage,
    });
  }
});

// GET /api/products/:id - Get single product
router.get("/:id", (req: Request, res: Response) => {
  try {
    const productId: number = parseInt(req.params.id, 10);

    if (isNaN(productId)) {
      return res.status(400).json({
        success: false,
        error: "Invalid product ID",
      });
    }

    // Find product in static data
    const product: Product | undefined = mockProducts.find(
      (p: Product) => p.id === productId
    );

    if (!product) {
      return res.status(404).json({
        success: false,
        error: "Product not found",
      });
    }

    const response: ApiResponse<Product> = {
      success: true,
      data: product,
    };

    res.json(response);
  } catch (error) {
    const errorMessage =
      error instanceof Error ? error.message : "Unknown error";
    res.status(500).json({
      success: false,
      error: "Failed to fetch product",
      message: errorMessage,
    });
  }
});

export default router;
