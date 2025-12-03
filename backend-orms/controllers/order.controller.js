import Order from "../models/Order.js"; // Import the model you completed
import {
  successResponse,
  errorResponse,
  notFoundResponse,
} from "../utils/responseUtils.js";

/**
 * POST /api/orders - Create a new order (Checkout)
 */
export const createOrder = async (req, res, next) => {
  try {
    const customerId = req.user.id; // From the authenticateToken middleware
    const { items, shippingAddress, paymentInfo } = req.body;

    // You would add validation for items/address here.

    const orderData = {
      customerId,
      items, // array of { productId, quantity, price }
      shippingAddress,
      paymentInfo,
    };

    const newOrder = await Order.create(orderData);

    // HTTP 201 Created
    return successResponse(
      res,
      "Order created successfully",
      { order: newOrder },
      201
    );
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/orders - Get all orders for the logged-in customer
 */
export const getOrders = async (req, res, next) => {
  try {
    const customerId = req.user.id;
    const orders = await Order.findByCustomerId(customerId);

    return successResponse(res, "Customer orders retrieved successfully", {
      orders,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * PUT /api/orders/:id/confirm - Update order status (Admin/Fulfillment)
 */
export const confirmOrder = async (req, res, next) => {
  try {
    const { id } = req.params;
    const newStatus = "Confirmed"; // Or read from req.body for a general update

    const updatedOrder = await Order.updateStatus(id, newStatus);

    return successResponse(res, `Order ${id} confirmed successfully`, {
      order: updatedOrder,
    });
  } catch (error) {
    if (error.message.includes("not found")) {
      return notFoundResponse(res, error.message);
    }
    next(error);
  }
};

export default { createOrder, getOrders, confirmOrder };
