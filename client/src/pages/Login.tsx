import { useState } from 'react';
import { useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { setCredentials } from '../store/slices/authSlice';
import { authApi } from '../api';
import { DEMO_EMAIL, DEMO_PASSWORD } from '../constants';

type Tab = 'login' | 'signup';

export default function LoginPage() {
  const [tab, setTab] = useState<Tab>('login');
  const [loading, setLoading] = useState(false);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  // Login form state
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // Signup form state
  const [signupName, setSignupName] = useState('');
  const [signupEmail, setSignupEmail] = useState('');
  const [signupPassword, setSignupPassword] = useState('');
  const [signupConfirm, setSignupConfirm] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginEmail || !loginPassword) {
      toast.error('Please fill all fields');
      return;
    }
    setLoading(true);
    try {
      const res = await authApi.login({ email: loginEmail, password: loginPassword });
      dispatch(setCredentials(res.data.data));
      navigate('/');
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Login failed';
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!signupName || !signupEmail || !signupPassword || !signupConfirm) {
      toast.error('Please fill all fields');
      return;
    }
    if (signupPassword !== signupConfirm) {
      toast.error('Passwords do not match');
      return;
    }
    if (signupPassword.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }
    setLoading(true);
    try {
      const res = await authApi.signup({ name: signupName, email: signupEmail, password: signupPassword });
      dispatch(setCredentials(res.data.data));
      navigate('/');
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Signup failed';
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = async () => {
    setLoading(true);
    try {
      const res = await authApi.demoLogin();
      dispatch(setCredentials(res.data.data));
      navigate('/');
    } catch {
      toast.error('Demo login failed');
    } finally {
      setLoading(false);
    }
  };

  const inputStyle: React.CSSProperties = {
    width: '100%',
    border: 'none',
    borderBottom: '1.5px solid #E5E7EB',
    outline: 'none',
    padding: '12px 0',
    fontSize: '14px',
    color: '#1A1A2E',
    backgroundColor: 'transparent',
    borderRadius: 0,
  };

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#F5F5FA', padding: '0' }}>
      {/* Header */}
      <div style={{ padding: '48px 24px 32px', textAlign: 'center' }}>
        {/* Sofa icon */}
        <div style={{ fontSize: '48px', marginBottom: '16px' }}>🛋️</div>
        <h1 style={{ fontSize: '20px', fontWeight: 700, color: '#1A1A2E', lineHeight: 1.3 }}>
          Creative Upaay<br />Hiring Assignment
        </h1>
      </div>

      {/* Tab switcher */}
      <div style={{ margin: '0 24px 24px', backgroundColor: 'white', borderRadius: '8px', padding: '4px', display: 'flex' }}>
        {(['login', 'signup'] as Tab[]).map((t) => (
          <button
            key={t}
            id={`tab-${t}`}
            onClick={() => setTab(t)}
            style={{
              flex: 1,
              padding: '10px',
              border: 'none',
              borderRadius: '6px',
              backgroundColor: tab === t ? '#1A1A2E' : 'transparent',
              color: tab === t ? 'white' : '#6B7280',
              fontWeight: 600,
              fontSize: '14px',
              cursor: 'pointer',
              transition: 'all 0.2s',
            }}
          >
            {t === 'login' ? 'Login' : 'Sign Up'}
          </button>
        ))}
      </div>

      {/* Form */}
      <div style={{ padding: '0 24px' }}>
        {tab === 'login' ? (
          <form id="login-form" onSubmit={handleLogin}>
            <div style={{ marginBottom: '20px' }}>
              <input
                id="login-email"
                type="email"
                placeholder="Email ID"
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                style={inputStyle}
              />
            </div>
            <div style={{ marginBottom: '32px' }}>
              <input
                id="login-password"
                type="password"
                placeholder="Password"
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                style={inputStyle}
              />
            </div>

            {/* Demo credentials banner */}
            <div style={{
              backgroundColor: '#F0EEFF',
              borderRadius: '8px',
              padding: '10px 14px',
              marginBottom: '20px',
              borderLeft: '3px solid #5B4CFF',
            }}>
              <p style={{ fontSize: '12px', color: '#5B4CFF', fontWeight: 600, marginBottom: '4px' }}>
                Demo Credentials
              </p>
              <p style={{ fontSize: '11px', color: '#6B7280' }}>Email: {DEMO_EMAIL}</p>
              <p style={{ fontSize: '11px', color: '#6B7280' }}>Password: {DEMO_PASSWORD}</p>
            </div>

            <button id="login-btn" type="submit" disabled={loading} className="btn-primary" style={{ marginBottom: '12px' }}>
              {loading ? 'Logging in...' : 'Login'}
            </button>
            <button
              id="demo-login-btn"
              type="button"
              onClick={handleDemoLogin}
              disabled={loading}
              style={{
                width: '100%',
                padding: '14px',
                border: '1.5px solid #5B4CFF',
                borderRadius: '8px',
                color: '#5B4CFF',
                backgroundColor: 'transparent',
                fontWeight: 600,
                fontSize: '14px',
                cursor: 'pointer',
              }}
            >
              Use Demo Account
            </button>
          </form>
        ) : (
          <form id="signup-form" onSubmit={handleSignup}>
            <div style={{ marginBottom: '20px' }}>
              <input id="signup-name" type="text" placeholder="Name" value={signupName} onChange={(e) => setSignupName(e.target.value)} style={inputStyle} />
            </div>
            <div style={{ marginBottom: '20px' }}>
              <input id="signup-email" type="email" placeholder="Email ID" value={signupEmail} onChange={(e) => setSignupEmail(e.target.value)} style={inputStyle} />
            </div>
            <div style={{ marginBottom: '20px' }}>
              <input id="signup-password" type="password" placeholder="Password" value={signupPassword} onChange={(e) => setSignupPassword(e.target.value)} style={inputStyle} />
            </div>
            <div style={{ marginBottom: '32px' }}>
              <input id="signup-confirm" type="password" placeholder="Confirm Password" value={signupConfirm} onChange={(e) => setSignupConfirm(e.target.value)} style={inputStyle} />
            </div>
            <button id="signup-btn" type="submit" disabled={loading} className="btn-primary">
              {loading ? 'Creating account...' : 'Sign Up'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
