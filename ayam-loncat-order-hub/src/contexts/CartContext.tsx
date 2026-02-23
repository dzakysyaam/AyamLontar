import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';

export interface CartItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  image?: string;
  notes?: string;
}

interface CartContextType {
  items: CartItem[];
  tableNumber: string;
  orderType: 'dine-in' | 'takeaway';
  paymentMethod: 'cash' | 'midtrans';
  setTableNumber: (num: string) => void;
  setOrderType: (type: 'dine-in' | 'takeaway') => void;
  setPaymentMethod: (method: 'cash' | 'midtrans') => void;
  addItem: (item: Omit<CartItem, 'quantity'>) => void;
  removeItem: (id: string) => void;
  updateQuantity: (id: string, quantity: number) => void;
  updateNotes: (id: string, notes: string) => void;
  clearCart: () => void;
  totalItems: number;
  subtotal: number;
  tax: number;
  total: number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

const TAX_RATE = 0.1; // 10% PPN
const CART_STORAGE_KEY = 'ayamloncat_cart';
const CART_STATE_STORAGE_KEY = 'ayamloncat_cart_state';

// Load cart from localStorage
function loadCartFromStorage(): CartItem[] {
  try {
    const stored = localStorage.getItem(CART_STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
}

// Load cart state from localStorage
function loadCartStateFromStorage() {
  try {
    const stored = localStorage.getItem(CART_STATE_STORAGE_KEY);
    if (stored) {
      const state = JSON.parse(stored);
      return {
        tableNumber: state.tableNumber || '',
        orderType: (state.orderType || 'dine-in') as 'dine-in' | 'takeaway',
        paymentMethod: (state.paymentMethod || 'midtrans') as 'cash' | 'midtrans',
      };
    }
  } catch {}
  return {
    tableNumber: '',
    orderType: 'dine-in' as const,
    paymentMethod: 'midtrans' as const,
  };
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(loadCartFromStorage);
  const initialState = loadCartStateFromStorage();
  const [tableNumber, setTableNumberState] = useState(initialState.tableNumber);
  const [orderType, setOrderTypeState] = useState<'dine-in' | 'takeaway'>(initialState.orderType);
  const [paymentMethod, setPaymentMethodState] = useState<'cash' | 'midtrans'>(initialState.paymentMethod);

  // Save to localStorage whenever items change
  useEffect(() => {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
  }, [items]);

  // Save state to localStorage whenever state changes
  useEffect(() => {
    localStorage.setItem(CART_STATE_STORAGE_KEY, JSON.stringify({
      tableNumber,
      orderType,
      paymentMethod,
    }));
  }, [tableNumber, orderType, paymentMethod]);

  const setTableNumber = useCallback((num: string) => {
    setTableNumberState(num);
  }, []);

  const setOrderType = useCallback((type: 'dine-in' | 'takeaway') => {
    setOrderTypeState(type);
  }, []);

  const setPaymentMethod = useCallback((method: 'cash' | 'midtrans') => {
    setPaymentMethodState(method);
  }, []);

  const addItem = useCallback((item: Omit<CartItem, 'quantity'>) => {
    setItems((prev) => {
      const existing = prev.find((i) => i.id === item.id);
      if (existing) {
        return prev.map((i) =>
          i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i
        );
      }
      return [...prev, { ...item, quantity: 1 }];
    });
  }, []);

  const removeItem = useCallback((id: string) => {
    setItems((prev) => prev.filter((i) => i.id !== id));
  }, []);

  const updateQuantity = useCallback((id: string, quantity: number) => {
    if (quantity <= 0) {
      setItems((prev) => prev.filter((i) => i.id !== id));
    } else {
      setItems((prev) =>
        prev.map((i) => (i.id === id ? { ...i, quantity } : i))
      );
    }
  }, []);

  const updateNotes = useCallback((id: string, notes: string) => {
    setItems((prev) =>
      prev.map((i) => (i.id === id ? { ...i, notes } : i))
    );
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
    setTableNumberState('');
    localStorage.removeItem(CART_STORAGE_KEY);
    localStorage.removeItem(CART_STATE_STORAGE_KEY);
  }, []);

  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const tax = Math.round(subtotal * TAX_RATE);
  const total = subtotal + tax;

  return (
    <CartContext.Provider
      value={{
        items,
        tableNumber,
        orderType,
        paymentMethod,
        setTableNumber,
        setOrderType,
        setPaymentMethod,
        addItem,
        removeItem,
        updateQuantity,
        updateNotes,
        clearCart,
        totalItems,
        subtotal,
        tax,
        total,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}
