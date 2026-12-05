import { CoverageResult, DeliveryType, LatLngPoint, StoreSettings } from '../types';

const EARTH_RADIUS_KM = 6371;

export function toRadians(deg: number): number {
  return (deg * Math.PI) / 180;
}

/**
 * Menghitung jarak antara dua koordinat GPS menggunakan rumus Haversine (dalam km).
 */
export function haversineDistanceKm(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const dLat = toRadians(lat2 - lat1);
  const dLng = toRadians(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRadians(lat1)) *
      Math.cos(toRadians(lat2)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Number((EARTH_RADIUS_KM * c).toFixed(2));
}

/**
 * Algoritma Ray-Casting untuk menentukan apakah titik koordinat berada di dalam poligon wilayah layanan.
 */
export function isPointInPolygon(point: LatLngPoint, polygon: LatLngPoint[]): boolean {
  if (polygon.length < 3) return false;
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const xi = polygon[i].lat;
    const yi = polygon[i].lng;
    const xj = polygon[j].lat;
    const yj = polygon[j].lng;

    const intersect =
      yi > point.lng !== yj > point.lng &&
      point.lat < ((xj - xi) * (point.lng - yi)) / (yj - yi + 1e-12) + xi;

    if (intersect) inside = !inside;
  }
  return inside;
}

/**
 * Mengecek apakah toko sedang buka atau tutup berdasarkan pengaturan manual Admin atau jam operasional otomatis.
 */
export function checkStoreOperationalStatus(settings: StoreSettings): {
  isOpen: boolean;
  label: string;
  detail: string;
} {
  if (settings.openMode === 'tutup') {
    return {
      isOpen: false,
      label: 'Tutup Operasional',
      detail:
        settings.closedMessage ||
        'Outlet sedang tutup sementara sesuai pengaturan admin.',
    };
  }
  if (settings.openMode === 'buka') {
    return {
      isOpen: true,
      label: 'Buka (Diatur Admin)',
      detail: `Jam layanan aktif ${settings.openTime} – ${settings.closeTime} WIB.`,
    };
  }

  // Mode otomatis berdasarkan jam lokal perangkat
  const now = new Date();
  const currentMinutes = now.getHours() * 60 + now.getMinutes();
  const [openH, openM] = settings.openTime.split(':').map(Number);
  const [closeH, closeM] = settings.closeTime.split(':').map(Number);
  const openMinutes = (openH || 0) * 60 + (openM || 0);
  const closeMinutes = (closeH || 23) * 60 + (closeM || 59);

  const isOpen =
    openMinutes <= closeMinutes
      ? currentMinutes >= openMinutes && currentMinutes <= closeMinutes
      : currentMinutes >= openMinutes || currentMinutes <= closeMinutes;

  return {
    isOpen,
    label: isOpen ? 'Buka Sekarang' : 'Di Luar Jam Operasional',
    detail: isOpen
      ? `Buka hingga pukul ${settings.closeTime} WIB.`
      : `Outlet buka pukul ${settings.openTime} – ${settings.closeTime} WIB. ${
          settings.closedMessage || ''
        }`.trim(),
  };
}

/**
 * Validasi wilayah layanan pengiriman & kalkulasi ongkos kirim berbasis mode (per_km / flat / zona).
 */
export function checkDeliveryCoverage(
  customerLat: number,
  customerLng: number,
  settings: StoreSettings,
  orderSubtotal = 0,
  areaName = '',
  deliveryType: DeliveryType = 'kurir'
): CoverageResult {
  const distanceKm = haversineDistanceKm(
    settings.latitude,
    settings.longitude,
    customerLat,
    customerLng
  );

  let isWithinZone = false;
  let reason = '';

  if (deliveryType === 'ambil_outlet') {
    isWithinZone = true;
    reason = 'Pelanggan memilih ambil pesanan langsung di outlet Balun Ijuk.';
  } else if (settings.boundaryType === 'radius') {
    isWithinZone = distanceKm <= settings.deliveryRadiusKm;
    reason = isWithinZone
      ? `Lokasi berada dalam radius layanan ${settings.deliveryRadiusKm} km (${distanceKm} km dari outlet).`
      : `Lokasi berjarak ${distanceKm} km, melebihi batas radius layanan maksimal ${settings.deliveryRadiusKm} km.`;
  } else {
    isWithinZone = isPointInPolygon({ lat: customerLat, lng: customerLng }, settings.deliveryPolygon);
    reason = isWithinZone
      ? `Lokasi berada di dalam poligon wilayah layanan pengiriman (jarak ${distanceKm} km dari outlet).`
      : `Lokasi berada di luar poligon batas wilayah pengiriman sekitar Balun Ijuk (jarak ${distanceKm} km).`;
  }

  const estimatedMinutes =
    deliveryType === 'ambil_outlet'
      ? 15
      : Math.max(12, Math.round(10 + distanceKm * 5.5));

  if (deliveryType === 'ambil_outlet') {
    return {
      isWithinZone: true,
      distanceKm,
      estimatedMinutes,
      deliveryFee: 0,
      feeExplanation: 'Gratis (Ambil langsung di outlet)',
      reason,
    };
  }

  let rawFee = 0;
  let feeExplanation = '';

  if (settings.shippingFeeMode === 'flat') {
    rawFee = settings.flatDeliveryFee;
    feeExplanation = `Tarif ongkir flat wilayah layanan`;
  } else if (settings.shippingFeeMode === 'zona') {
    const matchedZone = settings.deliveryAreas.find(
      (a) => a.isActive && a.areaName.toLowerCase() === areaName.trim().toLowerCase()
    );
    if (matchedZone) {
      rawFee = matchedZone.customFee;
      feeExplanation = `Tarif zona ${matchedZone.areaName}`;
    } else {
      rawFee =
        settings.baseDeliveryFee + Math.ceil(Math.max(0, distanceKm - 1)) * settings.feePerKm;
      feeExplanation = `Tarif jarak (${distanceKm} km)`;
    }
  } else {
    rawFee =
      settings.baseDeliveryFee + Math.ceil(Math.max(0, distanceKm - 1)) * settings.feePerKm;
    feeExplanation = `Dasar ${formatRupiah(settings.baseDeliveryFee)} + ${formatRupiah(
      settings.feePerKm
    )}/km`;
  }

  const qualifiesFreeDelivery =
    settings.freeDeliveryEnabled &&
    orderSubtotal >= settings.freeDeliveryMinOrder &&
    settings.freeDeliveryMinOrder > 0;

  const deliveryFee = isWithinZone ? (qualifiesFreeDelivery ? 0 : rawFee) : 0;
  if (isWithinZone && qualifiesFreeDelivery) {
    feeExplanation = `Gratis Ongkir (Belanja >= ${formatRupiah(settings.freeDeliveryMinOrder)})`;
  }

  return {
    isWithinZone,
    distanceKm,
    estimatedMinutes,
    deliveryFee,
    feeExplanation,
    reason,
  };
}

export function formatRupiah(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatCoord(value: number): string {
  return value.toFixed(6);
}
