const fs = require('fs');
const API = 'https://miraya-by-garima.onrender.com';
const SITE = 'https://mirayabygarima.com';

const esc = (v) => {
  const s = String(v ?? '').replace(/\r?\n+/g, ' ').trim();
  return /[",]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};
const num = (v) => parseInt(String(v ?? '0').replace(/[^\d]/g, ''), 10) || 0;
const slugify = (t) => String(t || '').toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

(async () => {
  const products = await (await fetch(`${API}/api/products`)).json();
  if (!Array.isArray(products)) throw new Error('Unexpected API response');

  // Try to map category_id -> slug
  const catMap = {};
  try {
    const cats = await (await fetch(`${API}/api/categories`)).json();
    if (Array.isArray(cats)) cats.forEach(c => { catMap[c.id] = c.slug || slugify(c.name); });
  } catch (_) {}
  console.log('Category map found:', Object.keys(catMap).length ? catMap : 'NONE (using "all")');

  const header = ['id','title','description','availability','condition','price','sale_price','link','image_link','additional_image_link','brand'];
  const rows = [header.join(',')];

  for (const p of products) {
    const price = num(p.price);
    const mrp = num(p.mrp_price);
    const hasSale = mrp > price && price > 0;
    const listPrice = hasSale ? mrp : price;
    const sizeStock = p.size_stock && typeof p.size_stock === 'object'
      ? Object.values(p.size_stock).reduce((a, b) => a + (Number(b) || 0), 0) : 0;
    const inStock = (Number(p.stock) || 0) > 0 || sizeStock > 0;
    const cat = catMap[p.category_id] || 'all';
    const imgs = Array.isArray(p.images) ? p.images.filter(Boolean) : [];
    const main = p.image_url || imgs[0] || '';
    const extra = imgs.filter(i => i !== main).slice(0, 10).join(',');

    rows.push([
      p.id,
      p.name,
      (p.description || p.name || '').slice(0, 9000),
      inStock ? 'in stock' : 'out of stock',
      'new',
      `${listPrice}.00 INR`,
      hasSale ? `${price}.00 INR` : '',
      `${SITE}/product/${cat}/${p.id}`,
      main,
      extra,
      'Miraya by Garima'
    ].map(esc).join(','));
  }

  fs.writeFileSync('meta_catalog.csv', rows.join('\n') + '\n', 'utf8');
  console.log(`Wrote meta_catalog.csv with ${products.length} products`);
})().catch(e => { console.error('FAILED:', e.message); process.exit(1); });
