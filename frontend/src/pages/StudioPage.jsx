import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Edit3,
  ImagePlus,
  Package,
  PlusCircle,
  Sparkles,
  Store,
  Trash2,
} from 'lucide-react';
import {
  apiRequest,
  ART_IMAGE_PRESETS,
  CRAFT_CATEGORIES,
  formatINR,
} from '../api';
import { useStore } from '../context/StoreContext';

const INITIAL_FORM = {
  title: '',
  category: 'Folk Paintings',
  region: '',
  price: '',
  stock: '5',
  materials: '',
  description: '',
  cultural_story: '',
  image_url: '/images/madhubani-art.svg',
};

export default function StudioPage() {
  const { user, updateProfile, showToast } = useStore();
  const navigate = useNavigate();

  const [myCrafts, setMyCrafts] = useState([]);
  const [sales, setSales] = useState([]);
  const [loading, setLoading] = useState(false);

  // Become artisan onboarding
  const [onboardRegion, setOnboardRegion] = useState('');
  const [onboardSpecialty, setOnboardSpecialty] = useState('');
  const [onboardBio, setOnboardBio] = useState('');

  // Listing form
  const [form, setForm] = useState(INITIAL_FORM);
  const [editingId, setEditingId] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const loadStudioData = async () => {
    if (!user || user.role !== 'artisan') return;
    setLoading(true);
    try {
      const [craftsRes, salesRes] = await Promise.all([
        apiRequest(`/products?seller_id=${user.id}`),
        apiRequest('/orders/sales'),
      ]);
      setMyCrafts(craftsRes.data.products);
      setSales(salesRes.data.sales);
    } catch (err) {
      showToast(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStudioData();
  }, [user?.id, user?.role]);

  if (!user) {
    return (
      <div className="container" style={{ padding: '64px 22px', textAlign: 'center' }}>
        <div className="panel-card" style={{ maxWidth: 560, margin: '0 auto', padding: 40 }}>
          <Store size={42} color="var(--terracotta)" style={{ marginBottom: 12 }} />
          <h1 style={{ fontSize: '2.2rem', margin: '0 0 8px' }}>
            Open Your Artisan Studio
          </h1>
          <p style={{ color: 'var(--ink-muted)', marginBottom: 24 }}>
            Sign in or create an Artisan Seller account to list your handmade pottery,
            paintings, weaves, or metalwork and connect directly with patrons.
          </p>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => navigate('/auth')}
          >
            Sign In / Register as Artisan
          </button>
        </div>
      </div>
    );
  }

  if (user.role !== 'artisan') {
    const handleActivate = async (e) => {
      e.preventDefault();
      try {
        await updateProfile({
          region: onboardRegion,
          craft_specialty: onboardSpecialty,
          bio: onboardBio,
          become_artisan: true,
        });
      } catch (err) {
        showToast(err.message);
      }
    };

    return (
      <div className="container" style={{ padding: '48px 22px' }}>
        <div className="panel-card" style={{ maxWidth: 620, margin: '0 auto' }}>
          <div className="hero-eyebrow" style={{ marginBottom: 12 }}>
            <Sparkles size={14} /> Become a Kalakriti Artisan
          </div>
          <h1 style={{ fontSize: '2.2rem', margin: '0 0 8px' }}>
            Activate Your Artisan Studio
          </h1>
          <p style={{ color: 'var(--ink-muted)', marginBottom: 22 }}>
            You are currently signed in as a Collector (<strong>{user.name}</strong>).
            Share your region and craft tradition to start selling handmade items!
          </p>
          <form onSubmit={handleActivate}>
            <div className="form-group">
              <label className="form-label">Craft Region / City</label>
              <input
                required
                className="input"
                placeholder="e.g. Kutch, Gujarat"
                value={onboardRegion}
                onChange={(e) => setOnboardRegion(e.target.value)}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Primary Craft Specialty</label>
              <input
                required
                className="input"
                placeholder="e.g. Terracotta Pottery, Bandhani Textiles"
                value={onboardSpecialty}
                onChange={(e) => setOnboardSpecialty(e.target.value)}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Your Craft Heritage Bio</label>
              <textarea
                rows={3}
                className="textarea"
                placeholder="Share how your craft is made and the cultural story behind it..."
                value={onboardBio}
                onChange={(e) => setOnboardBio(e.target.value)}
              />
            </div>
            <button type="submit" className="btn btn-primary">
              <Store size={17} /> Activate Artisan Studio
            </button>
          </form>
        </div>
      </div>
    );
  }

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('image', file);
      const res = await apiRequest('/upload', { method: 'POST', body: fd });
      setForm((prev) => ({ ...prev, image_url: res.data.url }));
      showToast('Craft image uploaded!');
    } catch (err) {
      showToast(err.message);
    } finally {
      setUploading(false);
    }
  };

  const handleSubmitCraft = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (editingId) {
        const res = await apiRequest(`/products/${editingId}`, {
          method: 'PUT',
          body: JSON.stringify(form),
        });
        showToast(res.message);
        setEditingId(null);
      } else {
        const res = await apiRequest('/products', {
          method: 'POST',
          body: JSON.stringify(form),
        });
        showToast(res.message);
      }
      setForm({ ...INITIAL_FORM, region: user.region || '' });
      loadStudioData();
    } catch (err) {
      showToast(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const startEdit = (craft) => {
    setEditingId(craft.id);
    setForm({
      title: craft.title,
      category: craft.category,
      region: craft.region,
      price: String(craft.price),
      stock: String(craft.stock),
      materials: craft.materials || '',
      description: craft.description,
      cultural_story: craft.cultural_story,
      image_url: craft.image_url,
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (id) => {
    try {
      const res = await apiRequest(`/products/${id}`, { method: 'DELETE' });
      showToast(res.message);
      loadStudioData();
    } catch (err) {
      showToast(err.message);
    }
  };

  const handleOrderStatusChange = async (orderId, nextStatus) => {
    try {
      const res = await apiRequest(`/orders/${orderId}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status: nextStatus }),
      });
      showToast(res.message);
      loadStudioData();
    } catch (err) {
      showToast(err.message);
    }
  };

  const totalUnits = myCrafts.reduce((acc, c) => acc + c.stock, 0);
  const totalRevenue = sales.reduce(
    (acc, s) => acc + s.unit_price * s.quantity,
    0
  );

  return (
    <div className="container" style={{ padding: '36px 22px 24px' }}>
      <div className="section-header">
        <div>
          <div className="hero-eyebrow" style={{ marginBottom: 8 }}>
            <Store size={14} /> Artisan Studio &bull; {user.region || 'India'}
          </div>
          <h1 style={{ fontSize: '2.4rem', margin: 0 }}>
            Namaste, {user.name}
          </h1>
          <p className="section-sub">
            {user.craft_specialty || 'Master Artisan'} — Publish handmade crafts and fulfill patron orders.
          </p>
        </div>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-value">{myCrafts.length}</div>
          <div className="stat-label">Listed Crafts</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{totalUnits}</div>
          <div className="stat-label">Pieces in Stock</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{sales.length}</div>
          <div className="stat-label">Orders Received</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{formatINR(totalRevenue)}</div>
          <div className="stat-label">Total Craft Earnings</div>
        </div>
      </div>

      {/* Add / Edit Craft Form */}
      <div className="panel-card">
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 18,
          }}
        >
          <h2 style={{ margin: 0, fontSize: '1.8rem' }}>
            {editingId ? 'Edit Handmade Craft' : 'List a New Handmade Craft'}
          </h2>
          {editingId && (
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => {
                setEditingId(null);
                setForm(INITIAL_FORM);
              }}
            >
              Cancel Edit
            </button>
          )}
        </div>

        <form onSubmit={handleSubmitCraft}>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
              gap: 14,
            }}
          >
            <div className="form-group">
              <label className="form-label">Craft Title</label>
              <input
                required
                className="input"
                placeholder="e.g. Handwoven Kanchipuram Silk Stole"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Category</label>
              <select
                className="select"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
              >
                {CRAFT_CATEGORIES.filter((c) => c !== 'All').map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Region / Heritage Origin</label>
              <input
                required
                className="input"
                placeholder="e.g. Varanasi, Uttar Pradesh"
                value={form.region}
                onChange={(e) => setForm({ ...form, region: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Price (₹ INR)</label>
              <input
                type="number"
                required
                min="50"
                className="input"
                placeholder="2450"
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Available Stock</label>
              <input
                type="number"
                required
                min="0"
                className="input"
                value={form.stock}
                onChange={(e) => setForm({ ...form, stock: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Natural Materials Used</label>
              <input
                className="input"
                placeholder="e.g. River clay, organic mineral dye"
                value={form.materials}
                onChange={(e) => setForm({ ...form, materials: e.target.value })}
              />
            </div>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
              gap: 14,
            }}
          >
            <div className="form-group">
              <label className="form-label">Craft Description</label>
              <textarea
                required
                rows={3}
                className="textarea"
                placeholder="Describe dimensions, craftsmanship, and finishes..."
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Cultural Heritage Story</label>
              <textarea
                required
                rows={3}
                className="textarea"
                placeholder="Share the history, symbolism, or community tradition behind this item..."
                value={form.cultural_story}
                onChange={(e) => setForm({ ...form, cultural_story: e.target.value })}
              />
            </div>
          </div>

          {/* Image Upload or Curated Craft Artwork */}
          <div className="form-group">
            <label className="form-label">
              Craft Image (Upload your photo, paste an image URL, or pick a craft preset)
            </label>
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: 12,
                alignItems: 'center',
              }}
            >
              <img
                src={form.image_url}
                alt="Preview"
                style={{
                  width: 72,
                  height: 72,
                  borderRadius: 12,
                  objectFit: 'cover',
                  border: '1px solid var(--border)',
                  background: 'var(--bg-sand)',
                }}
              />
              <label className="btn btn-secondary" style={{ cursor: 'pointer' }}>
                <ImagePlus size={16} />
                {uploading ? 'Uploading...' : 'Upload Photo'}
                <input
                  type="file"
                  accept="image/*"
                  hidden
                  onChange={handleImageUpload}
                />
              </label>
              <input
                className="input"
                style={{ flex: 1, minWidth: 220 }}
                placeholder="Image URL (/images/... or https://...)"
                value={form.image_url}
                onChange={(e) => setForm({ ...form, image_url: e.target.value })}
              />
              <select
                className="select"
                style={{ width: 'auto' }}
                value={
                  ART_IMAGE_PRESETS.some((p) => p.url === form.image_url)
                    ? form.image_url
                    : ''
                }
                onChange={(e) => {
                  if (e.target.value) setForm({ ...form, image_url: e.target.value });
                }}
              >
                <option value="">Choose Heritage Preset...</option>
                {ART_IMAGE_PRESETS.map((preset) => (
                  <option key={preset.url} value={preset.url}>
                    {preset.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <button type="submit" className="btn btn-primary" disabled={submitting}>
            <PlusCircle size={17} />
            {submitting
              ? 'Saving...'
              : editingId
              ? 'Save Changes'
              : 'Publish Handmade Craft'}
          </button>
        </form>
      </div>

      {/* My Listings */}
      <div className="panel-card">
        <h2 style={{ margin: '0 0 16px', fontSize: '1.8rem' }}>My Craft Listings</h2>
        {loading ? (
          <p style={{ color: 'var(--ink-muted)' }}>Loading your listings...</p>
        ) : myCrafts.length === 0 ? (
          <p style={{ color: 'var(--ink-muted)' }}>
            You haven&apos;t listed any handmade crafts yet. Use the form above to publish your first creation!
          </p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {myCrafts.map((craft) => (
              <div
                key={craft.id}
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 14,
                  padding: 14,
                  borderRadius: 12,
                  border: '1px solid var(--border)',
                  background: '#fff',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                  <img
                    src={craft.image_url}
                    alt={craft.title}
                    style={{
                      width: 64,
                      height: 64,
                      borderRadius: 10,
                      objectFit: 'cover',
                    }}
                  />
                  <div>
                    <div style={{ fontWeight: 700 }}>{craft.title}</div>
                    <div style={{ fontSize: '0.84rem', color: 'var(--ink-muted)' }}>
                      {craft.category} &bull; {craft.region} &bull; Stock: {craft.stock}
                    </div>
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <strong style={{ fontSize: '1.05rem', color: 'var(--terracotta)' }}>
                    {formatINR(craft.price)}
                  </strong>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    style={{ padding: '7px 14px' }}
                    onClick={() => startEdit(craft)}
                  >
                    <Edit3 size={15} /> Edit
                  </button>
                  <button
                    type="button"
                    className="btn btn-ghost"
                    style={{ color: 'var(--crimson)' }}
                    onClick={() => handleDelete(craft.id)}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Incoming Patron Orders */}
      <div className="panel-card">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
          <Package size={20} color="var(--teal)" />
          <h2 style={{ margin: 0, fontSize: '1.8rem' }}>Orders from Patrons</h2>
        </div>

        {sales.length === 0 ? (
          <p style={{ color: 'var(--ink-muted)', margin: 0 }}>
            No patron orders yet. When buyers purchase your crafts, they will appear here.
          </p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {sales.map((sale) => (
              <div
                key={sale.id}
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 14,
                  padding: 14,
                  borderRadius: 12,
                  border: '1px solid var(--border)',
                  background: '#fff',
                }}
              >
                <div>
                  <div style={{ fontWeight: 700 }}>
                    Order #{String(sale.order_id).slice(-6).toUpperCase()} &mdash; {sale.title} &times; {sale.quantity}
                  </div>
                  <div style={{ fontSize: '0.84rem', color: 'var(--ink-muted)' }}>
                    Buyer: {sale.buyer_name} &bull; {sale.shipping_address}
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <strong>{formatINR(sale.unit_price * sale.quantity)}</strong>
                  <select
                    className="select"
                    style={{ width: 'auto' }}
                    value={sale.order_status}
                    onChange={(e) =>
                      handleOrderStatusChange(sale.order_id, e.target.value)
                    }
                  >
                    <option value="Confirmed">Confirmed</option>
                    <option value="Crafted & Packed">Crafted &amp; Packed</option>
                    <option value="Shipped">Shipped</option>
                    <option value="Delivered">Delivered</option>
                  </select>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
