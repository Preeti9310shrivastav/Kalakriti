import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Palette, ShoppingBag, Sparkles, UserCheck } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export default function AuthPage() {
  const { login, register } = useStore();
  const navigate = useNavigate();

  const [mode, setMode] = useState('login');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Login state
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // Register state
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('buyer');
  const [region, setRegion] = useState('');
  const [craftSpecialty, setCraftSpecialty] = useState('');
  const [bio, setBio] = useState('');

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const user = await login(loginEmail, loginPassword);
      navigate(user.role === 'artisan' ? '/studio' : '/');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = async (demoEmail) => {
    setError('');
    setLoading(true);
    try {
      const user = await login(demoEmail, 'kalakriti123');
      navigate(user.role === 'artisan' ? '/studio' : '/');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const user = await register({
        name,
        email,
        password,
        role,
        region,
        craft_specialty: craftSpecialty,
        bio,
      });
      navigate(user.role === 'artisan' ? '/studio' : '/');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container">
      <div className="auth-shell">
        <div className="auth-banner">
          <div>
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 7,
                padding: '6px 13px',
                borderRadius: 999,
                background: 'rgba(255, 245, 225, 0.18)',
                fontSize: '0.78rem',
                fontWeight: 600,
                letterSpacing: '0.05em',
                textTransform: 'uppercase',
              }}
            >
              <Sparkles size={14} /> Kalakriti Community
            </div>
            <h1 style={{ fontSize: '2.7rem', lineHeight: 1.08, margin: '18px 0 12px' }}>
              Keep India&apos;s Handmade Heritage Alive
            </h1>
            <p style={{ fontSize: '0.96rem', opacity: 0.92, margin: 0 }}>
              Whether you collect authentic folk art &amp; handlooms or craft timeless
              creations with your own hands, Kalakriti gives every tradition a welcoming home.
            </p>
          </div>

          <div
            style={{
              background: 'rgba(255, 248, 235, 0.14)',
              borderRadius: 14,
              padding: 18,
              border: '1px solid rgba(255, 248, 235, 0.25)',
              marginTop: 28,
            }}
          >
            <div style={{ fontSize: '0.8rem', fontWeight: 700, marginBottom: 10 }}>
              Instant Demo Accounts (1-Click Sign In)
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <button
                type="button"
                className="btn btn-secondary"
                style={{ justifyContent: 'flex-start', width: '100%' }}
                disabled={loading}
                onClick={() => handleDemoLogin('ananya@kalakriti.in')}
              >
                <ShoppingBag size={16} color="var(--teal)" />
                Buyer Demo: Ananya Sharma
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                style={{ justifyContent: 'flex-start', width: '100%' }}
                disabled={loading}
                onClick={() => handleDemoLogin('meera@kalakriti.in')}
              >
                <Palette size={16} color="var(--terracotta)" />
                Artisan Demo: Meera Devi (Madhubani)
              </button>
            </div>
          </div>
        </div>

        <div className="auth-form-pane">
          <div className="tab-switch">
            <button
              type="button"
              className={`tab-btn ${mode === 'login' ? 'active' : ''}`}
              onClick={() => {
                setMode('login');
                setError('');
              }}
            >
              Sign In
            </button>
            <button
              type="button"
              className={`tab-btn ${mode === 'register' ? 'active' : ''}`}
              onClick={() => {
                setMode('register');
                setError('');
              }}
            >
              Create Account
            </button>
          </div>

          {error && (
            <div
              style={{
                background: '#fde8e8',
                color: '#8b2635',
                padding: '10px 14px',
                borderRadius: 10,
                fontSize: '0.86rem',
                marginBottom: 16,
              }}
            >
              {error}
            </div>
          )}

          {mode === 'login' ? (
            <form onSubmit={handleLogin}>
              <h2 style={{ fontSize: '1.9rem', margin: '0 0 6px' }}>Welcome Back</h2>
              <p style={{ color: 'var(--ink-muted)', fontSize: '0.9rem', margin: '0 0 22px' }}>
                Sign in to manage orders, saved crafts, or your Artisan Studio.
              </p>

              <div className="form-group">
                <label className="form-label">Email Address</label>
                <input
                  type="email"
                  required
                  className="input"
                  placeholder="you@example.com"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Password</label>
                <input
                  type="password"
                  required
                  className="input"
                  placeholder="Enter your password"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                />
              </div>

              <button
                type="submit"
                className="btn btn-primary"
                style={{ width: '100%', marginTop: 8 }}
                disabled={loading}
              >
                <UserCheck size={17} />
                {loading ? 'Signing In...' : 'Sign In to Kalakriti'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleRegister}>
              <h2 style={{ fontSize: '1.9rem', margin: '0 0 6px' }}>Join Kalakriti</h2>
              <p style={{ color: 'var(--ink-muted)', fontSize: '0.9rem', margin: '0 0 18px' }}>
                Choose whether you&apos;re here to collect crafts or sell your handmade work.
              </p>

              <div className="form-group">
                <label className="form-label">I want to join as</label>
                <div className="role-grid">
                  <button
                    type="button"
                    className={`role-card ${role === 'buyer' ? 'active' : ''}`}
                    onClick={() => setRole('buyer')}
                  >
                    <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>
                      Buyer &amp; Collector
                    </div>
                    <div style={{ fontSize: '0.76rem', color: 'var(--ink-muted)' }}>
                      Discover &amp; buy handmade heritage
                    </div>
                  </button>
                  <button
                    type="button"
                    className={`role-card ${role === 'artisan' ? 'active' : ''}`}
                    onClick={() => setRole('artisan')}
                  >
                    <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>
                      Artisan Seller
                    </div>
                    <div style={{ fontSize: '0.76rem', color: 'var(--ink-muted)' }}>
                      List &amp; sell your own crafts
                    </div>
                  </button>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Full Name / Collective Name</label>
                <input
                  required
                  className="input"
                  placeholder="e.g. Kavita Kumari"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Email Address</label>
                <input
                  type="email"
                  required
                  className="input"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Password (min 6 characters)</label>
                <input
                  type="password"
                  required
                  minLength={6}
                  className="input"
                  placeholder="Create a secure password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>

              {role === 'artisan' && (
                <>
                  <div className="form-group">
                    <label className="form-label">City / Craft Region</label>
                    <input
                      required
                      className="input"
                      placeholder="e.g. Jaipur, Rajasthan"
                      value={region}
                      onChange={(e) => setRegion(e.target.value)}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Craft Specialty</label>
                    <input
                      required
                      className="input"
                      placeholder="e.g. Blue Pottery, Handloom Weaving"
                      value={craftSpecialty}
                      onChange={(e) => setCraftSpecialty(e.target.value)}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Short Craft Story / Bio</label>
                    <textarea
                      rows={2}
                      className="textarea"
                      placeholder="Tell buyers about your traditional craft lineage..."
                      value={bio}
                      onChange={(e) => setBio(e.target.value)}
                    />
                  </div>
                </>
              )}

              <button
                type="submit"
                className="btn btn-primary"
                style={{ width: '100%', marginTop: 6 }}
                disabled={loading}
              >
                {loading ? 'Creating Account...' : 'Create Kalakriti Account'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
