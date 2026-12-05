import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import { Customer, LatLngPoint, StoreSettings } from '../../types';
import { checkDeliveryCoverage, formatRupiah } from '../../utils/geo';

interface HeatPoint {
  lat: number;
  lng: number;
  weight: number;
}

/**
 * Layer Heatmap HTML5 Canvas native di atas Leaflet tanpa dependensi plugin eksternal rentan error.
 */
class CanvasHeatLayer extends L.Layer {
  private canvas: HTMLCanvasElement | null = null;
  private points: HeatPoint[];

  constructor(points: HeatPoint[]) {
    super();
    this.points = points;
  }

  onAdd(map: L.Map): this {
    this._map = map;
    const canvas = L.DomUtil.create('canvas', 'leaflet-heatmap-layer') as HTMLCanvasElement;
    canvas.style.position = 'absolute';
    canvas.style.top = '0';
    canvas.style.left = '0';
    canvas.style.pointerEvents = 'none';
    canvas.style.zIndex = '250';
    this.canvas = canvas;

    map.getPanes().overlayPane.appendChild(canvas);
    map.on('moveend zoomend resize', this.redraw, this);
    this.redraw();
    return this;
  }

  onRemove(map: L.Map): this {
    map.off('moveend zoomend resize', this.redraw, this);
    if (this.canvas && this.canvas.parentNode) {
      this.canvas.parentNode.removeChild(this.canvas);
    }
    this.canvas = null;
    return this;
  }

  setPoints(points: HeatPoint[]) {
    this.points = points;
    this.redraw();
  }

  private redraw = () => {
    const map = this._map;
    const canvas = this.canvas;
    if (!map || !canvas) return;

    const size = map.getSize();
    const topLeft = map.containerPointToLayerPoint([0, 0]);
    L.DomUtil.setPosition(canvas, topLeft);

    canvas.width = size.x;
    canvas.height = size.y;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const maxWeight = Math.max(1, ...this.points.map((p) => p.weight));

    for (const pt of this.points) {
      const containerPt = map.latLngToContainerPoint([pt.lat, pt.lng]);
      const intensity = Math.min(1, 0.3 + (pt.weight / maxWeight) * 0.7);
      const radius = 34 + intensity * 26;

      const grad = ctx.createRadialGradient(
        containerPt.x,
        containerPt.y,
        2,
        containerPt.x,
        containerPt.y,
        radius
      );
      grad.addColorStop(0, `rgba(220, 38, 38, ${0.65 * intensity})`);
      grad.addColorStop(0.45, `rgba(234, 88, 12, ${0.42 * intensity})`);
      grad.addColorStop(0.75, `rgba(250, 204, 21, ${0.22 * intensity})`);
      grad.addColorStop(1, 'rgba(250, 204, 21, 0)');

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(containerPt.x, containerPt.y, radius, 0, Math.PI * 2);
      ctx.fill();
    }
  };
}

interface LeafletMapProps {
  storeSettings: StoreSettings;
  customerPoint?: LatLngPoint | null;
  customerLabel?: string;
  customers?: Customer[];
  showMarkers?: boolean;
  showHeatmap?: boolean;
  showBoundary?: boolean;
  showConnectionLine?: boolean;
  polygonPreview?: LatLngPoint[];
  onMapClick?: (lat: number, lng: number) => void;
  focusPoint?: LatLngPoint | null;
  heightClass?: string;
  zoom?: number;
}

export const LeafletMap: React.FC<LeafletMapProps> = ({
  storeSettings,
  customerPoint = null,
  customerLabel = 'Titik Lokasi Pelanggan',
  customers = [],
  showMarkers = true,
  showHeatmap = false,
  showBoundary = true,
  showConnectionLine = true,
  polygonPreview,
  onMapClick,
  focusPoint = null,
  heightClass = 'h-[420px]',
  zoom = 13,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const overlayGroupRef = useRef<L.LayerGroup | null>(null);
  const heatLayerRef = useRef<CanvasHeatLayer | null>(null);
  const clickCallbackRef = useRef(onMapClick);
  clickCallbackRef.current = onMapClick;

  // Inisialisasi instance Leaflet sekali
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center: [storeSettings.latitude, storeSettings.longitude],
      zoom,
      zoomControl: true,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(map);

    const group = L.layerGroup().addTo(map);
    mapRef.current = map;
    overlayGroupRef.current = group;

    map.on('click', (e: L.LeafletMouseEvent) => {
      if (clickCallbackRef.current) {
        clickCallbackRef.current(
          Number(e.latlng.lat.toFixed(6)),
          Number(e.latlng.lng.toFixed(6))
        );
      }
    });

    return () => {
      map.remove();
      mapRef.current = null;
      overlayGroupRef.current = null;
      heatLayerRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Fokus kamera jika focusPoint berubah
  useEffect(() => {
    if (!mapRef.current || !focusPoint) return;
    mapRef.current.flyTo([focusPoint.lat, focusPoint.lng], 15, { duration: 0.7 });
  }, [focusPoint]);

  // Sinkronkan layer marker, batas wilayah, garis jarak, dan heatmap
  useEffect(() => {
    const map = mapRef.current;
    const group = overlayGroupRef.current;
    if (!map || !group) return;

    group.clearLayers();

    // 1. Batas wilayah pengiriman (Radius atau Poligon)
    const activePolygon = polygonPreview ?? storeSettings.deliveryPolygon;
    if (showBoundary) {
      if (storeSettings.boundaryType === 'radius' && !polygonPreview) {
        L.circle([storeSettings.latitude, storeSettings.longitude], {
          radius: storeSettings.deliveryRadiusKm * 1000,
          color: '#EA580C',
          weight: 2,
          dashArray: '6 5',
          fillColor: '#FACC15',
          fillOpacity: 0.14,
        })
          .bindPopup(
            `<div class="text-xs"><strong>Wilayah Layanan Pengiriman</strong><br/>Mode: Radius ${storeSettings.deliveryRadiusKm} km dari outlet</div>`
          )
          .addTo(group);
      } else if (activePolygon.length >= 3) {
        L.polygon(
          activePolygon.map((p) => [p.lat, p.lng] as [number, number]),
          {
            color: '#EA580C',
            weight: 2.5,
            fillColor: '#FACC15',
            fillOpacity: 0.16,
          }
        )
          .bindPopup(
            `<div class="text-xs"><strong>Poligon Wilayah Layanan</strong><br/>${activePolygon.length} titik koordinat batas</div>`
          )
          .addTo(group);
      }

      // Titik vertex poligon saat admin sedang mengedit poligon
      if (polygonPreview && polygonPreview.length > 0) {
        polygonPreview.forEach((pt, idx) => {
          L.circleMarker([pt.lat, pt.lng], {
            radius: 6,
            color: '#451A03',
            weight: 2,
            fillColor: '#FACC15',
            fillOpacity: 1,
          })
            .bindTooltip(`Titik #${idx + 1}`, { direction: 'top' })
            .addTo(group);
        });
      }
    }

    // 2. Pin Lokasi UMKM
    const storeIcon = L.divIcon({
      className: 'custom-store-pin',
      html: `<div style="display:flex;align-items:center;gap:6px;transform:translate(-50%,-100%);">
        <div style="background:#451A03;color:#FACC15;border:2px solid #FFFFFF;border-radius:10px;padding:5px 9px;font-weight:700;font-size:11px;white-space:nowrap;box-shadow:0 4px 12px rgba(69,26,3,0.35);">
          Outlet UMKM
        </div>
      </div>`,
      iconSize: [0, 0],
      iconAnchor: [0, 0],
    });

    L.marker([storeSettings.latitude, storeSettings.longitude], { icon: storeIcon })
      .bindPopup(
        `<div style="font-size:12px;line-height:1.45;">
          <strong style="color:#451A03;">${storeSettings.storeName}</strong><br/>
          <span>${storeSettings.address}</span><br/>
          <span style="font-family:monospace;color:#78350F;">${storeSettings.latitude.toFixed(
            5
          )}, ${storeSettings.longitude.toFixed(5)}</span>
        </div>`
      )
      .addTo(group);

    L.circleMarker([storeSettings.latitude, storeSettings.longitude], {
      radius: 7,
      color: '#FFFFFF',
      weight: 2.5,
      fillColor: '#EA580C',
      fillOpacity: 1,
    }).addTo(group);

    // 3. Pin Lokasi Pelanggan Tunggal (untuk Peta GIS & Checkout)
    if (customerPoint) {
      const cov = checkDeliveryCoverage(customerPoint.lat, customerPoint.lng, storeSettings);
      const pinColor = cov.isWithinZone ? '#16A34A' : '#DC2626';

      if (showConnectionLine) {
        L.polyline(
          [
            [storeSettings.latitude, storeSettings.longitude],
            [customerPoint.lat, customerPoint.lng],
          ],
          {
            color: pinColor,
            weight: 2,
            dashArray: '5 6',
            opacity: 0.85,
          }
        ).addTo(group);
      }

      const custIcon = L.divIcon({
        className: 'custom-customer-pin',
        html: `<div style="transform:translate(-50%,-100%);background:${pinColor};color:#FFFFFF;border:2px solid #FFFFFF;border-radius:8px;padding:4px 8px;font-weight:700;font-size:11px;white-space:nowrap;box-shadow:0 3px 10px rgba(0,0,0,0.28);">
          ${customerLabel} (${cov.distanceKm} km)
        </div>`,
        iconSize: [0, 0],
        iconAnchor: [0, 0],
      });

      L.marker([customerPoint.lat, customerPoint.lng], { icon: custIcon })
        .bindPopup(
          `<div style="font-size:12px;line-height:1.45;">
            <strong>${customerLabel}</strong><br/>
            <span>Jarak ke outlet: <b>${cov.distanceKm} km</b></span><br/>
            <span style="color:${pinColor};font-weight:600;">${
            cov.isWithinZone ? 'Dalam Wilayah Layanan' : 'Di Luar Wilayah Layanan'
          }</span>
          </div>`
        )
        .addTo(group);

      L.circleMarker([customerPoint.lat, customerPoint.lng], {
        radius: 7,
        color: '#FFFFFF',
        weight: 2,
        fillColor: pinColor,
        fillOpacity: 1,
      }).addTo(group);
    }

    // 4. Persebaran Banyak Pelanggan (Admin GIS)
    if (showMarkers && customers.length > 0) {
      customers.forEach((cust) => {
        const cov = checkDeliveryCoverage(cust.latitude, cust.longitude, storeSettings);
        const dotColor = cov.isWithinZone ? '#EA580C' : '#DC2626';

        L.circleMarker([cust.latitude, cust.longitude], {
          radius: Math.min(13, 6 + Math.floor(cust.totalOrders / 2)),
          color: '#FFFFFF',
          weight: 2,
          fillColor: dotColor,
          fillOpacity: 0.9,
        })
          .bindPopup(
            `<div style="font-size:12px;line-height:1.45;min-width:190px;">
              <strong style="color:#451A03;">${cust.name}</strong><br/>
              <span style="color:#78350F;">Wilayah: ${cust.areaName}</span><br/>
              <span>Pesanan: <b>${cust.totalOrders}x</b> (${formatRupiah(
              cust.totalSpent
            )})</span><br/>
              <span>Jarak: <b>${cov.distanceKm} km</b> — <b style="color:${
              cov.isWithinZone ? '#15803D' : '#DC2626'
            };">${cov.isWithinZone ? 'Dalam Layanan' : 'Luar Layanan'}</b></span>
            </div>`
          )
          .addTo(group);
      });
    }

    // 5. Heatmap Overlay
    if (showHeatmap && customers.length > 0) {
      const heatPoints: HeatPoint[] = customers.map((c) => ({
        lat: c.latitude,
        lng: c.longitude,
        weight: Math.max(1, c.totalOrders),
      }));
      if (!heatLayerRef.current) {
        const heat = new CanvasHeatLayer(heatPoints);
        heat.addTo(map);
        heatLayerRef.current = heat;
      } else {
        heatLayerRef.current.setPoints(heatPoints);
      }
    } else if (heatLayerRef.current) {
      map.removeLayer(heatLayerRef.current);
      heatLayerRef.current = null;
    }
  }, [
    storeSettings,
    customerPoint,
    customerLabel,
    customers,
    showMarkers,
    showHeatmap,
    showBoundary,
    showConnectionLine,
    polygonPreview,
  ]);

  return (
    <div
      ref={containerRef}
      className={`w-full ${heightClass} rounded-xl overflow-hidden border border-[#E7DDD3] bg-[#F3EDE6] ${
        onMapClick ? 'cursor-crosshair' : ''
      }`}
    />
  );
};
