import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import './Checkout.css';
import { useCart } from '../../context/CartContext';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3001';

const CheckoutComponent = () => {
  const { cartItems, cartTotal, clearCart, user, isAuthenticated } = useCart();
  const location = useLocation();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: '',
    surname: '',
    street: '',
    city: '',
    phone: '',
    email: '',
    delivery: 'asap',
    payment: 'cash',
  });
  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [dispatchMessage, setDispatchMessage] = useState('');

  const deliveryMethod = location.state?.deliveryMethod || 'Standard Delivery';
  const deliveryAddress = location.state?.deliveryAddress || '';
  const deliveryFee = Number(location.state?.deliveryFee || 0);

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: location.pathname + location.search } });
      return;
    }
  }, [isAuthenticated, location.pathname, location.search, navigate]);

  useEffect(() => {
    if (user) {
      setForm((prev) => ({
        ...prev,
        name: user.name || '',
        surname: user.surname || '',
        street: user.street || '',
        city: user.city || '',
        phone: user.phone || '',
        email: user.email || '',
      }));
    }
  }, [user]);

  useEffect(() => {
    if (deliveryAddress) {
      setForm((prev) => ({ ...prev, street: prev.street || deliveryAddress }));
    }
  }, [deliveryAddress]);

  function handleChange(e) {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  }

  async function handleOrder(e) {
    e.preventDefault();
    if (cartItems.length === 0) return;

    setIsSubmitting(true);
    setDispatchMessage('');

    try {
      const response = await fetch(`${API_BASE}/orders`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName: `${form.name} ${form.surname}`.trim(),
          customerPhone: form.phone,
          address: `${form.street}, ${form.city}`.trim(),
          deliveryAddress: `${form.street}, ${form.city}`.trim(),
          userEmail: form.email,
          items: cartItems.map((item) => ({
            name: item.name,
            price: Number(item.price),
            quantity: Number(item.qty || 1),
          })),
          totalAmount: Number((cartTotal + deliveryFee).toFixed(2)),
          deliveryMethod,
          paymentMethod: form.payment,
          notes: `Requested delivery window: ${form.delivery}`,
        }),
      });

      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(data.message || 'Unable to place your order right now.');
      }

      clearCart();
      setDispatchMessage(data.dispatchMessage || 'Your order was placed and is being processed.');
      setSubmitted(true);
    } catch (error) {
      alert(error.message || 'Unable to place your order right now.');
    } finally {
      setIsSubmitting(false);
    }
  }

  if (submitted) {
    return (
      <div className="checkout-page">
        <div className="checkout-hero">
          <h1>Checkout</h1>
          <p>Complete your order below</p>
        </div>
        <div className="checkout-success">
          <div className="success-icon"><i className="bi bi-check-circle-fill" /></div>
          <h2>Order Placed!</h2>
          <p>Thank you, <strong>{form.name}</strong>. Your order is being prepared and will arrive shortly.</p>
          <p className="text-light">{dispatchMessage}</p>
          <div className="d-flex gap-2 justify-content-center mt-3">
            <Link to="/menu" className="co-btn co-btn--gold">Browse Menu Again</Link>
            <Link to="/admin-dashboard" className="co-btn co-btn--ghost">Open Admin Dashboard</Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="checkout-page">
      <div className="checkout-hero">
        <h1>Checkout</h1>
        <p>Complete your order below</p>
      </div>

      <div className="checkout-body">
        <form className="checkout-form" onSubmit={handleOrder}>
          <div className="co-card">
            <h2 className="co-section-title">
              <span className="co-step">01</span> Personal Information
            </h2>
            <div className="co-grid">
              <div className="co-field">
                <label htmlFor="co-name">First Name</label>
                <input id="co-name" name="name" type="text" placeholder="e.g. Ahmed"
                  value={form.name} onChange={handleChange} required />
              </div>
              <div className="co-field">
                <label htmlFor="co-surname">Last Name</label>
                <input id="co-surname" name="surname" type="text" placeholder="e.g. Khan"
                  value={form.surname} onChange={handleChange} required />
              </div>
              <div className="co-field co-field--full">
                <label htmlFor="co-street">Street &amp; Number</label>
                <input id="co-street" name="street" type="text" placeholder="e.g. 22 Green Street"
                  value={form.street} onChange={handleChange} required />
              </div>
              <div className="co-field">
                <label htmlFor="co-city">City</label>
                <input id="co-city" name="city" type="text" placeholder="e.g. Karachi"
                  value={form.city} onChange={handleChange} required />
              </div>
              <div className="co-field">
                <label htmlFor="co-phone">Phone Number</label>
                <input id="co-phone" name="phone" type="tel" placeholder="+92 300 0000000"
                  value={form.phone} onChange={handleChange} required />
              </div>
              <div className="co-field co-field--full">
                <label htmlFor="co-email">Email Address</label>
                <input id="co-email" name="email" type="email" placeholder="you@example.com"
                  value={form.email} onChange={handleChange} required />
              </div>
            </div>
          </div>

          <div className="co-card">
            <h2 className="co-section-title">
              <span className="co-step">02</span> Delivery
            </h2>
            <div className="co-field co-field--full">
              <label htmlFor="co-delivery">Preferred Delivery Window</label>
              <select
                id="co-delivery"
                name="delivery"
                className="co-select"
                value={form.delivery}
                onChange={handleChange}
              >
                <option value="asap">As fast as possible</option>
                <option value="30">In 30 minutes</option>
                <option value="60">In 1 hour</option>
                <option value="scheduled">Scheduled time</option>
              </select>
            </div>
            <div className="co-field co-field--full mt-3">
              <label htmlFor="co-method">Delivery Method</label>
              <input id="co-method" className="co-select" value={deliveryMethod} readOnly />
            </div>
          </div>

          <div className="co-card">
            <h2 className="co-section-title">
              <span className="co-step">03</span> Payment Method
            </h2>
            <div className="co-payment-grid">
              {[
                { value: 'paypal', icon: 'bi-paypal', label: 'PayPal' },
                { value: 'card', icon: 'bi-credit-card-2-front', label: 'Credit Card' },
                { value: 'cash', icon: 'bi-cash-stack', label: 'Cash on Delivery' },
              ].map(({ value, icon, label }) => (
                <label
                  key={value}
                  className={`co-payment-option ${form.payment === value ? 'active' : ''}`}
                >
                  <input
                    type="radio"
                    name="payment"
                    value={value}
                    checked={form.payment === value}
                    onChange={handleChange}
                  />
                  <i className={`bi ${icon}`} />
                  <span>{label}</span>
                </label>
              ))}
            </div>
          </div>

          <button type="submit" className="co-order-btn" disabled={cartItems.length === 0 || isSubmitting}>
            {isSubmitting ? 'Placing Order...' : cartItems.length === 0 ? 'Your cart is empty' : 'Place Order →'}
          </button>
        </form>

        <aside className="order-summary">
          <div className="summary-header">
            <i className="bi bi-bag-check" /> Your Order
          </div>

          {cartItems.length === 0 ? (
            <div className="summary-empty">
              <i className="bi bi-cart-x" />
              <p>Your cart is empty</p>
              <Link to="/menu" className="co-btn co-btn--ghost">Browse Menu</Link>
            </div>
          ) : (
            <>
              <ul className="summary-items">
                {cartItems.map((item) => (
                  <li key={item.id} className="summary-item">
                    <div className="summary-item-info">
                      <span className="summary-item-name">{item.name}</span>
                      <span className="summary-item-qty">× {item.qty}</span>
                    </div>
                    <span className="summary-item-price">${(item.price * item.qty).toFixed(2)}</span>
                  </li>
                ))}
              </ul>

              <div className="summary-totals">
                <div className="summary-row">
                  <span>Subtotal</span>
                  <span>${cartTotal.toFixed(2)}</span>
                </div>
                <div className="summary-row">
                  <span>Delivery</span>
                  <span>${deliveryFee.toFixed(2)}</span>
                </div>
                <div className="summary-row summary-total">
                  <span>Total</span>
                  <span>${(cartTotal + deliveryFee).toFixed(2)}</span>
                </div>
              </div>
            </>
          )}
        </aside>
      </div>
    </div>
  );
};

export default CheckoutComponent;
