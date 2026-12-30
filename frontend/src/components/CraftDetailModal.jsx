import { Heart, MapPin, PackageCheck, ShoppingBag, Sparkles, X } from 'lucide-react';
import { formatINR } from '../api';

export default function CraftDetailModal({
  product,
  onClose,
  onAddToCart,
  onToggleWishlist,
}) {
  if (!product) return null;

  return (
    <div className="overlay" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <button type="button" className="modal-close" onClick={onClose} aria-label="Close">
          <X size={18} />
        </button>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
          }}
        >
          <div style={{ background: 'var(--bg-sand)', minHeight: 360 }}>
            <img
              src={product.image_url}
              alt={product.title}
              style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
            />
          </div>

          <div style={{ padding: '32px 30px' }}>
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                fontSize: '0.75rem',
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.07em',
                color: 'var(--teal)',
                background: 'var(--teal-light)',
                padding: '4px 12px',
                borderRadius: 999,
              }}
            >
              <MapPin size={13} />
              {product.region} &bull; {product.category}
            </div>

            <h2 style={{ fontSize: '2rem', margin: '12px 0 6px', lineHeight: 1.15 }}>
              {product.title}
            </h2>

            <p style={{ margin: '0 0 16px', color: 'var(--ink-muted)', fontSize: '0.9rem' }}>
              Handcrafted by <strong>{product.artisan_name}</strong>
              {product.seller_specialty ? ` (${product.seller_specialty})` : ''}
            </p>

            <div
              style={{
                display: 'flex',
                alignItems: 'baseline',
                gap: 14,
                marginBottom: 18,
              }}
            >
              <span style={{ fontSize: '1.7rem', fontWeight: 700, color: 'var(--terracotta)' }}>
                {formatINR(product.price)}
              </span>
              <span style={{ fontSize: '0.82rem', color: 'var(--ink-muted)' }}>
                {product.stock > 0 ? `${product.stock} handcrafted pieces available` : 'Currently sold out'}
              </span>
            </div>

            <p style={{ margin: '0 0 16px', fontSize: '0.94rem' }}>{product.description}</p>

            <div
              style={{
                background: 'var(--gold-soft)',
                borderLeft: '4px solid var(--gold)',
                borderRadius: 10,
                padding: '14px 16px',
                marginBottom: 16,
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                  fontSize: '0.78rem',
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  letterSpacing: '0.06em',
                  color: '#805304',
                  marginBottom: 5,
                }}
              >
                <Sparkles size={14} /> Cultural Heritage Story
              </div>
              <p style={{ margin: 0, fontSize: '0.88rem', color: '#463317' }}>
                {product.cultural_story}
              </p>
            </div>

            {product.materials && (
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  fontSize: '0.84rem',
                  color: 'var(--ink-muted)',
                  marginBottom: 22,
                }}
              >
                <PackageCheck size={16} color="var(--teal)" />
                <span>
                  <strong>Materials:</strong> {product.materials}
                </span>
              </div>
            )}

            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn btn-primary"
                style={{ flex: 1 }}
                disabled={product.stock <= 0}
                onClick={() => onAddToCart(product)}
              >
                <ShoppingBag size={17} />
                {product.stock > 0 ? 'Add to Craft Basket' : 'Sold Out'}
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => onToggleWishlist(product.id)}
              >
                <Heart
                  size={17}
                  fill={product.is_wishlisted ? '#8B2635' : 'none'}
                  color={product.is_wishlisted ? '#8B2635' : 'currentColor'}
                />
                {product.is_wishlisted ? 'Saved' : 'Save'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
