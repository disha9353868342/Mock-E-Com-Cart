import React, { useState, useEffect } from 'react';
import './index.css';

function App() {
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState([]);
  const [total, setTotal] = useState(0);
  const [showCheckout, setShowCheckout] = useState(false);
  const [receipt, setReceipt] = useState(null);
  const [user, setUser] = useState({ name: '', email: '' });

  useEffect(() => {
    fetch("http://localhost:5000/api/products")
      .then(res => res.json())
      .then(data => setProducts(data));
  }, []);

  const fetchCart = async () => {
    const res = await fetch("http://localhost:5000/api/cart");
    const data = await res.json();
    setCart(data.cart);
    setTotal(data.total);
  };

  const addToCart = async (id) => {
    await fetch("http://localhost:5000/api/cart", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productId: id, qty: 1 })
    });
    fetchCart();
  };

  const removeFromCart = async (id) => {
    await fetch(`http://localhost:5000/api/cart/${id}`, { method: "DELETE" });
    fetchCart();
  };

  const handleCheckout = async () => {
    const res = await fetch("http://localhost:5000/api/checkout", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ cartItems: cart })
    });
    const data = await res.json();
    setReceipt(data);
    setShowCheckout(false);
    fetchCart();
  };

  return (
    <div className="container">
      <h1>🛒 Mock E-Com Cart</h1>
      <div className="grid">
        {products.map((p) => (
          <div key={p.id} className="card">
            <h3>{p.name}</h3>
            <p>₹{p.price}</p>
            <button onClick={() => addToCart(p.id)}>Add to Cart</button>
          </div>
        ))}
      </div>

      <div className="cart">
        <h2>🛍️ Your Cart</h2>
        {cart.length === 0 ? (
          <p>No items yet</p>
        ) : (
          cart.map((item) => (
            <div key={item.id} className="cart-item">
              <span>{item.name} x {item.qty}</span>
              <span>₹{item.price * item.qty}</span>
              <button onClick={() => removeFromCart(item.id)}>Remove</button>
            </div>
          ))
        )}
        <h3>Total: ₹{total}</h3>
        {cart.length > 0 && (
          <button onClick={() => setShowCheckout(true)}>Checkout</button>
        )}
      </div>

      {showCheckout && (
        <div className="checkout">
          <h2>Checkout</h2>
          <input type="text" placeholder="Name"
            value={user.name}
            onChange={(e) => setUser({ ...user, name: e.target.value })}
          />
          <input type="email" placeholder="Email"
            value={user.email}
            onChange={(e) => setUser({ ...user, email: e.target.value })}
          />
          <button onClick={handleCheckout}>Confirm Order</button>
        </div>
      )}

      {receipt && (
        <div className="receipt">
          <h2>🧾 Receipt</h2>
          <p>Total: ₹{receipt.total}</p>
          <p>Date: {new Date(receipt.timestamp).toLocaleString()}</p>
        </div>
      )}
    </div>
  );
}

export default App;
