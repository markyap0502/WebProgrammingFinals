import { getCollection } from "../config/database.js";
import mongodb from "mongodb";

class Product {
  constructor() {
    this.collectionName = "products";
  }

  getCollection() {
    return getCollection(this.collectionName);
  }

  /**
   * Create a new product (Admin function)
   */
  async create(productData) {
    const product = {
      ...productData,
      // Ensure price and stock are numbers
      price: parseFloat(productData.price),
      stock: parseInt(productData.stock),
      created_at: new Date(),
      updated_at: new Date(),
    };

    const result = await this.getCollection().insertOne(product);
    return { ...product, _id: result.insertedId };
  }

  /**
   * Find product by ID
   */
  async findById(id) {
    if (!mongodb.ObjectId.isValid(id)) {
      throw new Error("Invalid product ID");
    }
    return await this.getCollection().findOne({
      _id: new mongodb.ObjectId(id),
    });
  }

  /**
   * Find all products with optional filters and pagination
   * @param {Object} filter - MongoDB query filter
   * @param {Object} options - Pagination/sorting options
   */
  async findAll(filter = {}, options = {}) {
    const { limit = 100, skip = 0, sort = { created_at: -1 } } = options;

    const products = await this.getCollection()
      .find(filter)
      .limit(parseInt(limit))
      .skip(parseInt(skip))
      .sort(sort)
      .toArray();

    const total = await this.getCollection().countDocuments(filter);

    return { products, total };
  }

  /**
   * Update product stock by ID (Admin/Inventory function)
   * @param {string} id - The MongoDB ObjectId string
   * @param {number} newStock - The new stock quantity
   */
  async updateStock(id, newStock) {
    if (!mongodb.ObjectId.isValid(id)) {
      throw new Error("Invalid product ID");
    }

    // Ensure stock is an integer and track update time
    const stockUpdate = {
      stock: parseInt(newStock),
      updated_at: new Date(),
    };

    const result = await this.getCollection().updateOne(
      { _id: new mongodb.ObjectId(id) },
      { $set: stockUpdate }
    );

    if (result.matchedCount === 0) {
      throw new Error("Product not found");
    }

    return await this.findById(id); // Return the updated document
  }

  /**
   * Delete product by ID (Admin function)
   * @param {string} id - The MongoDB ObjectId string
   */
  async delete(id) {
    if (!mongodb.ObjectId.isValid(id)) {
      throw new Error("Invalid product ID");
    }

    const result = await this.getCollection().deleteOne({
      _id: new mongodb.ObjectId(id),
    });

    if (result.deletedCount === 0) {
      throw new Error("Product not found");
    }

    return true; // Indicate successful deletion
  }
}

export default new Product();
