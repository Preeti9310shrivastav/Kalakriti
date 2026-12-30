const { MongoMemoryServer } = require('mongodb-memory-server');
const { connectDB, mongoose } = require('./db');
const { seedDatabase } = require('./seed');
const { app } = require('./server');

async function runTests() {
  const mongod = await MongoMemoryServer.create();
  const uri = mongod.getUri();
  await connectDB(uri);
  await seedDatabase();

  const server = app.listen(0);
  const port = server.address().port;
  const base = `http://127.0.0.1:${port}`;

  const req = async (path, opts = {}) => {
    const r = await fetch(`${base}${path}`, {
      ...opts,
      headers: { 'Content-Type': 'application/json', ...(opts.headers || {}) },
    });
    const data = await r.json();
    if (!r.ok) {
      throw new Error(`${path} -> ${r.status}: ${JSON.stringify(data)}`);
    }
    return data;
  };

  try {
    const health = await req('/api/health');
    const prods = await req('/api/products');
    const artisans = await req('/api/products/artisans/list');

    const buyerLogin = await req('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email: 'ananya@kalakriti.in', password: 'kalakriti123' }),
    });
    const buyerToken = buyerLogin.data.token;

    const reg = await req('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        name: 'Test Karigar',
        email: `karigar_${Date.now()}@kalakriti.in`,
        password: 'password123',
        role: 'artisan',
        region: 'Puri, Odisha',
        craft_specialty: 'Pattachitra Scroll Painting',
      }),
    });
    const artisanToken = reg.data.token;

    const created = await req('/api/products', {
      method: 'POST',
      headers: { Authorization: `Bearer ${artisanToken}` },
      body: JSON.stringify({
        title: 'Pattachitra Jagannath Scroll',
        description: 'Traditional palm-leaf and tussar silk scroll painting.',
        cultural_story: '5th-century Raghurajpur Odisha storytelling craft.',
        category: 'Folk Paintings',
        region: 'Puri, Odisha',
        price: 3200,
        stock: 3,
      }),
    });
    const pid = created.data.product.id;

    const wish = await req(`/api/products/wishlist/${pid}`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${buyerToken}` },
    });

    const order = await req('/api/orders', {
      method: 'POST',
      headers: { Authorization: `Bearer ${buyerToken}` },
      body: JSON.stringify({
        items: [{ product_id: pid, quantity: 2 }],
        shipping_address: '22 Park Street, Kolkata 700016',
        payment_method: 'UPI',
      }),
    });

    const updatedProd = await req(`/api/products/${pid}`);
    const sales = await req('/api/orders/sales', {
      headers: { Authorization: `Bearer ${artisanToken}` },
    });
    const statusRes = await req(`/api/orders/${order.data.order.id}/status`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${artisanToken}` },
      body: JSON.stringify({ status: 'Shipped' }),
    });

    console.log(
      JSON.stringify({
        health: health.database,
        seededProducts: prods.data.products.length,
        artisansCount: artisans.data.artisans.length,
        wishlisted: wish.data.is_wishlisted,
        orderTotal: order.data.order.total_amount,
        remainingStock: updatedProd.data.product.stock,
        artisanSalesCount: sales.data.sales.length,
        updatedOrderStatus: statusRes.data.status,
      })
    );
  } finally {
    server.close();
    await mongoose.disconnect();
    await mongod.stop();
  }
}

runTests().catch((err) => {
  console.error('MONGO TEST FAILED:', err);
  process.exit(1);
});
