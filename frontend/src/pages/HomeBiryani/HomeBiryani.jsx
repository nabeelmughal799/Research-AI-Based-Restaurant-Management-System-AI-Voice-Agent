import { useNavigate } from 'react-router-dom';
import './HomeBiryani.css';

const BIRYANI_ITEMS = [
  { id: 'chicken-biryani', name: 'Chicken Biryani', price: 9,  category: 'Biryani', description: 'Spicy rice with tender chicken pieces, caramelized onions, and fresh mint.' },
  { id: 'beef-biryani',    name: 'Beef Biryani',    price: 11, category: 'Biryani', description: 'Rich basmati rice, tender slow-cooked beef, traditional spices, yogurt, and fried onion.' },
  { id: 'mutton-biryani',  name: 'Mutton Biryani',  price: 14, category: 'Biryani', description: 'Basmati rice cooked dum style with flavorful mutton pieces, saffron, mint, and spices.' },
  { id: 'special-biryani', name: 'Special Biryani', price: 13, category: 'Biryani', description: 'Chicken & beef combination, basmati rice, double saffron, boiled eggs, served with raita and fresh salad.' },
];

function HomeBiryani() {
  const navigate = useNavigate();

  function handleAddToCart(item) {
    // Navigate to Customize/AddToCart page for additions/extras
    navigate('/add-to-cart', { state: { item } });
  }

  return (
    <div className="home-biryani-page">

      {/* HERO SECTION */}
      <section className="section-main bg-dark dark">
        <div className="bg-image">
          <img src="/images/biryani.jpg" alt="Special Biryani Hero" />
        </div>
        <div className="container hero-content v-center">
          <div className="row">
            <div className="col-md-7 offset-md-3 text-start">
              <h1 className="display-2">We do <strong>The Best Biryani</strong> in London</h1>
              <h4 className="text-muted mb-5">Taste it now with our online order!</h4>
              <a href="#order-section" className="btn btn-outline-primary btn-lg">
                <span>Order now</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* ABOUT SECTION */}
      <section className="section-about">
        <div className="container">
          <div className="row align-items-center">
            <div className="col-lg-5 col-md-12 about-text-col text-start">
              <div className="rate mb-4">
                <i className="bi bi-star-fill active"></i>
                <i className="bi bi-star-fill active"></i>
                <i className="bi bi-star-fill active"></i>
                <i className="bi bi-star-fill active"></i>
                <i className="bi bi-star-fill active"></i>
              </div>
              <h1 className="display-2">Why <strong>our</strong> Biryani?</h1>
              <p className="lead text-muted mb-5">
                We cook our signature Biryani using premium aged Basmati rice, tender farm-fresh meats, and our hand-ground secret spices. Slow-cooked in traditional clay pots (dum style), every plate locks in the rich, authentic Mughlai aroma.
              </p>
              
              {/* Feature 1 */}
              <div className="feature-item mb-4">
                <div className="feature-icon">
                  <i className="bi bi-phone-vibrate"></i>
                </div>
                <div className="feature-body">
                  <h4>Easy Online Ordering</h4>
                  <p className="text-muted">Choose your favorite dish, customize it, and order in seconds.</p>
                </div>
              </div>

              {/* Feature 2 */}
              <div className="feature-item">
                <div className="feature-icon">
                  <i className="bi bi-heart-fill"></i>
                </div>
                <div className="feature-body">
                  <h4>Guaranteed Perfect Taste</h4>
                  <p className="text-muted">Cooked fresh daily with clean, premium ingredients by native chefs.</p>
                </div>
              </div>
            </div>

            <div className="col-lg-6 offset-lg-1 col-md-12 about-image-col mt-5 mt-lg-0">
              <div className="about-bg-image">
                <img src="/images/biryani.jpg" alt="Delicious Food" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* STEPS SECTION */}
      <section className="section-steps bg-dark dark">
        <div className="container">
          <div className="row text-center">
            <div className="col-md-4 mb-4 mb-md-0">
              <div className="step-card">
                <div className="step-icon">
                  <i className="bi bi-cart3"></i>
                </div>
                <h4 className="mb-2">Pick a dish</h4>
                <p className="text-muted">Select from our variety of rich aromatic Biryani versions.</p>
              </div>
            </div>
            <div className="col-md-4 mb-4 mb-md-0">
              <div className="step-card">
                <div className="step-icon">
                  <i className="bi bi-wallet2"></i>
                </div>
                <h4 className="mb-2">Make a payment</h4>
                <p className="text-muted">Secure checkout using cards, digital wallets, or cash on delivery.</p>
              </div>
            </div>
            <div className="col-md-4">
              <div className="step-card">
                <div className="step-icon">
                  <i className="bi bi-box-seam"></i>
                </div>
                <h4 className="mb-2">Receive your food!</h4>
                <p className="text-muted">Delivered piping hot directly to your doorstep in insulated containers.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ORDER SECTION (Bestsellers) */}
      <section id="order-section" className="section-order bg-light">
        <div className="container">
          <div className="row justify-content-center">
            <div className="col-md-8">
              <h1 className="text-center mb-5"><strong>Our</strong> Bestselling Biryani</h1>
              
              <div className="menu-list-wrapper">
                {BIRYANI_ITEMS.map((item) => (
                  <div key={item.id} className="menu-list-item">
                    <div className="row align-items-center text-start">
                      <div className="col-sm-8 mb-3 mb-sm-0">
                        <h5 className="mb-1">{item.name}</h5>
                        <span className="text-muted text-sm">{item.description}</span>
                      </div>
                      <div className="col-sm-4 text-sm-end">
                        <span className="price-tag me-3">
                          <span className="text-muted text-sm">from</span> ${item.price}.00
                        </span>
                        <button
                          onClick={() => handleAddToCart(item)}
                          className="btn btn-outline-secondary btn-sm"
                        >
                          Add to cart
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FOOTER SECTION */}
      <footer className="footer-section">
        <div className="container">
          <div className="row footer-top text-start">
            <div className="col-lg-3 text-center mb-4 mb-lg-0">
              <div className="footer-logo">
                <div className="footer-circle"></div>
                <h2>BAITHAK</h2>
              </div>
            </div>
            <div className="col-lg-4 col-md-6 mb-4 mb-md-0">
              <h3>Latest news</h3>
              <div className="news-item">
                <h4>New Dum Biryani Recipe Launched!</h4>
                <p>July 2026 <span>→</span></p>
              </div>
              <div className="news-item">
                <h4>Weekend Family Deals Available</h4>
                <p>July 2026 <span>→</span></p>
              </div>
              <div className="news-item">
                <h4>Fresh BBQ Every Friday Night</h4>
                <p>July 2026 <span>→</span></p>
              </div>
            </div>
            <div className="col-lg-5 col-md-6">
              <h3>Subscribe Us!</h3>
              <div className="subscribe-box mb-4">
                <input type="email" placeholder="Tap your e-mail..." />
                <button className="btn btn-primary">SUBSCRIBE</button>
              </div>
              <h3 className="social-title mb-3">Social Media</h3>
              <div className="social-icons">
                <span className="social-icon-btn"><i className="bi bi-facebook"></i></span>
                <span className="social-icon-btn"><i className="bi bi-google"></i></span>
                <span className="social-icon-btn"><i className="bi bi-twitter-x"></i></span>
                <span className="social-icon-btn"><i className="bi bi-youtube"></i></span>
                <span className="social-icon-btn"><i className="bi bi-instagram"></i></span>
              </div>
            </div>
          </div>
          <div className="footer-bottom text-center">
            <p>Copyright Baithak 2026©. Made with love.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default HomeBiryani;
