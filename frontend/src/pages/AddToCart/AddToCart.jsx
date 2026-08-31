import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import './AddToCart.css';
import { useCart } from '../../context/CartContext';

const ADDITIONS = [
  { id: 'extra-chicken', label: 'Extra Chicken', price: 2.5 },
  { id: 'angus-beef',    label: 'Angus Beef',    price: 5.0 },
  { id: 'extra-rice',    label: 'Extra Rice',    price: 1.5 },
  { id: 'raita',         label: 'Raita',         price: 1.0 },
  { id: 'salad',         label: 'Fresh Salad',   price: 1.5 },
  { id: 'cheese',        label: 'Extra Cheese',  price: 2.0 },
  { id: 'fried-onion',   label: 'Fried Onion',   price: 0.8 },
  { id: 'mint-leaves',   label: 'Mint Leaves',   price: 0.5 },
  { id: 'extra-spice',   label: 'Extra Spice',   price: 0.3 },
];

function AddToCart() {
  const location = useLocation();
  const navigate = useNavigate();
  const { addToCart } = useCart();

  // Item passed via router state (from Menu or search suggestion)
  const item = location.state?.item || {
    id: 'chicken-biryani',
    name: 'Chicken Biryani',
    price: 9,
    category: 'Biryani',
    description: 'Spicy rice with tender chicken pieces',
  };

  const [selectedAdditions, setSelectedAdditions] = useState([]);
  const [qty, setQty] = useState(1);

  function toggleAddition(addition) {
    setSelectedAdditions((prev) =>
      prev.find((a) => a.id === addition.id)
        ? prev.filter((a) => a.id !== addition.id)
        : [...prev, addition]
    );
  }

  const additionsTotal = selectedAdditions.reduce((s, a) => s + a.price, 0);
  const unitPrice = item.price + additionsTotal;
  const totalPrice = unitPrice * qty;

  function handleAddToCart() {
    const cartKey = `${item.id}-${selectedAdditions.map((addition) => addition.id).join('-') || 'plain'}`;

    addToCart({
      id: cartKey,
      cartKey,
      baseId: item.id,
      additionsSignature: selectedAdditions.map((addition) => addition.id).join('|'),
      name: item.name,
      price: unitPrice,
      category: item.category,
      additions: selectedAdditions,
      qty,
    });

    navigate('/cart');
  }

  return (
    <div className="atc-custom-page">
      <div className="atc-custom-hero">
        <div className="atc-custom-hero-overlay" />
        <div className="container">
          <span className="atc-tag">{item.category}</span>
          <h1 className="atc-title">Customize {item.name}</h1>
          <p className="atc-subtitle">Configure your dish with fresh additions & options</p>
        </div>
      </div>

      <div className="container atc-custom-body">
        <div className="row justify-content-center">
          {/* Main Card */}
          <div className="col-lg-8">
            <div className="atc-custom-card">
              {/* Item Info Header */}
              <div className="atc-custom-header">
                <div className="item-avatar-circle">
                  <span>{item.name.charAt(0)}</span>
                </div>
                <div className="item-meta">
                  <h2>{item.name}</h2>
                  <p className="text-muted">{item.description}</p>
                </div>
                <div className="item-base-price">
                  <span className="label">Base Price</span>
                  <span className="price">${item.price.toFixed(2)}</span>
                </div>
              </div>

              {/* Additions & Extras */}
              <div className="atc-custom-section">
                <h3 className="section-heading">
                  <i className="bi bi-plus-circle-fill me-2 text-gold" /> Additions & Extras
                </h3>
                <div className="additions-grid">
                  {ADDITIONS.map((addition) => {
                    const selected = !!selectedAdditions.find((a) => a.id === addition.id);
                    return (
                      <label
                        key={addition.id}
                        className={`addition-item-card ${selected ? 'active' : ''}`}
                      >
                        <input
                          type="checkbox"
                          checked={selected}
                          onChange={() => toggleAddition(addition)}
                          className="d-none"
                        />
                        <div className="addition-content">
                          <span className="addition-check-icon">
                            <i className={`bi ${selected ? 'bi-check-circle-fill' : 'bi-circle'}`} />
                          </span>
                          <span className="addition-name">{addition.label}</span>
                          <span className="addition-price">+${addition.price.toFixed(2)}</span>
                        </div>
                      </label>
                    );
                  })}
                </div>
              </div>

              {/* Quantity Selection */}
              <div className="atc-custom-section border-top pt-4 mt-4">
                <div className="row align-items-center">
                  <div className="col-sm-6">
                    <h3 className="section-heading m-0">
                      <i className="bi bi-layers-fill me-2 text-gold" /> Select Quantity
                    </h3>
                  </div>
                  <div className="col-sm-6 d-flex justify-content-sm-end mt-3 mt-sm-0">
                    <div className="qty-picker">
                      <button
                        type="button"
                        className="qty-picker-btn"
                        onClick={() => setQty((q) => Math.max(1, q - 1))}
                        aria-label="Decrease quantity"
                      >
                        <i className="bi bi-dash" />
                      </button>
                      <span className="qty-picker-val">{qty}</span>
                      <button
                        type="button"
                        className="qty-picker-btn"
                        onClick={() => setQty((q) => q + 1)}
                        aria-label="Increase quantity"
                      >
                        <i className="bi bi-plus" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Pricing Summary Breakdown */}
              <div className="price-breakdown-box mt-5">
                <h4 className="breakdown-title">Price Summary</h4>
                <div className="breakdown-row">
                  <span>Base Item Price</span>
                  <span>${item.price.toFixed(2)}</span>
                </div>
                {additionsTotal > 0 && (
                  <div className="breakdown-row">
                    <span>Selected Additions ({selectedAdditions.length})</span>
                    <span>+${additionsTotal.toFixed(2)}</span>
                  </div>
                )}
                <div className="breakdown-row">
                  <span>Quantity multiplier</span>
                  <span>× {qty}</span>
                </div>
                <div className="breakdown-row grand-total mt-3 pt-3 border-top">
                  <span>Total price</span>
                  <span className="total-gold">${totalPrice.toFixed(2)}</span>
                </div>
              </div>

              {/* Buttons */}
              <div className="cta-actions mt-5 d-flex gap-3">
                <button
                  type="button"
                  className="btn btn-outline-light btn-back px-4 py-3"
                  onClick={() => navigate(-1)}
                >
                  <i className="bi bi-arrow-left me-2" /> Go Back
                </button>
                <button
                  type="button"
                  className="btn btn-gold flex-grow-1 py-3 font-weight-bold"
                  onClick={handleAddToCart}
                >
                  <i className="bi bi-cart-plus-fill me-2" /> Add to Order • ${totalPrice.toFixed(2)}
                </button>
              </div>

            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AddToCart;
