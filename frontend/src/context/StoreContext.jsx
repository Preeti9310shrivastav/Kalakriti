import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { apiRequest } from '../api';

const StoreContext = createContext(null);

export function StoreProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('kalakriti_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [authLoading, setAuthLoading] = useState(true);
  const [cart, setCart] = useState(() => {
    try {
      const saved = localStorage.getItem('kalakriti_cart');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [cartOpen, setCartOpen] = useState(false);
  const [toast, setToast] = useState(null);

  const showToast = (message) => {
    setToast(message);
  };

  useEffect(() => {
    if (!toast) return undefined;
    const id = setTimeout(() => setToast(null), 3600);
    return () => clearTimeout(id);
  }, [toast]);

  useEffect(() => {
    localStorage.setItem('kalakriti_cart', JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    const token = localStorage.getItem('kalakriti_token');
    if (!token) {
      setAuthLoading(false);
      return;
    }
    apiRequest('/auth/me')
      .then((res) => {
        setUser(res.data.user);
        localStorage.setItem('kalakriti_user', JSON.stringify(res.data.user));
      })
      .catch(() => {
        localStorage.removeItem('kalakriti_token');
        localStorage.removeItem('kalakriti_user');
        setUser(null);
      })
      .finally(() => setAuthLoading(false));
  }, []);

  const persistSession = (token, nextUser) => {
    localStorage.setItem('kalakriti_token', token);
    localStorage.setItem('kalakriti_user', JSON.stringify(nextUser));
    setUser(nextUser);
  };

  const login = async (email, password) => {
    const res = await apiRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    persistSession(res.data.token, res.data.user);
    showToast(res.message);
    return res.data.user;
  };

  const register = async (form) => {
    const res = await apiRequest('/auth/register', {
      method: 'POST',
      body: JSON.stringify(form),
    });
    persistSession(res.data.token, res.data.user);
    showToast(res.message);
    return res.data.user;
  };

  const updateProfile = async (updates) => {
    const res = await apiRequest('/auth/profile', {
      method: 'PUT',
      body: JSON.stringify(updates),
    });
    persistSession(res.data.token, res.data.user);
    showToast(res.message);
    return res.data.user;
  };

  const logout = () => {
    localStorage.removeItem('kalakriti_token');
    localStorage.removeItem('kalakriti_user');
    setUser(null);
    showToast('Signed out of Kalakriti.');
  };

  const addToCart = (product, qty = 1) => {
    if (product.stock <= 0) {
      showToast('This handmade piece is currently out of stock.');
      return;
    }
    setCart((prev) => {
      const existing = prev.find((item) => item.id === product.id);
      if (existing) {
        const nextQty = Math.min(product.stock, existing.quantity + qty);
        return prev.map((item) =>
          item.id === product.id ? { ...item, quantity: nextQty } : item
        );
      }
      return [...prev, { ...product, quantity: Math.min(product.stock, qty) }];
    });
    showToast(`Added "${product.title}" to your craft basket.`);
  };

  const updateCartQty = (productId, delta) => {
    setCart((prev) =>
      prev
        .map((item) => {
          if (item.id !== productId) return item;
          const next = item.quantity + delta;
          if (next <= 0) return null;
          return { ...item, quantity: Math.min(item.stock, next) };
        })
        .filter(Boolean)
    );
  };

  const removeFromCart = (productId) => {
    setCart((prev) => prev.filter((item) => item.id !== productId));
  };

  const clearCart = () => setCart([]);

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const cartSubtotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [cart]
  );

  return (
    <StoreContext.Provider
      value={{
        user,
        authLoading,
        login,
        register,
        updateProfile,
        logout,
        cart,
        cartCount,
        cartSubtotal,
        cartOpen,
        setCartOpen,
        addToCart,
        updateCartQty,
        removeFromCart,
        clearCart,
        toast,
        showToast,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
