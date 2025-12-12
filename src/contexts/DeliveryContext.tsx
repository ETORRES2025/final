import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';

export interface CartItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  image?: string;
  description?: string;
  options?: {
    fries?: string;
    creams?: string[];
    note?: string;
  };
}

export interface Order {
  id: string;
  userId: string;
  clientName: string;
  clientPhone?: string;
  clientEmail?: string;
  restaurantName: string;
  items: string;
  total: number;
  status: 'pending' | 'preparing' | 'ready' | 'picked_up' | 'delivering' | 'delivered' | 'cancelled';
  address: string;
  location: { lat: number; lng: number };
  driverId?: string;
  createdAt: string;
  storeLocation?: { lat: number; lng: number };
  driverLocation?: { lat: number; lng: number };
  driverStartLocation?: { lat: number; lng: number };
  rating?: number;
}

export interface Driver {
  id: string;
  name: string;
  status: 'offline' | 'online' | 'busy';
  location?: { lat: number; lng: number };
}

interface DeliveryContextType {
  // Cart Logic
  cart: CartItem[];
  addToCart: (item: CartItem) => void;
  removeFromCart: (id: string) => void;
  updateQuantity: (id: string, quantity: number) => void;
  clearCart: () => void;
  isCartOpen: boolean;
  setIsCartOpen: (isOpen: boolean) => void;
  getCartTotal: () => number;
  getCartCount: () => number;
  deliveryLocation: { lat: number; lng: number; address: string } | null;
  setDeliveryLocation: (location: { lat: number; lng: number; address: string } | null) => void;

  // Delivery Logic
  orders: Order[];
  drivers: Driver[];
  activeOrder: Order | null; // Deprecated
  createOrder: (order: Omit<Order, 'id' | 'createdAt' | 'status'>) => void;
  assignOrder: (orderId: string, driverId: string) => void;
  updateOrderStatus: (orderId: string, status: Order['status']) => void;
  registerDriver: (driver: Driver) => void;
  setDriverStatus: (driverId: string, status: Driver['status']) => void;
  getDriverOrders: (driverId: string) => Order[];
  getClientActiveOrder: (userId: string) => Order | null;
  updateDriverLocation: (orderId: string, lat: number, lng: number) => void;
  rateOrder: (orderId: string, rating: number) => void;
}

const DeliveryContext = createContext<DeliveryContextType | undefined>(undefined);

export const DeliveryProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // --- Cart State ---
  const [cart, setCart] = useState<CartItem[]>(() => {
    const saved = localStorage.getItem('bellavista_cart');
    return saved ? JSON.parse(saved) : [];
  });
  const [isCartOpen, setIsCartOpen] = useState(false);

  useEffect(() => {
    localStorage.setItem('bellavista_cart', JSON.stringify(cart));
  }, [cart]);

  const addToCart = useCallback((item: CartItem) => {
    setCart(prev => {
      // Check if item with same ID AND same options exists
      const existing = prev.find(i => 
        i.id === item.id && 
        JSON.stringify(i.options) === JSON.stringify(item.options)
      );

      if (existing) {
        return prev.map(i => 
          (i.id === item.id && JSON.stringify(i.options) === JSON.stringify(item.options))
            ? { ...i, quantity: i.quantity + item.quantity } 
            : i
        );
      }
      // If options are different, add as new item (using a composite ID internally if needed, or just relying on index/unique object)
      // For simplicity here we just append. To avoid key conflicts in lists, we might want to generate a unique ID for the cart item.
      // Let's modify the ID to be unique if it's a duplicate product with different options
      const uniqueId = `${item.id}-${Date.now()}`;
      return [...prev, { ...item, id: uniqueId }];
    });
    setIsCartOpen(true);
  }, []);

  const removeFromCart = useCallback((id: string) => {
    setCart(prev => prev.filter(i => i.id !== id));
  }, []);

  const updateQuantity = useCallback((id: string, quantity: number) => {
    setCart(prev => prev.map(item => item.id === id ? { ...item, quantity } : item));
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  const getCartTotal = useCallback(() => {
    return cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  }, [cart]);

  const getCartCount = useCallback(() => {
    return cart.reduce((sum, item) => sum + item.quantity, 0);
  }, [cart]);

  const [deliveryLocation, setDeliveryLocation] = useState<{ lat: number; lng: number; address: string } | null>(null);

  // --- Delivery State ---
  const [orders, setOrders] = useState<Order[]>(() => {
    const saved = localStorage.getItem('bellavista_orders');
    return saved ? JSON.parse(saved) : [];
  });

  const [drivers, setDrivers] = useState<Driver[]>(() => {
    const saved = localStorage.getItem('bellavista_drivers');
    return saved ? JSON.parse(saved) : [
      { id: 'd1', name: 'Jhefferson (Demo)', status: 'offline' }
    ];
  });

  useEffect(() => {
    localStorage.setItem('bellavista_orders', JSON.stringify(orders));
  }, [orders]);

  useEffect(() => {
    localStorage.setItem('bellavista_drivers', JSON.stringify(drivers));
  }, [drivers]);

  // --- Cross-Tab Synchronization ---
  // --- Cross-Tab Synchronization (BroadcastChannel) ---
  const isRemoteUpdate = React.useRef(false);

  useEffect(() => {
    const channel = new BroadcastChannel('bellavista_sync');

    channel.onmessage = (event) => {
      const { type, payload } = event.data;
      
      if (type === 'ORDERS_UPDATE') {
        isRemoteUpdate.current = true;
        setOrders(prev => {
          const currentStr = JSON.stringify(prev);
          const newStr = JSON.stringify(payload);
          if (currentStr !== newStr) {
            return payload;
          }
          return prev;
        });
      }
      
      if (type === 'DRIVERS_UPDATE') {
        isRemoteUpdate.current = true;
        setDrivers(prev => {
            const currentStr = JSON.stringify(prev);
            const newStr = JSON.stringify(payload);
            if (currentStr !== newStr) {
              return payload;
            }
            return prev;
        });
      }
    };

    // Fallback: Listen for localStorage changes (robust cross-tab sync)
    const handleStorageChange = (e: StorageEvent) => {
        if (e.key === 'bellavista_orders' && e.newValue) {
            isRemoteUpdate.current = true;
            setOrders(JSON.parse(e.newValue));
        }
        if (e.key === 'bellavista_drivers' && e.newValue) {
            isRemoteUpdate.current = true;
            setDrivers(JSON.parse(e.newValue));
        }
    };

    window.addEventListener('storage', handleStorageChange);

    return () => {
        channel.close();
        window.removeEventListener('storage', handleStorageChange);
    };
  }, []);

  // Broadcast updates whenever state changes
  useEffect(() => {
    if (isRemoteUpdate.current) {
        isRemoteUpdate.current = false;
        return;
    }
    const channel = new BroadcastChannel('bellavista_sync');
    channel.postMessage({ type: 'ORDERS_UPDATE', payload: orders });
    localStorage.setItem('bellavista_orders', JSON.stringify(orders));
    return () => channel.close();
  }, [orders]);

  useEffect(() => {
    if (isRemoteUpdate.current) {
        isRemoteUpdate.current = false;
        return;
    }
    const channel = new BroadcastChannel('bellavista_sync');
    channel.postMessage({ type: 'DRIVERS_UPDATE', payload: drivers });
    localStorage.setItem('bellavista_drivers', JSON.stringify(drivers));
    return () => channel.close();
  }, [drivers]);

  // ... (rest of file)

  const createOrder = useCallback((orderData: Omit<Order, 'id' | 'createdAt' | 'status'>) => {
    const newOrder: Order = {
      ...orderData,
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
      status: 'pending',
      storeLocation: { lat: -12.055248, lng: -77.045363 } 
    };
    setOrders(prev => [newOrder, ...prev]);
    clearCart(); // Clear cart after order
  }, [clearCart]);

  const assignOrder = useCallback((orderId: string, driverId: string) => {
    setOrders(prev => prev.map(o => {
        if (o.id === orderId) {
            // Set driverStartLocation to current driver location or store location offset if not available
            // For now, we use a default offset from store as "Driver Start"
            const driverStart = { lat: -12.055248 - 0.001, lng: -77.045363 - 0.001 };
            return { 
                ...o, 
                driverId, 
                status: 'preparing',
                driverStartLocation: driverStart,
                driverLocation: driverStart // Initialize current location too
            };
        }
        return o;
    }));
  }, []);

  const updateOrderStatus = useCallback((orderId: string, status: Order['status']) => {
    setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status } : o));
  }, []);

  const registerDriver = useCallback((driver: Driver) => {
    setDrivers(prev => {
      if (prev.find(d => d.id === driver.id)) return prev;
      return [...prev, driver];
    });
  }, []);

  const setDriverStatus = useCallback((driverId: string, status: Driver['status']) => {
    setDrivers(prev => prev.map(d => d.id === driverId ? { ...d, status } : d));
  }, []);
  const getDriverOrders = useCallback((driverId: string) => {
    return orders.filter(o => o.driverId === driverId || (o.status === 'pending' && !o.driverId));
  }, [orders]);

  const getClientActiveOrder = useCallback((userId: string) => {
    // Allow 'delivered' status so we can show the completion screen
    // BUT exclude if already rated (rating > 0) so it disappears
    return orders.find(o => o.userId === userId && o.status !== 'cancelled' && (!o.rating || o.rating === 0)) || null;
  }, [orders]);

  return (
    <DeliveryContext.Provider value={{
      cart,
      addToCart,
      removeFromCart,
      updateQuantity,
      clearCart,
      isCartOpen,
      setIsCartOpen,
      getCartTotal,
      getCartCount,
      deliveryLocation,
      setDeliveryLocation,
      orders,
      drivers,
      activeOrder: null,
      createOrder,
      assignOrder,
      updateOrderStatus,
      registerDriver,
      setDriverStatus,
      getDriverOrders,
      getClientActiveOrder,
      updateDriverLocation: useCallback((orderId: string, lat: number, lng: number) => {
        console.log(`📍 [Context] Updating driver location for ${orderId}:`, lat, lng);
        setOrders(prev => prev.map(o => o.id === orderId ? { ...o, driverLocation: { lat, lng } } : o));
      }, []),
      rateOrder: useCallback((orderId: string, rating: number) => {
        setOrders(prev => prev.map(o => o.id === orderId ? { ...o, rating } : o));
      }, []),
    }}>
      {children}
    </DeliveryContext.Provider>
  );
};

export const useDelivery = () => {
  const context = useContext(DeliveryContext);
  if (!context) throw new Error('useDelivery must be used within a DeliveryProvider');
  return context;
};
