import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Award,
  Heart,
  MapPin,
  Search,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Store,
} from 'lucide-react';
import { apiRequest, CRAFT_CATEGORIES, formatINR } from '../api';
import { useStore } from '../context/StoreContext';
import CraftDetailModal from '../components/CraftDetailModal';

const REGIONAL_CLUSTERS = [
  {
    region: 'Madhubani',
    tag: 'Bihar Heritage',
    title: 'Mithila Folk Art',
    sub: 'Natural-pigment stories on handmade paper',
  },
  {
    region: 'Varanasi',
    tag: 'Uttar Pradesh',
    title: 'Banarasi Zari Silk',
    sub: 'Heirloom pit-loom brocade weaves',
  },
  {
    region: 'Jaipur',
    tag: 'Rajasthan',
    title: 'Blue Pottery',
    sub: 'Quartz-glazed turquoise floral ceramics',
  },
  {
    region: 'Bastar',
    tag: 'Chhattisgarh',
    title: 'Dhokra Metalwork',
    sub: '4,000-year-old lost-wax brass craft',
  },
];

export default function HomePage() {
  const { user, addToCart, showToast } = useStore();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState('All');
  const [regionFilter, setRegionFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('newest');
  const [selectedCraft, setSelectedCraft] = useState(null);

  const sellerParam = searchParams.get('seller') || '';

  const loadProducts = async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams();
      if (category !== 'All') qs.set('category', category);
      if (regionFilter !== 'All') qs.set('region', regionFilter);
      if (search.trim()) qs.set('search', search.trim());
      if (sort) qs.set('sort', sort);
      if (sellerParam) qs.set('seller_id', sellerParam);

      const res = await apiRequest(`/products?${qs.toString()}`);
      setProducts(res.data.products);
    } catch (err) {
      showToast(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProducts();
  }, [category, regionFilter, sort, sellerParam]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    loadProducts();
  };

  const toggleWishlist = async (productId) => {
    if (!user) {
      showToast('Sign in to save handmade crafts to your wishlist.');
      navigate('/auth');
      return;
    }
    try {
      const res = await apiRequest(`/products/wishlist/${productId}`, {
        method: 'POST',
      });
      setProducts((prev) =>
        prev.map((p) =>
          p.id === productId ? { ...p, is_wishlisted: res.data.is_wishlisted } : p
        )
      );
      if (selectedCraft && selectedCraft.id === productId) {
        setSelectedCraft((prev) => ({
          ...prev,
          is_wishlisted: res.data.is_wishlisted,
        }));
      }
      showToast(res.message);
    } catch (err) {
      showToast(err.message);
    }
  };

  return (
    <div>
      {/* Editorial Hero */}
      <section className="hero">
        <div className="container">
          <div className="hero-card">
            <div>
              <div className="hero-eyebrow">
                <Sparkles size={14} /> Celebrating Living Indian Culture
              </div>
              <h1 className="hero-title">
                Handcrafted Stories, <span>Woven in Tradition</span>
              </h1>
              <p className="hero-desc">
                Discover authentic, one-of-a-kind treasures crafted by master artisans
                across India — or open your own Artisan Studio to share your heritage
                crafts with patrons worldwide.
              </p>

              <div className="hero-ctas">
                <a href="#gallery" className="btn btn-primary">
                  <ShoppingBag size={17} /> Explore Handmade Crafts
                </a>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => navigate('/studio')}
                >
                  <Store size={17} /> Sell Your Craft
                </button>
              </div>

              <div className="hero-trust">
                <span className="hero-trust-item">
                  <Award size={16} color="var(--terracotta)" /> 100% Authentic Handmade
                </span>
                <span className="hero-trust-item">
                  <ShieldCheck size={16} color="var(--teal)" /> Direct Artisan Pay
                </span>
                <span className="hero-trust-item">
                  <MapPin size={16} color="var(--gold)" /> GI-Inspired Heritage Clusters
                </span>
              </div>
            </div>

            <div className="hero-art">
              <img
                src="/images/hero-craft.svg"
                alt="Traditional Indian pottery, Banarasi silk, Madhubani painting, and brass diya"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Regional Cultural Clusters */}
      <section className="container">
        <div className="section-header">
          <div>
            <h2 className="section-title">Explore by Cultural Region</h2>
            <p className="section-sub">
              Click any heritage cluster to filter handmade treasures from that craft lineage.
            </p>
          </div>
          {regionFilter !== 'All' && (
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setRegionFilter('All')}
            >
              Show All Regions
            </button>
          )}
        </div>

        <div className="regions-grid">
          {REGIONAL_CLUSTERS.map((cluster) => {
            const active = regionFilter === cluster.region;
            return (
              <button
                key={cluster.region}
                type="button"
                className={`region-pill ${active ? 'active' : ''}`}
                onClick={() =>
                  setRegionFilter(active ? 'All' : cluster.region)
                }
              >
                <div className="region-pill-tag">{cluster.tag}</div>
                <div className="region-pill-name">{cluster.title}</div>
                <div className="region-pill-sub">{cluster.sub}</div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Curated Craft Gallery */}
      <section id="gallery" className="container">
        <div className="section-header">
          <div>
            <h2 className="section-title">
              Curated Artisan Gallery
              {sellerParam ? ' — Artisan Collection' : ''}
            </h2>
            <p className="section-sub">
              Every piece carries the maker&apos;s signature, natural materials, and cultural story.
            </p>
          </div>
          {sellerParam && (
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => navigate('/')}
            >
              Clear Artisan Filter
            </button>
          )}
        </div>

        <div className="filter-toolbar">
          <div className="category-pills">
            {CRAFT_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                className={`cat-chip ${category === cat ? 'active' : ''}`}
                onClick={() => setCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>

          <form className="search-sort" onSubmit={handleSearchSubmit}>
            <div className="search-box">
              <Search size={16} />
              <input
                className="input"
                placeholder="Search crafts, regions, artisans..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <select
              className="select"
              style={{ width: 'auto', borderRadius: 999 }}
              value={sort}
              onChange={(e) => setSort(e.target.value)}
            >
              <option value="newest">Featured &amp; Newest</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
            </select>
          </form>
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '56px 0', color: 'var(--ink-muted)' }}>
            Loading handcrafted heritage treasures...
          </div>
        ) : products.length === 0 ? (
          <div className="panel-card" style={{ textAlign: 'center', padding: '48px 20px' }}>
            <h3 style={{ fontSize: '1.7rem', margin: '0 0 8px' }}>
              No matching crafts found
            </h3>
            <p style={{ color: 'var(--ink-muted)', marginBottom: 18 }}>
              Try clearing a category or regional filter to explore all handmade works.
            </p>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                setCategory('All');
                setRegionFilter('All');
                setSearch('');
                navigate('/');
              }}
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="products-grid">
            {products.map((product) => (
              <article key={product.id} className="craft-card">
                <div
                  className="craft-img-wrap"
                  onClick={() => setSelectedCraft(product)}
                >
                  <img src={product.image_url} alt={product.title} />
                  <span className="craft-category-tag">{product.category}</span>
                  <button
                    type="button"
                    className={`wishlist-btn ${product.is_wishlisted ? 'saved' : ''}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleWishlist(product.id);
                    }}
                    title="Save to Wishlist"
                  >
                    <Heart
                      size={17}
                      fill={product.is_wishlisted ? '#8B2635' : 'none'}
                    />
                  </button>
                </div>

                <div className="craft-body">
                  <div className="craft-origin">
                    <MapPin size={12} /> {product.region}
                  </div>
                  <h3
                    className="craft-title"
                    onClick={() => setSelectedCraft(product)}
                  >
                    {product.title}
                  </h3>
                  <div className="craft-artisan">
                    By <strong>{product.artisan_name}</strong>
                  </div>

                  <div className="craft-footer">
                    <div>
                      <div className="craft-price">{formatINR(product.price)}</div>
                      <div className="craft-stock">
                        {product.stock > 0 ? `${product.stock} left` : 'Sold out'}
                      </div>
                    </div>
                    <button
                      type="button"
                      className="btn btn-primary"
                      style={{ padding: '8px 15px', fontSize: '0.84rem' }}
                      disabled={product.stock <= 0}
                      onClick={() => addToCart(product)}
                    >
                      <ShoppingBag size={15} />
                      {product.stock > 0 ? 'Add' : 'Sold'}
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <CraftDetailModal
        product={selectedCraft}
        onClose={() => setSelectedCraft(null)}
        onAddToCart={addToCart}
        onToggleWishlist={toggleWishlist}
      />
    </div>
  );
}
