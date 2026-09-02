import React, { useState, useEffect } from 'react';
import './Menu.css';
import { useCart } from '../../context/CartContext';
import { MENU_DATA } from '../../data/menuData';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3001';

function Menu() {
  const [menuData, setMenuData] = useState([]);
  const [activeCategory, setActiveCategory] = useState('');
  const [loading, setLoading] = useState(true);
  const [ratingsByItem, setRatingsByItem] = useState({});
  const [reviewCountsByItem, setReviewCountsByItem] = useState({});
  const { addToCart } = useCart();

  useEffect(() => {
    const loadMenu = async () => {
      try {
        const response = await fetch(`${API_BASE}/menu`);

        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }

        const data = await response.json();

        if (Array.isArray(data) && data.length > 0) {
          setMenuData(data);
          setActiveCategory(data[0].category);
        } else {
          setMenuData(MENU_DATA);
          setActiveCategory(MENU_DATA[0].category);
        }
      } catch (err) {
        console.warn('Backend fetch failed, using local menu data fallback:', err);
        setMenuData(MENU_DATA);
        setActiveCategory(MENU_DATA[0].category);
      } finally {
        setLoading(false);
      }
    };

    loadMenu();
  }, []);

  const handleRating = (item, index, value) => {
    const key = item._id || `${activeCategory}-${item.name}-${index}`;
    setRatingsByItem((prev) => ({ ...prev, [key]: value }));
    setReviewCountsByItem((prev) => ({ ...prev, [key]: (prev[key] ?? item.totalReviews ?? 0) + 1 }));
  };

  if (loading) {
    return (
      <div className="container my-5 text-center text-white">
        <h3>Loading Baithak Menu...</h3>
      </div>
    );
  }

  const currentCategoryData = menuData.find((cat) => cat.category === activeCategory) || null;

  return (
    <div className="menu-page-wrapper">
      <div className="container my-5">
        <div className="row">
          <div className="col-md-3 mb-4">
            <div className="list-group category-sidebar">
              {menuData.map((cat) => (
                <button
                  key={cat._id || cat.category}
                  type="button"
                  className={`category-btn ${
                    activeCategory === cat.category ? 'category-btn--active' : 'category-btn--inactive'
                  }`}
                  onClick={() => setActiveCategory(cat.category)}
                >
                  {cat.category}
                </button>
              ))}
            </div>
          </div>

          <div className="col-md-9">
            {currentCategoryData ? (
              <div className="category-content-pane">
                <div className="category-header">
                  <h2 className="category-title">
                    {currentCategoryData.category}
                  </h2>
                  {currentCategoryData.image && (
                    <img
                      src={currentCategoryData.image}
                      alt={currentCategoryData.category}
                      className="category-avatar"
                    />
                  )}
                </div>

                <div className="row g-3">
                  {currentCategoryData.items && currentCategoryData.items.map((item, index) => {
                    const itemKey = item._id || `${currentCategoryData.category}-${item.name}-${index}`;
                    const selectedRating = Number(ratingsByItem[itemKey] ?? item.rating ?? 4.5);
                    const reviewCount = Number(reviewCountsByItem[itemKey] ?? item.totalReviews ?? 0);

                    return (
                      <div className="col-12" key={itemKey}>
                        <div className="card item-card">
                          <div className="row align-items-center">
                            <div className="col-md-9">
                              <h3 className="item-card-title">
                                {item.name}
                              </h3>
                              <p className="item-card-desc">{item.description}</p>

                              <div className="menu-item-rating">
                                {Array.from({ length: 5 }, (_, starIndex) => {
                                  const starValue = starIndex + 1;
                                  const isActive = selectedRating >= starValue;
                                  return (
                                    <button
                                      key={starValue}
                                      type="button"
                                      className={`menu-rating-star ${isActive ? 'active' : ''}`}
                                      onClick={() => handleRating(item, index, starValue)}
                                      aria-label={`Rate ${item.name} ${starValue} stars`}
                                    >
                                      <i className={`bi ${isActive ? 'bi-star-fill' : 'bi-star'}`} />
                                    </button>
                                  );
                                })}
                                <span className="menu-rating-meta">
                                  ({selectedRating.toFixed(1)}) · {reviewCount} reviews
                                </span>
                              </div>
                            </div>

                            <div className="col-md-3 text-md-end text-start mt-3 mt-md-0">
                              <span className="item-card-price">
                                <span className="price-prefix">from</span> Rs. {item.price}
                              </span>
                              <button
                                type="button"
                                className="custom-cart-btn"
                                onClick={() => addToCart({ ...item, qty: 1, price: Number(item.price) || 0 })}
                              >
                                ADD TO CART
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div className="text-white text-center py-5">No items found for this category.</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default Menu;
