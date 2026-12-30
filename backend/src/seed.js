const bcrypt = require('bcryptjs');
const User = require('./models/User');
const Product = require('./models/Product');
const Order = require('./models/Order');

async function seedDatabase() {
  const userCount = await User.countDocuments();
  if (userCount > 0) return;

  const passwordHash = bcrypt.hashSync('kalakriti123', 10);

  const [buyer, meera, ramesh, lakshmi] = await User.insertMany([
    {
      name: 'Ananya Sharma',
      email: 'ananya@kalakriti.in',
      password_hash: passwordHash,
      role: 'buyer',
      region: 'New Delhi',
      craft_specialty: 'Heritage Art Collector',
      bio: 'Passionate patron of Indian folk art, handlooms, and sustainable rural crafts.',
      avatar_color: '#1F5E5B',
    },
    {
      name: 'Meera Devi',
      email: 'meera@kalakriti.in',
      password_hash: passwordHash,
      role: 'artisan',
      region: 'Madhubani, Bihar',
      craft_specialty: 'Madhubani Folk Painting',
      bio: 'Third-generation Mithila artist preserving natural-pigment storytelling passed down from her grandmother.',
      avatar_color: '#B84A27',
    },
    {
      name: 'Ramesh Kumhar',
      email: 'ramesh@kalakriti.in',
      password_hash: passwordHash,
      role: 'artisan',
      region: 'Bhuj, Kutch & Jaipur',
      craft_specialty: 'Terracotta & Blue Pottery',
      bio: 'Master potter working with river-bed clay, mineral glazes, and traditional kick-wheel techniques.',
      avatar_color: '#1D4E89',
    },
    {
      name: 'Lakshmi & Sons Weavers',
      email: 'lakshmi@kalakriti.in',
      password_hash: passwordHash,
      role: 'artisan',
      region: 'Varanasi & Bastar',
      craft_specialty: 'Banarasi Silk & Dhokra Craft',
      bio: 'Collective of heritage handloom weavers and tribal bell-metal artisans celebrating timeless Indian mastery.',
      avatar_color: '#8B2635',
    },
  ]);

  const createdProducts = await Product.insertMany([
    {
      seller_id: meera._id,
      title: 'Mithila Peacock & Lotus Madhubani Painting',
      description:
        'Hand-painted on thick handmade cotton rag paper using bamboo nibs and natural mineral & botanical pigments.',
      cultural_story:
        'Originating in the Mithila region of Bihar, Madhubani art traditionally adorned mud walls during weddings and harvest festivals. The twin peacocks symbolize eternal devotion and ecological harmony.',
      category: 'Folk Paintings',
      region: 'Madhubani, Bihar',
      artisan_name: 'Meera Devi',
      price: 3450,
      stock: 5,
      image_url: '/images/madhubani-art.svg',
      materials: 'Handmade paper, natural indigo, turmeric, lampblack & vermilion',
      is_featured: true,
    },
    {
      seller_id: lakshmi._id,
      title: 'Katan Banarasi Zari Heritage Stole',
      description:
        'Pure mulberry Katan silk handwoven on a traditional pit loom with intricate antique gold zari kadhua motifs.',
      cultural_story:
        'Each Banarasi weave carries centuries of Kashi textile heritage. Crafted over 18 days by master karigars, the floral Jangla pattern echoes Mughal-era gardens along the Ganges.',
      category: 'Handloom & Textiles',
      region: 'Varanasi, Uttar Pradesh',
      artisan_name: 'Lakshmi & Sons Weavers',
      price: 6800,
      stock: 4,
      image_url: '/images/banarasi-silk.svg',
      materials: '100% Pure Katan Mulberry Silk, Tested Gold Zari',
      is_featured: true,
    },
    {
      seller_id: ramesh._id,
      title: 'Jaipur Turquoise Floral Blue Pottery Teapot Set',
      description:
        'Hand-molded quartz-stoneware teapot and serving plate painted in iconic cobalt blue and turquoise Persian-Rajasthani floral arabesques.',
      cultural_story:
        'Unlike conventional clay pottery, Jaipur Blue Pottery uses crushed quartz stone, fuller’s earth, and raw glaze—creating a luminous, crack-free surface fired at low kiln temperatures.',
      category: 'Pottery & Clay',
      region: 'Jaipur, Rajasthan',
      artisan_name: 'Ramesh Kumhar',
      price: 2950,
      stock: 7,
      image_url: '/images/blue-pottery.svg',
      materials: 'Quartz powder, multani mitti, cobalt & copper oxide mineral glaze',
      is_featured: true,
    },
    {
      seller_id: lakshmi._id,
      title: 'Bastar Dhokra Ceremonial Horse Figurine',
      description:
        'Museum-grade solid bell-metal sculpture cast via the 4,000-year-old lost-wax (cire perdue) technique with fine beeswax spiral wirework.',
      cultural_story:
        'Practiced by the tribal communities of Bastar in Chhattisgarh, no two Dhokra pieces are ever identical because the clay mold is broken after each molten brass pour.',
      category: 'Brass & Metalwork',
      region: 'Bastar, Chhattisgarh',
      artisan_name: 'Lakshmi & Sons Weavers',
      price: 4200,
      stock: 3,
      image_url: '/images/dhokra-brass.svg',
      materials: 'Recycled brass, bronze bell-metal, beeswax & river clay mold',
      is_featured: true,
    },
    {
      seller_id: ramesh._id,
      title: 'Kutch Painted Terracotta Pitcher & Kulhad Set',
      description:
        'Breathable desert-clay water pitcher paired with four folk-painted kulhads featuring delicate white and ochre geometric motifs.',
      cultural_story:
        'Crafted in the arid villages of Bhujodi and Khavda in Gujarat, Kutch terracotta naturally cools drinking water while celebrating centuries-old desert pottery geometry.',
      category: 'Pottery & Clay',
      region: 'Kutch, Gujarat',
      artisan_name: 'Ramesh Kumhar',
      price: 1650,
      stock: 10,
      image_url: '/images/terracotta-vase.svg',
      materials: 'Natural desert clay, white geru & terracotta mineral slip',
      is_featured: true,
    },
    {
      seller_id: meera._id,
      title: 'Channapatna Natural Lacquerware Elephant & Tops',
      description:
        'Child-safe ivory-wood handcrafted elephant figurine and spinning tops finished with glossy organic vegetable-dye lacquer.',
      cultural_story:
        'Known as the Toy Town of Karnataka, Channapatna artisans turn Wrightia tinctoria wood on lathes and seal it with natural shellac, turmeric, and kumkum dyes—zero synthetic toxins.',
      category: 'Woodcraft & Toys',
      region: 'Channapatna, Karnataka',
      artisan_name: 'Meera Devi',
      price: 1250,
      stock: 12,
      image_url: '/images/channapatna-toys.svg',
      materials: 'Sustainable Wrightia tinctoria wood, organic shellac & turmeric dye',
      is_featured: true,
    },
    {
      seller_id: meera._id,
      title: 'Tree of Life Mithila Kachni Canvas',
      description:
        'Fine monochrome and vermilion line-work (Kachni style) depicting the sacred Kalpavriksha tree surrounded by forest birds.',
      cultural_story:
        'The Kachni style relies on meditative cross-hatching rather than flat fills, preserving ancestral village wisdom about biodiversity and reverence for nature.',
      category: 'Folk Paintings',
      region: 'Darbhanga, Bihar',
      artisan_name: 'Meera Devi',
      price: 2800,
      stock: 4,
      image_url: '/images/madhubani-art.svg',
      materials: 'Natural cotton canvas, bamboo pen, natural ochre & charcoal',
      is_featured: false,
    },
    {
      seller_id: lakshmi._id,
      title: 'Temple Bells & Diya Dhokra Wall Accent',
      description:
        'Handcrafted antique-finish brass wall hanging combining miniature temple bells and tribal sun motifs.',
      cultural_story:
        'Inspired by folk shrines across Odisha and Chhattisgarh, this piece brings warm resonant chimes and raw artisanal patina into modern living spaces.',
      category: 'Brass & Metalwork',
      region: 'Kondagaon, Chhattisgarh',
      artisan_name: 'Lakshmi & Sons Weavers',
      price: 2400,
      stock: 6,
      image_url: '/images/dhokra-brass.svg',
      materials: 'Hand-cast antique brass & natural beeswax threads',
      is_featured: false,
    },
  ]);

  await Order.create({
    buyer_id: buyer._id,
    total_amount: 4700,
    shipping_address: '14B, Hauz Khas Enclave, New Delhi - 110016',
    payment_method: 'UPI',
    status: 'Delivered',
    items: [
      {
        product_id: createdProducts[0]._id,
        seller_id: meera._id,
        title: createdProducts[0].title,
        image_url: createdProducts[0].image_url,
        quantity: 1,
        unit_price: createdProducts[0].price,
      },
      {
        product_id: createdProducts[5]._id,
        seller_id: meera._id,
        title: createdProducts[5].title,
        image_url: createdProducts[5].image_url,
        quantity: 1,
        unit_price: createdProducts[5].price,
      },
    ],
  });
}

module.exports = { seedDatabase };
