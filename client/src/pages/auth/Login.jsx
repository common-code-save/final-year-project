import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { FaUser, FaLock } from "react-icons/fa";
import { AiOutlineEye, AiOutlineEyeInvisible } from "react-icons/ai";
import { FiMail, FiX, FiPhone, FiClock } from "react-icons/fi";
import { HiOutlineMenu, HiOutlineX } from "react-icons/hi";
import logo from "../../assets/logo.png";
import { useAuth } from '../../hooks/useAuth';
import { api, API_URL } from '../../services/api';
import toast from 'react-hot-toast';

const Login = () => {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  React.useEffect(() => {
    if (error) {
      const timer = setTimeout(() => setError(""), 10000);
      return () => clearTimeout(timer);
    }
  }, [error]);

  const [showForgotModal, setShowForgotModal] = useState(false);
  const [forgotStep, setForgotStep] = useState(1);
  const [forgotEmail, setForgotEmail] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [forgotError, setForgotError] = useState("");
  const [forgotSuccess, setForgotSuccess] = useState("");
  const [forgotLoading, setForgotLoading] = useState(false);

  const getRoleRedirectPath = (role) => {
    switch (role) {
      case 'admin': return '/dashboard';
      case 'doctor': return '/dashboard';
      case 'nurse': return '/dashboard';
      case 'lab_technician': return '/dashboard';
      case 'pharmacist': return '/dashboard';
      case 'patient': return '/dashboard';
      case 'receptionist': return '/dashboard';
      default: return '/dashboard';
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const data = await api.post('/auth/login', {
        username: username.trim(),
        password: password.trim()
      });

      if (data?.success) {
        localStorage.setItem('token', data.data.token);
        localStorage.setItem('user', JSON.stringify(data.data.user));
        localStorage.setItem('isLoggedIn', 'true');
        localStorage.setItem('role', data.data.user.role);

        login(data.data.user, data.data.token);
        toast.success('Login successful!');

        const redirectPath = getRoleRedirectPath(data.data.user.role);
        navigate(redirectPath);
      } else {
        const msg = data?.message || "Invalid username or password";
        setError(msg);
        toast.error(msg);
      }
    } catch (error) {
      console.error('Login error:', error);
      if (error.name === 'TypeError' && error.message.includes('fetch')) {
        const msg = "Cannot connect to server. Please ensure the backend is running.";
        setError(msg);
        toast.error(msg);
      } else {
        const msg = error.message || "Invalid username or password";
        setError(msg);
        toast.error(msg);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleForgotEmail = async (e) => {
    e.preventDefault();
    setForgotLoading(true);
    setForgotError("");
    setForgotSuccess("");

    try {
      const data = await api.post('/auth/forgot-password', { email: forgotEmail.trim() });

      if (data?.success) {
        setForgotSuccess(data.message);
        setForgotStep(2);
      } else {
        setForgotError(data?.message || "Verification failed");
      }
    } catch (error) {
      setForgotError("Cannot connect to server. Please try again.");
    } finally {
      setForgotLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setForgotLoading(true);
    setForgotError("");
    setForgotSuccess("");

    if (newPassword !== confirmPassword) {
      setForgotError("Passwords do not match");
      setForgotLoading(false);
      return;
    }

    if (newPassword.length < 8) {
      setForgotError("Password must be at least 8 characters long");
      setForgotLoading(false);
      return;
    }

    if (!/[A-Z]/.test(newPassword) || !/[a-z]/.test(newPassword) || !/[0-9]/.test(newPassword) || !/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(newPassword)) {
      setForgotError("Password must contain: uppercase, lowercase, number, and special character");
      setForgotLoading(false);
      return;
    }

    try {
      const data = await api.post('/auth/reset-password', { email: forgotEmail.trim(), newPassword: newPassword.trim() });

      if (data?.success) {
        setForgotSuccess(data.message);
        setForgotStep(3);
      } else {
        setForgotError(data?.message || "Password reset failed");
      }
    } catch (error) {
      setForgotError("Cannot connect to server. Please try again.");
    } finally {
      setForgotLoading(false);
    }
  };

  const closeForgotModal = () => {
    setShowForgotModal(false);
    setForgotStep(1);
    setForgotEmail("");
    setNewPassword("");
    setConfirmPassword("");
    setForgotError("");
    setForgotSuccess("");
  };

  const navLinks = [
    { name: "Home", path: "/" },
    { name: "About Us", path: "/#about" },
    { name: "Services", path: "/#services" },
    { name: "Contact Us", path: "/#contact" },
    { name: "Login", path: "/login" },
  ];

  return (
    <div className="login-page-wrapper">
      {/* ========== TOP HEADER BAR (Contact Strip) ========== */}
      <div className="top-contact-bar">
        <div className="top-contact-container">
          {/* Left side: Phone & Email */}
          <div className="top-contact-left">
            <a href="tel:+25146040506" className="top-contact-item">
              <FiPhone className="top-contact-icon" />
              <span>+251 588 940 290</span>
            </a>
            <a href="mailto:uogstudentclinic@gmail.com" className="top-contact-item">
              <FiMail className="top-contact-icon" />
              <span>uogstudentclinic@gmail.com</span>
            </a>
          </div>
          {/* Right side: Working Hours */}
          <div className="top-contact-right">
            <div className="top-contact-item">
              <FiClock className="top-contact-icon" />
              <span>Sunday–Sunday: 2AM–2PM</span>
            </div>
          </div>
        </div>
      </div>

      {/* ========== NAVIGATION BAR ========== */}
      <nav className="main-navbar">
        <div className="navbar-container">
          {/* Left: Logo & Clinic Name */}
          <div className="navbar-brand" onClick={() => navigate('/')}>
            <img src={logo} alt="UoG student clinic Logo" className="navbar-logo" />
            <div className="navbar-title-group">
              <h1 className="navbar-title">UoG student clinic</h1>
              <span className="navbar-subtitle">Your Health, Our Priority</span>
            </div>
          </div>

          {/* Desktop Menu */}
          <div className="navbar-menu-desktop">
            {navLinks.map((link) => (
              <button
                key={link.name}
                onClick={() => {
                  if (link.path.startsWith('/#')) {
                    window.location.href = link.path;
                  } else {
                    navigate(link.path);
                  }
                }}
                className={`navbar-link ${link.name === 'Login' ? 'navbar-link-login' : ''}`}
              >
                {link.name}
              </button>
            ))}
          </div>

          {/* Mobile Menu Toggle */}
          <button
            className="navbar-mobile-toggle"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? <HiOutlineX size={24} /> : <HiOutlineMenu size={24} />}
          </button>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="navbar-menu-mobile">
            {navLinks.map((link) => (
              <button
                key={link.name}
                onClick={() => {
                  if (link.path.startsWith('/#')) {
                    window.location.href = link.path;
                  } else {
                    navigate(link.path);
                  }
                  setMobileMenuOpen(false);
                }}
                className={`navbar-link-mobile ${link.name === 'Login' ? 'navbar-link-login-mobile' : ''}`}
              >
                {link.name}
              </button>
            ))}
          </div>
        )}
      </nav>

      {/* ========== LOGIN SECTION ========== */}
      <div className="login-main-section">
        <div className="login-bg-pattern" />

        {/* Floating decorative orbs */}
        <div className="login-float-orb w-72 h-72 bg-blue-400 top-10 left-10" style={{ animationDelay: '0s' }} />
        <div className="login-float-orb w-96 h-96 bg-blue-300 bottom-10 right-10" style={{ animationDelay: '2s' }} />
        <div className="login-float-orb w-56 h-56 bg-blue-400 top-1/2 left-1/3" style={{ animationDelay: '4s' }} />
        <div className="login-float-orb w-40 h-40 bg-blue-200 bottom-1/3 right-1/4" style={{ animationDelay: '1s' }} />

        <div className="login-card-wrapper">
          <div className="login-card">
            <div className="login-card-inner">
              {/* Clinic Image & Logo */}
              <div className="flex flex-col items-center mb-8">
                <div className="relative mb-4">
                  <div className="login-clinic-image">
                    <img
                      src={logo}
                      alt="UoG student clinic Logo"
                      className="w-[136px] h-28 object-contain drop-shadow-lg"
                    />
                  </div>
                </div>

                <h2 className="text-2xl font-extrabold text-gray-900 text-center tracking-tight">
                  Login to Clinic System
                </h2>

                <p className="text-gray-500 text-sm mt-2 font-medium">
                  UoG student clinic
                </p>
              </div>

              {/* Error Message - Centered */}
              {error && (
                <div className="mb-6 mx-auto max-w-sm">
                  <div className="bg-red-50 border border-red-300 text-red-700 px-4 py-3 rounded-xl text-center animate-fadeIn">
                    <div className="flex items-center justify-center gap-2">
                      <svg className="w-5 h-5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                      </svg>
                        <span className="text-lg font-bold">Incorrect username or password</span>
                    </div>
                  </div>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-5">
                {/* Username */}
                <div className="relative group">
                  <FaUser className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-blue-500 transition-colors duration-200 z-10" />
                  <input
                    type="text"
                    placeholder="Username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    required
                    className="login-input"
                  />
                </div>

                {/* Password */}
                <div className="relative group">
                  <FaLock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-blue-500 transition-colors duration-200 z-10" />
                  <input
                    type={showPassword ? "text" : "password"}
                    placeholder="Password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className="login-input pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors duration-200 z-10"
                  >
                    {showPassword ? <AiOutlineEyeInvisible size={20} /> : <AiOutlineEye size={20} />}
                  </button>
                </div>

                {/* Login Button */}
                <button
                  type="submit"
                  disabled={loading}
                  className="login-btn mt-2"
                >
                  {loading ? (
                    <span className="flex items-center justify-center gap-2">
                      <svg className="animate-spin-slow w-10 h-10" viewBox="0 0 24 24" fill="none">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                      </svg>
                      Logging in...
                    </span>
                  ) : 'Login'}
                </button>

                {/* Forgot */}
                <div className="text-center pt-2">
                  <button
                    type="button"
                    className="text-sm text-blue-600 hover:text-blue-800 font-medium transition-colors duration-200 hover:underline underline-offset-2"
                    onClick={() => setShowForgotModal(true)}
                  >
                    Forgot Password?
                  </button>
                </div>
              </form>
            </div>

            {/* Bottom decorative text */}
            <p className="text-center text-xs text-gray-400 mt-6 font-medium">
              Secure Medical Records Management
            </p>
          </div>
        </div>
      </div>

      {/* ========== FOOTER ========== */}
      <footer className="login-footer">
        <div className="footer-container">
          <div className="footer-grid">
            {/* Clinic Info */}
            <div className="footer-section">
              <div className="flex items-center gap-3 mb-4">
                <img src={logo} alt="UoG student clinic Logo" className="w-10 h-10 object-contain" />
                <h3 className="footer-heading">UoG student clinic</h3>
              </div>
              <p className="footer-text">
                Providing quality healthcare services with modern medical technology and experienced professionals.
              </p>
            </div>

            {/* Quick Links */}
            <div className="footer-section">
              <h4 className="footer-heading">Quick Links</h4>
              <ul className="footer-links">
                <li><a href="/">Home</a></li>
                <li><a href="/#about">About Us</a></li>
                <li><a href="/#services">Services</a></li>
                <li><a href="/#contact">Contact Us</a></li>
              </ul>
            </div>

            {/* Contact Info */}
            <div className="footer-section">
              <h4 className="footer-heading">Contact Us</h4>
              <div className="footer-contact">
                <div className="footer-contact-item">
                  <FiPhone className="footer-contact-icon" />
                  <span>+25146040506</span>
                </div>
                <div className="footer-contact-item">
                  <FiMail className="footer-contact-icon" />
                  <span>uogstudentclinic@gmail.com</span>
                </div>
                <div className="footer-contact-item">
                  <FiClock className="footer-contact-icon" />
                  <span>Sunday–Sunday: 2AM–2PM</span>
                </div>
              </div>
            </div>
          </div>

          {/* Copyright */}
          <div className="footer-bottom">
            <p>&copy; {new Date().getFullYear()} UoG student clinic. All rights reserved.</p>
          </div>
        </div>
      </footer>

      {/* Forgot Password Modal */}
      {showForgotModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md mx-4 overflow-hidden">
            {/* Modal Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
              <h3 className="text-lg font-bold text-gray-900">
                {forgotStep === 1 && "Forgot Password"}
                {forgotStep === 2 && "Reset Password"}
                {forgotStep === 3 && "Password Reset"}
              </h3>
              <button
                onClick={closeForgotModal}
                className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors"
              >
                <FiX className="w-5 h-5 text-gray-500" />
              </button>
            </div>

            <div className="px-6 py-5">
              {/* Step 1: Enter Email */}
              {forgotStep === 1 && (
                <form onSubmit={handleForgotEmail} className="space-y-4">
                  <p className="text-sm text-gray-600">
                    Enter your email address to verify your account.
                  </p>
                  <div className="relative">
                    <FiMail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input
                      type="email"
                      placeholder="Enter your email"
                      value={forgotEmail}
                      onChange={(e) => setForgotEmail(e.target.value)}
                      required
                      className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-400 transition-all"
                    />
                  </div>
                  {forgotError && (
                    <p className="text-sm text-red-500 font-medium">{forgotError}</p>
                  )}
                  <button
                    type="submit"
                    disabled={forgotLoading}
                    className="w-full py-3 rounded-xl text-white font-semibold text-sm transition-all duration-300 hover:-translate-y-0.5 active:scale-[0.98]"
                    style={{ background: 'linear-gradient(135deg, #2563eb 0%, #3b82f6 50%, #60a5fa 100%)' }}
                  >
                    {forgotLoading ? "Verifying..." : "Verify Email"}
                  </button>
                </form>
              )}

              {/* Step 2: Reset Password */}
              {forgotStep === 2 && (
                <form onSubmit={handleResetPassword} className="space-y-4">
                  <p className="text-sm text-gray-600">
                    Email verified: <span className="font-semibold text-gray-900">{forgotEmail}</span>
                  </p>
                  <div className="relative">
                    <FaLock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input
                      type={showNewPassword ? "text" : "password"}
                      placeholder="New Password (min 8 chars)"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      required
                      className="w-full pl-10 pr-10 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-400 transition-all"
                    />
                    <button
                      type="button"
                      onClick={() => setShowNewPassword(!showNewPassword)}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                    >
                      {showNewPassword ? <AiOutlineEyeInvisible size={18} /> : <AiOutlineEye size={18} />}
                    </button>
                  </div>
                  <div className="relative">
                    <FaLock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input
                      type={showConfirmPassword ? "text" : "password"}
                      placeholder="Confirm New Password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      required
                      className="w-full pl-10 pr-10 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-400 transition-all"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                    >
                      {showConfirmPassword ? <AiOutlineEyeInvisible size={18} /> : <AiOutlineEye size={18} />}
                    </button>
                  </div>
                  {forgotError && (
                    <p className="text-sm text-red-500 font-medium">{forgotError}</p>
                  )}
                  <button
                    type="submit"
                    disabled={forgotLoading}
                    className="w-full py-3 rounded-xl text-white font-semibold text-sm transition-all duration-300 hover:-translate-y-0.5 active:scale-[0.98]"
                    style={{ background: 'linear-gradient(135deg, #2563eb 0%, #3b82f6 50%, #60a5fa 100%)' }}
                  >
                    {forgotLoading ? "Resetting..." : "Reset Password"}
                  </button>
                </form>
              )}

              {/* Step 3: Success */}
              {forgotStep === 3 && (
                <div className="text-center space-y-4">
                  <div className="w-16 h-16 mx-auto bg-blue-100 rounded-full flex items-center justify-center">
                    <svg className="w-8 h-8 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                  <p className="text-sm text-gray-600">{forgotSuccess}</p>
                  <button
                    onClick={closeForgotModal}
                    className="w-full py-3 rounded-xl text-white font-semibold text-sm transition-all duration-300 hover:-translate-y-0.5 active:scale-[0.98]"
                    style={{ background: 'linear-gradient(135deg, #2563eb 0%, #3b82f6 50%, #60a5fa 100%)' }}
                  >
                    Back to Login
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Login;
