import { createContext, useContext, useState, useCallback, useEffect } from 'react';

const CartContext = createContext(null);

const normalizeCartItem = (item, fallbackQty = 1) => {
  const qty = Number(item?.qty ?? item?.quantity ?? fallbackQty);
  const safeQty = Number.isFinite(qty) && qty > 0 ? qty : fallbackQty;
  const price = Number(item?.price ?? 0);
  const safePrice = Number.isFinite(price) ? price : 0;
  const baseId = item?.baseId || item?.id || item?.name || 'menu-item';
  const additionsSignature = Array.isArray(item?.additions)
    ? item.additions.map((addition) => addition?.id || addition?.label || '').join('|')
    : item?.additionsSignature || '';
  const cartKey = item?.cartKey || item?.id || `${baseId}-${additionsSignature || 'plain'}`;

  return {
    ...item,
    id: cartKey,
    cartKey,
    baseId,
    additionsSignature,
    qty: safeQty,
    price: safePrice,
    name: item?.name || 'Dish',
    category: item?.category || 'Menu Item',
    additions: Array.isArray(item?.additions) ? item.additions : [],
  };
};

export function CartProvider({ children }) {
  const [cartItems, setCartItems] = useState(() => {
    try {
      const savedCart = localStorage.getItem('baithak_cart');
      const parsed = savedCart ? JSON.parse(savedCart) : [];
      return Array.isArray(parsed) ? parsed.map((item) => normalizeCartItem(item, 1)) : [];
    } catch (e) {
      console.error('Failed to load cart', e);
      return [];
    }
  });

  const getStoredUser = useCallback(() => {
    try {
      const savedUser = localStorage.getItem('baithak_user');
      return savedUser ? JSON.parse(savedUser) : {
        name: 'Ahmed',
        surname: 'Khan',
        street: '22 Green Street',
        city: 'Karachi',
        phone: '+92 300 0000000',
        email: 'ahmed.khan@example.com',
      };
    } catch (e) {
      return {
        name: 'Ahmed',
        surname: 'Khan',
        street: '22 Green Street',
        city: 'Karachi',
        phone: '+92 300 0000000',
        email: 'ahmed.khan@example.com',
      };
    }
  }, []);

  const getStoredToken = useCallback(() => {
    try {
      return localStorage.getItem('baithak_token') || '';
    } catch (e) {
      return '';
    }
  }, []);

  const [user, setUserValue] = useState(getStoredUser);
  const [authToken, setAuthToken] = useState(getStoredToken);
  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    const savedUser = getStoredUser();
    const savedToken = getStoredToken();
    return Boolean(savedToken || savedUser?.email || savedUser?.name || savedUser?._id || savedUser?.id || savedUser?.role);
  });

  const [isInitializing, setIsInitializing] = useState(true);
  const [restaurantConfig, setRestaurantConfig] = useState(null);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setRestaurantConfig({
        status: 'Open',
        deliveryTime: '20-30 mins',
        minOrder: '$10.00',
        freeDeliveryOver: '$30.00',
        activePromoCode: 'WELCOME26',
      });
      setIsInitializing(false);
    }, 800);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    localStorage.setItem('baithak_cart', JSON.stringify(cartItems));
  }, [cartItems]);

  useEffect(() => {
    localStorage.setItem('baithak_token', authToken || '');
  }, [authToken]);

  useEffect(() => {
    localStorage.setItem('baithak_user', JSON.stringify(user));
  }, [user]);

  const normalizeUserProfile = useCallback((profile) => {
    if (!profile || typeof profile !== 'object') {
      return {
        name: '',
        surname: '',
        street: '',
        city: '',
        phone: '',
        email: '',
      };
    }

    const normalized = { ...profile };
    if (!normalized.id && normalized._id) {
      normalized.id = normalized._id;
    }
    if (!normalized.name && normalized.fullName) {
      normalized.name = normalized.fullName;
    }
    return normalized;
  }, []);

  const setUser = useCallback((profile) => {
    const normalized = normalizeUserProfile(profile);
    setUserValue(normalized);
    setIsAuthenticated(Boolean(normalized?.email || normalized?.name || normalized?._id || normalized?.id || normalized?.role));
  }, [normalizeUserProfile]);

  const addToCart = useCallback((item) => {
    const normalizedItem = normalizeCartItem(item, 1);

    setCartItems((prev) => {
      const existing = prev.find((candidate) =>
        candidate.cartKey === normalizedItem.cartKey ||
        (candidate.baseId && normalizedItem.baseId && candidate.baseId === normalizedItem.baseId && candidate.additionsSignature === normalizedItem.additionsSignature)
      );

      if (existing) {
        return prev.map((candidate) =>
          candidate.cartKey === existing.cartKey ||
          (candidate.baseId && candidate.baseId === normalizedItem.baseId && candidate.additionsSignature === normalizedItem.additionsSignature)
            ? { ...candidate, qty: candidate.qty + normalizedItem.qty, price: normalizedItem.price }
            : candidate
        );
      }

      return [...prev, normalizedItem];
    });
  }, []);

  const updateQty = useCallback((id, delta) => {
    setCartItems((prev) =>
      prev
        .map((item) => (item.id === id ? { ...item, qty: item.qty + delta } : item))
        .filter((item) => item.qty > 0)
    );
  }, []);

  const removeFromCart = useCallback((id) => {
    setCartItems((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const clearCart = useCallback(() => {
    setCartItems([]);
  }, []);

  const logoutUser = useCallback(() => {
    setUserValue({
      name: '',
      surname: '',
      street: '',
      city: '',
      phone: '',
      email: '',
    });
    setAuthToken('');
    setIsAuthenticated(false);
  }, []);

  const loginUser = useCallback((profile, token = '') => {
    const normalized = normalizeUserProfile(profile);
    setUserValue(normalized);
    setAuthToken(token || 'authenticated');
    setIsAuthenticated(Boolean(token || normalized?.email || normalized?.name || normalized?._id || normalized?.id || normalized?.role));
  }, [normalizeUserProfile]);

  const cartTotal = cartItems.reduce((sum, item) => sum + item.price * item.qty, 0);
  const cartCount = cartItems.reduce((sum, item) => sum + item.qty, 0);

  return (
    <CartContext.Provider
      value={{
        cartItems,
        addToCart,
        updateQty,
        removeFromCart,
        clearCart,
        cartTotal,
        cartCount,
        user,
        setUser,
        logoutUser,
        loginUser,
        authToken,
        isAuthenticated,
        isInitializing,
        restaurantConfig,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used inside CartProvider');
  return ctx;
}

