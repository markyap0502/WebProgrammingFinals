/**
 * Email validation
 */
export const isValidEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

/**
 * Username validation (alphanumeric, underscore, 3-20 chars)
 */
export const isValidUsername = (username) => {
  const usernameRegex = /^[a-zA-Z0-9_]{3,20}$/;
  return usernameRegex.test(username);
};

/**
 * Password validation (min 8 chars, at least 1 uppercase, 1 lowercase, 1 number)
 */
export const isValidPassword = (password) => {
  const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/;
  return passwordRegex.test(password);
};

/**
 * Validate registration data
 */
export const validateRegistration = (data) => {
  const errors = [];

  // Existing checks (Re-included for data integrity)
  if (!data.username) {
    errors.push("Username is required");
  } else if (!isValidUsername(data.username)) {
    errors.push(
      "Username must be 3-20 characters and contain only letters, numbers, and underscores"
    );
  }

  if (!data.email) {
    errors.push("Email is required");
  } else if (!isValidEmail(data.email)) {
    errors.push("Invalid email format");
  }

  if (!data.password) {
    errors.push("Password is required");
  } else if (!isValidPassword(data.password)) {
    errors.push(
      "Password must be at least 8 characters with 1 uppercase, 1 lowercase, and 1 number"
    );
  }

  if (!data.first_name || data.first_name.trim() === "") {
    errors.push("First name is required");
  }

  if (!data.last_name || data.last_name.trim() === "") {
    errors.push("Last name is required");
  }

  // New checks for full_name
  if (!data.full_name || data.full_name.trim() === "") {
    errors.push("Full Name is required");
  }

  // New check for phone_number (basic check)
  if (!data.phone_number || data.phone_number.trim() === "") {
    errors.push("Phone Number is required");
  } else if (data.phone_number.length < 7) {
    errors.push("Phone Number appears too short");
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
};

/**
 * Validate login data (Updated to use email)
 */
export const validateLogin = (data) => {
  const errors = [];

  // Now login uses email instead of username
  if (!data.email || data.email.trim() === "") {
    errors.push("Email is required");
  }

  if (!data.password || data.password.trim() === "") {
    errors.push("Password is required");
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
};

/**
 * Validate customer update data (Updated for new optional fields)
 */
export const validateCustomerUpdate = (data) => {
  const errors = [];

  if (data.username !== undefined && !isValidUsername(data.username)) {
    errors.push("Invalid username format");
  }

  if (data.email !== undefined && !isValidEmail(data.email)) {
    errors.push("Invalid email format");
  }

  if (data.password !== undefined && !isValidPassword(data.password)) {
    errors.push("Invalid password format");
  }

  // Add new optional update fields
  if (data.full_name !== undefined && data.full_name.trim() === "") {
    errors.push("Full Name cannot be empty");
  }

  if (
    data.phone_number !== undefined &&
    data.phone_number.trim() !== "" &&
    data.phone_number.length < 7
  ) {
    errors.push("Phone Number appears too short");
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
};

export default {
  isValidEmail,
  isValidUsername,
  isValidPassword,
  validateRegistration,
  validateLogin,
  validateCustomerUpdate,
};
