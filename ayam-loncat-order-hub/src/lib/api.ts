// API client untuk AyamLoncat Order Hub
// Fetch dari backend POS di http://localhost:5000

const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:5000";
const API_URL = `${API_BASE}/api`;

export interface MenuItem {
  id: string | number;
  name: string;
  description: string;
  price: number;
  category_id: number;
  image_url?: string;
  stock: number;
  is_active: boolean;
  is_popular?: boolean;
  is_new?: boolean;
  is_spicy?: boolean;
  discount?: number;
}

export interface Category {
  id: number | string;
  name: string;
  description?: string;
}

// Fetch semua menu items
export async function fetchMenuItems(): Promise<MenuItem[]> {
  try {
    const response = await fetch(`${API_URL}/menu/public`);
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }
    const data = await response.json();
    return Array.isArray(data) ? data : data.data || [];
  } catch (error) {
    console.error("Failed to fetch menu items:", error);
    throw error;
  }
}

// Fetch menu items berdasarkan kategori
export async function fetchMenuByCategory(
  categoryId: number | string
): Promise<MenuItem[]> {
  try {
    const response = await fetch(`${API_URL}/menu?category=${categoryId}`);
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }
    const data = await response.json();
    return Array.isArray(data) ? data : data.data || [];
  } catch (error) {
    console.error(`Failed to fetch menu for category ${categoryId}:`, error);
    throw error;
  }
}

// Fetch semua kategori (public)
export async function fetchCategories(): Promise<Category[]> {
  try {
    const response = await fetch(`${API_URL}/categories/public`);
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }
    const data = await response.json();
    return Array.isArray(data) ? data : data.data || [];
  } catch (error) {
    console.error("Failed to fetch categories:", error);
    throw error;
  }
}

export async function fetchPublicPromotions() {
  const res = await fetch(`${API_URL}/promotions/public`);
  if (!res.ok) throw new Error("Failed to fetch promotions");
  return res.json();
}

// Fetch detail menu item
export async function fetchMenuItemById(
  id: string | number
): Promise<MenuItem | null> {
  try {
    const response = await fetch(`${API_URL}/menu/${id}`);
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }
    const data = await response.json();
    return data || null;
  } catch (error) {
    console.error(`Failed to fetch menu item ${id}:`, error);
    return null;
  }
}

// Submit order (customer order - public)
export async function submitOrder(orderData: any) {
  try {
    const response = await fetch(`${API_URL}/orders/public`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(orderData),
    });
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || `HTTP ${response.status}: ${response.statusText}`);
    }
    return await response.json();
  } catch (error) {
    console.error("Failed to submit order:", error);
    throw error;
  }
}

// Initialize Midtrans payment
export async function initializePayment(orderId: string) {
  try {
    const response = await fetch(`${API_URL}/payment/orders/${orderId}/initialize`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
    });
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || `HTTP ${response.status}: ${response.statusText}`);
    }
    const result = await response.json();
    return result.data;
  } catch (error) {
    console.error("Failed to initialize payment:", error);
    throw error;
  }
}

// Get order by ID (public)
export async function getOrderById(orderId: string) {
  try {
    const response = await fetch(`${API_URL}/orders/public/${orderId}`);
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }
    return await response.json();
  } catch (error) {
    console.error("Failed to get order:", error);
    throw error;
  }
}

// Get order by order number (public)
export async function getOrderByNumber(orderNumber: string) {
  try {
    const response = await fetch(`${API_URL}/orders/public/number/${orderNumber}`);
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }
    return await response.json();
  } catch (error) {
    console.error("Failed to get order:", error);
    throw error;
  }
}
