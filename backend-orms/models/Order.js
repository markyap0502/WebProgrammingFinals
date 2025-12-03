import { getCollection } from "../config/database.js";
import mongodb from "mongodb";

class Order {
  constructor() {
    this.collectionName = "orders";
  }

  getCollection() {
    return getCollection(this.collectionName);
  }

  /**
   * Create a new order (The core checkout process)
   */
  async create(orderData) {
    const order = {
      ...orderData,
      // Force customerId to be an ObjectId to link it to the Customer collection
      customerId: new mongodb.ObjectId(orderData.customerId),
      // Set initial status for Order Process
      status: "Pending",
      created_at: new Date(),
      updated_at: new Date(),
    };

    const result = await this.getCollection().insertOne(order);
    return { ...order, _id: result.insertedId };
  }

  /**
   * Find a single order by its ID
   */
  async findById(id) {
    if (!mongodb.ObjectId.isValid(id)) {
      throw new Error("Invalid order ID");
    }
    return await this.getCollection().findOne({
      _id: new mongodb.ObjectId(id),
    });
  }

  /**
   * Find orders by customer ID
   */
  async findByCustomerId(customerId) {
    if (!mongodb.ObjectId.isValid(customerId)) {
      throw new Error("Invalid Customer ID");
    }
    return await this.getCollection()
      .find({
        customerId: new mongodb.ObjectId(customerId),
      })
      .sort({ created_at: -1 })
      .toArray(); // Sort by newest first
  }

  /**
   * Find all orders with optional filters and pagination (Admin function)
   * @param {Object} filter - MongoDB query filter (e.g., { status: 'Confirmed' })
   * @param {Object} options - Pagination/sorting options
   */
  async findAll(filter = {}, options = {}) {
    const { limit = 100, skip = 0, sort = { created_at: -1 } } = options;

    const orders = await this.getCollection()
      .find(filter)
      .limit(parseInt(limit))
      .skip(parseInt(skip))
      .sort(sort)
      .toArray();

    const total = await this.getCollection().countDocuments(filter);

    return { orders, total };
  }

  /**
   * Update order status (Order Confirmation/Fulfillment)
   */
  async updateStatus(orderId, newStatus) {
    if (!mongodb.ObjectId.isValid(orderId)) {
      throw new Error("Invalid Order ID");
    }

    const result = await this.getCollection().updateOne(
      { _id: new mongodb.ObjectId(orderId) },
      { $set: { status: newStatus, updated_at: new Date() } }
    );

    if (result.matchedCount === 0) {
      throw new Error("Order not found");
    }

    return await this.findById(orderId);
  }

  /**
   * Delete an order by ID (Admin/Cancellation function)
   */
  async delete(id) {
    if (!mongodb.ObjectId.isValid(id)) {
      throw new Error("Invalid order ID");
    }

    const result = await this.getCollection().deleteOne({
      _id: new mongodb.ObjectId(id),
    });

    if (result.deletedCount === 0) {
      throw new Error("Order not found");
    }

    return true; // Indicate successful deletion
  }
}

export default new Order();
