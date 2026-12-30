import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <h3 style={{ fontSize: '1.9rem', margin: '0 0 8px', color: '#fff5e1' }}>
              Kalakriti
            </h3>
            <p style={{ margin: 0, fontSize: '0.9rem', color: '#cbb9a4', maxWidth: 380 }}>
              A living cultural marketplace connecting conscientious collectors directly
              with rural artisans, traditional weavers, folk painters, and tribal craft
              collectives across India.
            </p>
          </div>
          <div>
            <h4 style={{ margin: '0 0 12px', color: '#fce38a', fontSize: '0.95rem' }}>
              Craft Traditions
            </h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: '0.88rem' }}>
              <Link to="/">Madhubani Folk Paintings</Link>
              <Link to="/">Banarasi Zari Handlooms</Link>
              <Link to="/">Jaipur Blue Pottery</Link>
              <Link to="/">Bastar Dhokra Brassware</Link>
            </div>
          </div>
          <div>
            <h4 style={{ margin: '0 0 12px', color: '#fce38a', fontSize: '0.95rem' }}>
              Community
            </h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: '0.88rem' }}>
              <Link to="/artisans">Meet Master Artisans</Link>
              <Link to="/studio">Sell Your Handmade Craft</Link>
              <Link to="/auth">Collector &amp; Artisan Login</Link>
              <Link to="/orders">Track Orders</Link>
            </div>
          </div>
        </div>
        <div
          style={{
            marginTop: 20,
            display: 'flex',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 12,
            fontSize: '0.82rem',
            color: '#a3917e',
          }}
        >
          <span>&copy; {new Date().getFullYear()} Kalakriti Cultural Marketplace</span>
          <span>100% Handmade &bull; Fair Artisan Compensation &bull; Made in India</span>
        </div>
      </div>
    </footer>
  );
}
