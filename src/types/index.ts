export type AppMode = 'customer' | 'admin';

export type CustomerPage =
  | 'beranda'
  | 'katalog'
  | 'peta-gis'
  | 'checkout'
  | 'riwayat'
  | 'akun';

export type AdminPage =
  | 'dashboard'
  | 'produk'
  | 'kategori'
  | 'pesanan'
  | 'pelanggan'
  | 'peta-pelanggan'
  | 'pengaturan-lokasi'
  | 'operasional-pembayaran'
  | 'laporan'
  | 'analisis-geospatial';

export interface Category {
  id: number;
  name: string;
  slug: string;
  description: string;
  isActive: boolean;
}

export interface Product {
  id: number;
  categoryId: number;
  name: string;
  slug: string;
  description: string;
  price: number;
  unitLabel: string;
  imageUrl: string | null;
  visualType?: 'photo' | 'combo' | 'drink';
  spiceLevels: string[];
  toppings: string[];
  stock: number;
  isAvailable: boolean;
  isFeatured: boolean;
  soldCount: number;
}

export interface CartItem {
  id: string;
  product: Product;
  quantity: number;
  selectedSpice: string;
  selectedTopping: string;
  notes?: string;
}

export interface LatLngPoint {
  lat: number;
  lng: number;
}

export type BoundaryType = 'radius' | 'polygon';

export type StoreOpenMode = 'otomatis' | 'buka' | 'tutup';

export type ShippingFeeMode = 'per_km' | 'flat' | 'zona';

export interface DeliveryDestinationArea {
  id: string;
  areaName: string;
  subLocations: string;
  customFee: number;
  estimatedMinutes: number;
  isActive: boolean;
}

export interface EWalletChannel {
  id: string;
  provider: string;
  accountNumber: string;
  accountName: string;
  isActive: boolean;
}

export interface BankChannel {
  id: string;
  bankName: string;
  accountNumber: string;
  accountHolder: string;
  isActive: boolean;
}

export interface PaymentConfig {
  codEnabled: boolean;
  qrisEnabled: boolean;
  qrisLabel: string;
  eWallets: EWalletChannel[];
  banks: BankChannel[];
}

export interface StoreSettings {
  storeName: string;
  address: string;
  village: string;
  district: string;
  regency: string;
  province: string;
  phone: string;
  operatingHours: string;
  openTime: string;
  closeTime: string;
  openMode: StoreOpenMode;
  closedMessage: string;
  allowSelfPickup: boolean;
  latitude: number;
  longitude: number;
  boundaryType: BoundaryType;
  deliveryRadiusKm: number;
  deliveryPolygon: LatLngPoint[];
  shippingFeeMode: ShippingFeeMode;
  baseDeliveryFee: number;
  feePerKm: number;
  flatDeliveryFee: number;
  freeDeliveryEnabled: boolean;
  freeDeliveryMinOrder: number;
  deliveryAreas: DeliveryDestinationArea[];
  paymentConfig: PaymentConfig;
  isUsingDefaultCoord: boolean;
}

export type OrderStatus =
  | 'menunggu'
  | 'diproses'
  | 'dikirim'
  | 'selesai'
  | 'ditolak_luar_wilayah';

export type PaymentMethod = 'COD' | 'QRIS' | 'E-Wallet' | 'Transfer Bank';

export type DeliveryType = 'kurir' | 'ambil_outlet';

export interface OrderItem {
  productId: number;
  productName: string;
  quantity: number;
  unitPrice: number;
  spiceLevel: string;
  topping: string;
}

export interface Order {
  id: string;
  customerId: number;
  customerName: string;
  customerPhone: string;
  address: string;
  areaName: string;
  latitude: number;
  longitude: number;
  distanceKm: number;
  isWithinZone: boolean;
  deliveryType: DeliveryType;
  courierName?: string;
  items: OrderItem[];
  subtotal: number;
  deliveryFee: number;
  total: number;
  paymentMethod: PaymentMethod;
  paymentChannelDetail?: string;
  status: OrderStatus;
  createdAt: string;
  notes?: string;
  isDemo: boolean;
}

export interface Customer {
  id: number;
  name: string;
  email: string;
  phone: string;
  address: string;
  areaName: string;
  latitude: number;
  longitude: number;
  totalOrders: number;
  totalSpent: number;
  lastOrderAt: string;
  isDemo: boolean;
}

export interface UserSession {
  id: number;
  name: string;
  email: string;
  phone: string;
  role: 'pelanggan' | 'admin';
  defaultAddress: string;
  defaultArea: string;
  latitude: number;
  longitude: number;
  isDemo: boolean;
}

export interface CoverageResult {
  isWithinZone: boolean;
  distanceKm: number;
  estimatedMinutes: number;
  deliveryFee: number;
  feeExplanation: string;
  reason: string;
}

export interface LandmarkPreset {
  name: string;
  areaName: string;
  lat: number;
  lng: number;
  note: string;
}
