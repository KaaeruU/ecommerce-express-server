import express, { Request, Response, Router } from "express";
import { v4 as uuidv4 } from "uuid";
import { Cart, CartItem, CartWithTotals, ApiResponse } from "../types";

const router: Router = express.Router();

// In-memory storage for carts (in production, use a database)
const carts = new Map<string, Cart>();

// Helper function to get or create cart
const getOrCreateCart = (userId: string): Cart => {
  if (!carts.has(userId)) {
    carts.set(userId, {
      id: uuidv4(),
      userId: userId,
      items: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });
  }
  return carts.get(userId)!;
};

// GET /api/cart/:userId - Get user's cart
router.get("/:userId", (req: Request, res: Response) => {
  try {
    const { userId } = req.params;

    if (!userId) {
      return res.status(400).json({
        success: false,
        error: "User ID is required",
      });
    }

    const cart = getOrCreateCart(userId);

    // Calculate total
    const total = cart.items.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    );
    const totalItems = cart.items.reduce((sum, item) => sum + item.quantity, 0);

    const cartWithTotals: CartWithTotals = {
      ...cart,
      total: total,
      totalItems: totalItems,
    };

    const response: ApiResponse<CartWithTotals> = {
      success: true,
      data: cartWithTotals,
    };

    res.json(response);
  } catch (error) {
    const errorMessage =
      error instanceof Error ? error.message : "Unknown error";
    res.status(500).json({
      success: false,
      error: "Failed to fetch cart",
      message: errorMessage,
    });
  }
});

// POST /api/cart/:userId/items - Add item to cart
router.post("/:userId/items", (req: Request, res: Response) => {
  try {
    const { userId } = req.params;
    const { productId, title, price, quantity = 1 } = req.body;

    if (!title || !price) {
      return res.status(400).json({
        success: false,
        error: "Missing required fields: productId, title, price",
      });
    }

    const cart = getOrCreateCart(userId);

    // Check if item already exists in cart
    const existingItemIndex = cart.items.findIndex(
      (item) => item.productId === productId
    );

    if (existingItemIndex !== -1) {
      // Update quantity if item exists
      cart.items[existingItemIndex].quantity += quantity;
    } else {
      // Add new item
      const newItem: CartItem = {
        productId,
        title,
        price,
        quantity,
      };
      cart.items.push(newItem);
    }

    cart.updatedAt = new Date().toISOString();

    // Calculate totals
    const total = cart.items.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    );
    const totalItems = cart.items.reduce((sum, item) => sum + item.quantity, 0);

    const cartWithTotals: CartWithTotals = {
      ...cart,
      total: total,
      totalItems: totalItems,
    };

    res.status(201).json({
      success: true,
      message: "Item added to cart",
      data: cartWithTotals,
    });
  } catch (error) {
    const errorMessage =
      error instanceof Error ? error.message : "Unknown error";
    res.status(500).json({
      success: false,
      error: "Failed to add item to cart",
      message: errorMessage,
    });
  }
});

// PUT /api/cart/:userId/items/:productId - Update cart item quantity
router.put("/:userId/items/:productId", (req: Request, res: Response) => {
  try {
    const { userId, productId } = req.params;
    const { quantity } = req.body;

    if (!quantity || quantity < 0) {
      return res.status(400).json({
        success: false,
        error: "Valid quantity is required",
      });
    }

    const cart = getOrCreateCart(userId);
    const itemIndex = cart.items.findIndex(
      (item) => item.productId === parseInt(productId)
    );

    if (itemIndex === -1) {
      return res.status(404).json({
        success: false,
        error: "Item not found in cart",
      });
    }

    if (quantity === 0) {
      // Remove item if quantity is 0
      cart.items.splice(itemIndex, 1);
    } else {
      // Update quantity
      cart.items[itemIndex].quantity = quantity;
    }

    cart.updatedAt = new Date().toISOString();

    const total = cart.items.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    );
    const totalItems = cart.items.reduce((sum, item) => sum + item.quantity, 0);

    const cartWithTotals: CartWithTotals = {
      ...cart,
      total: total,
      totalItems: totalItems,
    };

    res.json({
      success: true,
      message:
        quantity === 0 ? "Item removed from cart" : "Item quantity updated",
      data: cartWithTotals,
    });
  } catch (error) {
    const errorMessage =
      error instanceof Error ? error.message : "Unknown error";
    res.status(500).json({
      success: false,
      error: "Failed to update cart item",
      message: errorMessage,
    });
  }
});

// DELETE /api/cart/:userId/items/:productId - Remove item from cart
router.delete("/:userId/items/:productId", (req: Request, res: Response) => {
  try {
    const { userId, productId } = req.params;

    const cart = getOrCreateCart(userId);
    const itemIndex = cart.items.findIndex(
      (item) => item.productId === parseInt(productId)
    );

    if (itemIndex === -1) {
      return res.status(404).json({
        success: false,
        error: "Item not found in cart",
      });
    }

    cart.items.splice(itemIndex, 1);
    cart.updatedAt = new Date().toISOString();

    const total = cart.items.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    );
    const totalItems = cart.items.reduce((sum, item) => sum + item.quantity, 0);

    const cartWithTotals: CartWithTotals = {
      ...cart,
      total: total,
      totalItems: totalItems,
    };

    res.json({
      success: true,
      message: "Item removed from cart",
      data: cartWithTotals,
    });
  } catch (error) {
    const errorMessage =
      error instanceof Error ? error.message : "Unknown error";
    res.status(500).json({
      success: false,
      error: "Failed to remove cart item",
      message: errorMessage,
    });
  }
});

// DELETE /api/cart/:userId - Clear entire cart
router.delete("/:userId", (req: Request, res: Response) => {
  try {
    const { userId } = req.params;

    const cart = getOrCreateCart(userId);
    cart.items = [];
    cart.updatedAt = new Date().toISOString();

    const cartWithTotals: CartWithTotals = {
      ...cart,
      total: 0,
      totalItems: 0,
    };

    res.json({
      success: true,
      message: "Cart cleared",
      data: cartWithTotals,
    });
  } catch (error) {
    const errorMessage =
      error instanceof Error ? error.message : "Unknown error";
    res.status(500).json({
      success: false,
      error: "Failed to clear cart",
      message: errorMessage,
    });
  }
});

export default router;
