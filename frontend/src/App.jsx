import React, { useState, useEffect, useMemo, useRef, useDeferredValue } from 'react';
import dayjs from 'dayjs';
import {
  message,
  Spin,
  Empty,
  Timeline,
  QRCode,
  Alert,
  Tag,
} from 'antd';
import {
  ArrowLeft,
  Star,
  ShieldCheck,
  Building2,
  ScrollText,
  ShoppingBag,
  QrCode,
  Bot,
  Sparkles,
  MapPin,
  CheckCircle2,
  Clock,
  AlertTriangle,
  ShieldAlert,
  Link2,
  Search,
  Lightbulb,
  ArrowRight,
  Camera,
  Package,
} from 'lucide-react';
import { ocopApi } from './api/ocopApi';
import { traceApi } from './api/traceApi';
import { aiApi } from './api/aiApi';
import { orderApi } from './api/orderApi';
import adminApi from './api/adminApi';
import { useAuth } from './context/AuthContext';
import { useCart } from './context/CartContext';

import Navbar from './components/home/Navbar';
import HeroSection from './components/home/HeroSection';
import TrustPillarsSection from './components/home/TrustPillarsSection';
import CategoryShowcase from './components/home/CategoryShowcase';
import AiRecommendationsSection from './components/home/AiRecommendationsSection';
import CatalogSection from './components/home/CatalogSection';
import TraceabilityCtaSection from './components/home/TraceabilityCtaSection';
import Footer from './components/home/Footer';

import AuthModal from './components/AuthModal';
import ProfileModal from './components/ProfileModal';
import CartDrawer from './components/CartDrawer';
import CheckoutModal from './components/CheckoutModal';
import OrdersModal from './components/OrdersModal';
import AdminOrdersModal from './components/AdminOrdersModal';
import AdminDashboardModal from './components/AdminDashboardModal';
import AdminDashboardView from './components/AdminDashboardView';
import CreateProductModal from './components/CreateProductModal';
import ProducerProductsModal from './components/ProducerProductsModal';
import ProducerBatchesModal from './components/ProducerBatchesModal';
import ProducerDashboardModal from './components/ProducerDashboardModal';
import AdminCertificatesModal from './components/AdminCertificatesModal';
import AdminUsersModal from './components/AdminUsersModal';
import AdminCategoriesModal from './components/AdminCategoriesModal';
import GisMap from './components/GisMap';
import ChatBotWidget from './components/ChatBotWidget';
import QrScannerModal from './components/QrScannerModal';
import VnPayResultModal from './components/VnPayResultModal';

const FALLBACK_PRODUCT_IMG =
  'https://images.unsplash.com/photo-1544787219-7f47ccb76574?auto=format&fit=crop&w=600&q=80';

function App() {
  const { currentUser, isLoggedIn, logout, isProducer, isAdmin } = useAuth();
  const { cartCount, addToCart } = useCart();

  const catalogRef = useRef(null);

  // Navigation State
  const [activeNav, setActiveNav] = useState('home');

  // Modal States
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [cartDrawerOpen, setCartDrawerOpen] = useState(false);
  const [checkoutModalOpen, setCheckoutModalOpen] = useState(false);
  const [ordersModalOpen, setOrdersModalOpen] = useState(false);
  const [adminOrdersModalOpen, setAdminOrdersModalOpen] = useState(false);
  const [createProductOpen, setCreateProductOpen] = useState(false);
  const [producerProductsModalOpen, setProducerProductsModalOpen] = useState(false);
  const [producerBatchesModalOpen, setProducerBatchesModalOpen] = useState(false);
  const [producerDashboardModalOpen, setProducerDashboardModalOpen] = useState(false);
  const [adminCertificatesModalOpen, setAdminCertificatesModalOpen] = useState(false);
  const [adminUsersModalOpen, setAdminUsersModalOpen] = useState(false);
  const [adminCategoriesModalOpen, setAdminCategoriesModalOpen] = useState(false);
  const [adminDashboardOpen, setAdminDashboardOpen] = useState(false);
  const [vnpayModalOpen, setVnpayModalOpen] = useState(false);
  const [vnpayVerifying, setVnpayVerifying] = useState(false);
  const [vnpayResult, setVnpayResult] = useState(null);
  const [pendingCertCount, setPendingCertCount] = useState(0);

  // Data States
  const [products, setProducts] = useState([]);
  const [productsLoading, setProductsLoading] = useState(true);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [activeDetailImage, setActiveDetailImage] = useState('');
  const [buyQuantity, setBuyQuantity] = useState(1);

  // AI Recommendation Engine States
  const [aiRecommendedProducts, setAiRecommendedProducts] = useState([]);
  const [aiStrategy, setAiStrategy] = useState({
    strategy: 'POPULAR_AND_RATING',
    message: 'Gợi ý đặc sản OCOP tiêu biểu',
  });
  const [aiLoading, setAiLoading] = useState(false);
  const [similarProducts, setSimilarProducts] = useState([]);
  const [similarLoading, setSimilarLoading] = useState(false);

  // Filter & Pagination States
  const [selectedStar, setSelectedStar] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const deferredSearchQuery = useDeferredValue(searchQuery);
  const [selectedProvince, setSelectedProvince] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [priceRangePreset, setPriceRangePreset] = useState('ALL');
  const [customMinPrice, setCustomMinPrice] = useState(null);
  const [customMaxPrice, setCustomMaxPrice] = useState(null);
  const [sortBy, setSortBy] = useState('DEFAULT');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(12);

  // QR / Trace state
  const [traceBatchCode, setTraceBatchCode] = useState('BATCH-P001-20260408');
  const [traceResult, setTraceResult] = useState(null);
  const [traceLoading, setTraceLoading] = useState(false);
  const [qrScannerOpen, setQrScannerOpen] = useState(false);
  const [productBatches, setProductBatches] = useState([]);
  const [batchesLoading, setBatchesLoading] = useState(false);

  const loadProducts = async () => {
    setProductsLoading(true);
    try {
      const res = await ocopApi.getProducts({});
      if (res && res.success) setProducts(res.data || []);
    } catch {
      message.error('Không thể tải danh sách sản phẩm');
    } finally {
      setProductsLoading(false);
    }
  };

  // Trích xuất danh sách các tỉnh thành độc nhất từ dữ liệu sản phẩm
  const availableProvinces = useMemo(() => {
    const set = new Set();
    products.forEach((p) => {
      const prov = p.producer?.location?.province;
      if (prov && prov.trim()) set.add(prov.trim());
    });
    return Array.from(set).sort((a, b) => a.localeCompare(b, 'vi'));
  }, [products]);

  // Trích xuất danh sách ngành hàng từ dữ liệu sản phẩm
  const availableCategories = useMemo(() => {
    const map = new Map();
    products.forEach((p) => {
      if (p.category && p.category.id) {
        map.set(p.category.id, p.category.name);
      }
    });
    return Array.from(map.entries()).map(([id, name]) => ({ id, name }));
  }, [products]);

  // Reset trang về 1 khi điều kiện lọc thay đổi
  useEffect(() => {
    setCurrentPage(1);
  }, [
    deferredSearchQuery,
    selectedStar,
    selectedProvince,
    selectedCategory,
    priceRangePreset,
    customMinPrice,
    customMaxPrice,
    sortBy,
  ]);

  // Cập nhật document.title theo từng view SPA
  useEffect(() => {
    if (activeNav === 'gis') {
      document.title = 'Bản đồ vùng trồng GIS | OCOP Việt Nam';
    } else if (activeNav === 'trace') {
      document.title = 'Tra cứu nguồn gốc Blockchain QR | OCOP Việt Nam';
    } else if (activeNav === 'product-detail' && selectedProduct) {
      document.title = `${selectedProduct.name} | OCOP Việt Nam`;
    } else {
      document.title = 'OCOP Việt Nam — Sàn Đặc Sản Bản Địa & Truy Xuất Nguồn Gốc';
    }
  }, [activeNav, selectedProduct]);

  // Bộ lọc đa tiêu chí
  const filteredProducts = useMemo(() => {
    let result = [...products];

    if (deferredSearchQuery && deferredSearchQuery.trim()) {
      const q = deferredSearchQuery.trim().toLowerCase();
      result = result.filter(
        (p) =>
          p.name?.toLowerCase().includes(q) ||
          p.description?.toLowerCase().includes(q) ||
          p.producer?.name?.toLowerCase().includes(q) ||
          p.producer?.location?.province?.toLowerCase().includes(q) ||
          p.category?.name?.toLowerCase().includes(q)
      );
    }

    if (selectedStar) {
      result = result.filter((p) => Number(p.ocopStarRating) === Number(selectedStar));
    }

    if (selectedProvince) {
      result = result.filter((p) => p.producer?.location?.province === selectedProvince);
    }

    if (selectedCategory) {
      result = result.filter((p) => p.category?.id === selectedCategory);
    }

    if (priceRangePreset === 'UNDER_100K') {
      result = result.filter((p) => Number(p.price) < 100000);
    } else if (priceRangePreset === '100K_300K') {
      result = result.filter((p) => Number(p.price) >= 100000 && Number(p.price) <= 300000);
    } else if (priceRangePreset === '300K_500K') {
      result = result.filter((p) => Number(p.price) >= 300000 && Number(p.price) <= 500000);
    } else if (priceRangePreset === '500K_1M') {
      result = result.filter((p) => Number(p.price) >= 500000 && Number(p.price) <= 1000000);
    } else if (priceRangePreset === 'OVER_1M') {
      result = result.filter((p) => Number(p.price) > 1000000);
    } else if (priceRangePreset === 'CUSTOM') {
      if (customMinPrice !== null && customMinPrice !== undefined && customMinPrice !== '') {
        result = result.filter((p) => Number(p.price) >= Number(customMinPrice));
      }
      if (customMaxPrice !== null && customMaxPrice !== undefined && customMaxPrice !== '') {
        result = result.filter((p) => Number(p.price) <= Number(customMaxPrice));
      }
    }

    if (sortBy === 'PRICE_ASC') {
      result.sort((a, b) => Number(a.price) - Number(b.price));
    } else if (sortBy === 'PRICE_DESC') {
      result.sort((a, b) => Number(b.price) - Number(a.price));
    } else if (sortBy === 'STAR_DESC') {
      result.sort((a, b) => (Number(b.ocopStarRating) || 0) - (Number(a.ocopStarRating) || 0));
    } else if (sortBy === 'NEWEST') {
      result.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
    }

    return result;
  }, [
    products,
    deferredSearchQuery,
    selectedStar,
    selectedProvince,
    selectedCategory,
    priceRangePreset,
    customMinPrice,
    customMaxPrice,
    sortBy,
  ]);

  const paginatedProducts = useMemo(() => {
    const startIndex = (currentPage - 1) * pageSize;
    return filteredProducts.slice(startIndex, startIndex + pageSize);
  }, [filteredProducts, currentPage, pageSize]);

  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (searchQuery && searchQuery.trim()) count++;
    if (selectedStar) count++;
    if (selectedProvince) count++;
    if (selectedCategory) count++;
    if (priceRangePreset !== 'ALL') count++;
    if (sortBy !== 'DEFAULT') count++;
    return count;
  }, [searchQuery, selectedStar, selectedProvince, selectedCategory, priceRangePreset, sortBy]);

  const isFilterActive = activeFilterCount > 0;

  const recommendedProducts = useMemo(() => {
    if (!products || products.length === 0) return [];
    const fiveStars = products.filter((p) => Number(p.ocopStarRating) === 5);
    if (fiveStars.length >= 4) return fiveStars.slice(0, 4);
    const fourStars = products.filter((p) => Number(p.ocopStarRating) === 4);
    return [...fiveStars, ...fourStars].slice(0, 4);
  }, [products]);

  const spotlightProduct = useMemo(() => {
    if (!products || products.length === 0) return null;
    return (
      products.find(
        (p) => Number(p.ocopStarRating) === 5 && p.ocopCertificate?.status === 'APPROVED'
      ) ||
      products.find((p) => Number(p.ocopStarRating) === 5) ||
      products[0]
    );
  }, [products]);

  const handleResetFilters = () => {
    setSearchQuery('');
    setSelectedStar(null);
    setSelectedProvince(null);
    setSelectedCategory(null);
    setPriceRangePreset('ALL');
    setCustomMinPrice(null);
    setCustomMaxPrice(null);
    setSortBy('DEFAULT');
    setCurrentPage(1);
  };

  const handleTraceLookup = async (overrideCode) => {
    const code = (overrideCode || traceBatchCode || '').trim();
    if (!code) {
      message.warning('Vui lòng nhập mã lô sản xuất OCOP');
      return;
    }
    setTraceLoading(true);
    try {
      const res = await traceApi.getTraceInfo(code);
      if (res && res.success && res.data) {
        setTraceResult(res.data);
        message.success('Đã xác thực nguồn gốc lô sản xuất thành công!');
      }
    } catch (err) {
      const msg = err.response?.data?.message || err.message || 'Không tìm thấy thông tin mã lô này';
      message.error(msg);
      setTraceResult(null);
    } finally {
      setTraceLoading(false);
    }
  };

  const loadAiRecommendations = async () => {
    setAiLoading(true);
    try {
      const userId = currentUser?.id || -1;
      const res = await aiApi.getUserRecommendations(userId, 4);
      if (res && res.items && res.items.length > 0) {
        setAiRecommendedProducts(res.items);
        setAiStrategy({ strategy: res.strategy, message: res.message });
      }
    } catch (err) {
      console.warn('Lỗi kết nối AI recommendations:', err);
    } finally {
      setAiLoading(false);
    }
  };

  const handleOpenProductDetail = async (product) => {
    setSelectedProduct(product);
    const firstImg =
      (Array.isArray(product?.images) && product.images[0]?.imageUrl) ||
      product?.thumbnail ||
      FALLBACK_PRODUCT_IMG;
    setActiveDetailImage(firstImg);
    setBuyQuantity(1);
    setActiveNav('product-detail');
    window.scrollTo({ top: 0, behavior: 'smooth' });

    setSimilarLoading(true);
    setBatchesLoading(true);
    try {
      const [simRes, batchesRes] = await Promise.allSettled([
        aiApi.getSimilarProducts(product.id, 6),
        traceApi.getPublicBatchesByProduct(product.id),
      ]);
      if (simRes.status === 'fulfilled' && simRes.value?.items) {
        setSimilarProducts(simRes.value.items);
      } else {
        setSimilarProducts([]);
      }
      if (batchesRes.status === 'fulfilled' && batchesRes.value?.success) {
        setProductBatches(batchesRes.value.data || []);
      } else {
        setProductBatches([]);
      }
    } catch {
      setSimilarProducts([]);
      setProductBatches([]);
    } finally {
      setSimilarLoading(false);
      setBatchesLoading(false);
    }
  };

  useEffect(() => {
    ocopApi.checkHealth().catch(() => {});
    loadProducts();
    loadAiRecommendations();

    const urlParams = new URLSearchParams(window.location.search);
    const traceParam = urlParams.get('trace');
    if (traceParam) {
      setActiveNav('trace');
      setTraceBatchCode(traceParam);
      handleTraceLookup(traceParam);
    }

    if (urlParams.has('vnp_ResponseCode') && urlParams.has('vnp_SecureHash')) {
      const queryStr = window.location.search;
      setVnpayModalOpen(true);
      setVnpayVerifying(true);
      orderApi
        .verifyVnPayReturn(queryStr)
        .then((res) => {
          if (res?.success && res?.data) {
            setVnpayResult(res.data);
            if (res.data.success) {
              loadProducts();
            }
          } else {
            setVnpayResult({
              success: false,
              message: res?.message || 'Xác thực thanh toán VNPay thất bại',
            });
          }
        })
        .catch((err) => {
          setVnpayResult({
            success: false,
            message: err.response?.data?.message || err.message || 'Lỗi xác thực kết quả VNPay',
          });
        })
        .finally(() => {
          setVnpayVerifying(false);
          window.history.replaceState({}, '', '/');
        });
    }
  }, []);

  const loadCertStats = async () => {
    if (isAdmin()) {
      try {
        const res = await adminApi.getCertificateStats();
        if (res && res.success) {
          setPendingCertCount(res.data?.pending || 0);
        }
      } catch {
        // ignore
      }
    }
  };

  useEffect(() => {
    loadCertStats();
    loadAiRecommendations();
  }, [currentUser]);

  const handleLogout = () => {
    logout();
    message.success('Đã đăng xuất thành công');
  };

  const handleAddToCart = async (item, qty = 1) => {
    if (!isLoggedIn) {
      setAuthModalOpen(true);
      message.info('Vui lòng đăng nhập để mua đặc sản OCOP');
      return;
    }
    await addToCart(item.id, qty);
  };

  const handleOpenProductDetailById = async (productId, prodInfo) => {
    try {
      const idNum = Number(productId);
      let found = null;
      if (idNum && !isNaN(idNum)) {
        found = products.find((p) => p.id === idNum);
      }
      if (!found && prodInfo && prodInfo.name) {
        const queryName = prodInfo.name.toLowerCase().trim();
        found = products.find(
          (p) =>
            p.name &&
            (p.name.toLowerCase().includes(queryName) || queryName.includes(p.name.toLowerCase()))
        );
      }
      if (found) {
        handleOpenProductDetail(found);
        return;
      }
      if (idNum && !isNaN(idNum)) {
        const res = await ocopApi.getProductById(idNum);
        const product = res?.data || res;
        if (product && product.id) {
          handleOpenProductDetail(product);
          return;
        }
      }
      if (prodInfo && prodInfo.name) {
        handleOpenProductDetail({
          id: idNum || Date.now(),
          name: prodInfo.name,
          price: prodInfo.price || 0,
          province: prodInfo.province || '',
          star: prodInfo.star || 4,
          unit: prodInfo.unit || 'Sản phẩm',
          description: prodInfo.description || `Đặc sản OCOP ${prodInfo.name}`,
          thumbnail: prodInfo.thumbnail || '',
          rating: prodInfo.star || 5,
          stockQuantity: 100,
        });
        return;
      }
      message.warning('Không tìm thấy thông tin sản phẩm');
    } catch (err) {
      console.error('Lỗi khi mở chi tiết sản phẩm:', err);
      if (prodInfo && prodInfo.name) {
        handleOpenProductDetail(prodInfo);
      } else {
        message.error('Không tìm thấy thông tin chi tiết sản phẩm');
      }
    }
  };

  const handleScrollToCatalog = () => {
    catalogRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleQuickTraceFromHero = (code) => {
    setTraceBatchCode(code);
    setActiveNav('trace');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    handleTraceLookup(code);
  };

  // Nếu là Admin: Dashboard là giao diện quản trị duy nhất của Admin
  if (isLoggedIn && isAdmin()) {
    return <AdminDashboardView />;
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#F7FAF8] text-slate-900">
      <Navbar
        activeNav={activeNav}
        onSelectNav={(key) => {
          setActiveNav(key);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        currentUser={currentUser}
        isLoggedIn={isLoggedIn}
        isProducer={isProducer}
        isAdmin={isAdmin}
        cartCount={cartCount}
        pendingCertCount={pendingCertCount}
        onOpenAuth={() => setAuthModalOpen(true)}
        onOpenCart={() => setCartDrawerOpen(true)}
        onOpenOrders={() => setOrdersModalOpen(true)}
        onOpenProfile={() => setProfileModalOpen(true)}
        onLogout={handleLogout}
        onOpenCreateProduct={() => setCreateProductOpen(true)}
        onOpenProducerDashboard={() => setProducerDashboardModalOpen(true)}
        onOpenProducerProducts={() => setProducerProductsModalOpen(true)}
        onOpenProducerBatches={() => setProducerBatchesModalOpen(true)}
        onOpenAdminOrders={() => setAdminOrdersModalOpen(true)}
        onOpenAdminCerts={() => setAdminCertificatesModalOpen(true)}
        onOpenAdminUsers={() => setAdminUsersModalOpen(true)}
        onOpenAdminCategories={() => setAdminCategoriesModalOpen(true)}
      />

      <main id="main-content" className="flex-1" tabIndex={-1}>
        {/* VIEW 1: HOMEPAGE STOREFRONT */}
        {activeNav === 'home' && (
          <>
            <HeroSection
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              onScrollToCatalog={handleScrollToCatalog}
              onQuickTrace={handleQuickTraceFromHero}
              onNavigateGis={() => {
                setActiveNav('gis');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              spotlightProduct={spotlightProduct}
              onOpenProductDetail={handleOpenProductDetail}
              totalProductsCount={products.length}
              totalProvincesCount={availableProvinces.length}
            />

            <TrustPillarsSection />

            <CategoryShowcase
              categories={availableCategories}
              selectedCategory={selectedCategory}
              onSelectCategory={setSelectedCategory}
              selectedStar={selectedStar}
              onSelectStar={setSelectedStar}
              onScrollToCatalog={handleScrollToCatalog}
            />

            <div className="mx-auto max-w-[1600px] px-4 sm:px-6 lg:px-10">
              <AiRecommendationsSection
                items={
                  aiRecommendedProducts.length > 0 ? aiRecommendedProducts : recommendedProducts
                }
                aiStrategy={aiStrategy}
                loading={aiLoading && productsLoading}
                onOpenProductDetail={handleOpenProductDetail}
              />
            </div>

            <CatalogSection
              catalogRef={catalogRef}
              productsLoading={productsLoading}
              filteredProducts={filteredProducts}
              paginatedProducts={paginatedProducts}
              availableCategories={availableCategories}
              availableProvinces={availableProvinces}
              searchQuery={searchQuery}
              setSearchQuery={setSearchQuery}
              selectedCategory={selectedCategory}
              setSelectedCategory={setSelectedCategory}
              selectedProvince={selectedProvince}
              setSelectedProvince={setSelectedProvince}
              selectedStar={selectedStar}
              setSelectedStar={setSelectedStar}
              priceRangePreset={priceRangePreset}
              setPriceRangePreset={setPriceRangePreset}
              customMinPrice={customMinPrice}
              setCustomMinPrice={setCustomMinPrice}
              customMaxPrice={customMaxPrice}
              setCustomMaxPrice={setCustomMaxPrice}
              sortBy={sortBy}
              setSortBy={setSortBy}
              currentPage={currentPage}
              setCurrentPage={setCurrentPage}
              pageSize={pageSize}
              setPageSize={setPageSize}
              activeFilterCount={activeFilterCount}
              isFilterActive={isFilterActive}
              onResetFilters={handleResetFilters}
              isAdminUser={isAdmin()}
              onOpenProductDetail={handleOpenProductDetail}
              onAddToCart={(item) => handleAddToCart(item, 1)}
            />

            <TraceabilityCtaSection
              onNavigateTrace={() => {
                setActiveNav('trace');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              onNavigateGis={() => {
                setActiveNav('gis');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />
          </>
        )}

        {/* VIEW 2: FULL-PAGE PRODUCT DETAIL */}
        {activeNav === 'product-detail' && selectedProduct && (
          <div className="mx-auto max-w-[1600px] px-4 py-8 sm:px-6 lg:px-10">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setActiveNav('home')}
                className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-emerald-200 bg-white px-4 py-2.5 text-sm font-bold text-emerald-800 shadow-xs transition-colors hover:bg-emerald-50"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                <span>Quay lại danh mục sản phẩm</span>
              </button>

              <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-slate-500">
                <button
                  type="button"
                  onClick={() => setActiveNav('home')}
                  className="cursor-pointer font-semibold text-emerald-700 hover:underline"
                >
                  Trang chủ
                </button>
                <span>/</span>
                <span>
                  {selectedProduct.category?.name ||
                    selectedProduct.category_name ||
                    'Đặc sản OCOP'}
                </span>
                <span>/</span>
                <span className="font-bold text-slate-900">{selectedProduct.name}</span>
              </nav>
            </div>

            <div className="mb-8 rounded-3xl border border-slate-200/90 bg-white p-6 shadow-sm sm:p-8">
              <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
                {/* LEFT: IMAGE GALLERY + CERT + PRODUCER */}
                <div className="lg:col-span-5 space-y-4">
                  {(() => {
                    const rawList = [];
                    if (Array.isArray(selectedProduct.images)) {
                      selectedProduct.images.forEach((img) => {
                        if (img?.imageUrl && !rawList.includes(img.imageUrl)) {
                          rawList.push(img.imageUrl);
                        }
                      });
                    }
                    if (selectedProduct.thumbnail && !rawList.includes(selectedProduct.thumbnail)) {
                      rawList.unshift(selectedProduct.thumbnail);
                    }
                    const gallery = rawList.length > 0 ? rawList.slice(0, 5) : [FALLBACK_PRODUCT_IMG];
                    const mainImg = activeDetailImage || gallery[0];

                    return (
                      <div className="space-y-2.5">
                        <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-emerald-50 border border-slate-100">
                          <img
                            src={mainImg}
                            alt={selectedProduct.name}
                            onError={(e) => {
                              e.currentTarget.src = FALLBACK_PRODUCT_IMG;
                            }}
                            className="h-full w-full object-cover"
                          />
                          <span className="absolute right-3.5 top-3.5 inline-flex items-center gap-1 rounded-full bg-amber-500 px-3 py-1 text-xs font-extrabold text-white shadow-sm">
                            <Star className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                            <span>
                              OCOP{' '}
                              {selectedProduct.ocopStarRating ||
                                selectedProduct.ocop_star_rating ||
                                4}{' '}
                              Sao
                            </span>
                          </span>
                        </div>

                        {gallery.length > 1 && (
                          <div className="grid grid-cols-5 gap-2">
                            {gallery.map((imgUrl, idx) => {
                              const isCurrent = imgUrl === mainImg;
                              return (
                                <button
                                  key={`${imgUrl}-${idx}`}
                                  type="button"
                                  onClick={() => setActiveDetailImage(imgUrl)}
                                  aria-label={`Xem ảnh ${idx + 1} của ${selectedProduct.name}`}
                                  className={`aspect-square cursor-pointer overflow-hidden rounded-xl border transition-all ${
                                    isCurrent
                                      ? 'border-emerald-600 ring-2 ring-emerald-500/25'
                                      : 'border-slate-200 opacity-80 hover:opacity-100 hover:border-emerald-300'
                                  }`}
                                >
                                  <img
                                    src={imgUrl}
                                    alt={`${selectedProduct.name} - ảnh ${idx + 1}`}
                                    onError={(e) => {
                                      e.currentTarget.src = FALLBACK_PRODUCT_IMG;
                                    }}
                                    className="h-full w-full object-cover"
                                  />
                                </button>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    );
                  })()}

                  {selectedProduct.ocopCertificate && (() => {
                    const certStatus = selectedProduct.ocopCertificate.status || 'PENDING';
                    const statusConfig = {
                      APPROVED: {
                        boxClass: 'border-emerald-200 bg-emerald-50/70',
                        titleClass: 'text-emerald-900',
                        iconClass: 'text-emerald-600',
                        pillClass: 'border-emerald-200 bg-white text-emerald-700',
                        label: 'Đã thẩm định',
                        StatusIcon: CheckCircle2,
                      },
                      PENDING: {
                        boxClass: 'border-amber-200 bg-amber-50/70',
                        titleClass: 'text-amber-950',
                        iconClass: 'text-amber-600',
                        pillClass: 'border-amber-200 bg-white text-amber-800',
                        label: 'Chờ Admin thẩm định',
                        StatusIcon: Clock,
                      },
                      REJECTED: {
                        boxClass: 'border-rose-200 bg-rose-50/70',
                        titleClass: 'text-rose-950',
                        iconClass: 'text-rose-600',
                        pillClass: 'border-rose-200 bg-white text-rose-700',
                        label: 'Từ chối thẩm định',
                        StatusIcon: ShieldAlert,
                      },
                      EXPIRED: {
                        boxClass: 'border-slate-200 bg-slate-50',
                        titleClass: 'text-slate-900',
                        iconClass: 'text-slate-500',
                        pillClass: 'border-slate-200 bg-white text-slate-700',
                        label: 'Hết hiệu lực',
                        StatusIcon: AlertTriangle,
                      },
                    }[certStatus] || {
                      boxClass: 'border-amber-200 bg-amber-50/70',
                      titleClass: 'text-amber-950',
                      iconClass: 'text-amber-600',
                      pillClass: 'border-amber-200 bg-white text-amber-800',
                      label: 'Chờ thẩm định',
                      StatusIcon: Clock,
                    };
                    const StatusIcon = statusConfig.StatusIcon;

                    return (
                      <div className={`rounded-2xl border p-4 ${statusConfig.boxClass}`}>
                        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                          <div className={`flex items-center gap-2 text-xs font-bold ${statusConfig.titleClass}`}>
                            <ShieldCheck className={`h-4 w-4 shrink-0 ${statusConfig.iconClass}`} aria-hidden="true" />
                            <span>Hồ sơ OCOP: {selectedProduct.ocopCertificate.certificateCode}</span>
                          </div>
                          <span className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${statusConfig.pillClass}`}>
                            <StatusIcon className="h-3 w-3" aria-hidden="true" />
                            <span>{statusConfig.label}</span>
                          </span>
                        </div>
                        <div className="space-y-1 text-xs text-slate-600">
                          <div>
                            <strong className="text-slate-800">Cơ quan cấp:</strong>{' '}
                            {selectedProduct.ocopCertificate.issuingAuthority || 'UBND Tỉnh'}
                          </div>
                          <div>
                            <strong className="text-slate-800">Hiệu lực đến:</strong>{' '}
                            {selectedProduct.ocopCertificate.expiryDate
                              ? dayjs(selectedProduct.ocopCertificate.expiryDate).format('DD/MM/YYYY')
                              : '2028'}
                          </div>
                          {certStatus === 'REJECTED' && selectedProduct.ocopCertificate.rejectionReason && (
                            <div className="mt-1 rounded-lg bg-white/80 px-2.5 py-1.5 text-[11px] font-semibold text-rose-700">
                              Lý do: {selectedProduct.ocopCertificate.rejectionReason}
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })()}

                  <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
                    <div className="flex items-center gap-2 text-xs font-bold text-slate-800">
                      <Building2 className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                      <span>Hợp Tác Xã / Cơ Sở Sản Xuất</span>
                    </div>
                    <div className="mt-2 space-y-1 text-xs text-slate-600">
                      <div className="font-bold text-slate-900 text-sm">
                        {selectedProduct.producer?.name || 'Hợp tác xã OCOP Việt Nam'}
                      </div>
                      <div>
                        <strong className="text-slate-800">Xuất xứ:</strong>{' '}
                        {selectedProduct.producer?.location?.addressDetail ||
                          selectedProduct.producer?.location?.address ||
                          'Việt Nam'}
                        ,{' '}
                        {selectedProduct.producer?.location?.province || selectedProduct.province}
                      </div>
                      {selectedProduct.producer?.phone && (
                        <div>
                          <strong className="text-slate-800">Hotline:</strong>{' '}
                          {selectedProduct.producer.phone}
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* RIGHT: DETAILS + STORY + CART ACTIONS */}
                <div className="lg:col-span-7 flex flex-col justify-between space-y-5">
                  <div className="space-y-4">
                    <div>
                      <span className="inline-block rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-800">
                        {selectedProduct.category?.name ||
                          selectedProduct.category_name ||
                          'Đặc sản Quốc Gia'}
                      </span>
                      <h1 className="mt-2.5 font-heading text-2xl font-extrabold text-slate-900 sm:text-3xl">
                        {selectedProduct.name}
                      </h1>
                      <div className="mt-2 flex flex-wrap items-center gap-3">
                        <div className="flex items-center gap-0.5">
                          {Array.from({ length: 5 }).map((_, i) => (
                            <Star
                              key={i}
                              className={`h-4 w-4 ${
                                i <
                                Number(
                                  selectedProduct.ocopStarRating ||
                                    selectedProduct.ocop_star_rating ||
                                    4
                                )
                                  ? 'fill-amber-400 text-amber-400'
                                  : 'fill-slate-200 text-slate-200'
                              }`}
                              aria-hidden="true"
                            />
                          ))}
                        </div>
                        <span className="text-xs font-medium text-slate-500">
                          Đạt chuẩn OCOP{' '}
                          {selectedProduct.ocopStarRating || selectedProduct.ocop_star_rating || 4}{' '}
                          Sao cấp Tỉnh / Trung ương
                        </span>
                      </div>
                    </div>

                    <div className="rounded-2xl border border-slate-200 bg-slate-50/80 p-4 sm:p-5">
                      <div className="flex items-baseline gap-2">
                        <span className="font-heading text-3xl font-extrabold text-orange-600 tabular-nums">
                          {Number(selectedProduct.price || 0).toLocaleString('vi-VN')} đ
                        </span>
                        <span className="text-sm font-medium text-slate-500">
                          / {selectedProduct.unit || 'Sản phẩm'}
                        </span>
                      </div>
                      <div className="mt-1.5 flex items-center gap-1.5 text-xs font-bold text-emerald-700">
                        <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <span>
                          Cam kết 100% chính gốc nông sản bản địa • Đã bảo chứng Blockchain
                        </span>
                      </div>
                    </div>

                    {(selectedProduct.culturalStory || selectedProduct.cultural_story) && (
                      <div className="rounded-2xl border border-emerald-200 border-l-4 border-l-emerald-600 bg-emerald-50/50 p-4 sm:p-5">
                        <div className="mb-1.5 flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-emerald-900">
                          <ScrollText className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                          <span>Câu Chuyện Di Sản &amp; Văn Hóa OCOP</span>
                        </div>
                        <p className="text-sm italic leading-relaxed text-slate-700">
                          “{selectedProduct.culturalStory || selectedProduct.cultural_story}”
                        </p>
                      </div>
                    )}

                    <div>
                      <h2 className="font-heading text-sm font-bold text-slate-900">
                        Mô tả sản phẩm
                      </h2>
                      <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                        {selectedProduct.description ||
                          'Sản phẩm đặc sản truyền thống đạt tiêu chuẩn chất lượng cao, an toàn vệ sinh thực phẩm.'}
                      </p>
                    </div>
                  </div>

                  <div className="border-t border-slate-100 pt-5 flex flex-wrap items-center gap-4">
                    <div className="flex items-center gap-2.5">
                      <label htmlFor="detail-qty-input" className="text-xs font-bold text-slate-700">
                        Số lượng:
                      </label>
                      <input
                        id="detail-qty-input"
                        type="number"
                        min={1}
                        max={selectedProduct.stockQuantity || 999}
                        value={buyQuantity}
                        onChange={(e) => setBuyQuantity(Math.max(1, Number(e.target.value) || 1))}
                        className="h-11 w-20 rounded-xl border border-slate-200 px-3 text-center text-sm font-bold text-slate-900 tabular-nums focus:border-emerald-500 focus:outline-none"
                      />
                      <span className="text-xs text-slate-500">
                        (Còn {selectedProduct.stockQuantity ?? 100}{' '}
                        {selectedProduct.unit || 'sản phẩm'})
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                      <button
                        type="button"
                        disabled={selectedProduct.stockQuantity <= 0}
                        onClick={async () => {
                          await handleAddToCart(selectedProduct, buyQuantity);
                          if (isLoggedIn) {
                            message.success(
                              `Đã thêm ${buyQuantity} ${selectedProduct.unit || 'sản phẩm'} vào giỏ hàng!`
                            );
                          }
                        }}
                        className={`inline-flex h-11 cursor-pointer items-center gap-2 rounded-xl px-6 text-sm font-bold text-white shadow-sm transition-colors ${
                          selectedProduct.stockQuantity <= 0
                            ? 'cursor-not-allowed bg-slate-300'
                            : 'bg-emerald-700 hover:bg-emerald-800'
                        }`}
                      >
                        <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                        <span>Thêm Vào Giỏ Hàng</span>
                      </button>

                      <button
                        type="button"
                        disabled={productBatches.length === 0}
                        onClick={() => {
                          if (productBatches.length > 0) {
                            handleQuickTraceFromHero(productBatches[0].batchCode);
                          }
                        }}
                        className={`inline-flex h-11 items-center gap-2 rounded-xl border px-5 text-sm font-bold transition-colors ${
                          productBatches.length > 0
                            ? 'cursor-pointer border-emerald-600 bg-white text-emerald-800 hover:bg-emerald-50'
                            : 'cursor-not-allowed border-slate-200 bg-slate-50 text-slate-400'
                        }`}
                      >
                        <QrCode className="h-4 w-4" aria-hidden="true" />
                        <span>
                          {productBatches.length > 0 ? 'Truy Xuất Lô Mới Nhất' : 'Chưa có lô sản xuất'}
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setQrScannerOpen(true)}
                        className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-xl border border-amber-300 bg-amber-50 px-4 text-sm font-bold text-amber-900 transition-colors hover:bg-amber-100"
                      >
                        <Camera className="h-4 w-4" aria-hidden="true" />
                        <span>Quét QR Camera</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* DANH SÁCH LÔ SẢN XUẤT & TRUY XUẤT NGUỒN GỐC */}
            <div className="mb-8 rounded-3xl border border-slate-200/90 bg-white p-6 shadow-xs">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200">
                    <Package className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <h2 className="font-heading text-lg font-bold text-emerald-950">
                      Các Lô Sản Xuất &amp; Truy Xuất Nguồn Gốc ({productBatches.length})
                    </h2>
                    <p className="text-xs text-slate-500">
                      Ưu tiên lô đang phân phối, còn hạn sử dụng và ngày sản xuất mới nhất
                    </p>
                  </div>
                </div>
              </div>

              {batchesLoading ? (
                <div className="py-6 text-center text-xs text-slate-500">
                  Đang tải danh sách lô sản xuất...
                </div>
              ) : productBatches.length === 0 ? (
                <div className="rounded-2xl border border-slate-100 bg-slate-50/70 px-4 py-6 text-center text-xs text-slate-600">
                  Sản phẩm này hiện chưa có lô sản xuất được gắn mã QR truy xuất nguồn gốc.
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
                  {productBatches.map((batch, idx) => {
                    const isCommitted = batch.blockchainStatus === 'COMMITTED';
                    const hasStock = (batch.quantity ?? 0) > 0;
                    const notExpired =
                      !batch.expiryDate || !dayjs(batch.expiryDate).isBefore(dayjs(), 'day');
                    const isReady = hasStock && notExpired;

                    return (
                      <div
                        key={batch.id || batch.batchCode}
                        className={`flex flex-col justify-between rounded-2xl border p-4 transition-colors ${
                          idx === 0 && isReady
                            ? 'border-emerald-300 bg-emerald-50/40'
                            : 'border-slate-200 bg-white'
                        }`}
                      >
                        <div className="space-y-2">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <code className="rounded-lg bg-slate-100 px-2.5 py-1 font-mono text-xs font-bold text-emerald-900">
                              {batch.batchCode}
                            </code>
                            <span
                              className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${
                                isCommitted
                                  ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                                  : 'border-amber-200 bg-amber-50 text-amber-800'
                              }`}
                            >
                              {isCommitted ? (
                                <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                              ) : (
                                <Clock className="h-3 w-3" aria-hidden="true" />
                              )}
                              <span>
                                {isCommitted ? 'Đã ký số Blockchain' : 'Chờ ký số Blockchain'}
                              </span>
                            </span>
                          </div>

                          <div className="flex flex-wrap items-center gap-2 text-[11px]">
                            <span
                              className={`rounded-md px-2 py-0.5 font-semibold ${
                                isReady
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : 'bg-slate-100 text-slate-600'
                              }`}
                            >
                              {isReady ? 'Đang phân phối & Còn hạn' : 'Hết hàng / Hết hạn'}
                            </span>
                            <span className="text-slate-500 tabular-nums">
                              SL: <strong>{batch.quantity ?? 0}</strong>
                            </span>
                          </div>

                          <div className="text-xs text-slate-600 tabular-nums">
                            NSX: <strong>{batch.manufactureDate || '--'}</strong> • HSD:{' '}
                            <strong>{batch.expiryDate || '--'}</strong>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleQuickTraceFromHero(batch.batchCode)}
                          className="mt-3 inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-emerald-700 px-3 py-2 text-xs font-bold text-white transition-colors hover:bg-emerald-800"
                        >
                          <QrCode className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Truy xuất lô này</span>
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* SIMILAR PRODUCTS */}
            <div className="rounded-3xl border border-slate-200/90 bg-white p-6 shadow-xs">
              <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-700 text-white">
                    <Sparkles className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <h2 className="font-heading text-lg font-bold text-emerald-950">
                      Đặc Sản Tương Đồng Về Hương Vị &amp; Di Sản Văn Hóa
                    </h2>
                    <p className="text-xs text-slate-500">
                      Mô hình AI Hybrid (TF-IDF + Vùng miền + Danh mục) gợi ý đặc sản phù hợp nhất
                    </p>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-violet-200 bg-violet-50 px-3 py-1 text-xs font-bold text-violet-800">
                  <Bot className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Content-Based AI Engine</span>
                </span>
              </div>

              {similarLoading ? (
                <div className="py-12 text-center">
                  <Spin size="large" description="Đang phân tích độ tương đồng ngữ nghĩa và văn hóa OCOP..." />
                </div>
              ) : similarProducts.length === 0 ? (
                <Empty description="Chưa có đặc sản tương đồng cho mục này." />
              ) : (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6">
                  {similarProducts.map((simItem) => (
                    <article
                      key={`full-sim-${simItem.id}`}
                      onClick={() => handleOpenProductDetail(simItem)}
                      className="group flex cursor-pointer flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white transition-all duration-200 hover:-translate-y-0.5 hover:border-emerald-300 hover:shadow-md"
                    >
                      <div className="relative aspect-[4/3] overflow-hidden bg-emerald-50">
                        <img
                          alt={simItem.name}
                          src={simItem.thumbnail || FALLBACK_PRODUCT_IMG}
                          onError={(e) => {
                            e.currentTarget.src = FALLBACK_PRODUCT_IMG;
                          }}
                          className="h-full w-full object-cover"
                        />
                        {simItem.similarity_score && (
                          <span className="absolute right-1.5 top-1.5 rounded-full bg-violet-700/90 px-2 py-0.5 text-[10px] font-bold text-white">
                            {Math.round(simItem.similarity_score * 100)}% khớp
                          </span>
                        )}
                        <span className="absolute bottom-1.5 left-1.5 inline-flex items-center gap-0.5 rounded-md bg-amber-500 px-1.5 py-0.5 text-[10px] font-bold text-white">
                          <Star className="h-2.5 w-2.5 fill-current" aria-hidden="true" />
                          <span>{simItem.ocop_star_rating || simItem.ocopStarRating || 4} Sao</span>
                        </span>
                      </div>
                      <div className="flex flex-1 flex-col justify-between p-3">
                        <div>
                          <h3 className="font-heading text-xs font-bold leading-snug text-slate-900 line-clamp-2 min-h-[2rem] group-hover:text-emerald-700">
                            {simItem.name}
                          </h3>
                          <div className="mt-1 flex items-center gap-1 text-[11px] text-slate-500">
                            <MapPin className="h-3 w-3 text-emerald-600 shrink-0" aria-hidden="true" />
                            <span className="truncate">{simItem.province || 'Việt Nam'}</span>
                          </div>
                        </div>
                        <div className="mt-2.5 flex items-center justify-between">
                          <span className="text-xs font-extrabold text-orange-600 tabular-nums">
                            {Number(simItem.price || 0).toLocaleString('vi-VN')} đ
                          </span>
                          <ArrowRight className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* VIEW 3: GIS MAP */}
        {activeNav === 'gis' && (
          <div>
            <section className="ocop-hero-pattern border-b border-emerald-100">
              <div className="mx-auto max-w-[1600px] px-4 py-8 sm:px-6 lg:px-10">
                <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-white/90 px-3 py-1 text-xs font-bold text-emerald-800 shadow-xs">
                  <MapPin className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                  <span>Hệ thống Định vị Không gian Địa lý (GIS) Quốc gia</span>
                </div>
                <h1 className="mt-3 font-heading text-2xl font-extrabold text-emerald-950 sm:text-3xl">
                  Bản Đồ Số Vùng Sản Xuất &amp; Chủ Thể OCOP Việt Nam
                </h1>
                <p className="mt-1.5 max-w-3xl text-sm leading-relaxed text-slate-600">
                  Khám phá vùng nguyên liệu, định vị làng nghề đạt chuẩn OCOP 3–5 sao và kết nối
                  trực tiếp với các Hợp tác xã đã được thẩm định trên toàn quốc.
                </p>
              </div>
            </section>
            <div className="mx-auto max-w-[1600px] px-4 py-6 sm:px-6 lg:px-10">
              <GisMap onSelectProduct={(p) => handleOpenProductDetail(p)} />
            </div>
          </div>
        )}

        {/* VIEW 4: TRACEABILITY QR & BLOCKCHAIN */}
        {activeNav === 'trace' && (
          <div className="mx-auto max-w-[1600px] px-4 py-8 sm:px-6 lg:px-10">
            <div className="mb-6">
              <h1 className="font-heading text-2xl font-extrabold text-emerald-950 sm:text-3xl">
                Tra Cứu &amp; Truy Xuất Nguồn Gốc OCOP
              </h1>
              <p className="mt-1 text-sm text-slate-600">
                Xác thực tính toàn vẹn chuỗi cung ứng bằng mã băm SHA-256 và Sổ cái Blockchain bất
                biến.
              </p>
            </div>

            <div className="mb-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleTraceLookup();
                }}
                className="flex flex-col gap-3 sm:flex-row sm:items-center max-w-2xl"
              >
                <div className="relative flex-1">
                  <QrCode
                    className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-emerald-700"
                    aria-hidden="true"
                  />
                  <input
                    type="text"
                    value={traceBatchCode}
                    onChange={(e) => setTraceBatchCode(e.target.value)}
                    placeholder="Nhập mã lô sản xuất OCOP (Ví dụ: BATCH-P001-20260408)"
                    className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50/70 pl-10 pr-4 font-mono text-sm text-slate-900 focus:border-emerald-500 focus:bg-white focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  disabled={traceLoading}
                  className="inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-xl bg-emerald-700 px-5 text-sm font-bold text-white shadow-xs transition-colors hover:bg-emerald-800 whitespace-nowrap"
                >
                  <Search className="h-4 w-4" aria-hidden="true" />
                  <span>{traceLoading ? 'Đang tra cứu...' : 'Tra Cứu Nguồn Gốc'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setQrScannerOpen(true)}
                  className="inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-xl border border-amber-300 bg-amber-50 px-4 text-sm font-bold text-amber-900 transition-colors hover:bg-amber-100 whitespace-nowrap"
                >
                  <Camera className="h-4 w-4" aria-hidden="true" />
                  <span>Quét QR Camera</span>
                </button>
              </form>

              <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                <span className="inline-flex items-center gap-1 font-semibold text-slate-600">
                  <Lightbulb className="h-3.5 w-3.5 text-amber-500" aria-hidden="true" />
                  <span>Gợi ý mã lô mẫu:</span>
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setTraceBatchCode('BATCH-P001-20260408');
                    handleTraceLookup('BATCH-P001-20260408');
                  }}
                  className="cursor-pointer rounded-md border border-emerald-200 bg-emerald-50 px-2 py-0.5 font-mono font-bold text-emerald-800 hover:bg-emerald-100"
                >
                  BATCH-P001-20260408
                </button>
                <span>(Kẹo dừa sữa béo Bến Tre),</span>
                <button
                  type="button"
                  onClick={() => {
                    setTraceBatchCode('BATCH-P002-20260504');
                    handleTraceLookup('BATCH-P002-20260504');
                  }}
                  className="cursor-pointer rounded-md border border-emerald-200 bg-emerald-50 px-2 py-0.5 font-mono font-bold text-emerald-800 hover:bg-emerald-100"
                >
                  BATCH-P002-20260504
                </button>
                <span>(Bánh phồng sữa sầu riêng)</span>
              </div>
            </div>

            {traceLoading ? (
              <div className="py-16 text-center">
                <Spin size="large" description="Đang truy xuất và đối chiếu sổ cái Blockchain..." />
              </div>
            ) : traceResult ? (
              <div
                className={`rounded-3xl border bg-white p-6 shadow-sm ${
                  traceResult.isIntegrityVerified ? 'border-emerald-200' : 'border-rose-300'
                }`}
              >
                <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <ShieldCheck
                      className={`h-6 w-6 ${
                        traceResult.isIntegrityVerified ? 'text-emerald-600' : 'text-rose-600'
                      }`}
                      aria-hidden="true"
                    />
                    <span className="font-heading text-lg font-bold text-slate-900">
                      Kết quả truy xuất: {traceResult.productName}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-bold text-amber-900">
                      <Star className="h-3 w-3 fill-amber-500 text-amber-500" aria-hidden="true" />
                      <span>OCOP {traceResult.ocopStarRating} Sao</span>
                    </span>
                  </div>

                  {traceResult.isIntegrityVerified ? (
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-800">
                      <CheckCircle2 className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                      <span>BẢO CHỨNG BLOCKCHAIN: HỢP LỆ</span>
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-200 bg-rose-50 px-3 py-1 text-xs font-bold text-rose-700">
                      <ShieldAlert className="h-4 w-4" aria-hidden="true" />
                      <span>CẢNH BÁO: DỮ LIỆU BỊ SỬA ĐỔI TRÁI PHÉP</span>
                    </span>
                  )}
                </div>

                {traceResult.isIntegrityVerified ? (
                  <Alert
                    type="success"
                    showIcon
                    message="Dữ liệu chuỗi cung ứng toàn vẹn & minh bạch"
                    description="Mọi hoạt động thu hái, chế biến, kiểm định và đóng gói của lô hàng này đã được băm SHA-256 và ký số trên Sổ cái Blockchain. Không thể làm giả hoặc chỉnh sửa thời gian hồi tố."
                    style={{ marginBottom: 24, borderRadius: 12 }}
                  />
                ) : (
                  <Alert
                    type="error"
                    showIcon
                    message="CẢNH BÁO BẢO MẬT: PHÁT HIỆN DỮ LIỆU ĐÃ BỊ THAY ĐỔI TRÁI PHÉP"
                    description={
                      <div>
                        <div>
                          <b>Hệ thống phát hiện sai lệch dữ liệu:</b> Thông tin số lượng, ngày sản
                          xuất hoặc hạn dùng trong cơ sở dữ liệu hiện tại không trùng khớp với mã
                          băm SHA-256 đã lưu trữ vĩnh viễn trên Smart Contract.
                        </div>
                        <div className="mt-1.5 flex items-center gap-1.5 text-xs font-bold text-rose-700">
                          <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>
                            Lô hàng này có dấu hiệu bị can thiệp gian lận hoặc sửa đổi số liệu ngoài
                            sổ cái Blockchain.
                          </span>
                        </div>
                      </div>
                    }
                    style={{ marginBottom: 24, borderRadius: 12 }}
                  />
                )}

                <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                  <div className="lg:col-span-5 space-y-4">
                    <div className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-4">
                      <div className="flex items-center gap-4">
                        <div className="rounded-xl border border-slate-200 bg-white p-1.5">
                          <QRCode
                            value={
                              traceResult.qrCodeUrl ||
                              `${window.location.origin}/?trace=${traceResult.batchCode}`
                            }
                            size={100}
                            bordered={false}
                          />
                        </div>
                        <div className="min-w-0 space-y-1 text-xs">
                          <div className="text-slate-500">Mã Lô Sản Xuất:</div>
                          <Tag color="blue" style={{ fontSize: 13, fontWeight: 700, margin: 0 }}>
                            {traceResult.batchCode}
                          </Tag>
                          <div className="pt-1">
                            <b>Quy mô lô:</b> {traceResult.quantity?.toLocaleString('vi-VN')}{' '}
                            {traceResult.unit || 'Hộp'}
                          </div>
                          <div>
                            <b>NSX:</b> {traceResult.manufactureDate} | <b>HSD:</b>{' '}
                            {traceResult.expiryDate}
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="rounded-2xl border border-slate-200 bg-white p-4">
                      <div className="mb-2 flex items-center gap-2 text-sm font-bold text-slate-900">
                        <Building2 className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                        <span>Hợp Tác Xã / Cơ Sở Sản Xuất</span>
                      </div>
                      <div className="space-y-1 text-xs text-slate-600">
                        <p>
                          <b>Tên cơ sở:</b> {traceResult.producerName}
                        </p>
                        <p>
                          <b>Mã cơ sở:</b> <code>{traceResult.producerCode}</code>
                        </p>
                        <p>
                          <b>Xuất xứ địa lý:</b>{' '}
                          {traceResult.producerAddress ? `${traceResult.producerAddress}, ` : ''}
                          {traceResult.producerProvince}
                        </p>
                        {traceResult.producerPhone && (
                          <p>
                            <b>Hotline liên hệ:</b> {traceResult.producerPhone}
                          </p>
                        )}
                      </div>
                      <div className="mt-2.5">
                        {traceResult.isProducerVerified ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-emerald-700 border border-emerald-200">
                            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Đã thẩm định hồ sơ cơ sở</span>
                          </span>
                        ) : (
                          <Tag color="orange">Đang trong tiến trình giám sát</Tag>
                        )}
                      </div>
                    </div>

                    <div className="rounded-2xl border border-slate-200 bg-white p-4">
                      <div className="mb-2 flex items-center gap-2 text-sm font-bold text-slate-900">
                        <ScrollText className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                        <span>Chứng Nhận OCOP Cấp Thẩm Quyền</span>
                      </div>
                      {traceResult.certificateCode ? (
                        <div className="space-y-1 text-xs text-slate-600">
                          <p>
                            <b>Số hiệu giấy CN:</b> <Tag color="green">{traceResult.certificateCode}</Tag>
                          </p>
                          <p>
                            <b>Cơ quan cấp:</b> {traceResult.certIssuingAuthority}
                          </p>
                          <p>
                            <b>Thời hạn hiệu lực:</b> {traceResult.certIssuedDate} đến{' '}
                            {traceResult.certExpiryDate}
                          </p>
                        </div>
                      ) : (
                        <p className="text-xs text-slate-500">
                          Chưa khai báo chi tiết số hiệu chứng chỉ.
                        </p>
                      )}
                    </div>

                    <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                      <div className="mb-2 flex items-center gap-1.5 text-xs font-bold text-emerald-900">
                        <Link2 className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                        <span>Thông số mã hóa Blockchain</span>
                      </div>
                      <div className="space-y-2 text-[11px]">
                        <div>
                          <div className="font-semibold text-slate-700">
                            Mã băm dữ liệu gốc (SHA-256):
                          </div>
                          <code className="mt-1 block break-all rounded-lg bg-white p-2 text-[10px] border border-slate-200">
                            {traceResult.rawDataHash}
                          </code>
                        </div>
                        <div>
                          <div className="font-semibold text-slate-700">
                            Mã giao dịch Blockchain Tx:
                          </div>
                          <code className="mt-1 block break-all rounded-lg bg-white p-2 text-[10px] text-violet-700 border border-slate-200">
                            {traceResult.blockchainTxHash}
                          </code>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="lg:col-span-7">
                    <h2 className="mb-4 flex items-center gap-2 font-heading text-lg font-bold text-emerald-950">
                      <ScrollText className="h-5 w-5 text-emerald-700" aria-hidden="true" />
                      <span>Dòng Thời Gian Nhật Ký Chuỗi Cung Ứng</span>
                    </h2>

                    {!traceResult.events || traceResult.events.length === 0 ? (
                      <Empty description="Lô này chưa có nhật ký sự kiện chi tiết." />
                    ) : (
                      <Timeline
                        items={traceResult.events.map((ev, idx) => ({
                          color:
                            ev.eventType === 'HARVEST'
                              ? 'green'
                              : ev.eventType === 'PROCESSING'
                              ? 'volcano'
                              : ev.eventType === 'QUALITY_INSPECTION'
                              ? 'blue'
                              : 'purple',
                          children: (
                            <div className="mb-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <span className="font-heading text-sm font-bold text-emerald-900">
                                  {idx + 1}. {ev.eventName}
                                </span>
                                <Tag
                                  color={
                                    ev.eventType === 'HARVEST'
                                      ? 'green'
                                      : ev.eventType === 'PROCESSING'
                                      ? 'volcano'
                                      : ev.eventType === 'QUALITY_INSPECTION'
                                      ? 'blue'
                                      : 'purple'
                                  }
                                >
                                  {ev.eventType}
                                </Tag>
                              </div>
                              {ev.description && (
                                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                                  {ev.description}
                                </p>
                              )}
                              <div className="mt-2.5 border-t border-slate-200/80 pt-2 space-y-0.5 text-[11px] text-slate-500">
                                <div>
                                  <b>Đơn vị / Người thực hiện:</b> {ev.actorName}
                                </div>
                                <div>
                                  <b>Thời gian ghi nhận:</b> {ev.eventTimestamp}
                                </div>
                                <div>
                                  <b>SHA-256 Hash:</b>{' '}
                                  <code className="text-[10px]">
                                    {ev.rawDataHash || 'Đang cập nhật'}
                                  </code>
                                </div>
                                <div>
                                  <b>Tx Hash:</b>{' '}
                                  {ev.blockchainTxHash ? (
                                    <code className="text-[10px] text-violet-700">
                                      {ev.blockchainTxHash}
                                    </code>
                                  ) : (
                                    <Tag color="orange" style={{ fontSize: 10, margin: 0 }}>
                                      Chờ ký số Blockchain
                                    </Tag>
                                  )}
                                </div>
                              </div>
                            </div>
                          ),
                        }))}
                      />
                    )}
                  </div>
                </div>
              </div>
            ) : null}
          </div>
        )}
      </main>

      <Footer
        onSelectNav={(key) => {
          setActiveNav(key);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />

      {/* CÁC MODAL HỆ THỐNG */}
      <AuthModal open={authModalOpen} onClose={() => setAuthModalOpen(false)} />
      <ProfileModal open={profileModalOpen} onClose={() => setProfileModalOpen(false)} />
      <CartDrawer
        open={cartDrawerOpen}
        onClose={() => setCartDrawerOpen(false)}
        onOpenCheckout={() => setCheckoutModalOpen(true)}
      />
      <CheckoutModal
        open={checkoutModalOpen}
        onClose={() => setCheckoutModalOpen(false)}
        onOrderSuccess={() => loadProducts()}
        onViewOrders={() => setOrdersModalOpen(true)}
      />
      <OrdersModal open={ordersModalOpen} onClose={() => setOrdersModalOpen(false)} />
      <AdminOrdersModal
        open={adminOrdersModalOpen}
        onClose={() => setAdminOrdersModalOpen(false)}
      />
      <CreateProductModal
        open={createProductOpen}
        onClose={() => setCreateProductOpen(false)}
        onSuccess={() => loadProducts()}
      />
      <ProducerProductsModal
        open={producerProductsModalOpen}
        onClose={() => setProducerProductsModalOpen(false)}
        onProductChange={() => loadProducts()}
      />
      <ProducerBatchesModal
        open={producerBatchesModalOpen}
        onClose={() => setProducerBatchesModalOpen(false)}
      />
      <ProducerDashboardModal
        open={producerDashboardModalOpen}
        onClose={() => setProducerDashboardModalOpen(false)}
      />
      <AdminCertificatesModal
        open={adminCertificatesModalOpen}
        onClose={() => setAdminCertificatesModalOpen(false)}
        onCertUpdated={() => {
          loadProducts();
          loadCertStats();
        }}
      />
      <AdminUsersModal open={adminUsersModalOpen} onClose={() => setAdminUsersModalOpen(false)} />
      <AdminCategoriesModal
        open={adminCategoriesModalOpen}
        onClose={() => setAdminCategoriesModalOpen(false)}
        onCategoryChange={() => loadProducts()}
      />
      <AdminDashboardModal
        open={adminDashboardOpen}
        onClose={() => setAdminDashboardOpen(false)}
        onOpenCertificates={() => setAdminCertificatesModalOpen(true)}
        onOpenUsers={() => setAdminUsersModalOpen(true)}
        onOpenCategories={() => setAdminCategoriesModalOpen(true)}
        onOpenOrders={() => setAdminOrdersModalOpen(true)}
        onOpenProducts={() => setProducerProductsModalOpen(true)}
        onOpenBatches={() => setProducerBatchesModalOpen(true)}
      />

      <QrScannerModal
        open={qrScannerOpen}
        onClose={() => setQrScannerOpen(false)}
        onScanSuccess={(code) => {
          setQrScannerOpen(false);
          handleQuickTraceFromHero(code);
        }}
      />

      <VnPayResultModal
        open={vnpayModalOpen}
        loading={vnpayVerifying}
        result={vnpayResult}
        onClose={() => setVnpayModalOpen(false)}
        onViewOrders={() => setOrdersModalOpen(true)}
      />

      {!isAdmin() && <ChatBotWidget onViewProduct={handleOpenProductDetailById} />}
    </div>
  );
}

export default App;
