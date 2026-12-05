import React, { createContext, useContext, useMemo, useState } from 'react';
import {
  DEFAULT_CUSTOMER_SESSION,
  INITIAL_CATEGORIES,
  INITIAL_CUSTOMERS,
  INITIAL_ORDERS,
  INITIAL_PRODUCTS,
  INITIAL_STORE_SETTINGS,
} from '../data/demoData';
import {
  AdminPage,
  AppMode,
  CartItem,
  Category,
  Customer,
  CustomerPage,
  DeliveryType,
  Order,
  OrderStatus,
  PaymentMethod,
  Product,
  StoreSettings,
  UserSession,
} from '../types';
import { checkDeliveryCoverage, checkStoreOperationalStatus } from '../utils/geo';

interface ToastMessage {
  id: number;
  text: string;
  tone: 'info' | 'success' | 'error';
}

interface AppContextValue {
  mode: AppMode;
  setMode: (mode: AppMode) => void;
  customerPage: CustomerPage;
  setCustomerPage: (page: CustomerPage) => void;
  adminPage: AdminPage;
  setAdminPage: (page: AdminPage) => void;

  categories: Category[];
  products: Product[];
  customers: Customer[];
  orders: Order[];
  storeSettings: StoreSettings;
  cart: CartItem[];
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  selectedProduct: Product | null;
  setSelectedProduct: (product: Product | null) => void;

  session: UserSession | null;
  loginDemo: (role: 'pelanggan' | 'admin', email?: string, name?: string) => void;
  registerDemo: (payload: {
    name: string;
    email: string;
    phone: string;
    address: string;
    areaName: string;
    lat: number;
    lng: number;
  }) => void;
  logoutDemo: () => void;

  addToCart: (
    product: Product,
    quantity: number,
    spice: string,
    topping: string,
    notes?: string
  ) => void;
  updateCartQuantity: (cartItemId: string, delta: number) => void;
  removeFromCart: (cartItemId: string) => void;
  clearCart: () => void;
  cartTotalCount: number;
  cartSubtotal: number;

  submitOrderDemo: (payload: {
    customerName: string;
    customerPhone: string;
    address: string;
    areaName: string;
    latitude: number;
    longitude: number;
    deliveryType: DeliveryType;
    paymentMethod: PaymentMethod;
    paymentChannelDetail?: string;
    notes?: string;
  }) => { ok: boolean; order?: Order; message: string };

  saveProduct: (product: Omit<Product, 'id' | 'soldCount'> & { id?: number }) => void;
  deleteProduct: (id: number) => void;
  saveCategory: (category: Omit<Category, 'id'> & { id?: number }) => void;
  deleteCategory: (id: number) => void;
  updateOrderStatus: (orderId: string, status: OrderStatus) => void;
  assignOrderCourier: (orderId: string, courierName: string) => void;
  updateStoreSettings: (next: StoreSettings) => void;

  toasts: ToastMessage[];
  notify: (text: string, tone?: 'info' | 'success' | 'error') => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [mode, setMode] = useState<AppMode>('customer');
  const [customerPage, setCustomerPage] = useState<CustomerPage>('beranda');
  const [adminPage, setAdminPage] = useState<AdminPage>('dashboard');

  const [categories, setCategories] = useState<Category[]>(INITIAL_CATEGORIES);
  const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS);
  const [customers, setCustomers] = useState<Customer[]>(INITIAL_CUSTOMERS);
  const [orders, setOrders] = useState<Order[]>(INITIAL_ORDERS);
  const [storeSettings, setStoreSettings] = useState<StoreSettings>(INITIAL_STORE_SETTINGS);

  const [cart, setCart] = useState<CartItem[]>([
    {
      id: 'init-101',
      product: INITIAL_PRODUCTS[0],
      quantity: 2,
      selectedSpice: 'Sedang',
      selectedTopping: 'Original Bawang',
    },
    {
      id: 'init-103',
      product: INITIAL_PRODUCTS[2],
      quantity: 1,
      selectedSpice: 'Saos Pedas',
      selectedTopping: 'Ekstra Katsuobushi',
    },
  ]);

  const [isCartOpen, setIsCartOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [session, setSession] = useState<UserSession | null>(DEFAULT_CUSTOMER_SESSION);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const notify = (text: string, tone: 'info' | 'success' | 'error' = 'info') => {
    const id = Date.now() + Math.floor(Math.random() * 1000);
    setToasts((prev) => [...prev, { id, text, tone }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4200);
  };

  const loginDemo = (role: 'pelanggan' | 'admin', email?: string, name?: string) => {
    if (role === 'admin') {
      setSession({
        id: 99,
        name: name || 'Admin UMKM Balun Ijuk (Demo)',
        email: email || 'admin@cimoltakoyaki.id',
        phone: storeSettings.phone,
        role: 'admin',
        defaultAddress: storeSettings.address,
        defaultArea: 'Balun Ijuk Pusat',
        latitude: storeSettings.latitude,
        longitude: storeSettings.longitude,
        isDemo: true,
      });
      setMode('admin');
      setAdminPage('dashboard');
      notify('Masuk sebagai Admin (Mode Demo — Data tersimpan sementara di browser).', 'info');
    } else {
      setSession({
        ...DEFAULT_CUSTOMER_SESSION,
        name: name || DEFAULT_CUSTOMER_SESSION.name,
        email: email || DEFAULT_CUSTOMER_SESSION.email,
      });
      setMode('customer');
      notify('Masuk sebagai Pelanggan (Mode Demo).', 'success');
    }
  };

  const registerDemo = (payload: {
    name: string;
    email: string;
    phone: string;
    address: string;
    areaName: string;
    lat: number;
    lng: number;
  }) => {
    const newId = customers.length + 10;
    const newCustomer: Customer = {
      id: newId,
      name: `${payload.name} (DEMO)`,
      email: payload.email,
      phone: payload.phone,
      address: payload.address,
      areaName: payload.areaName,
      latitude: payload.lat,
      longitude: payload.lng,
      totalOrders: 0,
      totalSpent: 0,
      lastOrderAt: 'Baru terdaftar (Demo)',
      isDemo: true,
    };
    setCustomers((prev) => [newCustomer, ...prev]);
    setSession({
      id: newId,
      name: `${payload.name} (Demo)`,
      email: payload.email,
      phone: payload.phone,
      role: 'pelanggan',
      defaultAddress: payload.address,
      defaultArea: payload.areaName,
      latitude: payload.lat,
      longitude: payload.lng,
      isDemo: true,
    });
    setCustomerPage('katalog');
    notify('Registrasi Demo berhasil di memori browser (belum terhubung ke MySQL).', 'info');
  };

  const logoutDemo = () => {
    setSession(null);
    setMode('customer');
    notify('Anda keluar dari sesi Demo.', 'info');
  };

  const addToCart = (
    product: Product,
    quantity: number,
    spice: string,
    topping: string,
    notes?: string
  ) => {
    setCart((prev) => {
      const existingIndex = prev.findIndex(
        (item) =>
          item.product.id === product.id &&
          item.selectedSpice === spice &&
          item.selectedTopping === topping
      );
      if (existingIndex >= 0) {
        const updated = [...prev];
        updated[existingIndex] = {
          ...updated[existingIndex],
          quantity: updated[existingIndex].quantity + quantity,
          notes: notes || updated[existingIndex].notes,
        };
        return updated;
      }
      return [
        ...prev,
        {
          id: `${product.id}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          product,
          quantity,
          selectedSpice: spice,
          selectedTopping: topping,
          notes,
        },
      ];
    });
    notify(`${product.name} ditambahkan ke keranjang.`, 'success');
  };

  const updateCartQuantity = (cartItemId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.id === cartItemId ? { ...item, quantity: item.quantity + delta } : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const removeFromCart = (cartItemId: string) => {
    setCart((prev) => prev.filter((item) => item.id !== cartItemId));
  };

  const clearCart = () => setCart([]);

  const cartTotalCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const cartSubtotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0),
    [cart]
  );

  const submitOrderDemo: AppContextValue['submitOrderDemo'] = (payload) => {
    if (cart.length === 0) {
      return { ok: false, message: 'Keranjang belanja masih kosong.' };
    }

    const opStatus = checkStoreOperationalStatus(storeSettings);
    if (!opStatus.isOpen) {
      return {
        ok: false,
        message: `Toko sedang tutup (${opStatus.label}): ${opStatus.detail}`,
      };
    }

    const coverage = checkDeliveryCoverage(
      payload.latitude,
      payload.longitude,
      storeSettings,
      cartSubtotal,
      payload.areaName,
      payload.deliveryType
    );

    if (!coverage.isWithinZone) {
      return {
        ok: false,
        message: `Checkout ditolak oleh sistem GIS: ${coverage.reason}`,
      };
    }

    const now = new Date();
    const formattedTime = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(
      2,
      '0'
    )}-${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(
      2,
      '0'
    )}:${String(now.getMinutes()).padStart(2, '0')}`;

    const newOrder: Order = {
      id: `DEMO-ORD-${now.getFullYear()}-${String(orders.length + 15).padStart(3, '0')}`,
      customerId: session?.id ?? 0,
      customerName: `${payload.customerName} (DEMO)`,
      customerPhone: payload.customerPhone,
      address:
        payload.deliveryType === 'ambil_outlet'
          ? `Ambil di Outlet (${storeSettings.address})`
          : payload.address,
      areaName:
        payload.deliveryType === 'ambil_outlet' ? 'Ambil di Outlet' : payload.areaName,
      latitude: payload.latitude,
      longitude: payload.longitude,
      distanceKm: coverage.distanceKm,
      isWithinZone: true,
      deliveryType: payload.deliveryType,
      items: cart.map((c) => ({
        productId: c.product.id,
        productName: c.product.name,
        quantity: c.quantity,
        unitPrice: c.product.price,
        spiceLevel: c.selectedSpice,
        topping: c.selectedTopping,
      })),
      subtotal: cartSubtotal,
      deliveryFee: coverage.deliveryFee,
      total: cartSubtotal + coverage.deliveryFee,
      paymentMethod: payload.paymentMethod,
      paymentChannelDetail: payload.paymentChannelDetail,
      status: 'menunggu',
      createdAt: formattedTime,
      notes: payload.notes,
      isDemo: true,
    };

    setOrders((prev) => [newOrder, ...prev]);
    clearCart();
    return {
      ok: true,
      order: newOrder,
      message:
        'Simulasi pesanan DEMO tercatat di tampilan frontend (belum tersimpan ke backend PHP/MySQL).',
    };
  };

  const saveProduct: AppContextValue['saveProduct'] = (input) => {
    if (input.id) {
      setProducts((prev) =>
        prev.map((p) => (p.id === input.id ? { ...p, ...input, id: p.id } : p))
      );
      notify('Produk diperbarui pada state DEMO.', 'success');
    } else {
      const nextId = products.reduce((max, p) => Math.max(max, p.id), 100) + 1;
      setProducts((prev) => [
        {
          ...input,
          id: nextId,
          soldCount: 0,
        },
        ...prev,
      ]);
      notify('Produk baru ditambahkan pada state DEMO.', 'success');
    }
  };

  const deleteProduct = (id: number) => {
    setProducts((prev) => prev.filter((p) => p.id !== id));
    notify('Produk dihapus dari state DEMO.', 'info');
  };

  const saveCategory: AppContextValue['saveCategory'] = (input) => {
    if (input.id) {
      setCategories((prev) =>
        prev.map((c) => (c.id === input.id ? { ...c, ...input, id: c.id } : c))
      );
      notify('Kategori diperbarui pada state DEMO.', 'success');
    } else {
      const nextId = categories.reduce((max, c) => Math.max(max, c.id), 0) + 1;
      setCategories((prev) => [...prev, { ...input, id: nextId }]);
      notify('Kategori baru ditambahkan pada state DEMO.', 'success');
    }
  };

  const deleteCategory = (id: number) => {
    setCategories((prev) => prev.filter((c) => c.id !== id));
    notify('Kategori dihapus dari state DEMO.', 'info');
  };

  const updateOrderStatus = (orderId: string, status: OrderStatus) => {
    setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, status } : o)));
    notify(`Status pesanan ${orderId} diubah ke "${status}" (Mode Demo).`, 'success');
  };

  const assignOrderCourier = (orderId: string, courierName: string) => {
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, courierName } : o))
    );
    notify(`Kurir untuk ${orderId} diperbarui (Mode Demo).`, 'success');
  };

  const updateStoreSettings = (next: StoreSettings) => {
    setStoreSettings({ ...next, isUsingDefaultCoord: false });
    notify(
      'Pengaturan UMKM (lokasi, jam operasional, ongkir, delivery & pembayaran) diperbarui pada state DEMO.',
      'success'
    );
  };

  return (
    <AppContext.Provider
      value={{
        mode,
        setMode,
        customerPage,
        setCustomerPage,
        adminPage,
        setAdminPage,
        categories,
        products,
        customers,
        orders,
        storeSettings,
        cart,
        isCartOpen,
        setIsCartOpen,
        selectedProduct,
        setSelectedProduct,
        session,
        loginDemo,
        registerDemo,
        logoutDemo,
        addToCart,
        updateCartQuantity,
        removeFromCart,
        clearCart,
        cartTotalCount,
        cartSubtotal,
        submitOrderDemo,
        saveProduct,
        deleteProduct,
        saveCategory,
        deleteCategory,
        updateOrderStatus,
        assignOrderCourier,
        updateStoreSettings,
        toasts,
        notify,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp harus digunakan di dalam AppProvider');
  return ctx;
}
