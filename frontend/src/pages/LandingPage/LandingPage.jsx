import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import './LandingPage.css';

function LandingPage() {
  const [welcomePrompt, setWelcomePrompt] = useState(null);

  useEffect(() => {
    const storedUser = localStorage.getItem('baithak_user');
    const token = localStorage.getItem('baithak_token');
    const hour = new Date().getHours();

    let suggestion = 'Biryani';
    let vibe = 'a comforting meal';

    if (hour >= 11 && hour <= 15) {
      suggestion = 'Biryani & Karahi';
      vibe = 'a satisfying lunch';
    } else if (hour >= 17 && hour <= 23) {
      suggestion = 'Karahi & BBQ';
      vibe = 'a hearty dinner';
    } else {
      suggestion = 'Sajji & BBQ';
      vibe = 'a cozy early meal';
    }

    if (token && storedUser) {
      try {
        const parsedUser = JSON.parse(storedUser);
        setWelcomePrompt({
          type: 'user',
          name: parsedUser.name || parsedUser.email || 'friend',
          suggestion,
          vibe,
        });
      } catch {
        setWelcomePrompt({
          type: 'guest',
          suggestion: 'First-time order discount',
          vibe: 'Register now and enjoy 10% off your first order',
        });
      }
    } else {
      setWelcomePrompt({
        type: 'guest',
        suggestion: 'First-time order discount',
        vibe: 'Register now and enjoy 10% off your first order',
      });
    }
  }, []);

  return (
    <div className="landing-page">

      {/* ── Hero Section ─────────────────────────────────── */}
      <div className="landing-hero">
        <div className="landing-badge">
          <span className="landing-circle" />
          <span className="landing-brand">BAITHAK</span>
        </div>

        <h1 className="landing-title">
          Welcome to <strong>Baithak</strong>
        </h1>
        <p className="landing-subtitle">
          Authentic Pakistani cuisine — savour the rich flavours of Biryani,
          Karahi, fresh BBQ, and traditional Sajji, crafted with passion.
        </p>

        <div className="landing-actions">
          <Link to="/home-basic" className="landing-btn landing-btn--primary">
            Home Basic
          </Link>
          <Link to="/home-biryani" className="landing-btn landing-btn--secondary">
            Home Biryani
          </Link>
        </div>

        <Link to="/menu" className="landing-menu-link">
          Browse Full Menu →
        </Link>

        {/* Stats Row */}
        <div className="landing-stats">
          <div className="stat-item">
            <span className="stat-number">6+</span>
            <span className="stat-label">Cuisine Categories</span>
          </div>
          <div className="stat-item">
            <span className="stat-number">20+</span>
            <span className="stat-label">Signature Dishes</span>
          </div>
          <div className="stat-item">
            <span className="stat-number">30m</span>
            <span className="stat-label">Hot Delivery</span>
          </div>
          <div className="stat-item">
            <span className="stat-number">★ 4.9</span>
            <span className="stat-label">Customer Rating</span>
          </div>
        </div>
      </div>

      {/* ── Signature Biryani Section ─────────────────────── */}
      <section className="landing-biryani-section">
        <div className="container">
          <div className="row align-items-center">
            <div className="col-md-6 mb-5 mb-md-0">
              <div className="landing-biryani-image">
                <img src="/images/biryani.jpg" alt="Baithak Biryani Showcase" />
              </div>
            </div>
            <div className="col-md-6 text-start ps-md-5">
              <span className="section-tag">Signature Recipe</span>
              <h2 className="section-title">The Royal Dum Biryani</h2>
              <p className="section-desc">
                Experience our authentic, slow-cooked Dum Biryani — layered with
                fragrant long-grain Basmati rice, premium hand-picked spices, and
                tender marinated meat sealed in traditional clay pots.
              </p>
              <Link to="/home-biryani" className="landing-btn landing-btn--primary">
                Explore Biryani
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ── Why Choose Us ─────────────────────────────────── */}
      <section className="landing-features">
        <div className="container">
          <div className="row g-4">
            <div className="col-md-4">
              <div className="feature-card">
                <div className="feature-icon-wrap">
                  <i className="bi bi-fire" />
                </div>
                <h4>Fresh Every Day</h4>
                <p>All dishes prepared fresh daily using premium farm-sourced ingredients and hand-ground spices.</p>
              </div>
            </div>
            <div className="col-md-4">
              <div className="feature-card">
                <div className="feature-icon-wrap">
                  <i className="bi bi-truck" />
                </div>
                <h4>30-Min Delivery</h4>
                <p>Hot, insulated delivery straight to your door in under 30 minutes, guaranteed.</p>
              </div>
            </div>
            <div className="col-md-4">
              <div className="feature-card">
                <div className="feature-icon-wrap">
                  <i className="bi bi-shield-check" />
                </div>
                <h4>Secure Ordering</h4>
                <p>Pay by cash, card, or digital wallet. Your transactions are always safe and encrypted.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {welcomePrompt && (
        <div className={`landing-welcome-banner ${welcomePrompt.type === 'user' ? 'landing-welcome-banner--user' : 'landing-welcome-banner--guest'}`}>
          <div className="landing-welcome-icon">
            <i className={welcomePrompt.type === 'user' ? 'bi bi-stars' : 'bi bi-gift'} />
          </div>
          <div className="landing-welcome-copy">
            <h4>
              {welcomePrompt.type === 'user'
                ? `Welcome back, ${welcomePrompt.name}!`
                : 'New here?'}
            </h4>
            <p>
              {welcomePrompt.type === 'user'
                ? `We think ${welcomePrompt.suggestion} would be perfect for ${welcomePrompt.vibe}.`
                : `${welcomePrompt.suggestion}: ${welcomePrompt.vibe}.`}
            </p>
            <Link
              to={welcomePrompt.type === 'user' ? '/menu' : '/register'}
              className="landing-welcome-link"
            >
              {welcomePrompt.type === 'user' ? 'Open the menu' : 'Register now'}
            </Link>
          </div>
        </div>
      )}

    </div>
  );
}

export default LandingPage;
