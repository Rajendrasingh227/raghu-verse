import mysql from 'mysql2/promise';

const conn = await mysql.createConnection(process.env.DATABASE_URL);

// Create categories
const categories = ['Phones', 'Laptops', 'TVs', 'Audio', 'Tablets', 'Accessories', 'Cameras'];
const categoryIds = {};

for (const cat of categories) {
  const [existing] = await conn.execute('SELECT id FROM categories WHERE name = ?', [cat]);
  if (existing.length) {
    categoryIds[cat] = existing[0].id;
  } else {
    const slug = cat.toLowerCase().replace(/\s+/g, '-');
    const [result] = await conn.execute('INSERT INTO categories (name, slug) VALUES (?, ?)', [cat, slug]);
    categoryIds[cat] = result.insertId;
  }
}

const products = [
  {name: 'iPhone 15 Pro Max', desc: 'Latest flagship Apple smartphone', price: '1199', cat: 'Phones', specs: 'A17 Pro chip, 48MP camera', img: 'https://via.placeholder.com/400?text=iPhone+15', rating: 4.8, stock: 100},
  {name: 'Samsung Galaxy S24 Ultra', desc: 'Premium Android flagship', price: '1299', cat: 'Phones', specs: 'Snapdragon 8 Gen 3', img: 'https://via.placeholder.com/400?text=Galaxy+S24', rating: 4.7, stock: 100},
  {name: 'Google Pixel 8 Pro', desc: 'Google flagship with AI', price: '999', cat: 'Phones', specs: 'Google Tensor G3', img: 'https://via.placeholder.com/400?text=Pixel+8', rating: 4.6, stock: 100},
  {name: 'OnePlus 12', desc: 'Fast Android experience', price: '799', cat: 'Phones', specs: 'Snapdragon 8 Gen 3', img: 'https://via.placeholder.com/400?text=OnePlus+12', rating: 4.5, stock: 100},
  {name: 'iPhone 15', desc: 'Powerful Apple smartphone', price: '799', cat: 'Phones', specs: 'A16 Bionic, 48MP', img: 'https://via.placeholder.com/400?text=iPhone+15', rating: 4.7, stock: 100},
  {name: 'MacBook Pro 16 M3', desc: 'Professional laptop', price: '3499', cat: 'Laptops', specs: 'Apple M3 Max', img: 'https://via.placeholder.com/400?text=MacBook+Pro', rating: 4.9, stock: 100},
  {name: 'Dell XPS 15', desc: 'Premium Windows laptop', price: '1999', cat: 'Laptops', specs: 'Intel i9, RTX 4090', img: 'https://via.placeholder.com/400?text=Dell+XPS', rating: 4.8, stock: 100},
  {name: 'ASUS ROG Zephyrus G16', desc: 'Gaming laptop', price: '2499', cat: 'Laptops', specs: 'Intel i9, RTX 4090', img: 'https://via.placeholder.com/400?text=ASUS+ROG', rating: 4.7, stock: 100},
  {name: 'Lenovo ThinkPad X1', desc: 'Business ultrabook', price: '1499', cat: 'Laptops', specs: 'Intel i7, 16GB RAM', img: 'https://via.placeholder.com/400?text=ThinkPad', rating: 4.6, stock: 100},
  {name: 'HP Pavilion 15', desc: 'Affordable laptop', price: '599', cat: 'Laptops', specs: 'AMD Ryzen 5', img: 'https://via.placeholder.com/400?text=HP+Pavilion', rating: 4.3, stock: 100},
  {name: 'LG OLED 55"', desc: 'Premium OLED TV', price: '1499', cat: 'TVs', specs: '4K OLED, 120Hz', img: 'https://via.placeholder.com/400?text=LG+OLED', rating: 4.9, stock: 100},
  {name: 'Samsung QLED 65"', desc: 'QLED TV', price: '1299', cat: 'TVs', specs: '4K QLED, 144Hz', img: 'https://via.placeholder.com/400?text=Samsung+QLED', rating: 4.8, stock: 100},
  {name: 'Sony LED 75"', desc: 'Premium LED TV', price: '1799', cat: 'TVs', specs: '4K LED, 120Hz', img: 'https://via.placeholder.com/400?text=Sony+LED', rating: 4.7, stock: 100},
  {name: 'TCL 55" 6-Series', desc: 'Affordable 4K TV', price: '499', cat: 'TVs', specs: '4K LED', img: 'https://via.placeholder.com/400?text=TCL+TV', rating: 4.4, stock: 100},
  {name: 'Sony WH-1000XM5', desc: 'Premium headphones', price: '399', cat: 'Audio', specs: 'Noise canceling', img: 'https://via.placeholder.com/400?text=Sony+XM5', rating: 4.8, stock: 100},
  {name: 'Bose QuietComfort Ultra', desc: 'Comfort headphones', price: '429', cat: 'Audio', specs: 'Active noise canceling', img: 'https://via.placeholder.com/400?text=Bose+QC', rating: 4.7, stock: 100},
  {name: 'Apple AirPods Pro 2', desc: 'Apple earbuds', price: '249', cat: 'Audio', specs: 'Noise canceling', img: 'https://via.placeholder.com/400?text=AirPods+Pro', rating: 4.6, stock: 100},
  {name: 'Sennheiser Momentum 4', desc: 'Studio headphones', price: '399', cat: 'Audio', specs: '60hr battery', img: 'https://via.placeholder.com/400?text=Sennheiser', rating: 4.5, stock: 100},
  {name: 'iPad Pro 12.9 M2', desc: 'Professional tablet', price: '1099', cat: 'Tablets', specs: 'M2 chip', img: 'https://via.placeholder.com/400?text=iPad+Pro', rating: 4.8, stock: 100},
  {name: 'Samsung Galaxy Tab S9', desc: 'Android tablet', price: '1099', cat: 'Tablets', specs: 'Snapdragon 8 Gen 2', img: 'https://via.placeholder.com/400?text=Galaxy+Tab', rating: 4.7, stock: 100},
  {name: 'iPad Air 11"', desc: 'Mid-range tablet', price: '599', cat: 'Tablets', specs: 'M1 chip', img: 'https://via.placeholder.com/400?text=iPad+Air', rating: 4.6, stock: 100},
  {name: 'Apple Watch Series 9', desc: 'Premium smartwatch', price: '399', cat: 'Accessories', specs: 'AMOLED', img: 'https://via.placeholder.com/400?text=Apple+Watch', rating: 4.7, stock: 100},
  {name: 'Samsung Galaxy Watch 6', desc: 'Android smartwatch', price: '299', cat: 'Accessories', specs: 'AMOLED, Wear OS', img: 'https://via.placeholder.com/400?text=Galaxy+Watch', rating: 4.6, stock: 100},
  {name: 'AirPods Max', desc: 'Spatial audio headphones', price: '549', cat: 'Accessories', specs: 'Noise canceling', img: 'https://via.placeholder.com/400?text=AirPods+Max', rating: 4.5, stock: 100},
  {name: 'Anker PowerCore 26800', desc: 'Power bank', price: '49', cat: 'Accessories', specs: '26800mAh', img: 'https://via.placeholder.com/400?text=Anker+Power', rating: 4.4, stock: 100},
  {name: 'Canon EOS R5', desc: 'Professional camera', price: '3899', cat: 'Cameras', specs: '45MP, 8K', img: 'https://via.placeholder.com/400?text=Canon+R5', rating: 4.8, stock: 100},
  {name: 'Sony A7R V', desc: 'High resolution camera', price: '3998', cat: 'Cameras', specs: '61MP, 8K', img: 'https://via.placeholder.com/400?text=Sony+A7R', rating: 4.9, stock: 100},
  {name: 'Nikon Z9', desc: 'Professional flagship', price: '5499', cat: 'Cameras', specs: '45.7MP, 8K', img: 'https://via.placeholder.com/400?text=Nikon+Z9', rating: 4.8, stock: 100},
  {name: 'GoPro Hero 12', desc: 'Action camera', price: '399', cat: 'Cameras', specs: '5.3K video', img: 'https://via.placeholder.com/400?text=GoPro+Hero', rating: 4.5, stock: 100},
];

for (const p of products) {
  try {
    const specsJson = JSON.stringify({details: p.specs});
    await conn.execute(
      'INSERT INTO products (name, description, price, categoryId, specifications, imageUrl, rating, stock) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [p.name, p.desc, p.price, categoryIds[p.cat], specsJson, p.img, p.rating, p.stock]
    );
  } catch (e) {
    console.error('Error inserting', p.name, ':', e.message);
  }
}

console.log('✓ Inserted', products.length, 'products successfully!');
await conn.end();
