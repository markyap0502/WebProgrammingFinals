import express from "express";
import {
  createOrder,
  getOrders,
  confirmOrder,
} from "../controllers/order.controller.js";
import { authenticateToken } from "../middleware/auth.js";

const router = express.Router();

/**
 * @route   POST /api/orders
 * @desc    Create a new order (The Checkout Step)
 * @access  Private (Requires customer to be logged in)
 */
router.post("/", authenticateToken, createOrder);

/**
 * @route   GET /api/orders
 * @desc    Get all orders for the logged-in customer
 * @access  Private
 */
router.get("/", authenticateToken, getOrders);

/**
 * @route   PUT /api/orders/:id/confirm
 * @desc    Update order status to 'Confirmed' (Requires Admin role, but we'll use auth for now)
 * @access  Private
 */
router.put("/:id/confirm", authenticateToken, confirmOrder);

export default router;
