

import { useState } from "react";
import { BrowserRouter, Routes, Route, NavLink, Outlet, useNavigate } from "react-router-dom";
import {
  LayoutDashboard, Package, ShoppingCart, Users,
  BarChart3, Settings, Search, Bell, Boxes,
  IndianRupee, AlertTriangle, ArrowUpRight
} from "lucide-react";


import "./App.css";

const products = [
  { name: "Wireless Headphones", sku: "WH-001", stock: 42, price: "₹2,499" },
  { name: "Smart Watch", sku: "SW-002", stock: 8, price: "₹3,999" },
  { name: "Bluetooth Speaker", sku: "BS-003", stock: 0, price: "₹1,899" },
  { name: "Mechanical Keyboard", sku: "MK-004", stock: 26, price: "₹4,499" }
];



const customers = [
  { name: "Aarav Sharma", email: "aarav@example.com", orders: 8, spent: "₹18,500" },
  { name: "Priya Reddy", email: "priya@example.com", orders: 5, spent: "₹12,999" },
  { name: "Rahul Mehta", email: "rahul@example.com", orders: 3, spent: "₹7,450" }
];
function getSavedOrders() {
  try {
    const saved = JSON.parse(
      localStorage.getItem("stockflowOrders") || "[]"
    );

    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}
function Layout() {
  return (
    <div className="app">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon"><Boxes size={23} /></div>
          <span>Stock<span className="brand-light">Flow</span></span>
        </div>

        <p className="nav-label">MAIN MENU</p>
        <nav>
          <NavLink to="/" end className={({isActive}) => `nav-item ${isActive ? "active" : ""}`}>
            <LayoutDashboard size={19} /> Dashboard
          </NavLink>
          <NavLink to="/products" className={({isActive}) => `nav-item ${isActive ? "active" : ""}`}>
            <Package size={19} /> Products
          </NavLink>
          <NavLink to="/orders" className={({isActive}) => `nav-item ${isActive ? "active" : ""}`}>
            <ShoppingCart size={19} /> Orders
          </NavLink>
          <NavLink to="/customers" className={({isActive}) => `nav-item ${isActive ? "active" : ""}`}>
            <Users size={19} /> Customers
          </NavLink>
          <NavLink to="/reports" className={({isActive}) => `nav-item ${isActive ? "active" : ""}`}>
            <BarChart3 size={19} /> Reports
          </NavLink>
        </nav>

        <div className="sidebar-bottom">
          <NavLink to="/settings" className={({isActive}) => `nav-item ${isActive ? "active" : ""}`}>
            <Settings size={19} /> Settings
          </NavLink>
          <div className="profile">
            <div className="avatar">AD</div>
            <div><strong>Admin User</strong><small>Administrator</small></div>
          </div>
        </div>
      </aside>

      <main className="main">
        <header className="topbar">
          <div className="breadcrumb">
            StockFlow / <strong>Management</strong>
          </div>
          <div className="top-actions">
            <div className="search-box">
              <Search size={17} />
              <input placeholder="Search anything..." />
            </div>
            <button className="icon-button"><Bell size={19} /></button>
            <div className="top-avatar">AD</div>
          </div>
        </header>

        <Outlet />
      </main>
    </div>
  );
}

function PageHeading({ title, subtitle }) {
  return (
    <div className="page-heading">
      <div>
        <p className="eyebrow">STOCKFLOW MANAGEMENT</p>
        <h1>{title}</h1>
        <p className="subtitle">{subtitle}</p>
      </div>
    </div>
  );
}

function DataTable({ headers, rows }) {
  return (
    <section className="panel">
      <div className="table-wrap">
        <table>
          <thead>
            <tr>{headers.map(h => <th key={h}>{h}</th>)}</tr>
          </thead>
          <tbody>
            {rows.map((row, i) => (
              <tr key={i}>
                {row.map((cell, j) => <td key={j}>{cell}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}




function Dashboard() {
  const [orders] = useState(getSavedOrders);

  const totalRevenue = orders.reduce(
    (sum, order) => sum + Number(order.amount || 0),
    0
  );

  const totalOrders = orders.length;
  const totalProducts = products.length;

  const lowStockItems = products.filter(
    p => p.stock < 10
  ).length;

  const monthlySales = Array.from({ length: 6 }, (_, i) => {
    const date = new Date();
    date.setDate(1);
    date.setMonth(date.getMonth() - (5 - i));

    const sales = orders.reduce((sum, order) => {
      const parts = (order.date || "").split("/");
      if (parts.length !== 3) return sum;

      const orderDate = new Date(
        Number(parts[2]),
        Number(parts[1]) - 1,
        Number(parts[0])
      );

      if (
        orderDate.getMonth() === date.getMonth() &&
        orderDate.getFullYear() === date.getFullYear()
      ) {
        return sum + Number(order.amount || 0);
      }

      return sum;
    }, 0);

    return {
      month: date.toLocaleString("en-IN", { month: "short" }),
      sales
    };
  });

  const maxSales = Math.max(
    ...monthlySales.map(item => item.sales),
    1
  );
  const productPerformance = products.map(product => {
  let unitsSold = 0;
  let revenue = 0;

  orders.forEach(order => {
    (order.products || []).forEach(item => {
      if (item.sku === product.sku) {
        const quantity = Number(item.quantity || 0);
        const price = Number(
          String(item.price || 0).replace(/[₹,]/g, "")
        );

        unitsSold += quantity;
        revenue += price * quantity;
      }
    });
  });

  return { ...product, unitsSold, revenue };
});

const bestSelling = [...productPerformance]
  .filter(item => item.unitsSold > 0)
  .sort((a, b) => b.unitsSold - a.unitsSold)
  .slice(0, 5);

const slowSelling = [...productPerformance]
  .sort((a, b) => a.unitsSold - b.unitsSold)
  .slice(0, 5);

  return (
    <section className="content">
      <PageHeading
        title="Dashboard"
        subtitle="Here's what's happening with your store today."
      />

      <div className="stats-grid">
        <Stat
          title="Total Revenue"
          value={`₹${totalRevenue.toLocaleString("en-IN")}`}
          icon={<IndianRupee />}
        />
        <Stat
          title="Total Orders"
          value={totalOrders}
          icon={<ShoppingCart />}
        />
        <Stat
          title="Total Products"
          value={totalProducts}
          icon={<Package />}
        />
        <Stat
          title="Low Stock Items"
          value={lowStockItems}
          icon={<AlertTriangle />}
        />
      </div>

      <div className="panel sales-panel">
        <div className="panel-heading">
          <div>
            <h3>Monthly Sales</h3>
            <p>Revenue generated over the last 6 months</p>
          </div>
        </div>

        <div className="sales-chart">
          {monthlySales.map(item => (
            <div className="sales-column" key={item.month}>
              <span className="sales-value">
                ₹{item.sales.toLocaleString("en-IN")}
              </span>

              <div className="sales-bar-wrapper">
                <div
                  className="sales-bar"
                  style={{
                    height: `${Math.max(
                      (item.sales / maxSales) * 100,
                      3
                    )}%`
                  }}
                />
              </div>

              <span className="sales-month">{item.month}</span>
            </div>
          ))}
        </div>
      </div>

<div className="product-insights">

  <div className="panel insight-panel">
    <div className="panel-heading">
      <div>
        <h3>Best Selling Products</h3>
        <p>Your top products by units sold</p>
      </div>
    </div>

    {bestSelling.length === 0 ? (
      <p className="empty-insight">No sales recorded yet.</p>
    ) : (
      bestSelling.map((item, index) => (
        <div className="insight-row" key={item.sku}>
          <span className="insight-rank">{index + 1}</span>
          <div className="insight-info">
            <strong>{item.name}</strong>
            <span>{item.unitsSold} units sold</span>
          </div>
          <strong className="insight-revenue">
            ₹{item.revenue.toLocaleString("en-IN")}
          </strong>
        </div>
      ))
    )}
  </div>

  <div className="panel insight-panel">
    <div className="panel-heading">
      <div>
        <h3>Slow Moving Products</h3>
        <p>Products with the lowest sales</p>
      </div>
    </div>

    {slowSelling.map((item, index) => (
      <div className="insight-row" key={item.sku}>
        <span className="insight-rank">{index + 1}</span>
        <div className="insight-info">
          <strong>{item.name}</strong>
          <span>{item.unitsSold} units sold</span>
        </div>
        <strong className="insight-revenue">
          ₹{item.revenue.toLocaleString("en-IN")}
        </strong>
      </div>
    ))}
  </div>

</div>

      <div className="panel">
        <div className="panel-heading">
          <div>
            <h3>Inventory Overview</h3>
            <p>Monitor your product stock levels</p>
          </div>

          <NavLink className="text-button" to="/products">
            View products <ArrowUpRight size={15} />
          </NavLink>
        </div>

        <DataTable
          headers={["PRODUCT", "SKU", "STOCK", "PRICE", "STATUS"]}
          rows={products.map(p => [
            <strong>{p.name}</strong>,
            p.sku,
            `${p.stock} units`,
            p.price,
            <span className={`status ${
              p.stock === 0
                ? "out-of-stock"
                : p.stock < 10
                  ? "low-stock"
                  : "in-stock"
            }`}>
              {p.stock === 0
                ? "Out of Stock"
                : p.stock < 10
                  ? "Low Stock"
                  : "In Stock"}
            </span>
          ])}
        />
      </div>

      <div className="panel">
        <div className="panel-heading">
          <div>
            <h3>Recent Orders</h3>
            <p>Latest orders from your store</p>
          </div>

          <NavLink className="text-button" to="/orders">
            View orders <ArrowUpRight size={15} />
          </NavLink>
        </div>

        <DataTable
          headers={["ORDER ID", "CUSTOMER", "DATE", "AMOUNT", "STATUS"]}
          rows={orders.map(o => [
            <strong>{o.id}</strong>,
            o.customer,
            o.date,
            typeof o.amount === "number"
              ? `₹${o.amount.toLocaleString("en-IN")}`
              : o.amount,
            <span className={`status ${(o.status || "pending").toLowerCase()}`}>
              {o.status || "Pending"}
            </span>
          ])}
        />
      </div>
    </section>
  );
}



function Stat({ title, value, icon }) {
  return (
    <div className="stat-card">
      <div className="stat-top">
        <span>{title}</span>
        <div className="stat-icon purple">{icon}</div>
      </div>
      <h2>{value}</h2>
      <p className="trend positive">Overview</p>
    </div>
  );
}


function Products() {
  const [productList, setProductList] = useState(products);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    sku: "",
    stock: "",
    price: ""
  });

  function handleSubmit(e) {
    e.preventDefault();

    const newProduct = {
      name: formData.name,
      sku: formData.sku,
      stock: Number(formData.stock),
      price: `₹${Number(formData.price).toLocaleString("en-IN")}`
    };

    setProductList([...productList, newProduct]);
    setFormData({ name: "", sku: "", stock: "", price: "" });
    setShowForm(false);
  }

  return (
    <section className="content">
      <div className="page-heading">
        <div>
          <p className="eyebrow">STOCKFLOW MANAGEMENT</p>
          <h1>Products</h1>
          <p className="subtitle">Manage your store inventory and product details.</p>
        </div>
        <button className="primary-button" onClick={() => setShowForm(true)}>
          + Add Product
        </button>
      </div>

      <DataTable
        headers={["PRODUCT", "SKU", "STOCK", "PRICE", "STATUS"]}
        rows={productList.map(p => [
          <strong>{p.name}</strong>,
          p.sku,
          `${p.stock} units`,
          p.price,
          <span className={`status ${p.stock === 0 ? "out-of-stock" : p.stock < 10 ? "low-stock" : "in-stock"}`}>
            {p.stock === 0 ? "Out of Stock" : p.stock < 10 ? "Low Stock" : "In Stock"}
          </span>
        ])}
      />

      {showForm && (
        <div className="modal-overlay">
          <div className="product-modal">
            <div className="modal-heading">
              <div>
                <h2>Add New Product</h2>
                <p>Enter the product details below.</p>
              </div>
              <button className="close-button" onClick={() => setShowForm(false)}>×</button>
            </div>

            <form onSubmit={handleSubmit}>
              <label>Product Name</label>
              <input
                required
                placeholder="e.g. Wireless Headphones"
                value={formData.name}
                onChange={e => setFormData({...formData, name: e.target.value})}
              />

              <label>SKU</label>
              <input
                required
                placeholder="e.g. WH-005"
                value={formData.sku}
                onChange={e => setFormData({...formData, sku: e.target.value})}
              />

              <div className="form-row">
                <div>
                  <label>Stock Quantity</label>
                  <input
                    required
                    type="number"
                    min="0"
                    placeholder="0"
                    value={formData.stock}
                    onChange={e => setFormData({...formData, stock: e.target.value})}
                  />
                </div>
                <div>
                  <label>Price (₹)</label>
                  <input
                    required
                    type="number"
                    min="0.01"
                    step="0.01"
                    placeholder="0.00"
                    value={formData.price}
                    onChange={e => setFormData({...formData, price: e.target.value})}
                  />
                </div>
              </div>

              <div className="modal-actions">
                <button type="button" className="cancel-button" onClick={() => setShowForm(false)}>
                  Cancel
                </button>
                <button type="submit" className="primary-button">
                  Save Product
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}


function Orders() {
  const [orders] = useState(getSavedOrders);

  return (
    <section className="content">
      <PageHeading
        title="Orders"
        subtitle="Track and manage customer orders."
      />

      {orders.length === 0 ? (
        <p className="empty-orders">
          No customer orders yet.
        </p>
      ) : (
        <DataTable
          headers={["ORDER ID", "CUSTOMER", "DATE", "AMOUNT", "STATUS"]}
          rows={orders.map(o => [
            <strong>{o.id}</strong>,
            o.customer,
            o.date,
            `₹${Number(o.amount).toLocaleString("en-IN")}`,
            <span className={`status ${o.status.toLowerCase()}`}>
              {o.status}
            </span>
          ])}
        />
      )}
    </section>
  );
}


function Customers() {
  const orders = getSavedOrders();

  const customerMap = {};

  orders.forEach(order => {
    const email = (order.email || "").trim().toLowerCase();

    if (!email) return;

    if (!customerMap[email]) {
      customerMap[email] = {
        name: order.customer || "Unknown",
        email: order.email,
        phone: order.phone || "Not provided",
        address: order.address || "",
        city: order.city || "",
        pincode: order.pincode || "",
        totalOrders: 0,
        totalSpent: 0
      };
    }

    customerMap[email].totalOrders += 1;
    customerMap[email].totalSpent += Number(order.amount || 0);

    // Keep the latest available customer details
    customerMap[email].name = order.customer || customerMap[email].name;
    customerMap[email].phone = order.phone || customerMap[email].phone;
    customerMap[email].address = order.address || customerMap[email].address;
    customerMap[email].city = order.city || customerMap[email].city;
    customerMap[email].pincode = order.pincode || customerMap[email].pincode;
  });

  const customerList = Object.values(customerMap);

  return (
    <section className="content">
      <PageHeading
        title="Customers"
        subtitle="View your customers and their purchase history."
      />

      <div className="stats-grid">
        <Stat
          title="Total Customers"
          value={customerList.length}
          icon={<Users />}
        />

        <Stat
          title="Total Orders"
          value={orders.length}
          icon={<ShoppingCart />}
        />

        <Stat
          title="Customer Revenue"
          value={`₹${customerList.reduce(
            (sum, c) => sum + c.totalSpent, 0
          ).toLocaleString("en-IN")}`}
          icon={<IndianRupee />}
        />
      </div>

      <div className="panel">
        <div className="panel-heading">
          <div>
            <h3>Customer Details</h3>
            <p>Customer information and purchase history</p>
          </div>
        </div>

        {customerList.length === 0 ? (
          <p className="empty-insight">
            No customers yet. Customers will appear here after checkout.
          </p>
        ) : (
          <DataTable
            headers={[
              "CUSTOMER",
              "EMAIL",
              "PHONE",
              "TOTAL ORDERS",
              "TOTAL SPENT",
              "ADDRESS"
            ]}
            rows={customerList.map(c => [
              <strong>{c.name}</strong>,
              c.email,
              c.phone,
              c.totalOrders,
              `₹${c.totalSpent.toLocaleString("en-IN")}`,
              [c.address, c.city, c.pincode].filter(Boolean).join(", ") || "Not provided"
            ])}
          />
        )}
      </div>
    </section>
  );
}



function Reports() {
  const orders = getSavedOrders();

  const totalRevenue = orders.reduce(
    (sum, order) => sum + Number(order.amount || 0),
    0
  );

  const totalOrders = orders.length;

  const averageOrderValue = totalOrders
    ? totalRevenue / totalOrders
    : 0;

  const customerCount = new Set(
    orders.map(order => order.email?.toLowerCase()).filter(Boolean)
  ).size;

  const productSales = {};

  orders.forEach(order => {
    (order.products || []).forEach(item => {
      const sku = item.sku;

      if (!productSales[sku]) {
        productSales[sku] = {
          name: item.name,
          units: 0,
          revenue: 0
        };
      }

      const quantity = Number(item.quantity || 0);
      const price = Number(
        String(item.price || 0).replace(/[₹,]/g, "")
      );

      productSales[sku].units += quantity;
      productSales[sku].revenue += price * quantity;
    });
  });

  const bestProducts = Object.values(productSales)
    .sort((a, b) => b.units - a.units)
    .slice(0, 5);

  return (
    <section className="content">
      <PageHeading
        title="Reports & Analytics"
        subtitle="Get an overview of your store performance."
      />

      <div className="stats-grid">
        <Stat
          title="Total Revenue"
          value={`₹${totalRevenue.toLocaleString("en-IN")}`}
          icon={<IndianRupee />}
        />

        <Stat
          title="Total Orders"
          value={totalOrders}
          icon={<ShoppingCart />}
        />

        <Stat
          title="Average Order Value"
          value={`₹${Math.round(averageOrderValue).toLocaleString("en-IN")}`}
          icon={<BarChart3 />}
        />

        <Stat
          title="Customers"
          value={customerCount}
          icon={<Users />}
        />
      </div>

      <div className="panel">
        <div className="panel-heading">
          <div>
            <h3>Best Selling Products</h3>
            <p>Top products based on actual units sold</p>
          </div>
        </div>

        {bestProducts.length === 0 ? (
          <p className="empty-insight">
            No product sales recorded yet.
          </p>
        ) : (
          bestProducts.map((item, index) => (
            <div className="insight-row" key={item.name}>
              <span className="insight-rank">{index + 1}</span>

              <div className="insight-info">
                <strong>{item.name}</strong>
                <span>{item.units} units sold</span>
              </div>

              <strong className="insight-revenue">
                ₹{item.revenue.toLocaleString("en-IN")}
              </strong>
            </div>
          ))
        )}
      </div>
    </section>
  );
}



function SettingsPage() {
  return (
    <section className="content">
      <PageHeading title="Settings" subtitle="Manage your StockFlow preferences." />
      <div className="panel panel-heading">
        <div><h3>Account Settings</h3><p>Profile and application settings will be added here.</p></div>
      </div>
    </section>
  );
}



function CustomerShop({ cart, setCart }) {
  const navigate = useNavigate();

  const [addedSku, setAddedSku] = useState("");

  function addToCart(product) {
  console.log("Adding product:", product);

  setCart(prev => {
    const existing = prev.find(item => item.sku === product.sku);

    if (existing) {
      return prev.map(item =>
        item.sku === product.sku
          ? { ...item, quantity: item.quantity + 1 }
          : item
      );
    }

    return [...prev, { ...product, quantity: 1 }];
  });

  setAddedSku(product.sku);
}

  function removeFromCart(sku) {
    setCart(prev => prev.filter(item => item.sku !== sku));
  }

  function changeQuantity(sku, amount) {
    setCart(prev =>
      prev.map(item =>
        item.sku === sku
          ? { ...item, quantity: Math.max(1, item.quantity + amount) }
          : item
      )
    );
  }

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  const total = cart.reduce((sum, item) => {
    const price = Number(item.price.replace(/[₹,]/g, ""));
    return sum + price * item.quantity;
  }, 0);

  return (
    <div className="shop-page">
      <header className="shop-header">
        <h2>Stock<span>Flow</span></h2>

        <nav>
          <a href="/shop">Home</a>
          <a href="#products">Products</a>
          <a href="/login">Login</a>

          <button
  className="cart-button"
  onClick={() => navigate("/cart")}
>
  🛒 Cart ({cart.reduce((sum, item) => sum + item.quantity, 0)})
</button>
        </nav>
      </header>

      <section className="shop-hero">
        <p>WELCOME TO STOCKFLOW</p>
        <h1>Everything you need,<br />all in one place.</h1>
        <p>Discover quality products at great prices.</p>
        <a href="#products" className="shop-cta">
          Explore Products
        </a>
      </section>

      <section className="shop-products" id="products">
        <div className="shop-section-heading">
          <div>
            <p>OUR COLLECTION</p>
            <h2>Explore Products</h2>
          </div>
          <span>{products.length} Products</span>
        </div>

        <div className="product-grid">
          {products.map(product => (
            <div className="shop-product-card" key={product.sku}>
              <div className="product-placeholder">
                <Package size={48} />
              </div>

              <div className="shop-product-info">
                <span className="product-sku">{product.sku}</span>
                <h3>{product.name}</h3>

                <div className="shop-product-bottom">
                  <strong>{product.price}</strong>

                  <button
                    disabled={product.stock <= 0}
                    onClick={() => addToCart(product)}
                  >
                    {product.stock <= 0
                      ? "Out of Stock"
                      : addedSku === product.sku
                        ? "Added ✓"
                        : "Add to Cart"}
                  </button>
                </div>

                <small>{product.stock} available</small>
              </div>
            </div>
          ))}
        </div>
      </section>

      

      <footer className="shop-footer">
        © 2026 StockFlow. All rights reserved.
      </footer>
    </div>
  );
}

function CartPage({ cart, setCart }) {
  const navigate = useNavigate();
  function changeQuantity(sku, amount) {
    setCart(prev =>
      prev.map(item =>
        item.sku === sku
          ? { ...item, quantity: Math.max(1, item.quantity + amount) }
          : item
      )
    );
  }

  function removeItem(sku) {
    setCart(prev => prev.filter(item => item.sku !== sku));
  }

  const total = cart.reduce((sum, item) => {
    return sum + Number(item.price.replace(/[₹,]/g, "")) * item.quantity;
  }, 0);

  return (
    <div className="shop-page">
      <header className="shop-header">
        <h2>Stock<span>Flow</span></h2>
        <nav>
          <a href="/shop">Continue Shopping</a>
        </nav>
      </header>

      <section className="cart-page">
        <h1>Shopping Cart</h1>

        {cart.length === 0 ? (
          <>
            <p>Your cart is empty.</p>
            <a href="/shop">Explore Products</a>
          </>
        ) : (
          <>
            {cart.map(item => (
              <div className="cart-page-item" key={item.sku}>
                <div>
                  <h3>{item.name}</h3>
                  <p>{item.price}</p>
                </div>

                <div className="quantity-controls">
                  <button onClick={() => changeQuantity(item.sku, -1)}>−</button>
                  <span>{item.quantity}</span>
                  <button onClick={() => changeQuantity(item.sku, 1)}>+</button>
                </div>

                <button onClick={() => removeItem(item.sku)}>
                  Remove
                </button>
              </div>
            ))}

            <h2>Total: ₹{total.toLocaleString("en-IN")}</h2>
            <button
  className="checkout-button"
  onClick={() => navigate("/checkout")}
>
  Proceed to Checkout →
</button>
          </>
        )}
      </section>
    </div>
  );
}


function CheckoutPage({ cart }) {
  const navigate = useNavigate();

  const total = cart.reduce((sum, item) => {
    return sum + Number(item.price.replace(/[₹,]/g, "")) * item.quantity;
  }, 0);

  return (
    <div className="checkout-wrapper">

      <header className="checkout-header">
        <h2>Stock<span>Flow</span></h2>
        <button onClick={() => navigate("/cart")}>
          ← Back to Cart
        </button>
      </header>

      <main className="checkout-container">

        <div className="checkout-heading">
          <span>SECURE CHECKOUT</span>
          <h1>Complete Your Order</h1>
          <p>Just a few details before your products reach you.</p>
        </div>

        {cart.length === 0 ? (
          <div className="empty-checkout">
            <h2>Your cart is empty</h2>
            <button onClick={() => navigate("/shop")}>
              Explore Products
            </button>
          </div>
        ) : (
          <div className="checkout-grid">

            <div className="delivery-card">
              <div className="checkout-card-heading">
                <div className="checkout-icon">01</div>
                <div>
                  <h2>Delivery Details</h2>
                  <p>Enter your shipping information</p>
                </div>
              </div>

              <form onSubmit={(e) => {
  e.preventDefault();

  const newOrder = {
    id: "#ORD-" + Date.now(),
    customer: e.target.elements[0].value,
    email: e.target.elements[1].value,
    phone: e.target.elements[2].value,
    address: e.target.elements[3].value,
    city: e.target.elements[4].value,
    pincode: e.target.elements[5].value,
    date: new Date().toLocaleDateString("en-IN"),
    products: cart,
    amount: total,
    status: "Pending"
  };

  const existingOrders = JSON.parse(
    localStorage.getItem("stockflowOrders") || "[]"
  );

  localStorage.setItem(
    "stockflowOrders",
    JSON.stringify([...existingOrders, newOrder])
  );

  alert("Order placed successfully!");
}}>

                <div className="checkout-input-group">
                  <label>Full Name</label>
                  <input type="text" placeholder="John Doe" required />
                </div>

                <div className="checkout-input-row">
                  <div className="checkout-input-group">
                    <label>Email Address</label>
                    <input type="email" placeholder="you@example.com" required />
                  </div>

                  <div className="checkout-input-group">
                    <label>Phone Number</label>
                    <input type="tel" placeholder="Enter phone number" required />
                  </div>
                </div>

                <div className="checkout-input-group">
                  <label>Delivery Address</label>
                  <textarea placeholder="House number, street and area" required />
                </div>

                <div className="checkout-input-row">
                  <div className="checkout-input-group">
                    <label>City</label>
                    <input type="text" placeholder="Your city" required />
                  </div>

                  <div className="checkout-input-group">
                    <label>PIN Code</label>
                    <input type="text" pattern="[0-9]{6}" maxLength="6" placeholder="6-digit PIN" required />
                  </div>
                </div>

                <button type="submit" className="place-order-btn">
                  Place Order <span>→</span>
                </button>

                <p className="checkout-note">
                  Your delivery details will be used to process your order.
                </p>
              </form>
            </div>

            <aside className="order-card">
              <div className="order-card-heading">
                <h2>Order Summary</h2>
                <span>{cart.reduce((sum, item) => sum + item.quantity, 0)} Items</span>
              </div>

              <div className="order-products">
                {cart.map(item => (
                  <div className="order-product" key={item.sku}>
                    <div className="order-product-info">
                      <div className="order-product-icon">📦</div>
                      <div>
                        <h4>{item.name}</h4>
                        <p>Qty: {item.quantity}</p>
                      </div>
                    </div>

                    <strong>
                      ₹{(
                        Number(item.price.replace(/[₹,]/g, "")) *
                        item.quantity
                      ).toLocaleString("en-IN")}
                    </strong>
                  </div>
                ))}
              </div>

              <div className="order-calculation">
                <div>
                  <span>Subtotal</span>
                  <strong>₹{total.toLocaleString("en-IN")}</strong>
                </div>
                <div>
                  <span>Delivery</span>
                  <strong className="free-delivery">FREE</strong>
                </div>
              </div>

              <div className="order-grand-total">
                <span>Total Amount</span>
                <strong>₹{total.toLocaleString("en-IN")}</strong>
              </div>

              <div className="order-security">
                <span>🔒</span>
                <p>Safe and secure checkout experience</p>
              </div>
            </aside>

          </div>
        )}
      </main>
    </div>
  );
}

function App() {
  const [cart, setCart] = useState([]);

  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/products" element={<Products />} />
          <Route path="/orders" element={<Orders />} />
          <Route path="/customers" element={<Customers />} />
          <Route path="/reports" element={<Reports />} />
          <Route path="/settings" element={<SettingsPage />} />
        </Route>

        <Route
          path="/shop"
          element={<CustomerShop cart={cart} setCart={setCart} />}
        />

        <Route
          path="/cart"
          element={<CartPage cart={cart} setCart={setCart} />}
        />
        <Route
  path="/checkout"
  element={<CheckoutPage cart={cart} />}
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
