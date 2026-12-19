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
  addToCart: (product: ProductItem, quantity?: number, options?: { size?: string; color?: string }) => void;
  updateCartQuantity: (productId: string, quantity: number, size?: string, color?: string) => void;
  removeFromCart: (productId: string, size?: string, color?: string) => void;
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
const CART_STORAGE_KEY = 'bob_couture_cart_v1';

function hexToRgb(hex: string): { r: number; g: number; b: number } | null {
  const clean = hex.trim().replace('#', '');
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) return null;
  return {
    r: parseInt(clean.slice(0, 2), 16),
    g: parseInt(clean.slice(2, 4), 16),
    b: parseInt(clean.slice(4, 6), 16),
  };
}

function isDarkHex(hex: string): boolean {
  const rgb = hexToRgb(hex);
  if (!rgb) return true;
  const lum = (0.299 * rgb.r + 0.587 * rgb.g + 0.114 * rgb.b) / 255;
  return lum < 0.45;
}

function applyThemeVariables(theme: SiteTheme): void {
  const root = document.documentElement;
  const darkSurface = isDarkHex(theme.surfaceColor);
  const surfaceRgb = hexToRgb(theme.surfaceColor) || { r: 25, g: 23, b: 21 };
  const altRgb = hexToRgb(theme.surfaceAltColor) || { r: 34, g: 31, b: 28 };

  root.style.setProperty('--brand-primary', theme.primaryColor);
  root.style.setProperty('--brand-secondary', theme.secondaryColor);
  root.style.setProperty('--brand-accent', theme.accentColor);
  root.style.setProperty('--brand-surface', theme.surfaceColor);
  root.style.setProperty('--brand-surface-alt', theme.surfaceAltColor);
  root.style.setProperty('--brand-ink', darkSurface ? theme.textColor : theme.textColor);
  root.style.setProperty('--brand-muted', theme.mutedColor);
  root.style.setProperty('--brand-heading', darkSurface ? theme.textColor : theme.primaryColor);
  root.style.setProperty(
    '--brand-card',
    darkSurface ? `rgba(${altRgb.r}, ${altRgb.g}, ${altRgb.b}, 0.84)` : 'rgba(255, 255, 255, 0.92)'
  );
  root.style.setProperty('--brand-card-solid', darkSurface ? theme.surfaceAltColor : '#FFFFFF');
  root.style.setProperty(
    '--brand-surface-glass',
    `rgba(${surfaceRgb.r}, ${surfaceRgb.g}, ${surfaceRgb.b}, ${darkSurface ? '0.76' : '0.88'})`
  );
  root.style.setProperty(
    '--brand-surface-alt-glass',
    `rgba(${altRgb.r}, ${altRgb.g}, ${altRgb.b}, ${darkSurface ? '0.82' : '0.88'})`
  );
  root.style.setProperty(
    '--brand-border',
    darkSurface ? 'rgba(244, 239, 230, 0.12)' : 'rgba(0, 0, 0, 0.10)'
  );
  root.style.setProperty(
    '--brand-border-strong',
    darkSurface ? 'rgba(200, 169, 106, 0.45)' : 'rgba(0, 0, 0, 0.28)'
  );
  root.style.setProperty('--brand-btn-bg', darkSurface ? theme.accentColor : theme.primaryColor);
  root.style.setProperty('--brand-btn-text', darkSurface ? '#141210' : '#FAF7F2');
  root.style.setProperty('--brand-btn-hover', darkSurface ? '#D8BA7C' : theme.secondaryColor);
  root.style.setProperty(
    '--brand-input-bg',
    darkSurface ? 'rgba(18, 16, 15, 0.74)' : '#FFFFFF'
  );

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
      // Ignore storage failures
    }
    return [];
  });
  const [isCartOpen, setIsCartOpen] = useState(false);

  const [adminToken, setAdminToken] = useState<string | null>(null);
  const [authStatus, setAuthStatus] = useState<AuthStatusResponse>({
    authenticated: false,
    mode: 'unclaimed',
    backendMode: 'local-express',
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
      // Ignore storage failures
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
      // Ignore transient check failure
    }
  }, [adminToken]);

  useEffect(() => {
    void refreshPublicData();
  }, [refreshPublicData]);

  useEffect(() => {
    void refreshAuthStatus();
  }, [refreshAuthStatus]);

  const addToCart = useCallback(
    (product: ProductItem, quantity = 1, options?: { size?: string; color?: string }) => {
      if (product.availability !== 'disponible' || product.price === null) {
        showToast('Cette création est réalisée sur devis ou sur commande.', 'info');
        return;
      }
      const qty = Math.max(1, quantity);
      const selectedSize = options?.size || product.sizes[0];
      const selectedColor = options?.color || product.colors[0];

      setCart((prev) => {
        const existing = prev.find(
          (item) =>
            item.product.id === product.id &&
            item.selectedSize === selectedSize &&
            item.selectedColor === selectedColor
        );
        if (existing) {
          return prev.map((item) =>
            item.product.id === product.id &&
            item.selectedSize === selectedSize &&
            item.selectedColor === selectedColor
              ? { ...item, quantity: item.quantity + qty }
              : item
          );
        }
        return [...prev, { product, quantity: qty, selectedSize, selectedColor }];
      });
      showToast(`${product.name} ajouté à votre sélection.`);
      setIsCartOpen(true);
    },
    [showToast]
  );

  const updateCartQuantity = useCallback(
    (productId: string, quantity: number, size?: string, color?: string) => {
      if (quantity <= 0) {
        setCart((prev) =>
          prev.filter(
            (item) =>
              !(
                item.product.id === productId &&
                item.selectedSize === size &&
                item.selectedColor === color
              )
          )
        );
        return;
      }
      setCart((prev) =>
        prev.map((item) =>
          item.product.id === productId &&
          item.selectedSize === size &&
          item.selectedColor === color
            ? { ...item, quantity }
            : item
        )
      );
    },
    []
  );

  const removeFromCart = useCallback((productId: string, size?: string, color?: string) => {
    setCart((prev) =>
      prev.filter(
        (item) =>
          !(
            item.product.id === productId &&
            item.selectedSize === size &&
            item.selectedColor === color
          )
      )
    );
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
        (sum, item) =>
          sum + (item.product.promoPrice ?? item.product.price ?? 0) * item.quantity,
        0
      ),
    [cart]
  );

  return (
    <StudioContext.Provider
      value={{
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
      }}
    >
      {children}
    </StudioContext.Provider>
  );
}

export function useStudio() {
  const ctx = useContext(StudioContext);
  if (!ctx) {
    throw new Error('useStudio doit être utilisé à l’intérieur de StudioProvider');
  }
  return ctx;
}
