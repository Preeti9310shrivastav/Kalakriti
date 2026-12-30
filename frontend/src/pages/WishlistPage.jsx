import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Heart, MapPin, ShoppingBag } from 'lucide-react';
import { apiRequest, formatINR } from '../api';
import { useStore } from '../context/StoreContext';

export default function WishlistPage() {
  const { user, addToCart, showToast } = useStore();
  const navigate = useNavigate();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadWishlist = () => {
    if (!user) {
      setLoading(false);
      return;
    }
    apiRequest('/products/wishlist/me')
      .then((res) => setItems(res.data.products))
      .catch((err) => showToast(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadWishlist();
  }, [user?.id]);

  const removeSaved = async (id) => {
    try {
      const res = await apiRequest(`/products/wishlist/${id}`, { method: 'POST' });
      showToast(res.message);
      setItems((prev) => prev.filter((item) => item.id !== id));
    } catch (err) {
      showToast(err.message);
    }
  };

  if (!user) {
    return (
      <div className="container" style={{ padding: '64px 22px', textAlign: 'center' }}>
        <div className="panel-card" style={{ maxWidth: 480, margin: '0 auto', padding: 36 }}>
          <h2 style={{ fontSize: '2rem', margin: '0 0 10px' }}>Saved Cultural Crafts</h2>
          <p style={{ color: 'var(--ink-muted)', marginBottom: 20 }}>
            Sign in to view and manage your saved handmade treasures.
          </p>
          <button type="button" className="btn btn-primary" onClick={() => navigate('/auth')}>
            Sign In
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="container" style={{ padding: '36px 22px 56px' }}>
      <div className="section-header">
        <div>
          <h1 className="section-title">Saved Heritage Wishlist</h1>
          <p className="section-sub">Treasures you&apos;ve bookmarked from Indian artisans.</p>
        </div>
      </div>

      {loading ? (
        <p style={{ color: 'var(--ink-muted)' }}>Loading saved crafts...</p>
      ) : items.length === 0 ? (
        <div className="panel-card" style={{ textAlign: 'center', padding: 48 }}>
          <Heart size={40} opacity={0.4} style={{ marginBottom: 10 }} />
          <h3 style={{ fontSize: '1.7rem', margin: '0 0 8px' }}>Your wishlist is empty</h3>
          <p style={{ color: 'var(--ink-muted)', marginBottom: 20 }}>
            Tap the heart icon on any handmade item to save it for later.
          </p>
          <button type="button" className="btn btn-primary" onClick={() => navigate('/')}>
            Browse Gallery
          </button>
        </div>
      ) : (
        <div className="products-grid">
          {items.map((product) => (
            <article key={product.id} className="craft-card">
              <div className="craft-img-wrap">
                <img src={product.image_url} alt={product.title} />
                <button
                  type="button"
                  className="wishlist-btn saved"
                  onClick={() => removeSaved(product.id)}
                  title="Remove from Wishlist"
                >
                  <Heart size={17} fill="#8B2635" />
                </button>
              </div>
              <div className="craft-body">
                <div className="craft-origin">
                  <MapPin size={12} /> {product.region}
                </div>
                <h3 className="craft-title">{product.title}</h3>
                <div className="craft-artisan">By {product.artisan_name}</div>
                <div className="craft-footer">
                  <div className="craft-price">{formatINR(product.price)}</div>
                  <button
                    type="button"
                    className="btn btn-primary"
                    style={{ padding: '8px 15px', fontSize: '0.84rem' }}
                    onClick={() => addToCart(product)}
                  >
                    <ShoppingBag size={15} /> Add
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
