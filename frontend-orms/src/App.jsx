import { useState } from "react";
import axios from "axios";
import "./App.css";

// 1. Create Axios instance with credentials (cookies) enabled
const api = axios.create({
  baseURL: "http://localhost:3000/api",
  withCredentials: true, // Crucial for httpOnly cookies
});

function App() {
  const [user, setUser] = useState(null); // Stores logged-in user data
  const [view, setView] = useState("login"); // 'login' | 'register' | 'dashboard'
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Data States
  const [validationData, setValidationData] = useState(null);

  // Form States
  const [formData, setFormData] = useState({
    username: "",
    email: "",
    password: "",
    first_name: "",
    last_name: "",
    full_name: "",
    phone_number: "",
  });

  const [orderForm, setOrderForm] = useState({
    productId: "",
    quantity: 1,
    price: 0,
    address: "123 Main St",
  });

  // Handle input changes
  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleOrderChange = (e) => {
    setOrderForm({ ...orderForm, [e.target.name]: e.target.value });
  };

  // --- ACTIONS ---

  const handleRegister = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    try {
      const res = await api.post("/auth/register", formData);
      setSuccess("Registration successful! You are now logged in.");
      setUser(res.data.data.user);
      setView("dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "Registration failed");
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    try {
      const res = await api.post("/auth/login", {
        email: formData.email,
        password: formData.password,
      });
      setSuccess("Login successful!");
      setUser(res.data.data.user);
      setView("dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "Login failed");
    }
  };

  const handleLogout = async () => {
    try {
      await api.post("/auth/logout");
      setUser(null);
      setView("login");
      setValidationData(null);
      setSuccess("Logged out successfully");
    } catch (err) {
      console.error(err);
    }
  };

  const createOrder = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    try {
      // NOTE: In a real app, you'd pick products from a list.
      // Here we manually input ID for testing.
      const payload = {
        customerId: user._id,
        items: [
          {
            productId: orderForm.productId, // Must be a valid MongoDB ObjectId
            name: "Test Product",
            quantity: parseInt(orderForm.quantity),
            price: parseFloat(orderForm.price),
          },
        ],
        totalAmount: parseInt(orderForm.quantity) * parseFloat(orderForm.price),
        shippingAddress: {
          street: orderForm.address,
          city: "Test City",
          zip: "12345",
        },
      };

      await api.post("/orders", payload);
      setSuccess("Order placed successfully!");
      // Auto-validate to show the new order
      validateData();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to create order. (Did you use a valid Product ID?)"
      );
    }
  };

  const validateData = async () => {
    setError("");
    try {
      // Fetch Profile
      const profileRes = await api.get("/auth/profile");
      // Fetch Orders
      const ordersRes = await api.get("/orders");

      setValidationData({
        user: profileRes.data.data.user,
        orders: ordersRes.data.data.orders,
      });
    } catch (err) {
      setError("Validation failed: " + err.message);
    }
  };

  // --- RENDER HELPERS ---

  if (view === "dashboard" && user) {
    return (
      <div className="container">
        <header className="header">
          <h1>Retail Dashboard</h1>
          <div className="user-info">
            <span>
              Welcome, <strong>{user.full_name || user.username}</strong>
            </span>
            <button onClick={handleLogout} className="btn-secondary">
              Logout
            </button>
          </div>
        </header>

        {error && <div className="alert error">{error}</div>}
        {success && <div className="alert success">{success}</div>}

        <div className="dashboard-grid">
          {/* Section 1: Create Order */}
          <div className="card">
            <h2>Place New Order</h2>
            <form onSubmit={createOrder} className="form-stack">
              <label>Product ID (From MongoDB):</label>
              <input
                name="productId"
                placeholder="Paste a Product ObjectId here"
                value={orderForm.productId}
                onChange={handleOrderChange}
                required
              />
              <div className="row">
                <input
                  name="quantity"
                  type="number"
                  placeholder="Qty"
                  value={orderForm.quantity}
                  onChange={handleOrderChange}
                />
                <input
                  name="price"
                  type="number"
                  placeholder="Price"
                  value={orderForm.price}
                  onChange={handleOrderChange}
                />
              </div>
              <input
                name="address"
                placeholder="Shipping Address"
                value={orderForm.address}
                onChange={handleOrderChange}
              />
              <button type="submit" className="btn-primary">
                Submit Order
              </button>
            </form>
          </div>

          {/* Section 2: Actions */}
          <div className="card">
            <h2>Actions</h2>
            <p>Check the database connectivity and retrieve all your data.</p>
            <button onClick={validateData} className="btn-accent large-btn">
              Validate! (Fetch All Data)
            </button>
          </div>
        </div>

        {/* Section 3: Validation Display */}
        {validationData && (
          <div className="card full-width">
            <h2>System Validation Data</h2>
            <div className="json-viewer">
              <div className="col">
                <h3>Current User Profile</h3>
                <pre>{JSON.stringify(validationData.user, null, 2)}</pre>
              </div>
              <div className="col">
                <h3>Your Orders ({validationData.orders.length})</h3>
                <pre>{JSON.stringify(validationData.orders, null, 2)}</pre>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // --- LOGIN / REGISTER VIEW ---

  return (
    <div className="container centered">
      <div className="auth-card">
        <h1>Retail System</h1>
        <div className="tabs">
          <button
            className={view === "login" ? "active" : ""}
            onClick={() => setView("login")}
          >
            Login
          </button>
          <button
            className={view === "register" ? "active" : ""}
            onClick={() => setView("register")}
          >
            Register
          </button>
        </div>

        {error && <div className="alert error">{error}</div>}
        {success && <div className="alert success">{success}</div>}

        {view === "login" ? (
          <form onSubmit={handleLogin} className="form-stack">
            <input
              name="email"
              placeholder="Email"
              onChange={handleInputChange}
            />
            <input
              name="password"
              type="password"
              placeholder="Password"
              onChange={handleInputChange}
            />
            <button type="submit" className="btn-primary">
              Login
            </button>
          </form>
        ) : (
          <form onSubmit={handleRegister} className="form-stack">
            <input
              name="username"
              placeholder="Username"
              onChange={handleInputChange}
            />
            <input
              name="email"
              placeholder="Email"
              onChange={handleInputChange}
            />
            <input
              name="password"
              type="password"
              placeholder="Password"
              onChange={handleInputChange}
            />
            <div className="row">
              <input
                name="first_name"
                placeholder="First Name"
                onChange={handleInputChange}
              />
              <input
                name="last_name"
                placeholder="Last Name"
                onChange={handleInputChange}
              />
            </div>
            <input
              name="full_name"
              placeholder="Full Name"
              onChange={handleInputChange}
            />
            <input
              name="phone_number"
              placeholder="Phone Number"
              onChange={handleInputChange}
            />
            <button type="submit" className="btn-primary">
              Register
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

export default App;
