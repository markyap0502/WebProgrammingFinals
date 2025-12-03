import bcrypt from "bcrypt";
import Customer from "../models/Customer.js";
import { generateTokens, verifyRefreshToken } from "../utils/tokenUtils.js";
import {
  successResponse,
  errorResponse,
  unauthorizedResponse,
} from "../utils/responseUtils.js";
import config from "../config/index.js";

/**
 * Register a new user
 */
export const register = async (req, res, next) => {
  try {
    // UPDATED: Destructure new full_name and phone_number fields
    const {
      username,
      email,
      password,
      first_name,
      last_name,
      full_name,
      phone_number,
    } = req.body;

    // Check if user already exists
    const existingUsername = await Customer.findByUsername(username);
    if (existingUsername) {
      return errorResponse(res, "Username already exists", 409);
    }

    const existingEmail = await Customer.findByEmail(email);
    if (existingEmail) {
      return errorResponse(res, "Email already exists", 409);
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create new customer
    const newCustomer = await Customer.create({
      username,
      email,
      password: hashedPassword,
      first_name,
      last_name,
      full_name, // NEW FIELD
      phone_number, // NEW FIELD
    });

    // Generate tokens
    const { accessToken, refreshToken } = generateTokens(newCustomer);

    // Set tokens in cookies
    res.cookie("accessToken", accessToken, {
      ...config.cookieOptions,
      maxAge: 15 * 60 * 1000, // 15 minutes
    });

    res.cookie("refreshToken", refreshToken, config.cookieOptions);

    // Remove password from response
    const { password: _, ...customerWithoutPassword } = newCustomer;

    return successResponse(res, "User registered successfully", {
      user: customerWithoutPassword,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Login user
 */
export const login = async (req, res, next) => {
  try {
    // UPDATED: Destructure email instead of username
    const { email, password } = req.body;

    // UPDATED: Look up user by email instead of username
    const customer = await Customer.findByEmail(email);

    if (!customer) {
      return unauthorizedResponse(res, "Invalid Credentials");
    }

    // Compare passwords
    const isMatch = await bcrypt.compare(password, customer.password);

    if (!isMatch) {
      return unauthorizedResponse(res, "Invalid Credentials");
    }

    // Generate tokens
    const { accessToken, refreshToken } = generateTokens(customer);

    // Set tokens in cookies
    res.cookie("accessToken", accessToken, {
      ...config.cookieOptions,
      maxAge: 15 * 60 * 1000, // 15 minutes
    });

    res.cookie("refreshToken", refreshToken, config.cookieOptions);

    // Remove password from response
    const { password: _, ...customerWithoutPassword } = customer;

    return successResponse(res, "Login successful", {
      user: customerWithoutPassword,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Refresh access token
 */
export const refreshToken = async (req, res, next) => {
  try {
    const token = req.cookies?.refreshToken;

    if (!token) {
      return unauthorizedResponse(res, "Refresh token required");
    }

    const decoded = verifyRefreshToken(token);

    // Generate new tokens
    const { accessToken: newAccessToken, refreshToken: newRefreshToken } =
      generateTokens(decoded);

    // Set new access token (maxAge is for cookie expiry)
    res.cookie("accessToken", newAccessToken, {
      ...config.cookieOptions,
      maxAge: 15 * 60 * 1000, // 15 minutes
    });

    res.cookie("refreshToken", newRefreshToken, config.cookieOptions);

    return successResponse(res, "Token refreshed successfully", {
      accessToken: newAccessToken,
      refreshToken: newRefreshToken,
    });
  } catch (error) {
    return unauthorizedResponse(res, error.message || "Invalid refresh token");
  }
};

/**
 * Logout user
 */
export const logout = async (req, res, next) => {
  try {
    // Clear cookies
    res.clearCookie("accessToken");
    res.clearCookie("refreshToken");

    return successResponse(res, "Logout successful");
  } catch (error) {
    next(error);
  }
};

/**
 * Get current user profile
 */
export const getProfile = async (req, res, next) => {
  try {
    const customer = await Customer.findById(req.user.id);

    if (!customer) {
      return errorResponse(res, "User not found", 404);
    }

    // Remove password from response
    const { password: _, ...customerWithoutPassword } = customer;

    return successResponse(res, "Profile retrieved successfully", {
      user: customerWithoutPassword,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Verify token endpoint
 */
export const verifyToken = async (req, res, next) => {
  try {
    // If middleware passed, token is valid
    return successResponse(res, "Token is valid", {
      user: req.user,
    });
  } catch (error) {
    next(error);
  }
};
