import { pool } from "../src/db";
import { DEPARTMENTS, INDIAN_BRANDS } from "../src/lib/taxonomy";

const CITIES = [
  { name: "Indore", slug: "indore", state: "Madhya Pradesh", lat: 22.7196, lng: 75.8577, isFeatured: true },
  { name: "Delhi NCR", slug: "delhi-ncr", state: "Delhi", lat: 28.6139, lng: 77.2090, isFeatured: true },
  { name: "Mumbai", slug: "mumbai", state: "Maharashtra", lat: 19.0760, lng: 72.8777, isFeatured: true },
  { name: "Bengaluru", slug: "bengaluru", state: "Karnataka", lat: 12.9716, lng: 77.5946, isFeatured: true },
  { name: "Hyderabad", slug: "hyderabad", state: "Telangana", lat: 17.3850, lng: 78.4867, isFeatured: true },
  { name: "Chennai", slug: "chennai", state: "Tamil Nadu", lat: 13.0827, lng: 80.2707, isFeatured: true },
  { name: "Kolkata", slug: "kolkata", state: "West Bengal", lat: 22.5726, lng: 88.3639, isFeatured: true },
  { name: "Pune", slug: "pune", state: "Maharashtra", lat: 18.5204, lng: 73.8567, isFeatured: true },
  { name: "Ahmedabad", slug: "ahmedabad", state: "Gujarat", lat: 23.0225, lng: 72.5714, isFeatured: true },
  { name: "Jaipur", slug: "jaipur", state: "Rajasthan", lat: 26.9124, lng: 75.7873, isFeatured: true },
  { name: "Lucknow", slug: "lucknow", state: "Uttar Pradesh", lat: 26.8467, lng: 80.9462, isFeatured: true },
  { name: "Kochi", slug: "kochi", state: "Kerala", lat: 9.9312, lng: 76.2673, isFeatured: true },
  { name: "Chandigarh", slug: "chandigarh", state: "Punjab/Haryana", lat: 30.7333, lng: 76.7794, isFeatured: true },
];

const MALLS_AND_STORES = [
  { cityName: "Indore", mall: "Phoenix Citadel", address: "MR 10 Rd, Indore, MP 452016", stores: ["Zudio", "Reliance Trends", "Decathlon", "Bata", "Nykaa Luxe", "Big Bazaar"] },
  { cityName: "Indore", mall: "Treasure Island Mall", address: "11, MG Road, Indore, MP 452001", stores: ["Puma", "Campus", "Nike", "Mamaearth"] },
  { cityName: "Delhi NCR", mall: "Select CITYWALK", address: "A-3, Saket, New Delhi 110017", stores: ["Zudio", "Nike", "Puma", "Decathlon", "Nykaa Luxe", "Bata"] },
  { cityName: "Delhi NCR", mall: "DLF Mall of India", address: "Sector 18, Noida, UP 201301", stores: ["Reliance Trends", "Decathlon", "Woodland", "Campus"] },
  { cityName: "Mumbai", mall: "Phoenix Marketcity", address: "LBS Marg, Kurla West, Mumbai, MH 400070", stores: ["Zudio", "Nike", "Puma", "Bata", "Nykaa Luxe", "Decathlon"] },
  { cityName: "Mumbai", mall: "Inorbit Mall Malad", address: "Link Rd, Malad West, Mumbai, MH 400064", stores: ["Reliance Trends", "Campus", "Mamaearth", "Bata"] },
  { cityName: "Bengaluru", mall: "Forum South Bengaluru", address: "Kanakapura Rd, Bengaluru 560062", stores: ["Zudio", "Decathlon", "Puma", "Nike", "Bata"] },
  { cityName: "Bengaluru", mall: "Phoenix Marketcity Whitefield", address: "Whitefield Main Rd, Bengaluru 560048", stores: ["Reliance Trends", "Nykaa Luxe", "Campus", "Woodland"] },
  { cityName: "Hyderabad", mall: "Sarath City Capital Mall", address: "Gachibowli Rd, Hyderabad 500084", stores: ["Zudio", "Decathlon", "Nike", "Bata", "Puma"] },
  { cityName: "Chennai", mall: "Express Avenue", address: "Club House Rd, Chennai, TN 600002", stores: ["Reliance Trends", "Nike", "Puma", "Bata", "Nykaa Luxe"] },
  { cityName: "Kolkata", mall: "South City Mall", address: "Prince Anwar Shah Rd, Kolkata 700068", stores: ["Zudio", "Decathlon", "Bata", "Puma"] },
  { cityName: "Pune", mall: "Phoenix Marketcity Viman Nagar", address: "Viman Nagar, Pune, MH 411014", stores: ["Zudio", "Nike", "Decathlon", "Bata", "Nykaa Luxe"] },
  { cityName: "Ahmedabad", mall: "Nexus Ahmedabad One", address: "Vastrapur, Ahmedabad, GJ 380054", stores: ["Reliance Trends", "Puma", "Bata", "Decathlon"] },
  { cityName: "Jaipur", mall: "World Trade Park", address: "JLN Marg, Jaipur, RJ 302017", stores: ["Zudio", "Nike", "Bata", "Reliance Trends"] },
  { cityName: "Lucknow", mall: "Lulu Mall Lucknow", address: "Amar Shaheed Path, Lucknow 226030", stores: ["Decathlon", "Zudio", "Nykaa Luxe", "Bata"] },
  { cityName: "Kochi", mall: "Lulu International Mall", address: "Edappally, Kochi, KL 682024", stores: ["Decathlon", "Nike", "Puma", "Bata", "Reliance Trends"] },
  { cityName: "Chandigarh", mall: "Elante Mall", address: "Industrial Area, Chandigarh 160002", stores: ["Zudio", "Nike", "Puma", "Decathlon", "Nykaa Luxe"] },
];

async function seed() {
  console.log("🌱 Starting Unite Mart database seed...");

  // 1. Seed Cities
  const cityMap = new Map<string, number>();
  for (const c of CITIES) {
    const res = await pool.query(
      `INSERT INTO cities (name, slug, state, lat, lng, is_featured)
       VALUES ($1, $2, $3, $4, $5, $6)
       ON CONFLICT (slug) DO UPDATE SET name=EXCLUDED.name, state=EXCLUDED.state, lat=EXCLUDED.lat, lng=EXCLUDED.lng
       RETURNING id, slug, name`,
      [c.name, c.slug, c.state, c.lat, c.lng, c.isFeatured]
    );
    cityMap.set(c.slug, res.rows[0].id);
  }
  console.log(`✓ Seeded ${cityMap.size} cities`);

  // 2. Seed Brands
  const brandMap = new Map<string, number>();
  for (const b of INDIAN_BRANDS) {
    const slug = b.toLowerCase().replace(/[^a-z0-9]+/g, "-");
    const res = await pool.query(
      `INSERT INTO brands (name, slug, logo_url)
       VALUES ($1, $2, $3)
       ON CONFLICT (slug) DO UPDATE SET name=EXCLUDED.name
       RETURNING id, name`,
      [b, slug, `/brand/brands/${slug}.svg`]
    );
    brandMap.set(b, res.rows[0].id);
  }
  console.log(`✓ Seeded ${brandMap.size} brands`);

  // 3. Seed Departments, Categories & Subcategories
  const deptMap = new Map<string, number>();
  const catMap = new Map<string, number>();
  const subcatMap = new Map<string, number[]>(); // categorySlug -> subcategory ids

  for (let i = 0; i < DEPARTMENTS.length; i++) {
    const d = DEPARTMENTS[i];
    const deptRes = await pool.query(
      `INSERT INTO departments (name, slug, description, image_url, sort_order)
       VALUES ($1, $2, $3, $4, $5)
       ON CONFLICT (slug) DO UPDATE SET name=EXCLUDED.name, description=EXCLUDED.description
       RETURNING id, slug`,
      [d.name, d.slug, d.description, `/brand/dept-${d.slug}.jpg`, i]
    );
    const deptId = deptRes.rows[0].id;
    deptMap.set(d.slug, deptId);

    for (let j = 0; j < d.categories.length; j++) {
      const c = d.categories[j];
      const catRes = await pool.query(
        `INSERT INTO categories (name, slug, department_id, description, sort_order)
         VALUES ($1, $2, $3, $4, $5)
         ON CONFLICT (slug) DO UPDATE SET name=EXCLUDED.name, department_id=EXCLUDED.department_id
         RETURNING id, slug`,
        [c.name, c.slug, deptId, `Shop ${c.name} in ${d.name}`, j]
      );
      const catId = catRes.rows[0].id;
      const catKey = `${d.slug}:${c.slug}`;
      catMap.set(catKey, catId);

      // Seed Subcategories
      const subcatIds: number[] = [];
      for (let k = 0; k < c.subcategories.length; k++) {
        const sc = c.subcategories[k];
        const subcatRes = await pool.query(
          `INSERT INTO subcategories (name, slug, category_id, sort_order)
           VALUES ($1, $2, $3, $4)
           ON CONFLICT (slug) DO UPDATE SET name=EXCLUDED.name, category_id=EXCLUDED.category_id
           RETURNING id`,
          [sc.name, sc.slug, catId, k]
        );
        subcatIds.push(subcatRes.rows[0].id);
      }
      subcatMap.set(catKey, subcatIds);
    }
  }
  console.log(`✓ Seeded 5 departments, ${catMap.size} categories and subcategories`);

  // 4. Seed Malls and Stores with Fitting Rooms
  const storeList: { id: number; name: string; cityId: number }[] = [];
  for (const item of MALLS_AND_STORES) {
    const citySlug = item.cityName.toLowerCase().replace(/[^a-z0-9]+/g, "-");
    const cityId = cityMap.get(citySlug);
    if (!cityId) continue;

    const mallSlug = item.mall.toLowerCase().replace(/[^a-z0-9]+/g, "-");
    const mallRes = await pool.query(
      `INSERT INTO malls (name, slug, city_id, address, lat, lng)
       VALUES ($1, $2, $3, $4, $5, $6)
       ON CONFLICT (slug) DO UPDATE SET name=EXCLUDED.name
       RETURNING id`,
      [item.mall, `${mallSlug}-${citySlug}`, cityId, item.address, CITIES.find(c => c.name === item.cityName)?.lat || 22.72, CITIES.find(c => c.name === item.cityName)?.lng || 75.86]
    );
    const mallId = mallRes.rows[0].id;

    for (const sName of item.stores) {
      const fullStoreName = `${sName}, ${item.mall} ${item.cityName}`;
      const storeSlug = fullStoreName.toLowerCase().replace(/[^a-z0-9]+/g, "-");
      const storeRes = await pool.query(
        `INSERT INTO stores (name, slug, city_id, mall_id, address, lat, lng, phone, is_active)
         VALUES ($1, $2, $3, $4, $5, $6, $7, '+91 98765 00000', true)
         ON CONFLICT (slug) DO UPDATE SET name=EXCLUDED.name
         RETURNING id, name, city_id`,
        [
          fullStoreName,
          storeSlug,
          cityId,
          mallId,
          item.address,
          CITIES.find(c => c.name === item.cityName)?.lat || 22.72,
          CITIES.find(c => c.name === item.cityName)?.lng || 75.86
        ]
      );
      const storeId = storeRes.rows[0].id;
      storeList.push({ id: storeId, name: fullStoreName, cityId });

      // Seed 4 fitting rooms per store
      for (let r = 1; r <= 4; r++) {
        await pool.query(
          `INSERT INTO fitting_rooms (store_id, number, is_active, max_items)
           VALUES ($1, $2, true, 6)
           ON CONFLICT (store_id, number) DO NOTHING`,
          [storeId, `Room ${r}`]
        );
      }
    }
  }
  console.log(`✓ Seeded ${storeList.length} stores with fitting rooms`);

  // 5. Generate 2,500+ rich products programmatically (500 per department)
  console.log("🚀 Generating 2,500+ robust synthetic products...");
  let totalSeeded = 0;

  for (const d of DEPARTMENTS) {
    const deptId = deptMap.get(d.slug)!;
    const catKeys = Array.from(catMap.keys()).filter(k => k.startsWith(`${d.slug}:`));

    // Generates 500 products for this department
    for (let pIdx = 1; pIdx <= 500; pIdx++) {
      const catKey = catKeys[pIdx % catKeys.length];
      const catId = catMap.get(catKey)!;
      const subcats = subcatMap.get(catKey) || [];
      const subcatId = subcats.length > 0 ? subcats[pIdx % subcats.length] : null;

      // Select brand deterministically
      const brandName = INDIAN_BRANDS[pIdx % INDIAN_BRANDS.length];
      const brandId = brandMap.get(brandName)!;

      // Build product details based on department
      let name = "";
      let specs: Record<string, string> = {};
      let basePrice = 499;
      let sellingPrice = 399;
      let reviewQuote = "";
      let categoryName = catKey.split(":")[1];

      if (d.slug === "shoes") {
        const styles = ["Air Flex", "Retro Court", "Velocity Pro", "Hush Comfort", "All-Terrain Suede", "Trail Blazer", "Smash Lite"];
        const style = styles[pIdx % styles.length];
        name = `${brandName} ${style} ${pIdx}`;
        basePrice = 1499 + (pIdx % 30) * 150;
        sellingPrice = Math.floor(basePrice * (0.5 + (pIdx % 10) * 0.04));
        specs = {
          cushioning: pIdx % 2 === 0 ? "SoftFoam+ Dual Density" : "Classic Cupsole EVA",
          fit: pIdx % 3 === 0 ? "Oversized / Wide Fit" : "Regular / True to size",
          material: pIdx % 4 === 0 ? "Eco-synthetic Leather" : "Genuine Full-grain Leather",
          bestFor: pIdx % 2 === 0 ? "Daily casual, walking, dates" : "Morning runs & active training",
          soleType: pIdx % 3 === 0 ? "Rubber sole with deep tread" : "EVA lightweight outsole"
        };
        reviewQuote = "Excellent cushioning for Indian streets, fit is perfect!";
      } else if (d.slug === "clothes") {
        const items = ["Mandarin Linen Shirt", "Waffle Knit Tee", "Classic Polo", "Stretch Slim Chinos", "Avaasa Anarkali Suit", "Sherwani Brocade Kurta", "Drop-Shoulder Hoodie"];
        const item = items[pIdx % items.length];
        name = `${brandName} Premium ${item} ${pIdx}`;
        basePrice = 799 + (pIdx % 20) * 100;
        sellingPrice = Math.floor(basePrice * (0.6 + (pIdx % 5) * 0.05));
        specs = {
          fabric: pIdx % 2 === 0 ? "100% Breathable Cotton" : "Linen Viscose Blend",
          fit: pIdx % 3 === 0 ? "Relaxed Fit" : "Smart Slim Fit",
          colors: pIdx % 2 === 0 ? "Indigo Blue, Pastel Mint" : "Khaki, Pure White",
          bestFor: pIdx % 2 === 0 ? "Festive gatherings, dinner dates" : "Office wear & daily comfort",
          washCare: "Machine wash cold with similar colors"
        };
        reviewQuote = "Fabric feels soft and doesn't shrink after wash. Highly recommended!";
      } else if (d.slug === "sports-accessories") {
        const items = ["English Willow Cricket Bat", "Rubber Hex Dumbbell Set", "Eco-Friendly TPE Yoga Mat", "Heavy Duty Badminton Racket", "Official Size-5 Football", "Outdoor Rucksack Backpack"];
        const item = items[pIdx % items.length];
        name = `${brandName} Athlete ${item} ${pIdx}`;
        basePrice = 999 + (pIdx % 40) * 200;
        sellingPrice = Math.floor(basePrice * (0.7 + (pIdx % 6) * 0.03));
        specs = {
          material: pIdx % 2 === 0 ? "Carbon Fiber & Alloy" : "High-density Eco Rubber",
          weight: pIdx % 3 === 0 ? "Lightweight & balanced" : "Heavy-duty sturdy weight",
          bestFor: pIdx % 2 === 0 ? "Home workout and daily fitness" : "Club level and professional tournaments",
          warranty: "1 Year Manufacturer Warranty"
        };
        reviewQuote = "Professional grade build. Solid grip and robust design.";
      } else if (d.slug === "fashion") {
        const items = ["SKINRX Glow Vitamin C Serum", "Ayurvedic Tea Tree Face Wash", "Matte Chronograph Watch", "Leather Bifold Slim Wallet", "Polarized Aviator Sunglasses", "Canvas Laptop Messenger Bag"];
        const item = items[pIdx % items.length];
        name = `${brandName} Elite ${item} ${pIdx}`;
        basePrice = 499 + (pIdx % 15) * 100;
        sellingPrice = Math.floor(basePrice * (0.8 + (pIdx % 4) * 0.02));
        specs = {
          skinType: pIdx % 2 === 0 ? "All skin types, non-comedogenic" : "Sensitive, oily & combination",
          keyActive: pIdx % 3 === 0 ? "Vitamin C + Hyaluronic Acid" : "Pure Tea Tree Oil & Neem",
          bestFor: pIdx % 2 === 0 ? "Daily morning routine & dark spot repair" : "Office styling and executive gifting",
          movement: "Japanese Quartz / Dual Time Dial"
        };
        reviewQuote = "Saves my skin from city pollution. Immediate cooling effect!";
      } else { // grocery
        const items = ["Assam Golden Chai Tea 1kg", "Unpolished Arhar Toor Dal 1kg", "Organic Premium Basmati Rice 5kg", "Pure Cow Ghee 1L", "NutriChoice Multigrain Biscuits 1kg", "Aroma-locked Spice Masala Combo"];
        const item = items[pIdx % items.length];
        name = `${brandName} Organic ${item} ${pIdx}`;
        basePrice = 199 + (pIdx % 10) * 50;
        sellingPrice = Math.floor(basePrice * (0.85 + (pIdx % 3) * 0.02));
        specs = {
          weight: pIdx % 2 === 0 ? "1 kg" : "5 kg",
          packaging: "Aroma-locked fresh zipper pouch",
          bestFor: "Daily fresh kitchen cooking, clean health",
          shelfLife: "9 Months from packaging",
          origin: "Seeded from premium organic farms in India"
        };
        reviewQuote = "Naturally fresh! Cooks beautifully and smells amazing.";
      }

      const discount = Math.max(0, Math.round(((basePrice - sellingPrice) / basePrice) * 100));
      const rating = 4.0 + (pIdx % 10) * 0.1;
      const reviews = 50 + (pIdx % 150) * 15;
      const prodSlug = `${name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${pIdx}`;
      const sku = `${brandName.substring(0,3).toUpperCase()}-${categoryName.substring(0,3).toUpperCase()}-${pIdx}-${100 + pIdx}`;

      // Insert product
      const prodRes = await pool.query(
        `INSERT INTO products (name, slug, description, department_id, category_id, subcategory_id, brand_id, base_price, selling_price, discount, rating, review_count, is_active, tags)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, true, $13)
         ON CONFLICT (slug) DO UPDATE SET selling_price=EXCLUDED.selling_price, discount=EXCLUDED.discount, rating=EXCLUDED.rating, review_count=EXCLUDED.review_count
         RETURNING id`,
        [name, prodSlug, `${name} - ${specs.bestFor}. Premium Indian retail product.`, deptId, catId, subcatId, brandId, basePrice, sellingPrice, discount, rating, reviews, JSON.stringify(specs)]
      );
      const productId = prodRes.rows[0].id;

      // Seed 3 product images per product (B3)
      for (let imgIdx = 1; imgIdx <= 3; imgIdx++) {
        await pool.query(
          `INSERT INTO product_images (product_id, url, alt, sort_order, is_primary)
           VALUES ($1, $2, $3, $4, $5)
           ON CONFLICT DO NOTHING`,
          [
            productId,
            `/images/products/${prodSlug}-${imgIdx}.jpg`,
            `${name} View ${imgIdx}`,
            imgIdx - 1,
            imgIdx === 1
          ]
        );
      }

      // Seed attributes (specs)
      for (const [key, val] of Object.entries(specs)) {
        await pool.query(
          `INSERT INTO product_attributes (product_id, name, value)
           VALUES ($1, $2, $3)
           ON CONFLICT DO NOTHING`,
          [productId, key, val]
        );
      }

      // Seed default variant
      const varRes = await pool.query(
        `INSERT INTO variants (product_id, sku, name, price, compare_at_price, is_default, attributes)
         VALUES ($1, $2, $3, $4, $5, true, $6)
         ON CONFLICT (sku) DO UPDATE SET price=EXCLUDED.price, compare_at_price=EXCLUDED.compare_at_price
         RETURNING id`,
        [productId, sku, `${name} - Standard`, sellingPrice, basePrice, JSON.stringify(specs)]
      );
      const variantId = varRes.rows[0].id;

      // Seed stock in 8 representative stores (to keep seeder extremely fast and optimized while fully functional!)
      const targetStores = storeList.slice(pIdx % 10, (pIdx % 10) + 8);
      for (const st of targetStores) {
        await pool.query(
          `INSERT INTO inventory (variant_id, store_id, quantity, updated_at)
           VALUES ($1, $2, 25, NOW())
           ON CONFLICT (variant_id, store_id) DO UPDATE SET quantity = 25`,
          [variantId, st.id]
        );
      }

      totalSeeded++;
      if (totalSeeded % 500 === 0) {
        console.log(`✓ Seeded ${totalSeeded} products...`);
      }
    }
  }

  // 6. Seed Coupons
  const coupons = [
    { code: "UNITE10", kind: "percent", value: 10, minOrder: 999, maxDiscount: 300 },
    { code: "UNITE15", kind: "percent", value: 15, minOrder: 1999, maxDiscount: 600 },
    { code: "FREESHIP", kind: "free_ship", value: 49, minOrder: 0, maxDiscount: 49 },
  ];
  for (const c of coupons) {
    await pool.query(
      `INSERT INTO coupons (code, kind, value, min_order, max_discount, is_active)
       VALUES ($1, $2, $3, $4, $5, true)
       ON CONFLICT (code) DO UPDATE SET value=EXCLUDED.value, min_order=EXCLUDED.min_order`,
      [c.code, c.kind, c.value, c.minOrder, c.maxDiscount]
    );
  }
  console.log(`✓ Seeded total ${totalSeeded} catalog products with variants and inventory across stores`);
  console.log("🎉 Unite Mart seeding finished successfully!");
}

seed()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error("Seed error:", err);
    process.exit(1);
  });
