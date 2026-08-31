import { Routes, Route, useLocation, Navigate } from 'react-router-dom';
import Layout from './components/Layout/Layout';
import LandingPage from './pages/LandingPage/LandingPage';
import HomeBasic from './pages/HomeBasic/HomeBasic';
import HomeBiryani from './pages/HomeBiryani/HomeBiryani';
import Menu from './pages/Menu/Menu';
import AddToCart from './pages/AddToCart/AddToCart';
import CartForUser from './pages/CartForUser/CartForUser';
import Checkout from './pages/Checkout/Checkout';
import Contact from './pages/Contact/Contact';
import Login from './pages/Login';
import Register from './pages/Register';
import AdminDashboard from './pages/AdminDashboard/AdminDashboard';
import { useCart } from './context/CartContext';
import './App.css';

function ProtectedRoute({ children }) {
  const location = useLocation();
  const { isAuthenticated, isInitializing } = useCart();

  if (isInitializing) {
    return null;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />;
  }

  return children;
}

function AppContent() {
  const location = useLocation();
  const { isInitializing } = useCart();

  if (isInitializing) {
    return (
      <div className="startup-loader">
        <div className="loader-content">
          <div className="loader-logo">
            <div className="loader-circle" />
            <h1>BAITHAK</h1>
          </div>
          <div className="loader-spinner">
            <div className="spinner-dot" />
            <div className="spinner-dot" />
            <div className="spinner-dot" />
          </div>
          <p className="loader-text">Loading Restaurant Settings...</p>
        </div>
      </div>
    );
  }

  return (
    <div key={location.pathname + location.search} className="route-transition-shell">
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route element={<Layout />}>
          <Route index element={<LandingPage />} />
          <Route path="home-basic" element={<HomeBasic />} />
          <Route path="home-biryani" element={<HomeBiryani />} />
          <Route path="menu" element={<Menu />} />
          <Route path="add-to-cart" element={<AddToCart />} />
          <Route path="cart" element={<ProtectedRoute><CartForUser /></ProtectedRoute>} />
          <Route path="checkout" element={<ProtectedRoute><Checkout /></ProtectedRoute>} />
          <Route path="contact" element={<Contact />} />
          <Route path="admin-dashboard" element={<ProtectedRoute><AdminDashboard /></ProtectedRoute>} />
        </Route>
      </Routes>
    </div>
  );
}

function App() {
  return <AppContent />;
}

export default App;