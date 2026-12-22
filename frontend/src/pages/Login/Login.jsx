import React, { useContext, useEffect, useRef, useState } from 'react';
import './Login.css';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { StoreContext } from '../../context/storeContext';
import { assets } from '../../assets/assets';

const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID;

const Login = () => {
  const { url, token, setToken, loadCartData } = useContext(StoreContext);
  const navigate = useNavigate();
  const googleBtnRef = useRef(null);

  const [view, setView] = useState('login'); // 'login' | 'signup' | 'forgot-email' | 'forgot-reset'
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [statusMsg, setStatusMsg] = useState({ type: '', text: '' });

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: ''
  });

  const [resetData, setResetData] = useState({
    email: '',
    otp: '',
    newPassword: '',
    confirmPassword: ''
  });

  useEffect(() => {
    if (token) {
      navigate('/', { replace: true });
    }
  }, [token, navigate]);

  useEffect(() => {
    if (!GOOGLE_CLIENT_ID || (view !== 'login' && view !== 'signup')) return;

    const initGoogle = () => {
      if (!window.google?.accounts?.id || !googleBtnRef.current) return;
      window.google.accounts.id.initialize({
        client_id: GOOGLE_CLIENT_ID,
        callback: handleGoogleCredential
      });
      googleBtnRef.current.innerHTML = '';
      const btnWidth = Math.min(Math.max(googleBtnRef.current.offsetWidth || 340, 220), 400);
      window.google.accounts.id.renderButton(googleBtnRef.current, {
        theme: 'outline',
        size: 'large',
        width: btnWidth,
        text: view === 'signup' ? 'signup_with' : 'signin_with'
      });
    };

    if (window.google?.accounts?.id) {
      initGoogle();
      return;
    }

    const existingScript = document.querySelector('script[src="https://accounts.google.com/gsi/client"]');
    if (existingScript) {
      existingScript.addEventListener('load', initGoogle);
      return () => existingScript.removeEventListener('load', initGoogle);
    }

    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    script.onload = initGoogle;
    document.body.appendChild(script);
  }, [view]);

  const handleGoogleCredential = async (response) => {
    setLoading(true);
    setStatusMsg({ type: '', text: '' });
    try {
      const res = await axios.post(`${url}/api/user/google-login`, {
        credential: response.credential
      });
      if (res.data.success) {
        localStorage.setItem('token', res.data.token);
        setToken(res.data.token);
        await loadCartData(res.data.token);
        navigate('/', { replace: true });
      } else {
        setStatusMsg({ type: 'error', text: res.data.message || 'Google Sign-In failed' });
      }
    } catch {
      setStatusMsg({ type: 'error', text: 'Unable to reach server for Google Sign-In.' });
    } finally {
      setLoading(false);
    }
  };

  const handleFallbackGoogleClick = () => {
    setStatusMsg({
      type: 'info',
      text: 'Google Sign-In requires VITE_GOOGLE_CLIENT_ID in frontend/.env and GOOGLE_CLIENT_ID in backend/.env.'
    });
  };

  const handleAuthChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleResetChange = (e) => {
    const { name, value } = e.target;
    setResetData((prev) => ({ ...prev, [name]: value }));
  };

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setStatusMsg({ type: '', text: '' });

    const endpoint = view === 'login' ? '/api/user/login' : '/api/user/register';
    const payload = view === 'login'
      ? { email: formData.email, password: formData.password }
      : formData;

    try {
      const res = await axios.post(`${url}${endpoint}`, payload);
      if (res.data.success) {
        localStorage.setItem('token', res.data.token);
        setToken(res.data.token);
        await loadCartData(res.data.token);
        navigate('/', { replace: true });
      } else {
        setStatusMsg({ type: 'error', text: res.data.message || 'Authentication failed' });
      }
    } catch {
      setStatusMsg({ type: 'error', text: 'Network error. Please verify the backend is running.' });
    } finally {
      setLoading(false);
    }
  };

  const handleSendResetCode = async (e) => {
    e.preventDefault();
    setLoading(true);
    setStatusMsg({ type: '', text: '' });

    try {
      const res = await axios.post(`${url}/api/user/forgot-password`, {
        email: resetData.email
      });
      if (res.data.success) {
        const otpHint = res.data.devOtp ? ` (Dev code: ${res.data.devOtp})` : '';
        setStatusMsg({
          type: 'success',
          text: `${res.data.message}${otpHint}`
        });
        setView('forgot-reset');
      } else {
        setStatusMsg({ type: 'error', text: res.data.message || 'Could not send reset code' });
      }
    } catch {
      setStatusMsg({ type: 'error', text: 'Network error while requesting reset code.' });
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setStatusMsg({ type: '', text: '' });

    if (resetData.newPassword !== resetData.confirmPassword) {
      setStatusMsg({ type: 'error', text: 'Passwords do not match.' });
      return;
    }

    setLoading(true);
    try {
      const res = await axios.post(`${url}/api/user/reset-password`, {
        email: resetData.email,
        otp: resetData.otp,
        newPassword: resetData.newPassword
      });
      if (res.data.success) {
        setFormData((prev) => ({ ...prev, email: resetData.email, password: '' }));
        setResetData({ email: '', otp: '', newPassword: '', confirmPassword: '' });
        setView('login');
        setStatusMsg({ type: 'success', text: res.data.message });
      } else {
        setStatusMsg({ type: 'error', text: res.data.message || 'Reset failed' });
      }
    } catch {
      setStatusMsg({ type: 'error', text: 'Network error while resetting password.' });
    } finally {
      setLoading(false);
    }
  };

  const switchMode = (nextView) => {
    setStatusMsg({ type: '', text: '' });
    if (nextView === 'forgot-email') {
      setResetData((prev) => ({ ...prev, email: formData.email || prev.email }));
    }
    setView(nextView);
  };

  return (
    <div className="login-page">
      <div className="login-shell">
        {/* Left Branded Tomato Showcase Panel */}
        <aside
          className="login-showcase"
          style={{
            backgroundImage: `linear-gradient(155deg, rgba(255, 99, 71, 0.88) 0%, rgba(178, 42, 18, 0.94) 100%), url(${assets.header_img})`
          }}
        >
          <div className="login-brand-top">
            <div className="login-logo-pill">
              <img src={assets.logo} alt="Tomato" />
            </div>
            <span className="login-badge">Fresh • Fast • Delivered</span>
          </div>

          <div className="login-showcase-copy">
            <h1>Craving something delicious?</h1>
            <p>
              Sign in to explore freshly crafted salads, rolls, pastas, and desserts from our kitchen straight to your doorstep.
            </p>
          </div>

          <div className="login-dish-strip">
            <div className="login-dish-avatars">
              <img src={assets.login_dish_1} alt="Greek Salad" />
              <img src={assets.login_dish_2} alt="Lasagna Rolls" />
              <img src={assets.login_dish_3} alt="Cheese Pasta" />
              <img src={assets.login_dish_4} alt="Ripple Ice Cream" />
            </div>
            <div className="login-dish-meta">
              <strong>32+ Signature Dishes</strong>
              <span>Secure Stripe checkout &amp; live order tracking</span>
            </div>
          </div>
        </aside>

        {/* Right Customer Auth Panel */}
        <div className="login-card">
          {(view === 'login' || view === 'signup') && (
            <>
              <div className="login-tabs" role="tablist">
                <button
                  type="button"
                  role="tab"
                  aria-selected={view === 'login'}
                  className={view === 'login' ? 'active' : ''}
                  onClick={() => switchMode('login')}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={view === 'signup'}
                  className={view === 'signup' ? 'active' : ''}
                  onClick={() => switchMode('signup')}
                >
                  Create Account
                </button>
              </div>

              <div className="login-card-header">
                <h2>{view === 'login' ? 'Welcome back' : 'Join Tomato.'}</h2>
                <p>
                  {view === 'login'
                    ? 'Log in to access the menu, your saved cart, and order history.'
                    : 'Create your customer account to start ordering in seconds.'}
                </p>
              </div>

              {statusMsg.text && (
                <div className={`login-alert login-alert-${statusMsg.type}`}>
                  {statusMsg.text}
                </div>
              )}

              {GOOGLE_CLIENT_ID ? (
                <div ref={googleBtnRef} className="google-gsi-slot" />
              ) : (
                <button
                  type="button"
                  onClick={handleFallbackGoogleClick}
                  className="google-signin-btn"
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
                    <path fill="#4285F4" d="M21.8 12.2c0-.7-.1-1.4-.2-2H12v3.8h5.5c-.2 1.2-.9 2.3-2 3v2.5h3.2c1.9-1.7 3.1-4.3 3.1-7.3z" />
                    <path fill="#34A853" d="M12 22c2.7 0 5-.9 6.7-2.5l-3.2-2.5c-.9.6-2.1 1-3.5 1-2.7 0-5-1.8-5.8-4.3H2.9v2.6C4.6 19.7 8 22 12 22z" />
                    <path fill="#FBBC05" d="M6.2 13.7c-.2-.6-.3-1.1-.3-1.7s.1-1.2.3-1.7V7.7H2.9C2.3 9 2 10.5 2 12s.3 3 .9 4.3l3.3-2.6z" />
                    <path fill="#EA4335" d="M12 6c1.5 0 2.8.5 3.8 1.5l2.9-2.9C17 3 14.7 2 12 2 8 2 4.6 4.3 2.9 7.7l3.3 2.6C7 7.8 9.3 6 12 6z" />
                  </svg>
                  <span>{view === 'signup' ? 'Sign up with Google' : 'Continue with Google'}</span>
                </button>
              )}

              <div className="login-divider">
                <span>or continue with email</span>
              </div>

              <form onSubmit={handleAuthSubmit} className="login-form">
                {view === 'signup' && (
                  <div className="login-field">
                    <label htmlFor="login-name">Full Name</label>
                    <input
                      id="login-name"
                      name="name"
                      type="text"
                      value={formData.name}
                      onChange={handleAuthChange}
                      placeholder="Enter your full name"
                      required
                    />
                  </div>
                )}

                <div className="login-field">
                  <label htmlFor="login-email">Email Address</label>
                  <input
                    id="login-email"
                    name="email"
                    type="email"
                    value={formData.email}
                    onChange={handleAuthChange}
                    placeholder="you@example.com"
                    required
                  />
                </div>

                <div className="login-field">
                  <div className="login-label-row">
                    <label htmlFor="login-password">Password</label>
                    {view === 'login' && (
                      <button
                        type="button"
                        className="login-text-link"
                        onClick={() => switchMode('forgot-email')}
                      >
                        Forgot password?
                      </button>
                    )}
                  </div>
                  <div className="login-password-wrap">
                    <input
                      id="login-password"
                      name="password"
                      type={showPassword ? 'text' : 'password'}
                      value={formData.password}
                      onChange={handleAuthChange}
                      placeholder="Minimum 8 characters"
                      minLength={8}
                      required
                    />
                    <button
                      type="button"
                      className="login-pw-toggle"
                      onClick={() => setShowPassword((prev) => !prev)}
                    >
                      {showPassword ? 'Hide' : 'Show'}
                    </button>
                  </div>
                </div>

                {view === 'signup' && (
                  <label className="login-terms">
                    <input type="checkbox" required />
                    <span>By continuing, I agree to the terms of use &amp; privacy policy.</span>
                  </label>
                )}

                <button type="submit" disabled={loading} className="login-submit-btn">
                  {loading
                    ? 'Please wait...'
                    : view === 'login'
                      ? 'Login to Order'
                      : 'Create Account'}
                </button>
              </form>
            </>
          )}

          {view === 'forgot-email' && (
            <>
              <div className="login-card-header">
                <div className="login-back-row">
                  <h2>Forgot password</h2>
                  <button
                    type="button"
                    className="login-text-link"
                    onClick={() => switchMode('login')}
                  >
                    ← Back to Login
                  </button>
                </div>
                <p>Enter your registered email to receive a 6-digit verification code.</p>
              </div>

              {statusMsg.text && (
                <div className={`login-alert login-alert-${statusMsg.type}`}>
                  {statusMsg.text}
                </div>
              )}

              <form onSubmit={handleSendResetCode} className="login-form">
                <div className="login-field">
                  <label htmlFor="forgot-email">Registered Email</label>
                  <input
                    id="forgot-email"
                    name="email"
                    type="email"
                    value={resetData.email}
                    onChange={handleResetChange}
                    placeholder="you@example.com"
                    required
                  />
                </div>

                <button type="submit" disabled={loading} className="login-submit-btn">
                  {loading ? 'Sending...' : 'Send Reset Code'}
                </button>
              </form>
            </>
          )}

          {view === 'forgot-reset' && (
            <>
              <div className="login-card-header">
                <div className="login-back-row">
                  <h2>Reset password</h2>
                  <button
                    type="button"
                    className="login-text-link"
                    onClick={() => switchMode('login')}
                  >
                    ← Back to Login
                  </button>
                </div>
                <p>Enter the 6-digit code and choose a new password for {resetData.email}.</p>
              </div>

              {statusMsg.text && (
                <div className={`login-alert login-alert-${statusMsg.type}`}>
                  {statusMsg.text}
                </div>
              )}

              <form onSubmit={handleResetPassword} className="login-form">
                <div className="login-field">
                  <div className="login-label-row">
                    <label htmlFor="reset-otp">6-Digit Code</label>
                    <button
                      type="button"
                      disabled={loading}
                      onClick={handleSendResetCode}
                      className="login-text-link"
                    >
                      Resend code
                    </button>
                  </div>
                  <input
                    id="reset-otp"
                    name="otp"
                    type="text"
                    maxLength={6}
                    value={resetData.otp}
                    onChange={handleResetChange}
                    placeholder="Enter 6-digit code"
                    required
                  />
                </div>

                <div className="login-field">
                  <label htmlFor="reset-new-pw">New Password</label>
                  <div className="login-password-wrap">
                    <input
                      id="reset-new-pw"
                      name="newPassword"
                      type={showPassword ? 'text' : 'password'}
                      minLength={8}
                      value={resetData.newPassword}
                      onChange={handleResetChange}
                      placeholder="Minimum 8 characters"
                      required
                    />
                    <button
                      type="button"
                      className="login-pw-toggle"
                      onClick={() => setShowPassword((prev) => !prev)}
                    >
                      {showPassword ? 'Hide' : 'Show'}
                    </button>
                  </div>
                </div>

                <div className="login-field">
                  <label htmlFor="reset-confirm-pw">Confirm New Password</label>
                  <input
                    id="reset-confirm-pw"
                    name="confirmPassword"
                    type={showPassword ? 'text' : 'password'}
                    minLength={8}
                    value={resetData.confirmPassword}
                    onChange={handleResetChange}
                    placeholder="Re-enter new password"
                    required
                  />
                </div>

                <button type="submit" disabled={loading} className="login-submit-btn">
                  {loading ? 'Updating...' : 'Update Password'}
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default Login;
