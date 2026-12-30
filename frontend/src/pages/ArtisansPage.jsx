import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, MapPin, Palette } from 'lucide-react';
import { apiRequest } from '../api';
import { useStore } from '../context/StoreContext';

export default function ArtisansPage() {
  const { showToast } = useStore();
  const navigate = useNavigate();
  const [artisans, setArtisans] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiRequest('/products/artisans/list')
      .then((res) => setArtisans(res.data.artisans))
      .catch((err) => showToast(err.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="container" style={{ padding: '36px 22px 56px' }}>
      <div className="section-header">
        <div>
          <h1 className="section-title">Master Artisans of Kalakriti</h1>
          <p className="section-sub">
            Meet the folk painters, handloom weavers, potters, and bell-metal sculptors behind every piece.
          </p>
        </div>
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => navigate('/studio')}
        >
          Join as an Artisan
        </button>
      </div>

      {loading ? (
        <p style={{ color: 'var(--ink-muted)' }}>Loading artisan profiles...</p>
      ) : (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(310px, 1fr))',
            gap: 22,
          }}
        >
          {artisans.map((artisan) => (
            <div key={artisan.id} className="panel-card" style={{ marginBottom: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 14 }}>
                <div
                  style={{
                    width: 56,
                    height: 56,
                    borderRadius: '50%',
                    background: artisan.avatar_color || '#B84A27',
                    color: '#fff',
                    display: 'grid',
                    placeItems: 'center',
                    fontFamily: 'Cormorant Garamond, Georgia, serif',
                    fontSize: '1.7rem',
                    fontWeight: 700,
                    flexShrink: 0,
                  }}
                >
                  {artisan.name.slice(0, 1).toUpperCase()}
                </div>
                <div>
                  <h3 style={{ margin: 0, fontSize: '1.5rem' }}>{artisan.name}</h3>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 5,
                      fontSize: '0.82rem',
                      color: 'var(--teal)',
                      fontWeight: 600,
                    }}
                  >
                    <MapPin size={13} /> {artisan.region || 'India'}
                  </div>
                </div>
              </div>

              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  padding: '4px 12px',
                  borderRadius: 999,
                  background: 'var(--gold-soft)',
                  color: '#805304',
                  fontSize: '0.78rem',
                  fontWeight: 700,
                  marginBottom: 12,
                }}
              >
                <Palette size={13} /> {artisan.craft_specialty || 'Handmade Crafts'}
              </div>

              <p style={{ margin: '0 0 18px', fontSize: '0.9rem', color: 'var(--ink-muted)' }}>
                {artisan.bio ||
                  'Preserving regional Indian craftsmanship through handmade works and natural materials.'}
              </p>

              <button
                type="button"
                className="btn btn-secondary"
                style={{ width: '100%' }}
                onClick={() => navigate(`/?seller=${artisan.id}`)}
              >
                View {artisan.craft_count} Craft{artisan.craft_count === 1 ? '' : 's'}
                <ArrowRight size={15} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
