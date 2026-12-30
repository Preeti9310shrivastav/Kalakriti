import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PackageCheck, ShoppingBag } from 'lucide-react';
import { apiRequest, formatINR } from '../api';
import { useStore } from '../context/StoreContext';

export default function OrdersPage() {
  const { user, showToast } = useStore();
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }
    apiRequest('/orders/my')
      .then((res) => setOrders(res.data.orders))
      .catch((err) => showToast(err.message))
      .finally(() => setLoading(false));
  }, [user?.id]);

  if (!user) {
    return (
      <div className="container" style={{ padding: '64px 22px', textAlign: 'center' }}>
        <div className="panel-card" style={{ maxWidth: 500, margin: '0 auto', padding: 36 }}>
          <h2 style={{ fontSize: '2rem', margin: '0 0 8px' }}>Sign In to View Orders</h2>
          <p style={{ color: 'var(--ink-muted)', marginBottom: 20 }}>
            Track your handmade craft purchases and delivery updates.
          </p>
          <button type="button" className="btn btn-primary" onClick={() => navigate('/auth')}>
            Sign In
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="container" style={{ padding: '36px 22px 48px' }}>
      <div className="section-header">
        <div>
          <h1 className="section-title">My Craft Orders</h1>
          <p className="section-sub">
            Every purchase directly supports rural &amp; heritage artisans.
          </p>
        </div>
      </div>

      {loading ? (
        <p style={{ color: 'var(--ink-muted)' }}>Loading your order history...</p>
      ) : orders.length === 0 ? (
        <div className="panel-card" style={{ textAlign: 'center', padding: 48 }}>
          <ShoppingBag size={40} opacity={0.45} style={{ marginBottom: 10 }} />
          <h3 style={{ fontSize: '1.7rem', margin: '0 0 8px' }}>No orders yet</h3>
          <p style={{ color: 'var(--ink-muted)', marginBottom: 20 }}>
            Explore our cultural gallery and bring home your first handcrafted treasure.
          </p>
          <button type="button" className="btn btn-primary" onClick={() => navigate('/')}>
            Explore Crafts
          </button>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          {orders.map((order) => (
            <div key={order.id} className="panel-card" style={{ marginBottom: 0 }}>
              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: 12,
                  paddingBottom: 14,
                  marginBottom: 14,
                  borderBottom: '1px solid var(--border)',
                }}
              >
                <div>
                  <div style={{ fontWeight: 700, fontSize: '1.05rem' }}>
                    Order #{String(order.id).slice(-6).toUpperCase()}
                  </div>
                  <div style={{ fontSize: '0.84rem', color: 'var(--ink-muted)' }}>
                    Ship to: {order.shipping_address} &bull; Paid via {order.payment_method}
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <span
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 5,
                      padding: '5px 12px',
                      borderRadius: 999,
                      background: 'var(--teal-light)',
                      color: 'var(--teal)',
                      fontSize: '0.8rem',
                      fontWeight: 700,
                    }}
                  >
                    <PackageCheck size={14} /> {order.status}
                  </span>
                  <strong style={{ fontSize: '1.15rem', color: 'var(--terracotta)' }}>
                    {formatINR(order.total_amount)}
                  </strong>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {order.items.map((item) => (
                  <div
                    key={item.id}
                    style={{ display: 'flex', alignItems: 'center', gap: 14 }}
                  >
                    <img
                      src={item.image_url}
                      alt={item.title}
                      style={{
                        width: 56,
                        height: 56,
                        borderRadius: 10,
                        objectFit: 'cover',
                        background: 'var(--bg-sand)',
                      }}
                    />
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 600 }}>{item.title}</div>
                      <div style={{ fontSize: '0.82rem', color: 'var(--ink-muted)' }}>
                        Qty: {item.quantity} &times; {formatINR(item.unit_price)}
                      </div>
                    </div>
                    <strong>{formatINR(item.quantity * item.unit_price)}</strong>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
