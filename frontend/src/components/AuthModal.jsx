import React, { useState, useEffect } from 'react';
import {
  ShieldCheck,
  Leaf,
  User,
  Lock,
  Mail,
  Phone,
  Store,
  Eye,
  EyeOff,
  X,
  AlertCircle,
  CheckCircle2,
  Loader2,
  ArrowRight,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { authApi } from '../api/authApi';

const INITIAL_REGISTER_STATE = {
  role: 'CUSTOMER',
  producerName: '',
  fullName: '',
  username: '',
  email: '',
  password: '',
  confirmPassword: '',
  phone: '',
};

const AuthModal = ({ open, onClose }) => {
  const { login, register } = useAuth();
  const [activeTab, setActiveTab] = useState('login');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Login state
  const [usernameOrEmail, setUsernameOrEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [loginErrors, setLoginErrors] = useState({});

  // Register state
  const [regForm, setRegForm] = useState(INITIAL_REGISTER_STATE);
  const [showRegPassword, setShowRegPassword] = useState(false);
  const [showRegConfirmPassword, setShowRegConfirmPassword] = useState(false);
  const [regErrors, setRegErrors] = useState({});

  // Forgot password state
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotOtp, setForgotOtp] = useState('');
  const [forgotNewPassword, setForgotNewPassword] = useState('');
  const [forgotConfirmPassword, setForgotConfirmPassword] = useState('');
  const [forgotStep, setForgotStep] = useState(1);

  const validateLoginField = (field, value) => {
    if (field === 'usernameOrEmail') {
      if (!value || !value.trim()) return 'Vui lòng nhập tên đăng nhập hoặc email.';
      if (value.trim().length < 3) return 'Tên đăng nhập / email tối thiểu 3 ký tự.';
    }
    if (field === 'loginPassword') {
      if (!value) return 'Vui lòng nhập mật khẩu.';
      if (value.length < 6) return 'Mật khẩu tối thiểu 6 ký tự.';
    }
    return '';
  };

  const validateRegisterField = (field, value, role = regForm.role) => {
    const val = typeof value === 'string' ? value.trim() : '';
    switch (field) {
      case 'producerName':
        if (role === 'PRODUCER') {
          if (!val) return 'Vui lòng nhập tên Hợp tác xã hoặc Cơ sở sản xuất.';
          if (val.length < 3) return 'Tên cơ sở tối thiểu 3 ký tự.';
          if (val.length > 150) return 'Tên cơ sở tối đa 150 ký tự.';
        }
        return '';
      case 'fullName':
        if (!val) return 'Vui lòng nhập họ và tên.';
        if (val.length < 2) return 'Họ và tên tối thiểu 2 ký tự.';
        if (val.length > 100) return 'Họ và tên tối đa 100 ký tự.';
        return '';
      case 'username':
        if (!val) return 'Vui lòng nhập tên đăng nhập.';
        if (!/^[a-zA-Z0-9_-]{3,50}$/.test(val)) {
          return '3–50 ký tự, chỉ gồm chữ không dấu, số, "_" hoặc "-".';
        }
        return '';
      case 'email':
        if (!val) return 'Vui lòng nhập địa chỉ email.';
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) return 'Địa chỉ email không hợp lệ.';
        return '';
      case 'password':
        if (!value) return 'Vui lòng nhập mật khẩu.';
        if (value.length < 6) return 'Mật khẩu phải có tối thiểu 6 ký tự.';
        if (value.length > 100) return 'Mật khẩu tối đa 100 ký tự.';
        return '';
      case 'confirmPassword':
        if (!value) return 'Vui lòng xác nhận lại mật khẩu.';
        if (value !== regForm.password) return 'Mật khẩu xác nhận không khớp.';
        return '';
      case 'phone':
        if (val && !/^(0|\+84)[0-9]{9,10}$/.test(val.replace(/\s+/g, ''))) {
          return 'Số điện thoại không hợp lệ (VD: 0912345678).';
        }
        return '';
      default:
        return '';
    }
  };

  const handleClose = () => {
    setUsernameOrEmail('');
    setLoginPassword('');
    setShowLoginPassword(false);
    setLoginErrors({});
    setRegForm(INITIAL_REGISTER_STATE);
    setShowRegPassword(false);
    setShowRegConfirmPassword(false);
    setRegErrors({});
    setForgotEmail('');
    setForgotOtp('');
    setForgotNewPassword('');
    setForgotConfirmPassword('');
    setForgotStep(1);
    setErrorMsg('');
    setSuccessMsg('');
    setActiveTab('login');
    onClose();
  };

  useEffect(() => {
    if (!open) return undefined;
    const handleEsc = (e) => {
      if (e.key === 'Escape') handleClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [open]);

  if (!open) return null;

  const handleLogin = async (e) => {
    e.preventDefault();
    const nextErrors = {
      usernameOrEmail: validateLoginField('usernameOrEmail', usernameOrEmail),
      loginPassword: validateLoginField('loginPassword', loginPassword),
    };
    setLoginErrors(nextErrors);
    if (nextErrors.usernameOrEmail || nextErrors.loginPassword) {
      setErrorMsg('Vui lòng kiểm tra lại thông tin đăng nhập.');
      return;
    }
    setLoading(true);
    setErrorMsg('');
    try {
      await login(usernameOrEmail.trim(), loginPassword);
      handleClose();
    } catch (err) {
      setErrorMsg(err.response?.data?.message || err.message || 'Đăng nhập thất bại');
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    const nextErrors = {
      producerName: validateRegisterField('producerName', regForm.producerName, regForm.role),
      fullName: validateRegisterField('fullName', regForm.fullName, regForm.role),
      username: validateRegisterField('username', regForm.username, regForm.role),
      email: validateRegisterField('email', regForm.email, regForm.role),
      password: validateRegisterField('password', regForm.password, regForm.role),
      confirmPassword: validateRegisterField('confirmPassword', regForm.confirmPassword, regForm.role),
      phone: validateRegisterField('phone', regForm.phone, regForm.role),
    };
    setRegErrors(nextErrors);
    if (Object.values(nextErrors).some(Boolean)) {
      setErrorMsg('Vui lòng sửa các trường bị lỗi bên dưới.');
      return;
    }

    setLoading(true);
    try {
      await register({
        username: regForm.username.trim(),
        email: regForm.email.trim(),
        password: regForm.password,
        fullName: regForm.fullName.trim(),
        phone: regForm.phone.trim() || undefined,
        role: regForm.role,
        producerName: regForm.role === 'PRODUCER' ? regForm.producerName.trim() : undefined,
      });
      setSuccessMsg('Đăng ký thành công! Đang chuyển sang đăng nhập...');
      setUsernameOrEmail(regForm.username.trim());
      setRegForm(INITIAL_REGISTER_STATE);
      setTimeout(() => {
        setSuccessMsg('');
        setActiveTab('login');
      }, 1400);
    } catch (err) {
      setErrorMsg(err.response?.data?.message || err.message || 'Đăng ký thất bại');
    } finally {
      setLoading(false);
    }
  };

  const handleForgotSendOtp = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    if (!forgotEmail.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(forgotEmail.trim())) {
      setErrorMsg('Vui lòng nhập địa chỉ email hợp lệ.');
      return;
    }
    setLoading(true);
    try {
      const res = await authApi.forgotPassword(forgotEmail.trim());
      if (res?.success) {
        setForgotStep(2);
        setSuccessMsg('Đã gửi mã OTP tới email của bạn. Vui lòng kiểm tra hộp thư (kể cả thư mục Spam).');
      }
    } catch (err) {
      setErrorMsg(err.response?.data?.message || err.message || 'Không thể gửi yêu cầu đặt lại mật khẩu');
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    if (!forgotOtp.trim()) {
      setErrorMsg('Vui lòng nhập mã OTP.');
      return;
    }
    if (!forgotNewPassword || forgotNewPassword.length < 6) {
      setErrorMsg('Mật khẩu mới phải có tối thiểu 6 ký tự.');
      return;
    }
    if (forgotNewPassword !== forgotConfirmPassword) {
      setErrorMsg('Mật khẩu xác nhận không khớp.');
      return;
    }
    setLoading(true);
    try {
      const res = await authApi.resetPassword({
        email: forgotEmail.trim(),
        otp: forgotOtp.trim(),
        newPassword: forgotNewPassword,
      });
      if (res?.success) {
        setSuccessMsg(res.message || 'Đặt lại mật khẩu thành công!');
        setUsernameOrEmail(forgotEmail.trim());
        setTimeout(() => {
          setForgotStep(1);
          setForgotOtp('');
          setForgotNewPassword('');
          setForgotConfirmPassword('');
          setSuccessMsg('');
          setActiveTab('login');
        }, 1500);
      }
    } catch (err) {
      setErrorMsg(err.response?.data?.message || err.message || 'Đặt lại mật khẩu thất bại');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
      className="fixed inset-0 z-[1200] flex items-center justify-center p-4"
    >
      <div
        className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs"
        onClick={handleClose}
      />

      <div className="relative z-10 w-full max-w-md max-h-[92vh] overflow-y-auto rounded-3xl border border-emerald-200/80 bg-white shadow-2xl">
        {/* TOP BRAND HEADER */}
        <div className="ocop-hero-pattern relative border-b border-emerald-100 px-6 pb-5 pt-6">
          <button
            type="button"
            onClick={handleClose}
            aria-label="Đóng cửa sổ đăng nhập"
            className="absolute right-4 top-4 flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-slate-200 bg-white/90 text-slate-600 transition-colors hover:bg-slate-50"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>

          <div className="flex flex-col items-center text-center">
            <span className="relative flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-700 text-white shadow-md shadow-emerald-700/20">
              <ShieldCheck className="h-6 w-6" aria-hidden="true" />
              <span className="absolute -bottom-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-amber-500 text-white ring-2 ring-white">
                <Leaf className="h-2.5 w-2.5" aria-hidden="true" />
              </span>
            </span>
            <h2
              id="auth-modal-title"
              className="mt-3 font-heading text-xl font-extrabold text-emerald-950"
            >
              Sàn Đặc Sản OCOP Việt Nam
            </h2>
            <p className="mt-0.5 text-xs text-slate-600">
              Kết nối nông sản địa phương &amp; truy xuất nguồn gốc Blockchain
            </p>
          </div>

          {/* SEGMENTED TAB SWITCHER */}
          <div className="mt-5 grid grid-cols-2 gap-1 rounded-2xl border border-emerald-100 bg-white/90 p-1">
            <button
              type="button"
              onClick={() => {
                setActiveTab('login');
                setErrorMsg('');
                setSuccessMsg('');
              }}
              className={`cursor-pointer rounded-xl py-2 text-xs font-bold transition-all ${
                activeTab === 'login'
                  ? 'bg-emerald-700 text-white shadow-xs'
                  : 'text-slate-600 hover:text-emerald-900'
              }`}
            >
              Đăng nhập
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveTab('register');
                setErrorMsg('');
                setSuccessMsg('');
              }}
              className={`cursor-pointer rounded-xl py-2 text-xs font-bold transition-all ${
                activeTab === 'register'
                  ? 'bg-emerald-700 text-white shadow-xs'
                  : 'text-slate-600 hover:text-emerald-900'
              }`}
            >
              Đăng ký tài khoản
            </button>
          </div>
        </div>

        {/* BODY */}
        <div className="p-6">
          {errorMsg && (
            <div className="mb-4 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-800">
              <AlertCircle className="h-4 w-4 shrink-0 text-rose-600 mt-0.5" aria-hidden="true" />
              <span>{errorMsg}</span>
            </div>
          )}

          {successMsg && (
            <div className="mb-4 flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-semibold text-emerald-800">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 mt-0.5" aria-hidden="true" />
              <span>{successMsg}</span>
            </div>
          )}

          {activeTab === 'login' ? (
            <form onSubmit={handleLogin} noValidate className="space-y-4">
              <div>
                <label
                  htmlFor="login-username"
                  className="mb-1.5 block text-xs font-bold text-slate-700"
                >
                  Tên đăng nhập hoặc Email
                </label>
                <div className="relative">
                  <User
                    className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                    aria-hidden="true"
                  />
                  <input
                    id="login-username"
                    type="text"
                    autoComplete="username"
                    aria-invalid={Boolean(loginErrors.usernameOrEmail)}
                    value={usernameOrEmail}
                    onChange={(e) => {
                      const val = e.target.value;
                      setUsernameOrEmail(val);
                      if (loginErrors.usernameOrEmail) {
                        setLoginErrors((prev) => ({
                          ...prev,
                          usernameOrEmail: validateLoginField('usernameOrEmail', val),
                        }));
                      }
                    }}
                    onBlur={(e) =>
                      setLoginErrors((prev) => ({
                        ...prev,
                        usernameOrEmail: validateLoginField('usernameOrEmail', e.target.value),
                      }))
                    }
                    placeholder="Nhập username hoặc email"
                    className={`h-11 w-full rounded-xl border bg-slate-50/70 pl-10 pr-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none ${
                      loginErrors.usernameOrEmail
                        ? 'border-rose-400 focus:border-rose-500'
                        : 'border-slate-200 focus:border-emerald-500'
                    }`}
                  />
                </div>
                {loginErrors.usernameOrEmail && (
                  <p className="mt-1 text-[11px] font-semibold text-rose-600">
                    {loginErrors.usernameOrEmail}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="login-password"
                  className="mb-1.5 block text-xs font-bold text-slate-700"
                >
                  Mật khẩu
                </label>
                <div className="relative">
                  <Lock
                    className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                    aria-hidden="true"
                  />
                  <input
                    id="login-password"
                    type={showLoginPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    aria-invalid={Boolean(loginErrors.loginPassword)}
                    value={loginPassword}
                    onChange={(e) => {
                      const val = e.target.value;
                      setLoginPassword(val);
                      if (loginErrors.loginPassword) {
                        setLoginErrors((prev) => ({
                          ...prev,
                          loginPassword: validateLoginField('loginPassword', val),
                        }));
                      }
                    }}
                    onBlur={(e) =>
                      setLoginErrors((prev) => ({
                        ...prev,
                        loginPassword: validateLoginField('loginPassword', e.target.value),
                      }))
                    }
                    placeholder="Nhập mật khẩu"
                    className={`h-11 w-full rounded-xl border bg-slate-50/70 pl-10 pr-10 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none ${
                      loginErrors.loginPassword
                        ? 'border-rose-400 focus:border-rose-500'
                        : 'border-slate-200 focus:border-emerald-500'
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowLoginPassword(!showLoginPassword)}
                    aria-label={showLoginPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer text-slate-400 hover:text-slate-600"
                  >
                    {showLoginPassword ? (
                      <EyeOff className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <Eye className="h-4 w-4" aria-hidden="true" />
                    )}
                  </button>
                </div>
                {loginErrors.loginPassword && (
                  <p className="mt-1 text-[11px] font-semibold text-rose-600">
                    {loginErrors.loginPassword}
                  </p>
                )}
                <div className="mt-1.5 flex justify-end">
                  <button
                    type="button"
                    onClick={() => {
                      setErrorMsg('');
                      setSuccessMsg('');
                      setForgotStep(1);
                      setActiveTab('forgot');
                    }}
                    className="cursor-pointer text-xs font-semibold text-emerald-700 hover:underline"
                  >
                    Quên mật khẩu?
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-emerald-700 text-sm font-bold text-white shadow-sm transition-colors hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    <span>Đang đăng nhập...</span>
                  </>
                ) : (
                  <>
                    <span>Đăng nhập ngay</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </>
                )}
              </button>

              <p className="pt-1 text-center text-xs text-slate-500">
                Chưa có tài khoản?{' '}
                <button
                  type="button"
                  onClick={() => {
                    setErrorMsg('');
                    setActiveTab('register');
                  }}
                  className="cursor-pointer font-bold text-emerald-700 hover:underline"
                >
                  Đăng ký ngay
                </button>
              </p>
            </form>
          ) : activeTab === 'forgot' ? (
            <form
              onSubmit={forgotStep === 1 ? handleForgotSendOtp : handleResetPassword}
              noValidate
              className="space-y-4"
            >
              <div>
                <h3 className="text-sm font-bold text-slate-900">Khôi phục mật khẩu</h3>
                <p className="mt-0.5 text-xs text-slate-500">
                  {forgotStep === 1
                    ? 'Nhập email đã đăng ký để nhận mã xác nhận OTP.'
                    : 'Nhập mã OTP đã được gửi về email và đặt mật khẩu mới.'}
                </p>
              </div>

              <div>
                <label htmlFor="forgot-email" className="mb-1.5 block text-xs font-bold text-slate-700">
                  Email đã đăng ký *
                </label>
                <div className="relative">
                  <Mail
                    className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                    aria-hidden="true"
                  />
                  <input
                    id="forgot-email"
                    type="email"
                    disabled={forgotStep === 2}
                    value={forgotEmail}
                    onChange={(e) => setForgotEmail(e.target.value)}
                    placeholder="example@gmail.com"
                    className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50/70 pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:outline-none disabled:opacity-60"
                  />
                </div>
              </div>

              {forgotStep === 2 && (
                <>
                  <div>
                    <label htmlFor="forgot-otp" className="mb-1.5 block text-xs font-bold text-slate-700">
                      Mã xác nhận OTP *
                    </label>
                    <input
                      id="forgot-otp"
                      type="text"
                      value={forgotOtp}
                      onChange={(e) => setForgotOtp(e.target.value)}
                      placeholder="Nhập mã 6 chữ số"
                      className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:outline-none"
                    />
                  </div>

                  <div>
                    <label htmlFor="forgot-new-password" className="mb-1.5 block text-xs font-bold text-slate-700">
                      Mật khẩu mới *
                    </label>
                    <input
                      id="forgot-new-password"
                      type="password"
                      value={forgotNewPassword}
                      onChange={(e) => setForgotNewPassword(e.target.value)}
                      placeholder="Tối thiểu 6 ký tự"
                      className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:outline-none"
                    />
                  </div>

                  <div>
                    <label htmlFor="forgot-confirm-password" className="mb-1.5 block text-xs font-bold text-slate-700">
                      Xác nhận mật khẩu mới *
                    </label>
                    <input
                      id="forgot-confirm-password"
                      type="password"
                      value={forgotConfirmPassword}
                      onChange={(e) => setForgotConfirmPassword(e.target.value)}
                      placeholder="Nhập lại mật khẩu mới"
                      className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:outline-none"
                    />
                  </div>
                </>
              )}

              <button
                type="submit"
                disabled={loading}
                className="flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-emerald-700 text-sm font-bold text-white shadow-sm transition-colors hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    <span>Đang xử lý...</span>
                  </>
                ) : (
                  <span>{forgotStep === 1 ? 'Gửi mã xác nhận OTP' : 'Đặt lại mật khẩu'}</span>
                )}
              </button>

              <p className="pt-1 text-center text-xs text-slate-500">
                <button
                  type="button"
                  onClick={() => {
                    setErrorMsg('');
                    setSuccessMsg('');
                    setActiveTab('login');
                  }}
                  className="cursor-pointer font-bold text-emerald-700 hover:underline"
                >
                  Quay lại đăng nhập
                </button>
              </p>
            </form>
          ) : (
            <form onSubmit={handleRegister} noValidate className="space-y-3.5">
              {/* ROLE CHOICE CARDS */}
              <div>
                <span className="mb-1.5 block text-xs font-bold text-slate-700">
                  Bạn đăng ký với vai trò
                </span>
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setRegForm((prev) => ({ ...prev, role: 'CUSTOMER' }))}
                    className={`flex cursor-pointer flex-col items-start gap-1 rounded-xl border p-3 text-left transition-all ${
                      regForm.role === 'CUSTOMER'
                        ? 'border-emerald-600 bg-emerald-50/70 ring-2 ring-emerald-500/20'
                        : 'border-slate-200 bg-white hover:border-emerald-300'
                    }`}
                  >
                    <User
                      className={`h-4 w-4 ${
                        regForm.role === 'CUSTOMER' ? 'text-emerald-700' : 'text-slate-500'
                      }`}
                      aria-hidden="true"
                    />
                    <span className="text-xs font-bold text-slate-900">Khách hàng</span>
                    <span className="text-[11px] text-slate-500">Mua sắm &amp; truy xuất</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setRegForm((prev) => ({ ...prev, role: 'PRODUCER' }))}
                    className={`flex cursor-pointer flex-col items-start gap-1 rounded-xl border p-3 text-left transition-all ${
                      regForm.role === 'PRODUCER'
                        ? 'border-emerald-600 bg-emerald-50/70 ring-2 ring-emerald-500/20'
                        : 'border-slate-200 bg-white hover:border-emerald-300'
                    }`}
                  >
                    <Store
                      className={`h-4 w-4 ${
                        regForm.role === 'PRODUCER' ? 'text-emerald-700' : 'text-slate-500'
                      }`}
                      aria-hidden="true"
                    />
                    <span className="text-xs font-bold text-slate-900">Nhà sản xuất / HTX</span>
                    <span className="text-[11px] text-slate-500">Đăng bán đặc sản</span>
                  </button>
                </div>
              </div>

              {regForm.role === 'PRODUCER' && (
                <div>
                  <label
                    htmlFor="reg-producer-name"
                    className="mb-1 block text-xs font-bold text-emerald-900"
                  >
                    Tên Hợp tác xã / Cơ sở sản xuất *
                  </label>
                  <div className="relative">
                    <Store
                      className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-emerald-600"
                      aria-hidden="true"
                    />
                    <input
                      id="reg-producer-name"
                      type="text"
                      aria-invalid={Boolean(regErrors.producerName)}
                      value={regForm.producerName}
                      onChange={(e) => {
                        const val = e.target.value;
                        setRegForm((prev) => ({ ...prev, producerName: val }));
                        if (regErrors.producerName) {
                          setRegErrors((prev) => ({
                            ...prev,
                            producerName: validateRegisterField('producerName', val, 'PRODUCER'),
                          }));
                        }
                      }}
                      onBlur={(e) =>
                        setRegErrors((prev) => ({
                          ...prev,
                          producerName: validateRegisterField('producerName', e.target.value, 'PRODUCER'),
                        }))
                      }
                      placeholder="VD: HTX Chè Shan Tuyết Fìn Hò"
                      className={`h-10 w-full rounded-xl border bg-emerald-50/40 pl-10 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none ${
                        regErrors.producerName
                          ? 'border-rose-400 focus:border-rose-500'
                          : 'border-emerald-200 focus:border-emerald-500'
                      }`}
                    />
                  </div>
                  {regErrors.producerName && (
                    <p className="mt-1 text-[11px] font-semibold text-rose-600">
                      {regErrors.producerName}
                    </p>
                  )}
                </div>
              )}

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="reg-fullname"
                    className="mb-1 block text-xs font-bold text-slate-700"
                  >
                    Họ và tên *
                  </label>
                  <input
                    id="reg-fullname"
                    type="text"
                    aria-invalid={Boolean(regErrors.fullName)}
                    value={regForm.fullName}
                    onChange={(e) => {
                      const val = e.target.value;
                      setRegForm((prev) => ({ ...prev, fullName: val }));
                      if (regErrors.fullName) {
                        setRegErrors((prev) => ({
                          ...prev,
                          fullName: validateRegisterField('fullName', val),
                        }));
                      }
                    }}
                    onBlur={(e) =>
                      setRegErrors((prev) => ({
                        ...prev,
                        fullName: validateRegisterField('fullName', e.target.value),
                      }))
                    }
                    placeholder="Nguyễn Văn A"
                    className={`h-10 w-full rounded-xl border bg-slate-50/70 px-3 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none ${
                      regErrors.fullName
                        ? 'border-rose-400 focus:border-rose-500'
                        : 'border-slate-200 focus:border-emerald-500'
                    }`}
                  />
                  {regErrors.fullName && (
                    <p className="mt-1 text-[11px] font-semibold text-rose-600">
                      {regErrors.fullName}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="reg-username"
                    className="mb-1 block text-xs font-bold text-slate-700"
                  >
                    Tên đăng nhập *
                  </label>
                  <input
                    id="reg-username"
                    type="text"
                    autoComplete="username"
                    aria-invalid={Boolean(regErrors.username)}
                    value={regForm.username}
                    onChange={(e) => {
                      const val = e.target.value;
                      setRegForm((prev) => ({ ...prev, username: val }));
                      if (regErrors.username) {
                        setRegErrors((prev) => ({
                          ...prev,
                          username: validateRegisterField('username', val),
                        }));
                      }
                    }}
                    onBlur={(e) =>
                      setRegErrors((prev) => ({
                        ...prev,
                        username: validateRegisterField('username', e.target.value),
                      }))
                    }
                    placeholder="username"
                    className={`h-10 w-full rounded-xl border bg-slate-50/70 px-3 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none ${
                      regErrors.username
                        ? 'border-rose-400 focus:border-rose-500'
                        : 'border-slate-200 focus:border-emerald-500'
                    }`}
                  />
                  {regErrors.username && (
                    <p className="mt-1 text-[11px] font-semibold text-rose-600">
                      {regErrors.username}
                    </p>
                  )}
                </div>
              </div>

              <div>
                <label htmlFor="reg-email" className="mb-1 block text-xs font-bold text-slate-700">
                  Địa chỉ Email *
                </label>
                <div className="relative">
                  <Mail
                    className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                    aria-hidden="true"
                  />
                  <input
                    id="reg-email"
                    type="email"
                    autoComplete="email"
                    aria-invalid={Boolean(regErrors.email)}
                    value={regForm.email}
                    onChange={(e) => {
                      const val = e.target.value;
                      setRegForm((prev) => ({ ...prev, email: val }));
                      if (regErrors.email) {
                        setRegErrors((prev) => ({
                          ...prev,
                          email: validateRegisterField('email', val),
                        }));
                      }
                    }}
                    onBlur={(e) =>
                      setRegErrors((prev) => ({
                        ...prev,
                        email: validateRegisterField('email', e.target.value),
                      }))
                    }
                    placeholder="email@example.com"
                    className={`h-10 w-full rounded-xl border bg-slate-50/70 pl-10 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none ${
                      regErrors.email
                        ? 'border-rose-400 focus:border-rose-500'
                        : 'border-slate-200 focus:border-emerald-500'
                    }`}
                  />
                </div>
                {regErrors.email && (
                  <p className="mt-1 text-[11px] font-semibold text-rose-600">{regErrors.email}</p>
                )}
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="reg-password"
                    className="mb-1 block text-xs font-bold text-slate-700"
                  >
                    Mật khẩu *
                  </label>
                  <div className="relative">
                    <input
                      id="reg-password"
                      type={showRegPassword ? 'text' : 'password'}
                      autoComplete="new-password"
                      aria-invalid={Boolean(regErrors.password)}
                      value={regForm.password}
                      onChange={(e) => {
                        const val = e.target.value;
                        setRegForm((prev) => ({ ...prev, password: val }));
                        if (regErrors.password) {
                          setRegErrors((prev) => ({
                            ...prev,
                            password: validateRegisterField('password', val),
                          }));
                        }
                      }}
                      onBlur={(e) =>
                        setRegErrors((prev) => ({
                          ...prev,
                          password: validateRegisterField('password', e.target.value),
                        }))
                      }
                      placeholder="Tối thiểu 6 ký tự"
                      className={`h-10 w-full rounded-xl border bg-slate-50/70 pl-3 pr-9 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none ${
                        regErrors.password
                          ? 'border-rose-400 focus:border-rose-500'
                          : 'border-slate-200 focus:border-emerald-500'
                      }`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowRegPassword(!showRegPassword)}
                      aria-label={showRegPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer text-slate-400 hover:text-slate-600"
                    >
                      {showRegPassword ? (
                        <EyeOff className="h-4 w-4" aria-hidden="true" />
                      ) : (
                        <Eye className="h-4 w-4" aria-hidden="true" />
                      )}
                    </button>
                  </div>
                  {regErrors.password && (
                    <p className="mt-1 text-[11px] font-semibold text-rose-600">
                      {regErrors.password}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="reg-confirm-password"
                    className="mb-1 block text-xs font-bold text-slate-700"
                  >
                    Xác nhận mật khẩu *
                  </label>
                  <div className="relative">
                    <input
                      id="reg-confirm-password"
                      type={showRegConfirmPassword ? 'text' : 'password'}
                      autoComplete="new-password"
                      aria-invalid={Boolean(regErrors.confirmPassword)}
                      value={regForm.confirmPassword}
                      onChange={(e) => {
                        const val = e.target.value;
                        setRegForm((prev) => ({ ...prev, confirmPassword: val }));
                        if (regErrors.confirmPassword) {
                          setRegErrors((prev) => ({
                            ...prev,
                            confirmPassword: validateRegisterField('confirmPassword', val),
                          }));
                        }
                      }}
                      onBlur={(e) =>
                        setRegErrors((prev) => ({
                          ...prev,
                          confirmPassword: validateRegisterField('confirmPassword', e.target.value),
                        }))
                      }
                      placeholder="Nhập lại mật khẩu"
                      className={`h-10 w-full rounded-xl border bg-slate-50/70 pl-3 pr-9 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none ${
                        regErrors.confirmPassword
                          ? 'border-rose-400 focus:border-rose-500'
                          : 'border-slate-200 focus:border-emerald-500'
                      }`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowRegConfirmPassword(!showRegConfirmPassword)}
                      aria-label={showRegConfirmPassword ? 'Ẩn mật khẩu xác nhận' : 'Hiện mật khẩu xác nhận'}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer text-slate-400 hover:text-slate-600"
                    >
                      {showRegConfirmPassword ? (
                        <EyeOff className="h-4 w-4" aria-hidden="true" />
                      ) : (
                        <Eye className="h-4 w-4" aria-hidden="true" />
                      )}
                    </button>
                  </div>
                  {regErrors.confirmPassword && (
                    <p className="mt-1 text-[11px] font-semibold text-rose-600">
                      {regErrors.confirmPassword}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="reg-phone" className="mb-1 block text-xs font-bold text-slate-700">
                    Số điện thoại
                  </label>
                  <div className="relative">
                    <Phone
                      className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
                      aria-hidden="true"
                    />
                    <input
                      id="reg-phone"
                      type="tel"
                      aria-invalid={Boolean(regErrors.phone)}
                      value={regForm.phone}
                      onChange={(e) => {
                        const val = e.target.value;
                        setRegForm((prev) => ({ ...prev, phone: val }));
                        if (regErrors.phone) {
                          setRegErrors((prev) => ({
                            ...prev,
                            phone: validateRegisterField('phone', val),
                          }));
                        }
                      }}
                      onBlur={(e) =>
                        setRegErrors((prev) => ({
                          ...prev,
                          phone: validateRegisterField('phone', e.target.value),
                        }))
                      }
                      placeholder="09xx..."
                      className={`h-10 w-full rounded-xl border bg-slate-50/70 pl-8 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none ${
                        regErrors.phone
                          ? 'border-rose-400 focus:border-rose-500'
                          : 'border-slate-200 focus:border-emerald-500'
                      }`}
                    />
                  </div>
                  {regErrors.phone && (
                    <p className="mt-1 text-[11px] font-semibold text-rose-600">
                      {regErrors.phone}
                    </p>
                  )}
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="mt-1 flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-emerald-700 text-sm font-bold text-white shadow-sm transition-colors hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    <span>Đang tạo tài khoản...</span>
                  </>
                ) : (
                  <span>Tạo tài khoản OCOP</span>
                )}
              </button>

              <p className="pt-1 text-center text-xs text-slate-500">
                Đã có tài khoản?{' '}
                <button
                  type="button"
                  onClick={() => {
                    setErrorMsg('');
                    setActiveTab('login');
                  }}
                  className="cursor-pointer font-bold text-emerald-700 hover:underline"
                >
                  Đăng nhập
                </button>
              </p>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default AuthModal;
