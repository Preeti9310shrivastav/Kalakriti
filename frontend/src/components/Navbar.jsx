import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Heart,
  LogOut,
  Palette,
  ShoppingBag,
  Sparkles,
  Store,
  User,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';

export default function Navbar() {
  const { user, cartCount, setCartOpen, logout } = useStore();
  const navigate = useNavigate();

  return (
    <>
      <div className="heritage-ribbon">
        Direct from Master Karigars &bull; Preserving India&apos;s Living Craft Heritage
      </div>
      <header className="navbar">
        <div className="container navbar-inner">
          <Link to="/" className="brand">
            <div className="brand-mark">
              <Sparkles size={22} />
            </div>
            <div>
              <div className="brand-title">Kalakriti</div>
              <div className="brand-sub">Bharatiya Hastakala</div>
            </div>
          </Link>

          <nav className="nav-links">
            <NavLink
              to="/"
              end
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            >
              Explore Crafts
            </NavLink>
            <NavLink
              to="/artisans"
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            >
              Master Artisans
            </NavLink>
            <NavLink
              to="/studio"
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            >
              {user?.role === 'artisan' ? 'Artisan Studio' : 'Sell Craft'}
            </NavLink>
            {user && (
              <NavLink
                to="/orders"
                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              >
                My Orders
              </NavLink>
            )}
          </nav>

          <div className="nav-actions">
            {user && (
              <button
                type="button"
                className="icon-btn"
                title="Saved Crafts"
                onClick={() => navigate('/wishlist')}
              >
                <Heart size={18} />
              </button>
            )}

            <button
              type="button"
              className="icon-btn"
              title="Craft Basket"
              onClick={() => setCartOpen(true)}
            >
              <ShoppingBag size={18} />
              {cartCount > 0 && <span className="badge-count">{cartCount}</span>}
            </button>

            {user ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <button
                  type="button"
                  className="btn btn-secondary"
                  style={{ padding: '6px 14px 6px 8px' }}
                  onClick={() => navigate('/studio')}
                  title="Open your Kalakriti Studio / Profile"
                >
                  <span
                    style={{
                      width: 28,
                      height: 28,
                      borderRadius: '50%',
                      background: user.avatar_color || '#B84A27',
                      color: '#fff',
                      display: 'grid',
                      placeItems: 'center',
                      fontSize: '0.78rem',
                      fontWeight: 700,
                    }}
                  >
                    {user.name.slice(0, 1).toUpperCase()}
                  </span>
                  <span style={{ textAlign: 'left', lineHeight: 1.15 }}>
                    <span style={{ display: 'block', fontSize: '0.82rem' }}>
                      {user.name.split(' ')[0]}
                    </span>
                    <span
                      style={{
                        display: 'block',
                        fontSize: '0.67rem',
                        color: 'var(--teal)',
                        textTransform: 'uppercase',
                      }}
                    >
                      {user.role === 'artisan' ? 'Artisan' : 'Collector'}
                    </span>
                  </span>
                </button>
                <button
                  type="button"
                  className="icon-btn"
                  title="Sign Out"
                  onClick={() => {
                    logout();
                    navigate('/');
                  }}
                >
                  <LogOut size={16} />
                </button>
              </div>
            ) : (
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => navigate('/auth')}
              >
                <User size={16} />
                Sign In / Join
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Mobile quick bar */}
      <div
        style={{
          display: 'none',
        }}
        aria-hidden="true"
      >
        <Palette />
        <Store />
      </div>
    </>
  );
}
