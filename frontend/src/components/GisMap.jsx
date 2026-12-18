import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  Modal,
  Form,
  Input,
  InputNumber,
  Alert,
  Button,
  Space,
  Row,
  Col,
  message,
} from 'antd';
import {
  MapPin,
  Search,
  Star,
  Store,
  Phone,
  Mail,
  CheckCircle2,
  SlidersHorizontal,
  RotateCcw,
  ShoppingBag,
  Eye,
  Crosshair,
  Navigation,
  ShieldCheck,
  Package,
  Compass,
  X,
  Sprout,
  Loader2,
  Map as MapIcon,
} from 'lucide-react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { gisApi } from '../api/gisApi';
import { ocopApi } from '../api/ocopApi';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

const FALLBACK_PRODUCT_IMG =
  'https://images.unsplash.com/photo-1544787219-7f47ccb76574?auto=format&fit=crop&w=400&q=80';

// Tạo Custom SVG DivIcon theo hạng sao OCOP (5 Sao vàng hổ phách, 4 Sao xanh ngọc, 3 Sao xanh dương)
const createCustomMarkerIcon = (starRating = 4, isSelected = false) => {
  const star = Number(starRating) || 4;
  let bgColor = '#059669'; // 4 Sao: Emerald
  let borderColor = '#A7F3D0';
  if (star >= 5) {
    bgColor = '#D97706'; // 5 Sao: Harvest Amber
    borderColor = '#FDE68A';
  } else if (star <= 3) {
    bgColor = '#0284C7'; // 3 Sao: Sky Blue
    borderColor = '#BAE6FD';
  }

  const ringStyle = isSelected
    ? 'box-shadow: 0 0 0 5px rgba(5, 150, 105, 0.28), 0 6px 14px rgba(15, 23, 42, 0.28); transform: scale(1.12);'
    : 'box-shadow: 0 4px 12px rgba(15, 23, 42, 0.28);';

  const html = `
    <div style="
      background: ${bgColor};
      color: #ffffff;
      border: 3px solid ${borderColor};
      border-radius: 9999px;
      width: 42px;
      height: 42px;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      font-family: 'Rubik', system-ui, sans-serif;
      transition: transform 0.2s ease, box-shadow 0.2s ease;
      ${ringStyle}
    ">
      <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
      </svg>
      <span style="font-size: 10px; line-height: 1; font-weight: 800; margin-top: 1px;">${star}S</span>
    </div>
  `;

  return L.divIcon({
    html,
    className: 'ocop-marker-wrapper',
    iconSize: [42, 42],
    iconAnchor: [21, 21],
    popupAnchor: [0, -24],
  });
};

const buildMarkerPopupElement = (m, onOpenProducts) => {
  const star = Number(m.maxStarRating) || 4;
  const starBadgeBg = star >= 5 ? '#D97706' : star <= 3 ? '#0284C7' : '#059669';

  const container = document.createElement('div');
  container.style.cssText =
    "min-width: 248px; font-family: 'Nunito Sans', system-ui, -apple-system, sans-serif; color: #0f172a;";

  const header = document.createElement('div');
  header.style.cssText =
    'border-bottom: 1px solid #d1fae5; padding-bottom: 8px; margin-bottom: 8px;';

  const titleRow = document.createElement('div');
  titleRow.style.cssText =
    "display: flex; align-items: center; gap: 6px; font-family: 'Rubik', sans-serif; font-weight: 700; font-size: 14px; color: #064e3b;";

  const nameSpan = document.createElement('span');
  nameSpan.textContent = m.producerName || 'Cơ sở OCOP';
  titleRow.appendChild(nameSpan);

  if (m.isVerified) {
    const checkIcon = document.createElement('span');
    checkIcon.title = 'Cơ sở đã được thẩm định';
    checkIcon.style.cssText = 'display: inline-flex; color: #059669; flex-shrink: 0;';
    checkIcon.innerHTML =
      '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>';
    titleRow.appendChild(checkIcon);
  }
  header.appendChild(titleRow);

  const locRow = document.createElement('div');
  locRow.style.cssText =
    'display: flex; align-items: center; gap: 4px; font-size: 11px; color: #475569; margin-top: 3px;';
  locRow.innerHTML =
    '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#059669" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>';
  const locText = document.createElement('span');
  locText.textContent = `${m.district ? `${m.district}, ` : ''}${m.province || 'Việt Nam'}`;
  locRow.appendChild(locText);
  header.appendChild(locRow);

  container.appendChild(header);

  const desc = document.createElement('p');
  desc.style.cssText = 'font-size: 12px; margin: 0 0 10px 0; line-height: 1.45; color: #475569;';
  const rawDesc = m.description || 'Cơ sở sản xuất đặc sản OCOP địa phương đạt chuẩn.';
  desc.textContent = rawDesc.length > 105 ? `${rawDesc.slice(0, 105)}...` : rawDesc;
  container.appendChild(desc);

  const metaRow = document.createElement('div');
  metaRow.style.cssText =
    'display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px; gap: 8px;';

  const starPill = document.createElement('span');
  starPill.style.cssText = `display: inline-flex; align-items: center; gap: 4px; background: ${starBadgeBg}; color: #fff; padding: 2px 8px; border-radius: 9999px; font-size: 11px; font-weight: 700;`;
  starPill.textContent = `Chuẩn OCOP ${star} Sao`;
  metaRow.appendChild(starPill);

  const countSpan = document.createElement('span');
  countSpan.style.cssText = 'font-size: 11px; color: #065f46; font-weight: 700;';
  countSpan.textContent = `${m.totalProducts || 0} sản phẩm`;
  metaRow.appendChild(countSpan);

  container.appendChild(metaRow);

  const viewBtn = document.createElement('button');
  viewBtn.type = 'button';
  viewBtn.textContent = 'Xem đặc sản của cơ sở';
  viewBtn.style.cssText = `
    width: 100%;
    padding: 8px 12px;
    background: #047857;
    color: #ffffff;
    border: none;
    border-radius: 10px;
    cursor: pointer;
    font-weight: 700;
    font-size: 12px;
    transition: background-color 0.15s ease;
  `;
  viewBtn.onmouseover = () => {
    viewBtn.style.background = '#065f46';
  };
  viewBtn.onmouseout = () => {
    viewBtn.style.background = '#047857';
  };
  viewBtn.onclick = onOpenProducts;

  container.appendChild(viewBtn);
  return container;
};

const GisMap = ({ onSelectProduct }) => {
  const { currentUser, isProducer, isAdmin, isLoggedIn } = useAuth();
  const { addToCart } = useCart();

  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const markersLayerRef = useRef(null);
  const markerInstancesRef = useRef(new Map());

  // Data states
  const [loading, setLoading] = useState(false);
  const [markers, setMarkers] = useState([]);
  const [provinces, setProvinces] = useState([]);
  const [categories, setCategories] = useState([]);

  // Filter states
  const [selectedProvince, setSelectedProvince] = useState(null);
  const [selectedStar, setSelectedStar] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [searchText, setSearchText] = useState('');

  // Selected producer / drawer state
  const [selectedProducer, setSelectedProducer] = useState(null);
  const [productsDrawerOpen, setProductsDrawerOpen] = useState(false);

  // Update Location Modal State (for Producer/Admin)
  const [updateModalOpen, setUpdateModalOpen] = useState(false);
  const [updateSubmitting, setUpdateSubmitting] = useState(false);
  const [updateForm] = Form.useForm();
  const [pickedLatLng, setPickedLatLng] = useState(null);
  const [myProducer, setMyProducer] = useState(null);
  const [loadingMyProducer, setLoadingMyProducer] = useState(false);
  const [locatingDevice, setLocatingDevice] = useState(false);

  const handleGetDeviceLocation = () => {
    if (!navigator.geolocation) {
      message.error('Trình duyệt của bạn không hỗ trợ định vị GPS thiết bị.');
      return;
    }
    setLocatingDevice(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = Number(pos.coords.latitude.toFixed(6));
        const lng = Number(pos.coords.longitude.toFixed(6));
        updateForm.setFieldsValue({
          latitude: lat,
          longitude: lng,
        });
        if (mapInstanceRef.current) {
          mapInstanceRef.current.flyTo([lat, lng], 14, { duration: 1.0 });
        }
        message.success(`Đã lấy vị trí thiết bị: ${lat}, ${lng}`);
        setLocatingDevice(false);
      },
      (err) => {
        if (err.code === 1) {
          message.error('Bạn chưa cấp quyền truy cập vị trí cho trình duyệt.');
        } else {
          message.error('Không thể lấy tọa độ từ thiết bị. Vui lòng thử lại hoặc chọn trên bản đồ.');
        }
        setLocatingDevice(false);
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  };

  useEffect(() => {
    if (isLoggedIn && isProducer()) {
      gisApi
        .getMyProducer()
        .then((res) => {
          if (res && res.success) setMyProducer(res.data);
        })
        .catch(() => {});
    } else {
      setMyProducer(null);
    }
  }, [isLoggedIn, currentUser]);

  const handleOpenMyLocationModal = async () => {
    setLoadingMyProducer(true);
    try {
      const res = await gisApi.getMyProducer();
      if (res && res.success && res.data) {
        setMyProducer(res.data);
        handleOpenUpdateModal(res.data);
      } else {
        message.error('Không tìm thấy hồ sơ cơ sở sản xuất của bạn');
      }
    } catch (err) {
      message.error(err.response?.data?.message || 'Không thể tải thông tin cơ sở sản xuất');
    } finally {
      setLoadingMyProducer(false);
    }
  };

  const uniqueProvinceCount = useMemo(
    () => new Set(markers.map((m) => m.province).filter(Boolean)).size,
    [markers]
  );

  const verifiedCount = useMemo(
    () => markers.filter((m) => m.isVerified).length,
    [markers]
  );

  // 1. Khởi tạo bản đồ Leaflet
  useEffect(() => {
    if (!mapContainerRef.current) return;

    if (!mapInstanceRef.current) {
      const map = L.map(mapContainerRef.current, {
        center: [16.047079, 108.20623],
        zoom: 6,
        minZoom: 5,
        maxZoom: 18,
      });

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution:
          '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors | OCOP Việt Nam GIS',
        maxZoom: 19,
      }).addTo(map);

      const markersLayer = L.layerGroup().addTo(map);
      markersLayerRef.current = markersLayer;
      mapInstanceRef.current = map;

      map.on('click', (e) => {
        setPickedLatLng(e.latlng);
      });
    }

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
        markersLayerRef.current = null;
      }
    };
  }, []);

  // Esc key to close slide-over drawer
  useEffect(() => {
    if (!productsDrawerOpen) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setProductsDrawerOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [productsDrawerOpen]);

  // 2. Tải danh mục và danh sách tỉnh thành
  useEffect(() => {
    const fetchMetadata = async () => {
      try {
        const [provRes, catRes] = await Promise.all([
          gisApi.getProvinces(),
          ocopApi.getCategories(),
        ]);
        if (provRes && provRes.success) setProvinces(provRes.data || []);
        if (catRes && catRes.success) setCategories(catRes.data || []);
      } catch (err) {
        console.error('Lỗi tải danh mục GIS:', err);
      }
    };
    fetchMetadata();
  }, []);

  // 3. Tải danh sách điểm định vị GIS
  const fetchMarkers = async (overrides = {}) => {
    setLoading(true);
    try {
      const prov = 'province' in overrides ? overrides.province : selectedProvince;
      const star = 'star' in overrides ? overrides.star : selectedStar;
      const cat = 'category' in overrides ? overrides.category : selectedCategory;
      const q = 'search' in overrides ? overrides.search : searchText;

      const params = {};
      if (prov) params.province = prov;
      if (star) params.starRating = star;
      if (cat) params.categoryId = cat;
      if (q && q.trim()) params.search = q.trim();

      const res = await gisApi.getMarkers(params);
      if (res && res.success) {
        setMarkers(res.data || []);
      }
    } catch {
      message.error('Không thể tải dữ liệu bản đồ số GIS');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMarkers();
  }, [selectedProvince, selectedStar, selectedCategory]);

  // 4. Vẽ Marker lên bản đồ khi `markers` hoặc `selectedProducer` thay đổi
  useEffect(() => {
    if (!mapInstanceRef.current || !markersLayerRef.current) return;

    markersLayerRef.current.clearLayers();
    markerInstancesRef.current.clear();

    if (markers.length === 0) return;

    const bounds = L.latLngBounds();

    markers.forEach((m) => {
      if (!m.latitude || !m.longitude) return;

      const lat = Number(m.latitude);
      const lng = Number(m.longitude);
      bounds.extend([lat, lng]);

      const isSelected = selectedProducer && selectedProducer.producerId === m.producerId;
      const icon = createCustomMarkerIcon(m.maxStarRating || 4, isSelected);
      const marker = L.marker([lat, lng], { icon });

      const popupContent = buildMarkerPopupElement(m, () => {
        setSelectedProducer(m);
        setProductsDrawerOpen(true);
      });

      marker.bindPopup(popupContent);
      marker.on('click', () => {
        setSelectedProducer(m);
      });

      markersLayerRef.current.addLayer(marker);
      markerInstancesRef.current.set(m.producerId, marker);
    });

    if (!selectedProducer && markers.length > 0 && bounds.isValid()) {
      mapInstanceRef.current.fitBounds(bounds, { padding: [50, 50], maxZoom: 12 });
    }
  }, [markers, selectedProducer]);

  // Bay tới vị trí một cơ sở khi click vào danh sách bên cạnh
  const handleFlyToProducer = (p) => {
    setSelectedProducer(p);
    if (mapInstanceRef.current && p.latitude && p.longitude) {
      mapInstanceRef.current.flyTo([Number(p.latitude), Number(p.longitude)], 12, {
        duration: 1.1,
      });
      const marker = markerInstancesRef.current.get(p.producerId);
      if (marker) {
        marker.openPopup();
      }
    }
  };

  // Đặt lại góc nhìn toàn quốc
  const handleResetView = () => {
    setSelectedProducer(null);
    if (mapInstanceRef.current) {
      mapInstanceRef.current.flyTo([16.047079, 108.20623], 6, { duration: 0.9 });
    }
  };

  // Reset toàn bộ bộ lọc
  const handleResetFilters = () => {
    setSelectedProvince(null);
    setSelectedStar(null);
    setSelectedCategory(null);
    setSearchText('');
    setSelectedProducer(null);
    fetchMarkers({ province: null, star: null, category: null, search: '' });
    if (mapInstanceRef.current) {
      mapInstanceRef.current.flyTo([16.047079, 108.20623], 6);
    }
  };

  // Mở modal cập nhật tọa độ GPS
  const handleOpenUpdateModal = (producer) => {
    const target = producer || selectedProducer;
    if (!target) return;
    updateForm.resetFields();
    updateForm.setFieldsValue({
      producerId: target.producerId,
      producerName: target.producerName,
      province: target.province || 'Hà Nội',
      district: target.district || '',
      ward: target.ward || '',
      addressDetail: target.addressDetail || '',
      latitude: target.latitude ? Number(target.latitude) : 21.0313,
      longitude: target.longitude ? Number(target.longitude) : 105.7825,
    });
    setUpdateModalOpen(true);
  };

  // Lưu tọa độ GPS
  const handleSaveLocation = async (values) => {
    setUpdateSubmitting(true);
    try {
      const payload = {
        province: values.province,
        district: values.district,
        ward: values.ward,
        addressDetail: values.addressDetail,
        latitude: values.latitude,
        longitude: values.longitude,
      };
      const res = await gisApi.updateLocation(values.producerId, payload);
      if (res && res.success) {
        message.success('Cập nhật tọa độ GIS cơ sở OCOP thành công!');
        setUpdateModalOpen(false);
        fetchMarkers();
      }
    } catch (err) {
      message.error(err.response?.data?.message || err.message || 'Lỗi cập nhật tọa độ');
    } finally {
      setUpdateSubmitting(false);
    }
  };

  // Khi click trên bản đồ và đang mở modal thì tự điền toạ độ
  useEffect(() => {
    if (pickedLatLng && updateModalOpen) {
      updateForm.setFieldsValue({
        latitude: Number(pickedLatLng.lat.toFixed(6)),
        longitude: Number(pickedLatLng.lng.toFixed(6)),
      });
      message.info(
        `Đã lấy tọa độ từ bản đồ: ${pickedLatLng.lat.toFixed(4)}, ${pickedLatLng.lng.toFixed(4)}`
      );
    }
  }, [pickedLatLng, updateModalOpen, updateForm]);

  const hasActiveFilter = Boolean(
    selectedProvince || selectedStar || selectedCategory || searchText.trim()
  );

  return (
    <div className="space-y-5">
      {/* SUMMARY STATS + FILTER TOOLBAR */}
      <div className="rounded-2xl border border-emerald-200/80 bg-white p-4 sm:p-5 shadow-xs space-y-4">
        {/* Top Metrics Strip */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3.5">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-800">
              <MapPin className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
              <span className="tabular-nums">{markers.length} cơ sở OCOP</span>
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-semibold text-slate-700">
              <Compass className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
              <span className="tabular-nums">{uniqueProvinceCount} tỉnh / thành phố</span>
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-white px-3 py-1 text-xs font-semibold text-emerald-800">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
              <span className="tabular-nums">{verifiedCount} cơ sở đã thẩm định</span>
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {isLoggedIn && isProducer() && !isAdmin() && (
              <button
                type="button"
                disabled={loadingMyProducer}
                onClick={handleOpenMyLocationModal}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-orange-600 px-3.5 py-1.5 text-xs font-bold text-white shadow-xs transition-colors hover:bg-orange-700"
              >
                <Crosshair className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{loadingMyProducer ? 'Đang tải...' : 'Định vị cơ sở của tôi'}</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleResetView}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 transition-colors hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-800"
            >
              <MapIcon className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
              <span>Toàn cảnh Việt Nam</span>
            </button>
          </div>
        </div>

        {/* Filter Controls */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            fetchMarkers();
          }}
          className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-12 lg:items-center"
        >
          {/* Search Input */}
          <div className="relative lg:col-span-4">
            <label htmlFor="gis-search-input" className="sr-only">
              Tìm theo tên hợp tác xã hoặc đặc sản
            </label>
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              id="gis-search-input"
              type="search"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              placeholder="Tìm theo tên HTX, đặc sản vùng miền..."
              className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50/70 pl-10 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:outline-none"
            />
          </div>

          {/* Province Select */}
          <div className="relative lg:col-span-3">
            <label htmlFor="gis-province-select" className="sr-only">
              Chọn tỉnh hoặc thành phố
            </label>
            <MapPin
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-emerald-600"
              aria-hidden="true"
            />
            <select
              id="gis-province-select"
              value={selectedProvince || ''}
              onChange={(e) => setSelectedProvince(e.target.value || null)}
              className="h-10 w-full cursor-pointer appearance-none rounded-xl border border-slate-200 bg-white pl-9 pr-8 text-sm font-medium text-slate-800 hover:border-emerald-300 focus:border-emerald-500 focus:outline-none"
            >
              <option value="">Tất cả Tỉnh / Thành phố</option>
              {provinces.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </div>

          {/* Star Select */}
          <div className="relative lg:col-span-2">
            <label htmlFor="gis-star-select" className="sr-only">
              Chọn hạng sao OCOP
            </label>
            <Star
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-amber-500"
              aria-hidden="true"
            />
            <select
              id="gis-star-select"
              value={selectedStar || ''}
              onChange={(e) => setSelectedStar(e.target.value ? Number(e.target.value) : null)}
              className="h-10 w-full cursor-pointer appearance-none rounded-xl border border-slate-200 bg-white pl-9 pr-7 text-sm font-medium text-slate-800 hover:border-emerald-300 focus:border-emerald-500 focus:outline-none"
            >
              <option value="">Tất cả hạng sao</option>
              <option value="5">OCOP 5 Sao</option>
              <option value="4">OCOP 4 Sao</option>
              <option value="3">OCOP 3 Sao</option>
            </select>
          </div>

          {/* Category Select */}
          <div className="relative lg:col-span-3">
            <label htmlFor="gis-category-select" className="sr-only">
              Chọn ngành hàng OCOP
            </label>
            <Sprout
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-emerald-600"
              aria-hidden="true"
            />
            <select
              id="gis-category-select"
              value={selectedCategory || ''}
              onChange={(e) => setSelectedCategory(e.target.value ? Number(e.target.value) : null)}
              className="h-10 w-full cursor-pointer appearance-none rounded-xl border border-slate-200 bg-white pl-9 pr-8 text-sm font-medium text-slate-800 hover:border-emerald-300 focus:border-emerald-500 focus:outline-none"
            >
              <option value="">Tất cả ngành hàng</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-2 sm:col-span-2 lg:col-span-12 xl:col-span-12 pt-1 lg:pt-0 border-t border-slate-100 lg:border-t-0 flex-wrap">
            {hasActiveFilter && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 text-xs font-bold text-slate-700 transition-colors hover:bg-slate-50"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Đặt lại bộ lọc</span>
              </button>
            )}
            <button
              type="submit"
              className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl bg-emerald-700 px-4 text-xs font-bold text-white shadow-xs transition-colors hover:bg-emerald-800"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Áp dụng lọc ({markers.length})</span>
            </button>
          </div>
        </form>
      </div>

      {/* MAP & SIDEBAR SPLIT LAYOUT */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* LEFT: LEAFLET MAP */}
        <div className="lg:col-span-8">
          <div className="relative overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-sm">
            <div
              ref={mapContainerRef}
              className="h-[460px] sm:h-[580px] lg:h-[660px] w-full z-[1]"
            />

            {/* Loading Overlay */}
            {loading && (
              <div className="absolute inset-0 z-[1000] flex flex-col items-center justify-center gap-2 bg-white/75 backdrop-blur-xs">
                <Loader2 className="h-8 w-8 animate-spin text-emerald-700" aria-hidden="true" />
                <span className="text-sm font-bold text-emerald-950">
                  Đang tải dữ liệu định vị OCOP...
                </span>
              </div>
            )}

            {/* Floating Legend (Bottom Left) */}
            <div className="absolute bottom-4 left-4 z-[900] rounded-xl border border-slate-200/90 bg-white/95 p-3 shadow-lg backdrop-blur-md">
              <div className="mb-1.5 flex items-center gap-1.5 font-heading text-xs font-bold text-emerald-950">
                <Sprout className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                <span>Phân hạng vùng OCOP</span>
              </div>
              <ul className="space-y-1 text-[11px] font-medium text-slate-700">
                <li className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-amber-600 ring-2 ring-amber-200" />
                  <span>OCOP 5 Sao (Cấp Quốc gia)</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-600 ring-2 ring-emerald-200" />
                  <span>OCOP 4 Sao (Cấp Tỉnh)</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-sky-600 ring-2 ring-sky-200" />
                  <span>OCOP 3 Sao (Cấp Huyện)</span>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* RIGHT: PRODUCER DESTINATIONS LIST */}
        <aside className="lg:col-span-4">
          <div className="flex h-[480px] sm:h-[580px] lg:h-[660px] flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xs">
            <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3.5">
              <div className="flex items-center gap-2">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
                  <MapPin className="h-4 w-4" aria-hidden="true" />
                </span>
                <div>
                  <h2 className="font-heading text-sm font-bold text-emerald-950">
                    Điểm Đến OCOP ({markers.length})
                  </h2>
                  <p className="text-[11px] text-slate-500">
                    Chọn cơ sở để định vị trên bản đồ
                  </p>
                </div>
              </div>

              {markers.length > 0 && (
                <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800 tabular-nums">
                  {uniqueProvinceCount} Tỉnh/Thành
                </span>
              )}
            </div>

            <div className="flex-1 overflow-y-auto p-3 space-y-2.5 overscroll-contain">
              {markers.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center px-4 text-center">
                  <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                    <MapPin className="h-6 w-6" aria-hidden="true" />
                  </div>
                  <p className="text-sm font-bold text-slate-800">
                    Không tìm thấy cơ sở OCOP phù hợp
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    Thử thay đổi tỉnh thành, hạng sao hoặc từ khóa tìm kiếm.
                  </p>
                  {hasActiveFilter && (
                    <button
                      type="button"
                      onClick={handleResetFilters}
                      className="mt-4 inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-emerald-700 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-800"
                    >
                      <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Đặt lại bộ lọc</span>
                    </button>
                  )}
                </div>
              ) : (
                markers.map((m) => {
                  const isSelected =
                    selectedProducer && selectedProducer.producerId === m.producerId;
                  const star = Number(m.maxStarRating) || 4;
                  const canUpdateGps =
                    isAdmin() ||
                    (isProducer() && myProducer?.producerId === m.producerId);

                  return (
                    <article
                      key={m.producerId}
                      onClick={() => handleFlyToProducer(m)}
                      className={`cursor-pointer rounded-xl border p-3.5 transition-all duration-200 ${
                        isSelected
                          ? 'border-emerald-500 bg-emerald-50/70 shadow-sm'
                          : 'border-slate-200/90 bg-white hover:border-emerald-300 hover:bg-emerald-50/30'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <h3 className="truncate font-heading text-sm font-bold text-emerald-950">
                              {m.producerName}
                            </h3>
                            {m.isVerified && (
                              <CheckCircle2
                                className="h-4 w-4 shrink-0 text-emerald-600"
                                aria-label="Cơ sở đã được thẩm định pháp lý OCOP"
                              />
                            )}
                          </div>
                          <div className="mt-1 flex items-center gap-1 text-xs text-slate-500">
                            <MapPin
                              className="h-3.5 w-3.5 shrink-0 text-emerald-600"
                              aria-hidden="true"
                            />
                            <span className="truncate">
                              {m.district ? `${m.district}, ` : ''}
                              <strong className="font-semibold text-slate-700">
                                {m.province}
                              </strong>
                            </span>
                          </div>
                        </div>

                        <span
                          className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-bold text-white whitespace-nowrap ${
                            star >= 5
                              ? 'bg-amber-600'
                              : star <= 3
                              ? 'bg-sky-600'
                              : 'bg-emerald-700'
                          }`}
                        >
                          <Star className="h-3 w-3 fill-current" aria-hidden="true" />
                          <span>{star} Sao</span>
                        </span>
                      </div>

                      {m.description && (
                        <p className="mt-2 text-xs leading-relaxed text-slate-600 line-clamp-2">
                          {m.description}
                        </p>
                      )}

                      <div className="mt-3 flex items-center justify-between gap-2 border-t border-slate-100 pt-2.5">
                        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-800">
                          <Package className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                          <span className="tabular-nums">{m.totalProducts || 0} Sản phẩm OCOP</span>
                        </span>

                        <div className="flex items-center gap-1.5">
                          {canUpdateGps && (
                            <button
                              type="button"
                              title="Cập nhật tọa độ GPS cơ sở"
                              aria-label={`Cập nhật tọa độ GPS cho ${m.producerName}`}
                              onClick={(e) => {
                                e.stopPropagation();
                                handleOpenUpdateModal(m);
                              }}
                              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition-colors hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-800"
                            >
                              <Crosshair className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                          )}

                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedProducer(m);
                              setProductsDrawerOpen(true);
                            }}
                            className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg bg-emerald-700 px-3 text-xs font-bold text-white transition-colors hover:bg-emerald-800 whitespace-nowrap"
                          >
                            <span>Xem sản phẩm</span>
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })
              )}
            </div>
          </div>
        </aside>
      </div>

      {/* SLIDE-OVER DRAWER: SẢN PHẨM CỦA CƠ SỞ ĐƯỢC CHỌN */}
      {productsDrawerOpen && selectedProducer && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="gis-drawer-title"
          className="fixed inset-0 z-[1100] flex justify-end"
        >
          <div
            className="fixed inset-0 bg-slate-900/45 backdrop-blur-xs"
            onClick={() => setProductsDrawerOpen(false)}
          />

          <div className="relative z-10 flex h-full w-full max-w-lg flex-col bg-white shadow-2xl">
            {/* Drawer Header */}
            <div className="flex items-start justify-between gap-3 border-b border-slate-200 px-5 py-4">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-700 text-white">
                    <Store className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <h2
                    id="gis-drawer-title"
                    className="truncate font-heading text-lg font-bold text-emerald-950"
                  >
                    {selectedProducer.producerName}
                  </h2>
                </div>
                <div className="mt-1 flex items-center gap-1.5 text-xs text-slate-500">
                  <MapPin className="h-3.5 w-3.5 shrink-0 text-emerald-600" aria-hidden="true" />
                  <span>
                    {selectedProducer.addressDetail ||
                      `${selectedProducer.district ? `${selectedProducer.district}, ` : ''}${
                        selectedProducer.province || 'Việt Nam'
                      }`}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setProductsDrawerOpen(false)}
                aria-label="Đóng danh sách sản phẩm cơ sở"
                className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-slate-200 text-slate-600 transition-colors hover:bg-slate-50"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {/* Drawer Content */}
            <div className="flex-1 overflow-y-auto p-5 space-y-5 overscroll-contain">
              {/* Producer Info Card */}
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 space-y-2 text-xs text-slate-700">
                {selectedProducer.phone && (
                  <div className="flex items-center gap-2">
                    <Phone className="h-3.5 w-3.5 text-emerald-700 shrink-0" aria-hidden="true" />
                    <span>
                      Hotline: <strong className="text-slate-900">{selectedProducer.phone}</strong>
                    </span>
                  </div>
                )}
                {selectedProducer.contactEmail && (
                  <div className="flex items-center gap-2">
                    <Mail className="h-3.5 w-3.5 text-emerald-700 shrink-0" aria-hidden="true" />
                    <span>Email: {selectedProducer.contactEmail}</span>
                  </div>
                )}
                <div className="flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-emerald-600 shrink-0" aria-hidden="true" />
                  <span>
                    Trạng thái bảo chứng:{' '}
                    <strong className="text-emerald-900">
                      {selectedProducer.isVerified
                        ? 'Đã thẩm định đạt chuẩn HTX OCOP'
                        : 'Đang cập nhật hồ sơ'}
                    </strong>
                  </span>
                </div>
              </div>

              {/* Products List */}
              <div>
                <h3 className="mb-3 font-heading text-sm font-bold text-emerald-950">
                  Danh Mục Đặc Sản OCOP ({selectedProducer.products?.length || 0})
                </h3>

                {!selectedProducer.products || selectedProducer.products.length === 0 ? (
                  <div className="rounded-2xl border border-slate-200 bg-slate-50 py-10 text-center">
                    <Package className="mx-auto mb-2 h-8 w-8 text-slate-400" aria-hidden="true" />
                    <p className="text-xs font-semibold text-slate-600">
                      Cơ sở đang cập nhật danh mục sản phẩm
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {selectedProducer.products.map((item) => {
                      const star = Number(item.ocopStarRating || 4);
                      return (
                        <article
                          key={item.id}
                          className="flex gap-3.5 rounded-2xl border border-slate-200 bg-white p-3 shadow-xs transition-colors hover:border-emerald-200"
                        >
                          <img
                            src={item.thumbnail || FALLBACK_PRODUCT_IMG}
                            alt={item.name}
                            onError={(e) => {
                              e.currentTarget.src = FALLBACK_PRODUCT_IMG;
                            }}
                            className="h-20 w-20 shrink-0 rounded-xl object-cover bg-emerald-50"
                          />

                          <div className="flex min-w-0 flex-1 flex-col justify-between">
                            <div>
                              <div className="flex items-start justify-between gap-2">
                                <h4 className="font-heading text-sm font-bold text-slate-900 line-clamp-1">
                                  {item.name}
                                </h4>
                                <span
                                  className={`inline-flex shrink-0 items-center gap-0.5 rounded-full px-2 py-0.5 text-[10px] font-bold text-white ${
                                    star >= 5 ? 'bg-amber-500' : 'bg-emerald-700'
                                  }`}
                                >
                                  <Star className="h-2.5 w-2.5 fill-current" aria-hidden="true" />
                                  <span>{star} Sao</span>
                                </span>
                              </div>

                              <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[11px] text-slate-500">
                                <span className="rounded bg-emerald-50 px-1.5 py-0.5 font-semibold text-emerald-800">
                                  {item.categoryName || 'Đặc sản'}
                                </span>
                                {item.certificateCode && (
                                  <span className="font-mono text-[10px] text-slate-600">
                                    • {item.certificateCode}
                                  </span>
                                )}
                              </div>
                            </div>

                            <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                              <div className="font-heading text-sm font-extrabold text-orange-600 tabular-nums">
                                {Number(item.price || 0).toLocaleString('vi-VN')} đ
                                <span className="text-[11px] font-normal text-slate-500">
                                  {' '}
                                  / {item.unit || 'Hộp'}
                                </span>
                              </div>

                              <div className="flex items-center gap-1.5">
                                {onSelectProduct && (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      onSelectProduct(item);
                                      setProductsDrawerOpen(false);
                                    }}
                                    className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-bold text-slate-700 hover:border-emerald-300 hover:bg-emerald-50"
                                  >
                                    <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                                    <span>Xem</span>
                                  </button>
                                )}
                                {!isAdmin() && (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      if (!isLoggedIn) {
                                        message.info('Vui lòng đăng nhập để mua đặc sản OCOP');
                                        return;
                                      }
                                      addToCart(item.id, 1);
                                    }}
                                    className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg bg-emerald-700 px-3 text-xs font-bold text-white hover:bg-emerald-800"
                                  >
                                    <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
                                    <span>Mua ngay</span>
                                  </button>
                                )}
                              </div>
                            </div>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL CẬP NHẬT TỌA ĐỘ GPS CHO NHÀ SẢN XUẤT / ADMIN */}
      <Modal
        open={updateModalOpen}
        onCancel={() => setUpdateModalOpen(false)}
        title={
          <span className="inline-flex items-center gap-2 font-heading font-bold text-emerald-950">
            <Crosshair className="h-4 w-4 text-emerald-700" aria-hidden="true" />
            <span>Cập Nhật Tọa Độ Định Vị GPS Vùng Sản Xuất OCOP</span>
          </span>
        }
        footer={null}
        width={560}
      >
        <Alert
          message="Hướng dẫn ghim vị trí:"
          description="Bạn có thể click trực tiếp lên bất kỳ điểm nào trên Bản đồ GIS để hệ thống tự động điền Tọa độ (Vĩ độ / Kinh độ), hoặc nhập thủ công bên dưới."
          type="info"
          showIcon
          style={{ marginBottom: 16 }}
        />

        <Form form={updateForm} layout="vertical" onFinish={handleSaveLocation}>
          <Form.Item name="producerId" hidden>
            <Input />
          </Form.Item>

          <Form.Item label="Cơ sở sản xuất" name="producerName">
            <Input disabled style={{ fontWeight: 'bold' }} />
          </Form.Item>

          <Row gutter={12}>
            <Col span={12}>
              <Form.Item
                label="Tỉnh / Thành phố"
                name="province"
                rules={[{ required: true, message: 'Vui lòng nhập Tỉnh/Thành' }]}
              >
                <Input placeholder="Ví dụ: Bến Tre, Hà Giang, Lâm Đồng..." />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item label="Quận / Huyện" name="district">
                <Input placeholder="Ví dụ: Huyện Mèo Vạc, TP Đà Lạt..." />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item label="Địa chỉ chi tiết (Vùng trồng / Xưởng chế biến)" name="addressDetail">
            <Input placeholder="Ví dụ: Làng văn hóa du lịch Pả Vi, Xã Pả Vi..." />
          </Form.Item>

          <div className="mb-3 flex items-center justify-between gap-2 rounded-xl border border-emerald-200 bg-emerald-50/70 px-3 py-2">
            <span className="text-xs font-semibold text-emerald-900">
              Lấy nhanh tọa độ GPS từ thiết bị đang dùng:
            </span>
            <button
              type="button"
              disabled={locatingDevice}
              onClick={handleGetDeviceLocation}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-bold text-white transition-colors hover:bg-emerald-800 whitespace-nowrap"
            >
              <Navigation className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{locatingDevice ? 'Đang định vị...' : 'Lấy vị trí thiết bị'}</span>
            </button>
          </div>

          <Row gutter={12}>
            <Col span={12}>
              <Form.Item
                label="Vĩ độ (Latitude)"
                name="latitude"
                rules={[{ required: true, message: 'Nhập vĩ độ' }]}
              >
                <InputNumber style={{ width: '100%' }} step={0.0001} placeholder="Ví dụ: 23.1633" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                label="Kinh độ (Longitude)"
                name="longitude"
                rules={[{ required: true, message: 'Nhập kinh độ' }]}
              >
                <InputNumber
                  style={{ width: '100%' }}
                  step={0.0001}
                  placeholder="Ví dụ: 105.4116"
                />
              </Form.Item>
            </Col>
          </Row>

          <div style={{ textAlign: 'right', marginTop: 16 }}>
            <Space>
              <Button onClick={() => setUpdateModalOpen(false)}>Hủy</Button>
              <Button
                type="primary"
                htmlType="submit"
                loading={updateSubmitting}
                style={{ background: '#047857', borderColor: '#047857', fontWeight: 'bold' }}
              >
                Lưu Tọa Độ Lên Bản Đồ
              </Button>
            </Space>
          </div>
        </Form>
      </Modal>
    </div>
  );
};

export default GisMap;
