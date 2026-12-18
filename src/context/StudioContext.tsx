import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { INITIAL_DEMO_DATA } from '../config/siteConfig.ts';
import { databaseService } from '../services/database.ts';
import type {
  AuthStatusResponse,
  CartItem,
  ProductItem,
  PublicStudioData,
  SiteTheme,
} from '../types/index.ts';

interface ToastMessage {
  id: number;
  text: string;
  tone: 'success' | 'error' | 'info';
}

interface StudioContextValue {
  data: PublicStudioData;
  loading: boolean;
  error: string | null;
  refreshPublicData: () => Promise<void>;
  setPublicData: React.Dispatch<React.SetStateAction<PublicStudioData>>;
  cart: CartItem[];
  cartCount: number;
  cartSubtotal: number;
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  addToCart: (product: ProductItem, quantity?: number) => void;
  updateCartQuantity: (productId: string, quantity: number) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  adminToken: string | null;
  authStatus: AuthStatusResponse;
  refreshAuthStatus: () => Promise<void>;
  loginAdmin: (passcode: string) => Promise<void>;
  setupAdminPasscode: (passcode: string) => Promise<void>;
  logoutAdmin: () => Promise<void>;
  toast: ToastMessage | null;
  showToast: (text: string, tone?: ToastMessage['tone']) => void;
  dismissToast: () => void;
}

const StudioContext = createContext<StudioContextValue | null>(null);

const CART_STORAGE_KEY = 'pws_cart_items_v1';

function applyThemeVariables(theme: SiteTheme): void {
  const root = document.documentElement;
  root.style.setProperty('--brand-primary', theme.primaryColor);
  root.style.setProperty('--brand-secondary', theme.secondaryColor);
  root.style.setProperty('--brand-accent', theme.accentColor);
  root.style.setProperty('--brand-surface', theme.surfaceColor);
  root.style.setProperty('--brand-surface-alt', theme.surfaceAltColor);
  root.style.setProperty('--brand-ink', theme.textColor);
  root.style.setProperty('--brand-muted', theme.mutedColor);
  if (theme.displayFont) {
    root.style.setProperty('--font-display', `"${theme.displayFont}", Georgia, serif`);
  }
  if (theme.bodyFont) {
    root.style.setProperty('--font-body', `"${theme.bodyFont}", -apple-system, BlinkMacSystemFont, sans-serif`);
  }
}

export function StudioProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<PublicStudioData>(INITIAL_DEMO_DATA);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // Ignore storage access failures
    }
    return [];
  });
  const [isCartOpen, setIsCartOpen] = useState(false);

  // Admin session token held strictly in React memory (never persisted in localStorage/sessionStorage)
  const [adminToken, setAdminToken] = useState<string | null>(null);
  const [authStatus, setAuthStatus] = useState<AuthStatusResponse>({
    authenticated: false,
    mode: 'unclaimed',
    backendMode: databaseService.getBackendMode(),
  });

  const [toast, setToast] = useState<ToastMessage | null>(null);

  const showToast = useCallback((text: string, tone: ToastMessage['tone'] = 'success') => {
    setToast({ id: Date.now(), text, tone });
  }, []);

  const dismissToast = useCallback(() => {
    setToast(null);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 4200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    applyThemeVariables(data.config.theme);
  }, [data.config.theme]);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage errors
    }
  }, [cart]);

  const refreshPublicData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const fresh = await databaseService.getPublicData();
      setData(fresh);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Impossible de charger les données du site.');
    } finally {
      setLoading(false);
    }
  }, []);

  const refreshAuthStatus = useCallback(async () => {
    try {
      const status = await databaseService.getAuthStatus(adminToken);
      setAuthStatus(status);
      if (!status.authenticated && adminToken) {
        setAdminToken(null);
      }
    } catch {
      // Keep current auth status if transient error
    }
  }, [adminToken]);

  useEffect(() => {
    void refreshPublicData();
    void refreshAuthStatus();
  }, [refreshPublicData, refreshAuthStatus]);

  const addToCart = useCallback(
    (product: ProductItem, quantity = 1) => {
      const qty = Math.max(1, quantity);
      setCart((prev) => {
        const existing = prev.find((item) => item.product.id === product.id);
        if (existing) {
          return prev.map((item) =>
            item.product.id === product.id ? { ...item, quantity: item.quantity + qty } : item
          );
        }
        return [...prev, { product, quantity: qty }];
      });
      showToast(`${product.name} ajouté au panier`);
      setIsCartOpen(true);
    },
    [showToast]
  );

  const updateCartQuantity = useCallback((productId: string, quantity: number) => {
    if (quantity <= 0) {
      setCart((prev) => prev.filter((item) => item.product.id !== productId));
      return;
    }
    setCart((prev) =>
      prev.map((item) => (item.product.id === productId ? { ...item, quantity } : item))
    );
  }, []);

  const removeFromCart = useCallback((productId: string) => {
    setCart((prev) => prev.filter((item) => item.product.id !== productId));
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  const loginAdmin = useCallback(async (passcode: string) => {
    const res = await databaseService.loginAdmin(passcode);
    setAdminToken(res.token);
    setAuthStatus((prev) => ({ ...prev, authenticated: true }));
  }, []);

  const setupAdminPasscode = useCallback(async (passcode: string) => {
    const res = await databaseService.setupAdminPasscode(passcode);
    setAdminToken(res.token);
    setAuthStatus((prev) => ({ ...prev, authenticated: true, mode: 'claimed' }));
  }, []);

  const logoutAdmin = useCallback(async () => {
    await databaseService.logoutAdmin(adminToken);
    setAdminToken(null);
    setAuthStatus((prev) => ({ ...prev, authenticated: false }));
  }, [adminToken]);

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const cartSubtotal = useMemo(
    () =>
      cart.reduce(
        (sum, item) => sum + (item.product.promoPrice ?? item.product.price) * item.quantity,
        0
      ),
    [cart]
  );

  const value: StudioContextValue = {
    data,
    loading,
    error,
    refreshPublicData,
    setPublicData: setData,
    cart,
    cartCount,
    cartSubtotal,
    isCartOpen,
    setIsCartOpen,
    addToCart,
    updateCartQuantity,
    removeFromCart,
    clearCart,
    adminToken,
    authStatus,
    refreshAuthStatus,
    loginAdmin,
    setupAdminPasscode,
    logoutAdmin,
    toast,
    showToast,
    dismissToast,
  };

  return <StudioContext.Provider value={value}>{children}</StudioContext.Provider>;
}

export function useStudio() {
  const ctx = useContext(StudioContext);
  if (!ctx) {
    throw new Error('useStudio doit être utilisé à l’intérieur de StudioProvider');
  }
  return ctx;
}
