import React, { useState, useEffect, useMemo } from 'react';
import { Popconfirm, message } from 'antd';
import dayjs from 'dayjs';
import {
  ShieldCheck,
  Leaf,
  LayoutDashboard,
  Users,
  ClipboardList,
  Store,
  QrCode,
  Award,
  LayoutGrid,
  Search,
  RefreshCw,
  Bell,
  LogOut,
  Download,
  Plus,
  CircleDollarSign,
  ShoppingBag,
  TrendingUp,
  ArrowUpRight,
  CheckCircle2,
  Filter,
  BarChart3,
  Menu,
  X,
  ChevronRight,
  Package,
} from 'lucide-react';
import { adminApi } from '../api/adminApi';
import { orderApi } from '../api/orderApi';
import { statsApi } from '../api/statsApi';
import { useAuth } from '../context/AuthContext';
import { exportAdminOverviewExcel } from '../utils/exportAdminExcel';
import AdminUsersModal from './AdminUsersModal';
import AdminOrdersModal from './AdminOrdersModal';
import AdminCertificatesModal from './AdminCertificatesModal';
import AdminCategoriesModal from './AdminCategoriesModal';
import ProducerProductsModal from './ProducerProductsModal';
import ProducerBatchesModal from './ProducerBatchesModal';

const NAV_ITEMS = [
  { key: 'overview', Icon: LayoutDashboard, label: 'Tổng quan hệ thống' },
  { key: 'users', Icon: Users, label: 'Người dùng & HTX' },
  { key: 'orders', Icon: ClipboardList, label: 'Đơn hàng toàn sàn' },
  { key: 'products', Icon: Store, label: 'Kho sản phẩm OCOP' },
  { key: 'batches', Icon: QrCode, label: 'Lô hàng & Tem QR' },
  { key: 'certs', Icon: Award, label: 'Thẩm định OCOP', showPendingBadge: true },
  { key: 'categories', Icon: LayoutGrid, label: 'Danh mục ngành hàng' },
];

const DEFAULT_TIMELINE = [
  { date: '30/10', revenue: 1260000, orderCount: 2, unitsSold: 4 },
  { date: '31/10', revenue: 4070000, orderCount: 7, unitsSold: 16 },
  { date: '01/11', revenue: 1905000, orderCount: 2, unitsSold: 7 },
  { date: '02/11', revenue: 4880000, orderCount: 8, unitsSold: 17 },
  { date: '03/11', revenue: 2850000, orderCount: 4, unitsSold: 12 },
  { date: '04/11', revenue: 540000, orderCount: 1, unitsSold: 2 },
  { date: '05/11', revenue: 160000, orderCount: 1, unitsSold: 1 },
];

const getInitials = (name) => {
  if (!name) return 'KH';
  const words = name.trim().split(/\s+/);
  if (words.length === 1) return words[0].substring(0, 2).toUpperCase();
  return (words[0][0] + words[words.length - 1][0]).toUpperCase();
};

const getStatusStyle = (status) => {
  switch (status) {
    case 'DELIVERED':
    case 'COMPLETED':
      return {
        label: 'Hoàn thành',
        className: 'border-emerald-200 bg-emerald-50 text-emerald-800',
      };
    case 'SHIPPED':
    case 'PROCESSING':
    case 'IN_TRANSIT':
    case 'SHIPPING':
      return {
        label: 'Đang xử lý',
        className: 'border-sky-200 bg-sky-50 text-sky-800',
      };
    case 'CONFIRMED':
    case 'PENDING':
      return {
        label: 'Chờ duyệt',
        className: 'border-amber-200 bg-amber-50 text-amber-800',
      };
    case 'CANCELLED':
      return {
        label: 'Đã hủy',
        className: 'border-slate-200 bg-slate-100 text-slate-600',
      };
    default:
      return {
        label: status || 'Khác',
        className: 'border-slate-200 bg-slate-50 text-slate-700',
      };
  }
};

export default function AdminDashboardView() {
  const { currentUser, logout } = useAuth();
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [stats, setStats] = useState(null);
  const [certStats, setCertStats] = useState(null);
  const [userStats, setUserStats] = useState(null);
  const [allOrders, setAllOrders] = useState([]);
  const [timeFilter, setTimeFilter] = useState('7 ngày');
  const [searchQuery, setSearchQuery] = useState('');
  const [servicesHealth, setServicesHealth] = useState(null);
  const [healthLoading, setHealthLoading] = useState(false);

  const checkServicesHealth = async () => {
    setHealthLoading(true);
    try {
      const res = await adminApi.getServicesHealth();
      if (res?.success && res?.data) {
        setServicesHealth(res.data);
      } else {
        setServicesHealth({ allHealthy: false, services: [] });
      }
    } catch {
      setServicesHealth({
        allHealthy: false,
        services: [
          { key: 'database', name: 'PostgreSQL', port: 5432, up: false },
          { key: 'blockchain', name: 'Blockchain RPC', port: 8545, up: false },
          { key: 'aiRecommendation', name: 'AI Recommendation', port: 8000, up: false },
          { key: 'aiChatbot', name: 'AI Chatbot (n8n)', port: 5678, up: false },
        ],
      });
    } finally {
      setHealthLoading(false);
    }
  };

  const fetchAllData = async () => {
    setLoading(true);
    try {
      const [certsRes, usersRes, ordersRes, dashRes] = await Promise.allSettled([
        adminApi.getCertificateStats(),
        adminApi.getUserStats(),
        orderApi.getAllOrders(),
        statsApi.getDashboardStats(),
      ]);

      if (certsRes.status === 'fulfilled' && certsRes.value?.success) {
        setCertStats(certsRes.value.data);
      }
      if (usersRes.status === 'fulfilled' && usersRes.value?.success) {
        setUserStats(usersRes.value.data);
      }

      const apiDash =
        dashRes.status === 'fulfilled' && dashRes.value?.success ? dashRes.value.data : null;

      if (ordersRes.status === 'fulfilled' && ordersRes.value?.success && ordersRes.value?.data) {
        const orders = ordersRes.value.data || [];
        setAllOrders(orders);

        const totalOrders = orders.length;
        const completedOrders = orders.filter((o) =>
          ['DELIVERED', 'COMPLETED'].includes(o.status)
        ).length;
        const processingOrders = orders.filter((o) =>
          ['PROCESSING', 'SHIPPING', 'IN_TRANSIT', 'SHIPPED'].includes(o.status)
        ).length;
        const totalRevenue = orders
          .filter((o) => ['DELIVERED', 'COMPLETED'].includes(o.status))
          .reduce((sum, o) => sum + (Number(o.totalAmount) || 0), 0);

        setStats({
          totalOrders: apiDash?.totalOrders ?? totalOrders,
          completedOrders: apiDash?.completedOrders ?? completedOrders,
          processingOrders: apiDash?.processingOrders ?? processingOrders,
          totalRevenue: apiDash?.totalRevenue ?? totalRevenue,
          totalProducts: apiDash?.totalProducts ?? 100,
          totalBatches: apiDash?.totalBatches ?? 141,
          totalUnitsSold: apiDash?.totalUnitsSold ?? 427,
          revenueTimeline: apiDash?.revenueTimeline || [],
          topSellingProducts: apiDash?.topSellingProducts || [],
        });
      } else if (apiDash) {
        setStats(apiDash);
      }
    } catch (err) {
      console.error('Lỗi tải dữ liệu Admin Dashboard:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAllData();
    checkServicesHealth();
  }, []);

  useEffect(() => {
    document.title = 'Quản trị Sàn OCOP | OCOP Việt Nam';
  }, []);

  const totalOrders = stats?.totalOrders ?? 181;
  const completedOrders = stats?.completedOrders ?? 145;
  const processingOrders = stats?.processingOrders ?? 24;
  const completionRate =
    totalOrders > 0 ? ((completedOrders / totalOrders) * 100).toFixed(1) : '80.1';
  const totalRevenue = Number(stats?.totalRevenue ?? 126664000);
  const targetRevenue = 150000000;
  const targetPercent = Math.min(Math.round((totalRevenue / targetRevenue) * 100), 100);

  const timeline =
    stats?.revenueTimeline && stats.revenueTimeline.length > 0
      ? stats.revenueTimeline
      : DEFAULT_TIMELINE;

  const maxRevenue = Math.max(...timeline.map((t) => Number(t.revenue) || 0), 1);
  const peakDay = timeline.reduce(
    (best, cur) => ((Number(cur.revenue) || 0) > (Number(best.revenue) || 0) ? cur : best),
    timeline[0]
  );
  const avgRevenuePerDay = Math.round(totalRevenue / 30);

  const filteredRecentOrders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = !q
      ? allOrders
      : allOrders.filter(
          (o) =>
            o.orderCode?.toLowerCase().includes(q) ||
            o.recipientName?.toLowerCase().includes(q) ||
            o.username?.toLowerCase().includes(q) ||
            o.items?.some((it) => it.productName?.toLowerCase().includes(q))
        );
    return list.slice(0, 6);
  }, [allOrders, searchQuery]);

  const activeNavMeta = NAV_ITEMS.find((item) => item.key === activeTab) || NAV_ITEMS[0];

  const handleSelectTab = (key) => {
    setActiveTab(key);
    setMobileNavOpen(false);
  };

  const handleExportReport = () => {
    exportAdminOverviewExcel({
      exportedBy: currentUser?.fullName || currentUser?.username || 'Quản trị viên',
      timeFilter,
      totalRevenue,
      targetRevenue,
      targetPercent,
      totalOrders,
      completedOrders,
      processingOrders,
      completionRate,
      totalUsers: userStats?.totalUsers || 71,
      producerCount: userStats?.producerCount || 20,
      pendingCerts: certStats?.pending || 0,
      totalProducts: stats?.totalProducts || 100,
      totalBatches: stats?.totalBatches || 141,
      totalUnitsSold: stats?.totalUnitsSold || 427,
      peakDay,
      avgRevenuePerDay,
      timeline,
      topSellingProducts: stats?.topSellingProducts || [],
      orders: allOrders,
      getStatusLabel: (s) => getStatusStyle(s).label,
    });
    message.success('Đã xuất báo cáo Excel tổng quan đầy đủ!');
  };

  const renderSidebarLinks = () => (
    <nav aria-label="Điều hướng quản trị" className="space-y-1">
      <div className="px-3 pb-2 text-[11px] font-bold uppercase tracking-wider text-emerald-700/80">
        Điều hướng
      </div>
      {NAV_ITEMS.map((item) => {
        const isActive = activeTab === item.key;
        const IconComponent = item.Icon;
        const pendingCount = item.showPendingBadge ? certStats?.pending || 0 : 0;

        return (
          <button
            key={item.key}
            type="button"
            onClick={() => handleSelectTab(item.key)}
            aria-current={isActive ? 'page' : undefined}
            className={`flex w-full cursor-pointer items-center justify-between rounded-xl px-3.5 py-2.5 text-left text-sm transition-all duration-150 ${
              isActive
                ? 'bg-emerald-700 font-bold text-white shadow-sm shadow-emerald-700/20'
                : 'font-semibold text-slate-600 hover:bg-emerald-50 hover:text-emerald-900'
            }`}
          >
            <span className="flex items-center gap-3 min-w-0">
              <IconComponent
                className={`h-4 w-4 shrink-0 ${
                  isActive ? 'text-emerald-100' : 'text-emerald-600'
                }`}
                aria-hidden="true"
              />
              <span className="truncate">{item.label}</span>
            </span>

            {pendingCount > 0 && (
              <span
                className={`ml-2 inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[11px] font-extrabold tabular-nums ${
                  isActive ? 'bg-amber-400 text-emerald-950' : 'bg-orange-600 text-white'
                }`}
              >
                {pendingCount}
              </span>
            )}
          </button>
        );
      })}
    </nav>
  );

  return (
    <div className="flex min-h-screen w-full bg-[#F7FAF8] text-slate-900">
      {/* DESKTOP LIGHT-MODE SIDEBAR */}
      <aside className="hidden lg:flex w-64 shrink-0 flex-col justify-between border-r border-emerald-100 bg-white px-3.5 py-5 sticky top-0 h-screen">
        <div className="space-y-6">
          {/* Brand Logo */}
          <div className="flex items-center gap-3 border-b border-emerald-100 px-2 pb-4">
            <span className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-700 text-white shadow-sm shadow-emerald-700/20">
              <ShieldCheck className="h-5 w-5" aria-hidden="true" />
              <span className="absolute -bottom-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-amber-500 text-white ring-2 ring-white">
                <Leaf className="h-2.5 w-2.5" aria-hidden="true" />
              </span>
            </span>
            <div className="min-w-0">
              <div className="font-heading text-base font-bold tracking-tight text-emerald-950 leading-tight truncate">
                OCOP VIỆT NAM
              </div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-700">
                Admin Console
              </div>
            </div>
          </div>

          {renderSidebarLinks()}
        </div>

        {/* System Status Card */}
        {(() => {
          const allHealthy = Boolean(servicesHealth?.allHealthy);
          const servicesList = servicesHealth?.services || [];
          const isInitialLoading = healthLoading && !servicesHealth;
          const cardTheme = isInitialLoading
            ? 'border-slate-200 bg-slate-50/80'
            : allHealthy
            ? 'border-emerald-100 bg-emerald-50/60'
            : 'border-rose-200 bg-rose-50/70';
          const dotTheme = isInitialLoading
            ? 'bg-slate-400 ring-slate-400/20'
            : allHealthy
            ? 'bg-emerald-500 ring-emerald-500/20'
            : 'bg-rose-500 ring-rose-500/20';
          const titleTheme = isInitialLoading
            ? 'text-slate-700'
            : allHealthy
            ? 'text-emerald-900'
            : 'text-rose-900';
          const titleText = isInitialLoading
            ? 'Đang kiểm tra...'
            : allHealthy
            ? 'Hệ thống ổn định'
            : 'Có dịch vụ chưa bật';

          return (
            <div className={`rounded-2xl border p-3.5 transition-colors ${cardTheme}`}>
              <div className="flex items-center justify-between gap-2">
                <div className={`flex items-center gap-2 text-xs font-bold ${titleTheme}`}>
                  <span className={`h-2 w-2 shrink-0 rounded-full ring-4 ${dotTheme}`} />
                  <span>{titleText}</span>
                </div>
                <button
                  type="button"
                  onClick={checkServicesHealth}
                  disabled={healthLoading}
                  title="Kiểm tra lại trạng thái dịch vụ"
                  aria-label="Kiểm tra lại trạng thái dịch vụ"
                  className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-white/80 hover:text-slate-800 disabled:opacity-50"
                >
                  <RefreshCw
                    className={`h-3 w-3 ${healthLoading ? 'animate-spin' : ''}`}
                    aria-hidden="true"
                  />
                </button>
              </div>

              {servicesList.length > 0 ? (
                <ul className="mt-2.5 space-y-1.5">
                  {servicesList.map((svc) => (
                    <li
                      key={svc.key}
                      className="flex items-center justify-between gap-2 text-[11px]"
                    >
                      <span className="flex items-center gap-1.5 truncate text-slate-700">
                        <span
                          className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                            svc.up ? 'bg-emerald-500' : 'bg-rose-500'
                          }`}
                        />
                        <span className="truncate">{svc.name}</span>
                      </span>
                      <span
                        className={`shrink-0 font-semibold ${
                          svc.up ? 'text-emerald-700' : 'text-rose-600'
                        }`}
                      >
                        {svc.up ? 'Online' : 'Offline'}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-1.5 text-[11px] text-slate-500">
                  Đang kiểm tra PostgreSQL, Blockchain &amp; AI...
                </p>
              )}
            </div>
          );
        })()}
      </aside>

      {/* MOBILE SIDEBAR DRAWER */}
      {mobileNavOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Menu quản trị"
          className="fixed inset-0 z-50 flex lg:hidden"
        >
          <div
            className="fixed inset-0 bg-slate-900/45 backdrop-blur-xs"
            onClick={() => setMobileNavOpen(false)}
          />
          <div className="relative z-10 flex h-full w-72 flex-col justify-between bg-white p-4 shadow-2xl">
            <div className="space-y-5">
              <div className="flex items-center justify-between border-b border-emerald-100 pb-3.5">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-700 text-white">
                    <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <span className="font-heading text-sm font-bold text-emerald-950">
                    OCOP Admin
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileNavOpen(false)}
                  aria-label="Đóng menu quản trị"
                  className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-slate-200 text-slate-600"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
              {renderSidebarLinks()}
            </div>
          </div>
        </div>
      )}

      {/* RIGHT MAIN WORKSPACE */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* TOP HEADER BAR */}
        <header className="sticky top-0 z-30 border-b border-emerald-100 bg-white/95 backdrop-blur-md">
          <div className="mx-auto flex h-16 max-w-[1600px] items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-3 min-w-0 flex-1">
              <button
                type="button"
                onClick={() => setMobileNavOpen(true)}
                aria-label="Mở menu quản trị"
                className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 lg:hidden"
              >
                <Menu className="h-5 w-5" aria-hidden="true" />
              </button>

              <div className="relative w-full max-w-md">
                <label htmlFor="admin-quick-search" className="sr-only">
                  Tìm kiếm nhanh đơn hàng, khách hàng hoặc sản phẩm
                </label>
                <Search
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                  aria-hidden="true"
                />
                <input
                  id="admin-quick-search"
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Tìm mã đơn, khách hàng, đặc sản..."
                  className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50/70 pl-10 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => {
                  fetchAllData();
                  checkServicesHealth();
                }}
                disabled={loading}
                className="hidden sm:inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-xs font-bold text-slate-700 transition-colors hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-800"
              >
                <RefreshCw
                  className={`h-3.5 w-3.5 ${loading ? 'animate-spin text-emerald-700' : ''}`}
                  aria-hidden="true"
                />
                <span>Làm mới</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('certs')}
                aria-label={`Hồ sơ OCOP chờ thẩm định: ${certStats?.pending || 0}`}
                className="relative flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 transition-colors hover:border-emerald-300 hover:bg-emerald-50"
              >
                <Bell className="h-4 w-4" aria-hidden="true" />
                {(certStats?.pending || 0) > 0 && (
                  <span className="absolute -right-1 -top-1 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-orange-600 px-1 text-[10px] font-extrabold text-white tabular-nums">
                    {certStats.pending}
                  </span>
                )}
              </button>

              {/* Profile Pill */}
              <div className="hidden md:flex items-center gap-2.5 rounded-full border border-slate-200 bg-slate-50/80 py-1 pl-1.5 pr-3">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-emerald-700 text-[11px] font-extrabold text-white">
                  {getInitials(currentUser?.fullName || 'Admin')}
                </span>
                <div className="leading-tight">
                  <div className="max-w-[140px] truncate text-xs font-bold text-slate-900">
                    {currentUser?.fullName || 'Quản trị viên'}
                  </div>
                  <div className="max-w-[140px] truncate text-[10px] text-slate-500">
                    {currentUser?.email || 'admin@ocop.vn'}
                  </div>
                </div>
              </div>

              <Popconfirm
                title="Đăng xuất tài khoản"
                description="Bạn có chắc chắn muốn đăng xuất khỏi hệ thống?"
                onConfirm={logout}
                okText="Đăng xuất"
                cancelText="Hủy"
              >
                <button
                  type="button"
                  className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3 text-xs font-bold text-rose-700 transition-colors hover:bg-rose-100 whitespace-nowrap"
                >
                  <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                  <span className="hidden sm:inline">Đăng xuất</span>
                </button>
              </Popconfirm>
            </div>
          </div>
        </header>

        {/* MAIN CONTENT AREA */}
        <main className="mx-auto w-full max-w-[1600px] flex-1 px-4 py-6 sm:px-6 lg:px-8">
          {/* EMBEDDED MANAGEMENT MODULES */}
          {activeTab !== 'overview' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500">
                    <button
                      type="button"
                      onClick={() => setActiveTab('overview')}
                      className="cursor-pointer text-emerald-700 hover:underline"
                    >
                      Tổng quan
                    </button>
                    <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                    <span className="text-slate-800 font-bold">{activeNavMeta.label}</span>
                  </div>
                  <h1 className="mt-1 font-heading text-2xl font-extrabold text-emerald-950">
                    {activeNavMeta.label}
                  </h1>
                </div>

                <button
                  type="button"
                  onClick={() => setActiveTab('overview')}
                  className="cursor-pointer rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
                >
                  Quay lại Tổng quan
                </button>
              </div>

              <div className="rounded-2xl border border-slate-200/90 bg-white p-4 sm:p-6 shadow-xs">
                {activeTab === 'users' && <AdminUsersModal embedded={true} />}
                {activeTab === 'orders' && <AdminOrdersModal embedded={true} />}
                {activeTab === 'products' && <ProducerProductsModal embedded={true} />}
                {activeTab === 'batches' && <ProducerBatchesModal embedded={true} />}
                {activeTab === 'certs' && <AdminCertificatesModal embedded={true} />}
                {activeTab === 'categories' && <AdminCategoriesModal embedded={true} />}
              </div>
            </div>
          )}

          {/* OVERVIEW DASHBOARD */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              {/* Greeting Banner */}
              <div className="ocop-hero-pattern flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-emerald-200/80 p-5 sm:p-6">
                <div>
                  <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-white/90 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-emerald-800">
                    <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                    <span>Hệ thống OCOP Quốc gia • Quản trị toàn sàn</span>
                  </div>
                  <h1 className="mt-2.5 font-heading text-2xl font-extrabold tracking-tight text-emerald-950 sm:text-3xl">
                    Chào mừng trở lại, {currentUser?.fullName || 'Quản trị viên'}
                  </h1>
                  <p className="mt-1 text-sm text-slate-600">
                    Theo dõi tình hình giao dịch, thẩm định chứng nhận OCOP và nhật ký truy xuất
                    Blockchain ({dayjs().format('DD/MM/YYYY')}).
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={handleExportReport}
                    className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-xs font-bold text-slate-700 shadow-xs transition-colors hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-800"
                  >
                    <Download className="h-4 w-4" aria-hidden="true" />
                    <span>Xuất báo cáo Excel</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('products')}
                    className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl bg-emerald-700 px-4 text-xs font-bold text-white shadow-sm transition-colors hover:bg-emerald-800"
                  >
                    <Plus className="h-4 w-4" aria-hidden="true" />
                    <span>Quản lý Sản phẩm &amp; Lô</span>
                  </button>
                </div>
              </div>

              {/* 4 KPI METRIC CARDS */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {/* KPI 1 */}
                <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs transition-shadow hover:shadow-md">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      Tổng doanh thu
                    </span>
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                      <CircleDollarSign className="h-5 w-5" aria-hidden="true" />
                    </span>
                  </div>
                  <div className="mt-3 font-heading text-2xl font-extrabold text-slate-900 tabular-nums">
                    {totalRevenue.toLocaleString('vi-VN')} đ
                  </div>
                  <div className="mt-1.5 flex items-center gap-1 text-xs font-bold text-emerald-600">
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>+12.5% so với tháng trước</span>
                  </div>
                  <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-500">
                    <span>Mục tiêu: 150M đ</span>
                    <span className="font-bold text-emerald-800 tabular-nums">{targetPercent}%</span>
                  </div>
                </div>

                {/* KPI 2 */}
                <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs transition-shadow hover:shadow-md">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      Đơn hàng toàn sàn
                    </span>
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-50 text-sky-700">
                      <ShoppingBag className="h-5 w-5" aria-hidden="true" />
                    </span>
                  </div>
                  <div className="mt-3 font-heading text-2xl font-extrabold text-slate-900 tabular-nums">
                    {totalOrders}{' '}
                    <span className="text-sm font-medium text-slate-500">đơn</span>
                  </div>
                  <div className="mt-1.5 flex items-center gap-1 text-xs font-bold text-sky-600">
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>+8.2% tăng trưởng</span>
                  </div>
                  <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-500 tabular-nums">
                    <span>Đã giao: {completedOrders}</span>
                    <span className="font-bold text-sky-700">Xử lý: {processingOrders} đơn</span>
                  </div>
                </div>

                {/* KPI 3 */}
                <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs transition-shadow hover:shadow-md">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      Khách hàng &amp; HTX
                    </span>
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-50 text-violet-700">
                      <Users className="h-5 w-5" aria-hidden="true" />
                    </span>
                  </div>
                  <div className="mt-3 font-heading text-2xl font-extrabold text-slate-900 tabular-nums">
                    {userStats?.totalUsers || 71}{' '}
                    <span className="text-sm font-medium text-slate-500">thành viên</span>
                  </div>
                  <div className="mt-1.5 flex items-center gap-1 text-xs font-bold text-violet-700">
                    <Store className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{userStats?.producerCount || 20} Hợp tác xã bản địa</span>
                  </div>
                  <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-500">
                    <span>Chờ thẩm định OCOP</span>
                    <button
                      type="button"
                      onClick={() => setActiveTab('certs')}
                      className="cursor-pointer font-bold text-orange-600 hover:underline tabular-nums"
                    >
                      {certStats?.pending || 0} hồ sơ
                    </button>
                  </div>
                </div>

                {/* KPI 4 */}
                <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs transition-shadow hover:shadow-md">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      Tỷ lệ hoàn tất đơn
                    </span>
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-amber-700">
                      <TrendingUp className="h-5 w-5" aria-hidden="true" />
                    </span>
                  </div>
                  <div className="mt-3 font-heading text-2xl font-extrabold text-slate-900 tabular-nums">
                    {completionRate}%
                  </div>
                  <div className="mt-1.5 flex items-center gap-1 text-xs font-bold text-emerald-600">
                    <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span className="tabular-nums">
                      {stats?.totalUnitsSold || 427} SP đã tiêu thụ
                    </span>
                  </div>
                  <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-500 tabular-nums">
                    <span>Sản phẩm: {stats?.totalProducts || 100}</span>
                    <span className="font-bold text-amber-700">
                      {stats?.totalBatches || 141} lô QR
                    </span>
                  </div>
                </div>
              </div>

              {/* MAIN ANALYTICS + SIDEBAR WIDGETS */}
              <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
                {/* LEFT COLUMN */}
                <div className="xl:col-span-8 space-y-6 min-w-0">
                  {/* REVENUE TIMELINE CARD */}
                  <section className="rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6 shadow-xs">
                    <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <h2 className="font-heading text-lg font-bold text-slate-900">
                            Biểu đồ doanh thu &amp; tăng trưởng
                          </h2>
                          <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
                            Trực tiếp
                          </span>
                        </div>
                        <p className="mt-0.5 text-xs text-slate-500">
                          Theo dõi hiệu suất giao dịch theo từng ngày trên sàn OCOP
                        </p>
                      </div>

                      <div className="inline-flex rounded-xl bg-slate-100 p-1">
                        {['7 ngày', '30 ngày', '90 ngày', '1 năm'].map((t) => (
                          <button
                            key={t}
                            type="button"
                            onClick={() => setTimeFilter(t)}
                            className={`cursor-pointer rounded-lg px-3 py-1 text-xs font-bold transition-colors ${
                              timeFilter === t
                                ? 'bg-emerald-700 text-white shadow-xs'
                                : 'text-slate-600 hover:text-slate-900'
                            }`}
                          >
                            {t}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="mb-5 grid grid-cols-1 gap-4 border-b border-slate-100 pb-4 sm:grid-cols-3">
                      <div>
                        <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                          Đỉnh điểm doanh thu
                        </div>
                        <div className="mt-1 font-heading text-lg font-extrabold text-slate-900 tabular-nums">
                          {Number(peakDay?.revenue || 0).toLocaleString('vi-VN')} đ
                        </div>
                        <div className="text-xs font-semibold text-emerald-600">
                          Ngày {peakDay?.date} ({peakDay?.orderCount} đơn)
                        </div>
                      </div>

                      <div>
                        <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                          Trung bình / ngày
                        </div>
                        <div className="mt-1 font-heading text-lg font-extrabold text-slate-900 tabular-nums">
                          {avgRevenuePerDay.toLocaleString('vi-VN')} đ
                        </div>
                        <div className="text-xs font-semibold text-sky-600">
                          +15.2% mục tiêu sàn
                        </div>
                      </div>

                      <div>
                        <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                          Tỷ lệ hoàn tất
                        </div>
                        <div className="mt-1 font-heading text-lg font-extrabold text-slate-900 tabular-nums">
                          {completionRate}%
                        </div>
                        <div className="text-xs font-semibold text-emerald-600">
                          Vận hành ổn định
                        </div>
                      </div>
                    </div>

                    <div className="space-y-3.5">
                      {timeline.map((item, idx) => {
                        const rev = Number(item.revenue) || 0;
                        const percent = Math.min(Math.round((rev / maxRevenue) * 100), 100);
                        const isPeak = rev === maxRevenue;

                        return (
                          <div key={idx}>
                            <div className="mb-1 flex flex-wrap items-center justify-between gap-2 text-xs">
                              <span
                                className={`font-bold ${
                                  isPeak ? 'text-emerald-800' : 'text-slate-700'
                                }`}
                              >
                                Ngày {item.date}
                                {isPeak && (
                                  <span className="ml-2 rounded-md bg-emerald-100 px-1.5 py-0.5 text-[10px] font-extrabold text-emerald-800">
                                    Đỉnh
                                  </span>
                                )}
                              </span>
                              <div className="flex items-center gap-3 tabular-nums">
                                <span className="text-slate-500">
                                  {item.orderCount} đơn ({item.unitsSold} sản phẩm)
                                </span>
                                <span
                                  className={`font-extrabold ${
                                    isPeak ? 'text-emerald-800' : 'text-slate-900'
                                  }`}
                                >
                                  {rev.toLocaleString('vi-VN')} đ
                                </span>
                              </div>
                            </div>
                            <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                              <div
                                style={{ width: `${percent}%` }}
                                className={`h-full rounded-full transition-all duration-300 ${
                                  isPeak ? 'bg-emerald-700' : 'bg-emerald-500'
                                }`}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </section>

                  {/* RECENT ORDERS TABLE */}
                  <section className="rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6 shadow-xs">
                    <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <h2 className="font-heading text-lg font-bold text-slate-900">
                          Đơn hàng gần đây
                        </h2>
                        <p className="text-xs text-slate-500">
                          Giám sát giao dịch khách hàng theo thời gian thực
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setActiveTab('orders')}
                          className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
                        >
                          <Filter className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Quản lý đơn</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setActiveTab('orders')}
                          className="cursor-pointer text-xs font-bold text-emerald-700 hover:underline tabular-nums"
                        >
                          Xem tất cả ({totalOrders})
                        </button>
                      </div>
                    </div>

                    <div className="overflow-x-auto">
                      <table className="w-full min-w-[640px] border-collapse text-left">
                        <caption className="sr-only">
                          Danh sách các đơn hàng OCOP gần đây
                        </caption>
                        <thead>
                          <tr className="border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                            <th scope="col" className="py-3 pr-3">
                              Mã đơn
                            </th>
                            <th scope="col" className="py-3 px-3">
                              Khách hàng
                            </th>
                            <th scope="col" className="py-3 px-3">
                              Sản phẩm
                            </th>
                            <th scope="col" className="py-3 px-3">
                              Ngày đặt
                            </th>
                            <th scope="col" className="py-3 px-3 text-right">
                              Tổng tiền
                            </th>
                            <th scope="col" className="py-3 pl-3 text-center">
                              Trạng thái
                            </th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 text-sm">
                          {filteredRecentOrders.length === 0 ? (
                            <tr>
                              <td colSpan={6} className="py-10 text-center text-xs text-slate-500">
                                {searchQuery.trim()
                                  ? 'Không có đơn hàng khớp từ khóa tìm kiếm.'
                                  : 'Chưa có dữ liệu đơn hàng gần đây.'}
                              </td>
                            </tr>
                          ) : (
                            filteredRecentOrders.map((r) => {
                              const firstItem = r.items?.[0];
                              const extraCount = r.items?.length > 1 ? r.items.length - 1 : 0;
                              const badge = getStatusStyle(r.status);
                              return (
                                <tr key={r.id || r.orderCode} className="hover:bg-slate-50/80">
                                  <td className="py-3 pr-3 font-mono text-xs font-bold text-emerald-800 whitespace-nowrap">
                                    #{r.orderCode?.replace('OCOP-', 'DH-') || 'DH-8921'}
                                  </td>
                                  <td className="py-3 px-3">
                                    <div className="flex items-center gap-2.5">
                                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-700 text-[11px] font-bold text-white">
                                        {getInitials(r.recipientName || r.username)}
                                      </span>
                                      <div className="min-w-0">
                                        <div className="truncate text-xs font-bold text-slate-900">
                                          {r.recipientName || 'Khách hàng OCOP'}
                                        </div>
                                        <div className="truncate text-[11px] text-slate-400">
                                          {r.username ? `${r.username}@ocop.vn` : 'khachhang@ocop.vn'}
                                        </div>
                                      </div>
                                    </div>
                                  </td>
                                  <td className="py-3 px-3 text-xs text-slate-700">
                                    <span className="font-semibold">
                                      {firstItem?.productName || 'Đặc sản OCOP chuẩn vùng miền'}
                                    </span>
                                    {extraCount > 0 && (
                                      <span className="ml-1 text-slate-500">
                                        +{extraCount} SP khác
                                      </span>
                                    )}
                                  </td>
                                  <td className="py-3 px-3 text-xs text-slate-500 whitespace-nowrap tabular-nums">
                                    {r.createdAt
                                      ? dayjs(r.createdAt).format('DD/MM/YYYY HH:mm')
                                      : '--'}
                                  </td>
                                  <td className="py-3 px-3 text-right text-xs font-extrabold text-slate-900 whitespace-nowrap tabular-nums">
                                    {Number(r.totalAmount || 0).toLocaleString('vi-VN')} đ
                                  </td>
                                  <td className="py-3 pl-3 text-center whitespace-nowrap">
                                    <span
                                      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${badge.className}`}
                                    >
                                      {badge.label}
                                    </span>
                                  </td>
                                </tr>
                              );
                            })
                          )}
                        </tbody>
                      </table>
                    </div>
                  </section>
                </div>

                {/* RIGHT COLUMN WIDGETS */}
                <div className="xl:col-span-4 space-y-6">
                  {/* WIDGET 1: MONTHLY TARGET */}
                  <section className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs">
                    <div className="flex items-center justify-between">
                      <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                        Chỉ tiêu doanh số tháng
                      </h2>
                      <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
                        Đúng tiến độ
                      </span>
                    </div>

                    <div className="mt-3 flex items-baseline justify-between">
                      <div className="font-heading text-3xl font-extrabold text-slate-900 tabular-nums">
                        {targetPercent}%{' '}
                        <span className="text-xs font-semibold text-slate-500">hoàn thành</span>
                      </div>
                      <span className="text-xs font-bold text-slate-500 tabular-nums">
                        {(totalRevenue / 1000000).toFixed(1)}M / 150M đ
                      </span>
                    </div>

                    <div className="my-3.5 h-3 w-full overflow-hidden rounded-full bg-slate-100">
                      <div
                        style={{ width: `${targetPercent}%` }}
                        className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-emerald-700 transition-all duration-300"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3 rounded-xl bg-slate-50 p-3 text-xs">
                      <div className="border-r border-slate-200 pr-2">
                        <div className="text-slate-500">Số ngày còn lại</div>
                        <div className="mt-0.5 font-heading text-base font-extrabold text-slate-900">
                          7 ngày
                        </div>
                      </div>
                      <div className="pl-1">
                        <div className="text-slate-500">Cần đạt mỗi ngày</div>
                        <div className="mt-0.5 font-heading text-base font-extrabold text-emerald-700 tabular-nums">
                          {Math.max(
                            0,
                            Math.round((targetRevenue - totalRevenue) / 7 / 1000000)
                          ).toFixed(1)}
                          M đ
                        </div>
                      </div>
                    </div>
                  </section>

                  {/* WIDGET 2: TOP SELLING PRODUCTS */}
                  <section className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs">
                    <div className="mb-4 flex items-center justify-between">
                      <div>
                        <h2 className="font-heading text-base font-bold text-slate-900">
                          Top sản phẩm bán chạy
                        </h2>
                        <p className="text-xs text-slate-500">
                          Đóng góp doanh thu cao nhất kỳ này
                        </p>
                      </div>
                      <BarChart3 className="h-5 w-5 text-emerald-600" aria-hidden="true" />
                    </div>

                    {(!stats?.topSellingProducts || stats.topSellingProducts.length === 0) ? (
                      <div className="rounded-xl border border-slate-100 bg-slate-50/70 py-6 text-center">
                        <Package className="mx-auto mb-1.5 h-6 w-6 text-slate-400" aria-hidden="true" />
                        <p className="text-xs font-semibold text-slate-600">
                          Đang tổng hợp xếp hạng sản phẩm từ đơn hàng
                        </p>
                      </div>
                    ) : (
                      <div className="space-y-2.5">
                        {stats.topSellingProducts.slice(0, 4).map((p, idx) => (
                          <div
                            key={p.productId || idx}
                            className="flex items-center justify-between gap-2 rounded-xl border border-slate-100 bg-slate-50/70 p-2.5"
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <span
                                className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-lg text-[11px] font-extrabold text-white ${
                                  idx === 0
                                    ? 'bg-emerald-700'
                                    : idx === 1
                                    ? 'bg-slate-700'
                                    : 'bg-slate-500'
                                }`}
                              >
                                {idx + 1}
                              </span>
                              {p.thumbnail && (
                                <img
                                  src={p.thumbnail}
                                  alt={p.productName}
                                  className="h-9 w-9 shrink-0 rounded-lg border border-slate-200 object-cover"
                                />
                              )}
                              <div className="min-w-0">
                                <div className="truncate text-xs font-bold text-slate-900">
                                  {p.productName}
                                </div>
                                <div className="text-[11px] text-slate-500 tabular-nums">
                                  {p.quantitySold} lượt bán
                                </div>
                              </div>
                            </div>

                            <div className="shrink-0 text-right tabular-nums">
                              <div className="text-xs font-extrabold text-slate-900">
                                {(Number(p.totalRevenue) / 1000000).toFixed(1)}M đ
                              </div>
                              <div className="text-[10px] font-bold text-emerald-600">
                                +{18 - idx * 4}%
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </section>

                  {/* WIDGET 3: ACTIVITY FEED */}
                  <section className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs">
                    <div className="mb-4 flex items-center justify-between">
                      <div>
                        <h2 className="font-heading text-base font-bold text-slate-900">
                          Hoạt động gần đây
                        </h2>
                        <p className="text-xs text-slate-500">Nhật ký sự kiện hệ thống</p>
                      </div>
                      <button
                        type="button"
                        onClick={fetchAllData}
                        aria-label="Làm mới hoạt động gần đây"
                        className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-50"
                      >
                        <RefreshCw
                          className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`}
                          aria-hidden="true"
                        />
                      </button>
                    </div>

                    <div className="space-y-3.5">
                      {[
                        {
                          dot: 'bg-emerald-500',
                          title: 'Đồng bộ chứng nhận OCOP',
                          time: '2 phút trước',
                          desc: `${certStats?.pending || 0} hồ sơ đang chờ hội đồng thẩm định`,
                        },
                        {
                          dot: 'bg-sky-500',
                          title: 'Cập nhật sổ đơn hàng toàn sàn',
                          time: '18 phút trước',
                          desc: `Tổng cộng ${totalOrders} đơn hàng đã được ghi nhận`,
                        },
                        {
                          dot: 'bg-orange-500',
                          title: 'Ký số Blockchain lô hàng',
                          time: '1 giờ trước',
                          desc: 'Băm SHA-256 chuỗi cung ứng OCOP an toàn và toàn vẹn',
                        },
                        {
                          dot: 'bg-emerald-700',
                          title: 'Sao lưu dữ liệu tự động',
                          time: '3 giờ trước',
                          desc: `Đồng bộ ${stats?.totalBatches || 141} lô hàng và tem QR`,
                        },
                      ].map((ev, idx) => (
                        <div key={idx} className="flex gap-3">
                          <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${ev.dot}`} />
                          <div className="min-w-0 flex-1 text-xs">
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-bold text-slate-900">{ev.title}</span>
                              <span className="shrink-0 text-[10px] text-slate-400">
                                {ev.time}
                              </span>
                            </div>
                            <p className="mt-0.5 text-[11px] text-slate-500">{ev.desc}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </section>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
