import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  CheckCircle2,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import { apiRequest, formatINR } from '../api';
import { useStore } from '../context/StoreContext';

export default function CartDrawer() {
  const {
    user,
    cart,
    cartSubtotal,
    cartOpen,
    setCartOpen,
    updateCartQty,
    removeFromCart,
    clearCart,
    showToast,
  } = useStore();
  const navigate = useNavigate();

  const [shippingAddress, setShippingAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('UPI');
  const [placing, setPlacing] = useState(false);
  const [error, setError] = useState('');
  const [confirmedOrder, setConfirmedOrder] = useState(null);

  if (!cartOpen) return null;

  const handleCheckout = async (e) => {
    e.preventDefault();
    setError('');

    if (!user) {
      setCartOpen(false);
      showToast('Please sign in or create an account to complete your purchase.');
      navigate('/auth');
      return;
    }

    setPlacing(true);
    try {
      const res = await apiRequest('/orders', {
        method: 'POST',
        body: JSON.stringify({
          items: cart.map((item) => ({
            product_id: item.id,
            quantity: item.quantity,
          })),
          shipping_address: shippingAddress,
          payment_method: paymentMethod,
        }),
      });
      setConfirmedOrder(res.data.order);
      clearCart();
      setShippingAddress('');
      showToast(res.message);
    } catch (err) {
      setError(err.message);
    } finally {
      setPlacing(false);
    }
  };

  return (
    <div className="drawer-overlay" onClick={() => setCartOpen(false)}>
      <div className="drawer-panel" onClick={(e) => e.stopPropagation()}>
        <div
          style={{
            padding: '20px 22px',
            borderBottom: '1px solid var(--border)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <ShoppingBag size={20} color="var(--terracotta)" />
            <h3 style={{ margin: 0, fontSize: '1.5rem' }}>Your Craft Basket</h3>
          </div>
          <button
            type="button"
            className="icon-btn"
            onClick={() => {
              setConfirmedOrder(null);
              setCartOpen(false);
            }}
          >
            <X size={17} />
          </button>
        </div>

        <div style={{ flex: 1, overflowY: 'auto', padding: '18px 22px' }}>
          {confirmedOrder ? (
            <div style={{ textAlign: 'center', padding: '28px 10px' }}>
              <CheckCircle2 size={54} color="var(--teal)" style={{ marginBottom: 12 }} />
              <h3 style={{ fontSize: '1.8rem', margin: '0 0 8px' }}>Order Confirmed!</h3>
              <p style={{ color: 'var(--ink-muted)', fontSize: '0.92rem' }}>
                Order <strong>#{String(confirmedOrder.id).slice(-6).toUpperCase()}</strong> worth{' '}
                <strong>{formatINR(confirmedOrder.total_amount)}</strong> has been
                notified to our artisan partners.
              </p>
              <div style={{ display: 'flex', gap: 10, justifyContent: 'center', marginTop: 20 }}>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => {
                    setConfirmedOrder(null);
                    setCartOpen(false);
                    navigate('/orders');
                  }}
                >
                  View My Orders
                </button>
              </div>
            </div>
          ) : cart.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '48px 16px', color: 'var(--ink-muted)' }}>
              <ShoppingBag size={42} opacity={0.4} style={{ marginBottom: 10 }} />
              <p style={{ margin: 0, fontWeight: 600 }}>Your craft basket is empty.</p>
              <p style={{ fontSize: '0.86rem' }}>
                Explore handmade pottery, folk paintings, silk weaves, and brass sculptures.
              </p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {cart.map((item) => (
                <div
                  key={item.id}
                  style={{
                    display: 'flex',
                    gap: 12,
                    paddingBottom: 14,
                    borderBottom: '1px solid rgba(111, 79, 53, 0.1)',
                  }}
                >
                  <img
                    src={item.image_url}
                    alt={item.title}
                    style={{
                      width: 68,
                      height: 68,
                      borderRadius: 10,
                      objectFit: 'cover',
                      background: 'var(--bg-sand)',
                    }}
                  />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 600, fontSize: '0.92rem', lineHeight: 1.25 }}>
                      {item.title}
                    </div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--ink-muted)', marginTop: 2 }}>
                      {item.artisan_name}
                    </div>
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        marginTop: 8,
                      }}
                    >
                      <span style={{ fontWeight: 700, color: 'var(--terracotta)' }}>
                        {formatINR(item.price * item.quantity)}
                      </span>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <button
                          type="button"
                          className="icon-btn"
                          style={{ width: 28, height: 28 }}
                          onClick={() => updateCartQty(item.id, -1)}
                        >
                          <Minus size={13} />
                        </button>
                        <span style={{ minWidth: 20, textAlign: 'center', fontWeight: 600 }}>
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          className="icon-btn"
                          style={{ width: 28, height: 28 }}
                          onClick={() => updateCartQty(item.id, 1)}
                        >
                          <Plus size={13} />
                        </button>
                        <button
                          type="button"
                          className="btn-ghost"
                          style={{ padding: 4 }}
                          onClick={() => removeFromCart(item.id)}
                          title="Remove"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {cart.length > 0 && !confirmedOrder && (
          <form
            onSubmit={handleCheckout}
            style={{
              padding: '18px 22px',
              borderTop: '1px solid var(--border)',
              background: '#fdf8ef',
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                marginBottom: 4,
                fontSize: '0.86rem',
                color: 'var(--ink-muted)',
              }}
            >
              <span>Eco Heritage Packaging</span>
              <span style={{ color: 'var(--teal)', fontWeight: 700 }}>FREE</span>
            </div>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                marginBottom: 14,
                fontSize: '1.1rem',
                fontWeight: 700,
              }}
            >
              <span>Total</span>
              <span>{formatINR(cartSubtotal)}</span>
            </div>

            {error && (
              <div
                style={{
                  background: '#fde8e8',
                  color: '#8b2635',
                  padding: '8px 12px',
                  borderRadius: 8,
                  fontSize: '0.83rem',
                  marginBottom: 10,
                }}
              >
                {error}
              </div>
            )}

            {user ? (
              <>
                <div className="form-group" style={{ marginBottom: 10 }}>
                  <input
                    className="input"
                    required
                    placeholder="Delivery address (House, Street, City, PIN)"
                    value={shippingAddress}
                    onChange={(e) => setShippingAddress(e.target.value)}
                  />
                </div>
                <div className="form-group" style={{ marginBottom: 12 }}>
                  <select
                    className="select"
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                  >
                    <option value="UPI">UPI (GPay / PhonePe / BHIM)</option>
                    <option value="Cash on Delivery">Cash on Delivery</option>
                    <option value="Card">Debit / Credit Card</option>
                  </select>
                </div>
                <button
                  type="submit"
                  className="btn btn-primary"
                  style={{ width: '100%' }}
                  disabled={placing}
                >
                  {placing ? 'Confirming with Artisan...' : `Place Order (${formatINR(cartSubtotal)})`}
                </button>
              </>
            ) : (
              <button
                type="button"
                className="btn btn-primary"
                style={{ width: '100%' }}
                onClick={() => {
                  setCartOpen(false);
                  navigate('/auth');
                }}
              >
                Sign In to Checkout
              </button>
            )}
          </form>
        )}
      </div>
    </div>
  );
}
