import { useState, useRef, useEffect } from 'react';
import Container from 'react-bootstrap/Container';
import Nav from 'react-bootstrap/Nav';
import Navbar from 'react-bootstrap/Navbar';
import NavDropdown from 'react-bootstrap/NavDropdown';
import { Link, useNavigate } from 'react-router-dom';
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap-icons/font/bootstrap-icons.css';
import './Navbar.css';
import { useCart } from '../../context/CartContext';
import { ALL_MENU_ITEMS } from '../../data/menuData';

function NavbarComponent() {
  const [searchQuery, setSearchQuery] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [userSession, setUserSession] = useState(null);
  const [isScrolled, setIsScrolled] = useState(false);
  const [isAdmin, setIsAdmin] = useState(() => localStorage.getItem('role') === 'admin');
  const [cartPulse, setCartPulse] = useState(false);
  const searchRef = useRef(null);
  const previousCartCount = useRef(0);
  const navigate = useNavigate();
  const { cartCount } = useCart();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Filter suggestions from shared menuData as user types
  function handleSearchInput(e) {
    const q = e.target.value;
    setSearchQuery(q);
    if (q.trim().length > 0) {
      const filtered = ALL_MENU_ITEMS.filter((item) =>
        item.name.toLowerCase().includes(q.toLowerCase()) ||
        item.category.toLowerCase().includes(q.toLowerCase())
      ).slice(0, 6);
      setSuggestions(filtered);
      setShowSuggestions(true);
    } else {
      setSuggestions([]);
      setShowSuggestions(false);
    }
  }

  // Redirect to Checkout page upon clicking search icon or form submit
  function handleSearchSubmit(e) {
    if (e) e.preventDefault();
    setShowSuggestions(false);
    navigate('/checkout', { state: { searchQuery } });
  }

  // Suggestion click -> route to Customization (AddToCart component)
  function handleSuggestionClick(item) {
    setSearchQuery('');
    setShowSuggestions(false);
    navigate('/add-to-cart', { state: { item } });
  }

  useEffect(() => {
    const updateSession = () => {
      try {
        const savedUser = localStorage.getItem('baithak_user');
        const token = localStorage.getItem('baithak_token');
        setIsAdmin(localStorage.getItem('role') === 'admin');

        if (token && savedUser) {
          setUserSession(JSON.parse(savedUser));
        } else {
          setUserSession(null);
        }
      } catch {
        setUserSession(null);
        setIsAdmin(false);
      }
    };

    updateSession();
    window.addEventListener('storage', updateSession);

    return () => window.removeEventListener('storage', updateSession);
  }, []);

  useEffect(() => {
    const wasDifferent = previousCartCount.current !== cartCount;
    previousCartCount.current = cartCount;

    if (wasDifferent) {
      setCartPulse(true);
      const timeoutId = window.setTimeout(() => setCartPulse(false), 400);
      return () => window.clearTimeout(timeoutId);
    }
  }, [cartCount]);

  function handleLogout() {
    localStorage.removeItem('baithak_token');
    localStorage.removeItem('baithak_user');
    setUserSession(null);
    navigate('/');
  }

  // Close suggestions on outside click
  useEffect(() => {
    function handleClickOutside(e) {
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setShowSuggestions(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <Navbar expand="lg" className={`soup-navbar ${isScrolled ? 'soup-navbar--scrolled' : ''}`} fixed="top">
      <Container fluid className="navbar-container">
        {/* Logo */}
        <div className="navbar-logo-box">
          <Navbar.Brand as={Link} to="/" className="brand-text">
            BAITHAK
          </Navbar.Brand>
        </div>

        <Navbar.Toggle aria-controls="navbarScroll" className="navbar-toggler-custom" />
        <Navbar.Collapse id="navbarScroll">
          <Nav className="mx-auto navbar-center">
            {/* HOME */}
            <NavDropdown title="HOME" id="home-nav" className="nav-item-custom">
              <NavDropdown.Item as={Link} to="/home-basic">Home Basic</NavDropdown.Item>
              <NavDropdown.Item as={Link} to="/home-biryani">Home Biryani</NavDropdown.Item>
            </NavDropdown>

            {/* MENU (List only - Grid removed) */}
            <NavDropdown title="MENU" id="menu-nav" className="nav-item-custom">
              <NavDropdown.Item as={Link} to="/menu">Menu List</NavDropdown.Item>
            </NavDropdown>

            {/* CONTACT */}
            <Nav.Link as={Link} to="/contact" className="nav-link-custom">
              Contact
            </Nav.Link>

            {/* ORDER */}
            <NavDropdown title="ORDER" id="order-nav-dropdown" className="order-dropdown nav-item-custom">
              <NavDropdown.Item as={Link} to="/menu">Biryani</NavDropdown.Item>
              <NavDropdown.Item as={Link} to="/menu">Karahi</NavDropdown.Item>
              <NavDropdown.Item as={Link} to="/menu">BBQ</NavDropdown.Item>
              <NavDropdown.Item as={Link} to="/menu">Desserts</NavDropdown.Item>
            </NavDropdown>
          </Nav>

          {/* Actions: Search + Profile + Cart */}
          <Nav className="navbar-actions align-items-center">
            {/* Compact, Modern, Advanced Search */}
            <div className="navbar-search" ref={searchRef}>
              <form onSubmit={handleSearchSubmit} className="search-form">
                <input
                  type="search"
                  className="navbar-search__input"
                  placeholder="Search menu…"
                  aria-label="Search menu"
                  value={searchQuery}
                  onChange={handleSearchInput}
                  onFocus={() => searchQuery && setShowSuggestions(true)}
                />
                <button
                  type="submit"
                  className="navbar-search__btn"
                  aria-label="Search"
                >
                  <i className="bi bi-search" />
                </button>
              </form>

              {/* Autocomplete dropdown */}
              {showSuggestions && suggestions.length > 0 && (
                <ul className="search-suggestions">
                  {suggestions.map((item) => (
                    <li
                      key={item.id}
                      className="search-suggestion-item"
                      onMouseDown={() => handleSuggestionClick(item)}
                    >
                      <span className="suggestion-name">{item.name}</span>
                      <span className="suggestion-meta">
                        {item.category} · ${item.price}.00
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {isAdmin && (
              <Link
                to="/admin-dashboard"
                className="btn btn-gold me-2 nav-link admin-dashboard-link"
              >
                <i className="bi bi-speedometer2 me-2" aria-hidden="true" />
                Admin Dashboard
              </Link>
            )}

            {userSession ? (
              <div className="d-flex align-items-center gap-2 me-2">
                <span className="text-white fw-semibold">
                  {userSession.name || userSession.email || 'User'}
                </span>
                <button
                  type="button"
                  className="btn btn-outline-light btn-sm"
                  onClick={handleLogout}
                >
                  Logout
                </button>
              </div>
            ) : (
              <button
                type="button"
                className="navbar-profile-btn me-2"
                aria-label="Login"
                onClick={() => navigate('/login')}
              >
                <i className="bi bi-person-circle" aria-hidden="true" />
                <span className="ms-1">Login</span>
              </button>
            )}

            {/* Cart Button - Routes to CartForUser */}
            <button
              type="button"
              className={`add-to-cart-btn ${cartPulse ? 'cart-pop' : ''}`}
              onClick={() => navigate('/cart')}
            >
              <i className="bi bi-cart3" aria-hidden="true" />
              <span>Cart</span>
              {cartCount > 0 && (
                <span className={`cart-badge ${cartPulse ? 'bump' : ''}`} aria-live="polite">
                  {cartCount}
                </span>
              )}
            </button>
          </Nav>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
}

export default NavbarComponent;
