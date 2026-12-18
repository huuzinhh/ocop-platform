import React, { useState, useRef, useEffect } from 'react';
import {
  ShieldCheck,
  Store,
  MapPin,
  QrCode,
  ShoppingBag,
  User,
  LogOut,
  History,
  Crown,
  ChevronDown,
  PlusCircle,
  TrendingUp,
  Package,
  ClipboardList,
  Users,
  LayoutGrid,
  Menu,
  X,
  Leaf,
} from 'lucide-react';

const getRoleBadge = (roles = []) => {
  if (roles.includes('ROLE_ADMIN')) {
    return {
      label: 'Quản trị viên',
      className: 'bg-rose-50 text-rose-700 border-rose-200',
      Icon: Crown,
    };
  }
  if (roles.includes('ROLE_PRODUCER')) {
    return {
      label: 'Nhà sản xuất',
      className: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      Icon: Store,
    };
  }
  return {
    label: 'Khách hàng',
    className: 'bg-slate-100 text-slate-700 border-slate-200',
    Icon: User,
  };
};

export default function Navbar({
  activeNav,
  onSelectNav,
  currentUser,
  isLoggedIn,
  isProducer,
  isAdmin,
  cartCount,
  pendingCertCount,
  onOpenAuth,
  onOpenCart,
  onOpenOrders,
  onOpenProfile,
  onLogout,
  onSwitchToAdminDashboard,
  onOpenCreateProduct,
  onOpenProducerDashboard,
  onOpenProducerProducts,
  onOpenProducerBatches,
  onOpenAdminOrders,
  onOpenAdminCerts,
  onOpenAdminUsers,
  onOpenAdminCategories,
}) {
  const [openMenu, setOpenMenu] = useState(null); // 'producer' | 'admin' | 'user' | null
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (navRef.current && !navRef.current.contains(event.target)) {
        setOpenMenu(null);
      }
    };
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setOpenMenu(null);
        setMobileMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const navItems = [
    { key: 'home', label: 'Sản phẩm OCOP', Icon: Store },
    { key: 'gis', label: 'Bản đồ GIS', Icon: MapPin },
    { key: 'trace', label: 'Truy xuất QR', Icon: QrCode },
  ];

  const roleBadge = currentUser ? getRoleBadge(currentUser.roles) : null;

  const handleNavClick = (key) => {
    onSelectNav(key);
    setMobileMenuOpen(false);
    setOpenMenu(null);
  };

  return (
    <header
      ref={navRef}
      className="sticky top-0 z-50 border-b border-emerald-100/90 bg-white/95 backdrop-blur-md shadow-[0_1px_12px_rgba(6,78,59,0.06)]"
    >
      <a href="#main-content" className="skip-link">
        Chuyển đến nội dung chính
      </a>

      <div className="mx-auto flex h-16 sm:h-[72px] max-w-[1600px] items-center justify-between gap-3 px-4 sm:px-6 lg:px-10">
        {/* BRAND LOGO */}
        <button
          type="button"
          onClick={() => handleNavClick('home')}
          className="group flex shrink-0 cursor-pointer items-center gap-3 rounded-xl py-1 pr-2 text-left transition-colors hover:bg-emerald-50/70"
        >
          <span className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-sm shadow-emerald-600/25 transition-transform duration-200 group-hover:scale-[1.03]">
            <ShieldCheck className="h-5 w-5" aria-hidden="true" />
            <span className="absolute -bottom-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-amber-500 text-white ring-2 ring-white">
              <Leaf className="h-2.5 w-2.5" aria-hidden="true" />
            </span>
          </span>
          <span className="flex flex-col">
            <span className="font-heading text-base sm:text-lg font-bold tracking-tight text-emerald-950 leading-tight">
              OCOP VIỆT NAM
            </span>
            <span className="hidden sm:block text-[11px] font-medium text-slate-500 leading-tight">
              Đặc sản bản địa • Bảo chứng nguồn gốc
            </span>
          </span>
        </button>

        {/* PRIMARY NAVIGATION (DESKTOP) */}
        <nav aria-label="Điều hướng chính" className="hidden lg:flex items-center gap-1 rounded-full bg-slate-100/85 p-1 border border-slate-200/70">
          {navItems.map((item) => {
            const isActive =
              activeNav === item.key || (activeNav === 'product-detail' && item.key === 'home');
            const IconComponent = item.Icon;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => handleNavClick(item.key)}
                aria-current={isActive ? 'page' : undefined}
                className={`flex cursor-pointer items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition-all duration-200 whitespace-nowrap ${
                  isActive
                    ? 'bg-white text-emerald-800 shadow-sm ring-1 ring-emerald-200/80'
                    : 'text-slate-600 hover:text-emerald-800 hover:bg-white/60'
                }`}
              >
                <IconComponent
                  className={`h-4 w-4 ${isActive ? 'text-emerald-600' : 'text-slate-500'}`}
                  aria-hidden="true"
                />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* RIGHT ACTIONS */}
        <div className="flex items-center gap-2 sm:gap-2.5">
          {/* PRODUCER ROLE TOOLS */}
          {isLoggedIn && isProducer() && !isAdmin() && (
            <div className="hidden md:flex items-center gap-2 relative">
              <button
                type="button"
                aria-expanded={openMenu === 'producer'}
                onClick={() => setOpenMenu(openMenu === 'producer' ? null : 'producer')}
                className="flex cursor-pointer items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-800 transition-colors hover:bg-emerald-100 whitespace-nowrap"
              >
                <LayoutGrid className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                <span>Kênh Nhà Sản Xuất</span>
                <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={onOpenCreateProduct}
                className="flex cursor-pointer items-center gap-1.5 rounded-lg bg-orange-600 px-3 py-2 text-xs font-bold text-white shadow-sm transition-colors hover:bg-orange-700 whitespace-nowrap"
              >
                <PlusCircle className="h-4 w-4" aria-hidden="true" />
                <span>Đăng SP</span>
              </button>

              {openMenu === 'producer' && (
                <div className="absolute right-0 top-full mt-2 w-64 rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl z-50">
                  <button
                    type="button"
                    onClick={() => { setOpenMenu(null); onOpenProducerDashboard(); }}
                    className="flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm font-semibold text-slate-800 hover:bg-emerald-50 hover:text-emerald-800"
                  >
                    <TrendingUp className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                    <span>Thống kê &amp; Doanh số</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => { setOpenMenu(null); onOpenProducerProducts(); }}
                    className="flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm font-medium text-slate-700 hover:bg-emerald-50 hover:text-emerald-800"
                  >
                    <Package className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                    <span>Quản lý Sản phẩm</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => { setOpenMenu(null); onOpenProducerBatches(); }}
                    className="flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm font-medium text-slate-700 hover:bg-emerald-50 hover:text-emerald-800"
                  >
                    <QrCode className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                    <span>Quản lý Lô &amp; Mã QR Blockchain</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => { setOpenMenu(null); onOpenAdminOrders(); }}
                    className="flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm font-medium text-slate-700 hover:bg-emerald-50 hover:text-emerald-800"
                  >
                    <ClipboardList className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                    <span>Quản lý Đơn hàng</span>
                  </button>
                  <div className="my-1 border-t border-slate-100" />
                  <button
                    type="button"
                    onClick={() => { setOpenMenu(null); onOpenCreateProduct(); }}
                    className="flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm font-bold text-emerald-700 hover:bg-emerald-50"
                  >
                    <PlusCircle className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                    <span>Đăng bán đặc sản mới</span>
                  </button>
                </div>
              )}
            </div>
          )}

          {/* ADMIN ROLE TOOLS */}
          {isLoggedIn && isAdmin() && (
            <div className="hidden md:flex items-center gap-2 relative">
              <button
                type="button"
                onClick={onSwitchToAdminDashboard}
                className="flex cursor-pointer items-center gap-1.5 rounded-lg bg-rose-600 px-3 py-2 text-xs font-bold text-white shadow-sm transition-colors hover:bg-rose-700 whitespace-nowrap"
              >
                <Crown className="h-4 w-4" aria-hidden="true" />
                <span>Dashboard Admin</span>
              </button>

              <button
                type="button"
                aria-expanded={openMenu === 'admin'}
                onClick={() => setOpenMenu(openMenu === 'admin' ? null : 'admin')}
                className="relative flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-800 transition-colors hover:bg-slate-100 whitespace-nowrap"
              >
                <LayoutGrid className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                <span>Quản trị Sàn</span>
                {pendingCertCount > 0 && (
                  <span className="ml-0.5 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-amber-500 px-1.5 text-[11px] font-bold text-white tabular-nums">
                    {pendingCertCount}
                  </span>
                )}
                <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={onOpenCreateProduct}
                className="flex cursor-pointer items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-2 text-xs font-bold text-white shadow-sm transition-colors hover:bg-emerald-700 whitespace-nowrap"
              >
                <PlusCircle className="h-4 w-4" aria-hidden="true" />
                <span>Đăng SP</span>
              </button>

              {openMenu === 'admin' && (
                <div className="absolute right-0 top-full mt-2 w-72 rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl z-50">
                  <button
                    type="button"
                    onClick={() => { setOpenMenu(null); onOpenAdminCerts(); }}
                    className="flex w-full cursor-pointer items-center justify-between rounded-lg px-3 py-2 text-left text-sm font-semibold text-slate-800 hover:bg-emerald-50"
                  >
                    <span className="flex items-center gap-2.5">
                      <ShieldCheck className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                      <span>Thẩm định Chứng nhận OCOP</span>
                    </span>
                    {pendingCertCount > 0 && (
                      <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-bold text-amber-800 tabular-nums">
                        {pendingCertCount}
                      </span>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => { setOpenMenu(null); onOpenAdminUsers(); }}
                    className="flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm font-medium text-slate-700 hover:bg-emerald-50"
                  >
                    <Users className="h-4 w-4 text-sky-600" aria-hidden="true" />
                    <span>Quản lý Người dùng &amp; Cơ sở OCOP</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => { setOpenMenu(null); onOpenAdminCategories(); }}
                    className="flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm font-medium text-slate-700 hover:bg-emerald-50"
                  >
                    <LayoutGrid className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                    <span>Quản lý Danh mục Ngành hàng</span>
                  </button>
                  <div className="my-1 border-t border-slate-100" />
                  <button
                    type="button"
                    onClick={() => { setOpenMenu(null); onOpenProducerProducts(); }}
                    className="flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm font-medium text-slate-700 hover:bg-emerald-50"
                  >
                    <Store className="h-4 w-4 text-slate-600" aria-hidden="true" />
                    <span>Quản lý Toàn bộ Sản phẩm</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => { setOpenMenu(null); onOpenAdminOrders(); }}
                    className="flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm font-medium text-slate-700 hover:bg-emerald-50"
                  >
                    <ClipboardList className="h-4 w-4 text-slate-600" aria-hidden="true" />
                    <span>Quản lý Toàn bộ Đơn hàng</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => { setOpenMenu(null); onOpenProducerBatches(); }}
                    className="flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm font-medium text-slate-700 hover:bg-emerald-50"
                  >
                    <QrCode className="h-4 w-4 text-slate-600" aria-hidden="true" />
                    <span>Lô sản xuất &amp; Truy xuất QR</span>
                  </button>
                </div>
              )}
            </div>
          )}

          {/* CART BUTTON (NON-ADMIN) */}
          {!isAdmin() && (
            <button
              type="button"
              onClick={onOpenCart}
              aria-label={cartCount > 0 ? `Mở giỏ hàng (${cartCount} sản phẩm)` : 'Mở giỏ hàng'}
              className="relative flex h-10 cursor-pointer items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50/90 px-3.5 text-sm font-bold text-emerald-900 transition-all duration-200 hover:bg-emerald-100 hover:border-emerald-300"
            >
              <ShoppingBag className="h-4 w-4 text-emerald-700" aria-hidden="true" />
              <span className="hidden sm:inline">Giỏ hàng</span>
              {cartCount > 0 && (
                <span
                  role="status"
                  aria-atomic="true"
                  className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-orange-600 px-1.5 text-[11px] font-extrabold text-white tabular-nums"
                >
                  <span className="sr-only">Số lượng trong giỏ: </span>
                  {cartCount}
                </span>
              )}
            </button>
          )}

          {/* AUTH / USER MENU */}
          {isLoggedIn && currentUser ? (
            <div className="relative">
              <button
                type="button"
                aria-expanded={openMenu === 'user'}
                onClick={() => setOpenMenu(openMenu === 'user' ? null : 'user')}
                className="flex cursor-pointer items-center gap-2.5 rounded-full border border-slate-200 bg-white py-1 pl-1.5 pr-3 transition-colors hover:border-emerald-300 hover:bg-emerald-50/40"
              >
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-700 text-xs font-extrabold text-white">
                  {currentUser.fullName?.charAt(0).toUpperCase() || 'U'}
                </span>
                <span className="hidden sm:flex flex-col items-start text-left leading-tight">
                  <span className="max-w-[120px] truncate text-xs font-bold text-slate-900">
                    {currentUser.fullName}
                  </span>
                  {roleBadge && (
                    <span className="text-[10px] font-semibold text-emerald-700">
                      {roleBadge.label}
                    </span>
                  )}
                </span>
                <ChevronDown className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
              </button>

              {openMenu === 'user' && (
                <div className="absolute right-0 top-full mt-2 w-60 rounded-xl border border-slate-200 bg-white p-2 shadow-xl z-50">
                  <div className="px-2.5 py-2 border-b border-slate-100">
                    <div className="text-sm font-bold text-slate-900 truncate">
                      {currentUser.fullName}
                    </div>
                    <div className="text-xs text-slate-500 truncate">{currentUser.email}</div>
                    {roleBadge && (
                      <span
                        className={`mt-1.5 inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-semibold ${roleBadge.className}`}
                      >
                        <roleBadge.Icon className="h-3 w-3" aria-hidden="true" />
                        {roleBadge.label}
                      </span>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setOpenMenu(null);
                      onOpenProfile && onOpenProfile();
                    }}
                    className="mt-1 flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-sm font-semibold text-slate-700 hover:bg-emerald-50 hover:text-emerald-800"
                  >
                    <User className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                    <span>Thông tin cá nhân</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setOpenMenu(null);
                      onOpenOrders();
                    }}
                    className="mt-1 flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-sm font-semibold text-slate-700 hover:bg-emerald-50 hover:text-emerald-800"
                  >
                    <History className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                    <span>Đơn hàng của tôi</span>
                  </button>
                  <div className="my-1 border-t border-slate-100" />
                  <button
                    type="button"
                    onClick={() => {
                      setOpenMenu(null);
                      onLogout();
                    }}
                    className="flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-sm font-semibold text-rose-600 hover:bg-rose-50"
                  >
                    <LogOut className="h-4 w-4" aria-hidden="true" />
                    <span>Đăng xuất</span>
                  </button>
                </div>
              )}
            </div>
          ) : (
            <button
              type="button"
              onClick={onOpenAuth}
              className="flex h-10 cursor-pointer items-center gap-2 rounded-full bg-emerald-700 px-4 text-sm font-bold text-white shadow-sm shadow-emerald-700/20 transition-all duration-200 hover:bg-emerald-800 whitespace-nowrap"
            >
              <User className="h-4 w-4" aria-hidden="true" />
              <span>Đăng nhập</span>
            </button>
          )}

          {/* MOBILE MENU BUTTON */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? 'Đóng menu' : 'Mở menu điều hướng'}
            className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 lg:hidden"
          >
            {mobileMenuOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* MOBILE MENU PANEL */}
      {mobileMenuOpen && (
        <div className="border-t border-emerald-100 bg-white px-4 py-3 lg:hidden">
          <nav aria-label="Điều hướng di động" className="flex flex-col gap-1">
            {navItems.map((item) => {
              const isActive =
                activeNav === item.key || (activeNav === 'product-detail' && item.key === 'home');
              const IconComponent = item.Icon;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => handleNavClick(item.key)}
                  className={`flex w-full cursor-pointer items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold ${
                    isActive
                      ? 'bg-emerald-50 text-emerald-900'
                      : 'text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <IconComponent className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          {isLoggedIn && isProducer() && !isAdmin() && (
            <div className="mt-3 border-t border-slate-100 pt-3 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => { setMobileMenuOpen(false); onOpenProducerDashboard(); }}
                className="cursor-pointer rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-800"
              >
                Thống kê NSX
              </button>
              <button
                type="button"
                onClick={() => { setMobileMenuOpen(false); onOpenProducerProducts(); }}
                className="cursor-pointer rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700"
              >
                Sản phẩm của tôi
              </button>
              <button
                type="button"
                onClick={() => { setMobileMenuOpen(false); onOpenProducerBatches(); }}
                className="cursor-pointer rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700"
              >
                Lô &amp; QR
              </button>
              <button
                type="button"
                onClick={() => { setMobileMenuOpen(false); onOpenCreateProduct(); }}
                className="cursor-pointer rounded-lg bg-orange-600 px-3 py-1.5 text-xs font-bold text-white"
              >
                Đăng SP mới
              </button>
            </div>
          )}

          {isLoggedIn && isAdmin() && (
            <div className="mt-3 border-t border-slate-100 pt-3 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => { setMobileMenuOpen(false); onSwitchToAdminDashboard(); }}
                className="cursor-pointer rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-bold text-white"
              >
                Dashboard Admin
              </button>
              <button
                type="button"
                onClick={() => { setMobileMenuOpen(false); onOpenAdminCerts(); }}
                className="cursor-pointer rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700"
              >
                Thẩm định OCOP ({pendingCertCount})
              </button>
              <button
                type="button"
                onClick={() => { setMobileMenuOpen(false); onOpenAdminOrders(); }}
                className="cursor-pointer rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700"
              >
                Đơn hàng
              </button>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
