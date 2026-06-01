import mysql from 'mysql2/promise';

const pool = mysql.createPool({
  host: process.env.DATABASE_URL?.split('@')[1]?.split('/')[0] || 'localhost',
  user: process.env.DATABASE_URL?.split('://')[1]?.split(':')[0] || 'root',
  password: process.env.DATABASE_URL?.split(':')[2]?.split('@')[0] || '',
  database: process.env.DATABASE_URL?.split('/').pop() || 'raghu_verse',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

const products = [
  { name: 'iPhone 15 Pro', description: 'Latest Apple flagship with A17 Pro chip', price: 999.99, category: 'Phones', rating: 4.8, imageUrl: 'https://d2xsxph8kpxj0f.cloudfront.net/310519663709109008/UuNN4o4ecmA9bRiYwLnBya/iphone-15-pro.png', specifications: '{"Screen": "6.1 OLED", "Storage": "256GB", "Camera": "48MP"}' },
  { name: 'Samsung Galaxy S24', description: 'Premium Android phone with AI features', price: 899.99, category: 'Phones', rating: 4.7, imageUrl: 'https://d2xsxph8kpxj0f.cloudfront.net/310519663709109008/UuNN4o4ecmA9bRiYwLnBya/samsung-s24.png', specifications: '{"Screen": "6.2 AMOLED", "Storage": "256GB", "Camera": "50MP"}' },
  { name: 'Google Pixel 8', description: 'Google flagship with advanced AI camera', price: 799.99, category: 'Phones', rating: 4.6, imageUrl: 'https://d2xsxph8kpxj0f.cloudfront.net/310519663709109008/UuNN4o4ecmA9bRiYwLnBya/pixel-8.png', specifications: '{"Screen": "6.3 OLED", "Storage": "128GB", "Camera": "50MP"}' },
  { name: 'OnePlus 12', description: 'Fast charging flagship killer', price: 699.99, category: 'Phones', rating: 4.5, imageUrl: 'https://d2xsxph8kpxj0f.cloudfront.net/310519663709109008/UuNN4o4ecmA9bRiYwLnBya/oneplus-12.png', specifications: '{"Screen": "6.7 AMOLED", "Storage": "256GB", "Camera": "50MP"}' },
  { name: 'Xiaomi 14', description: 'Value flagship with Leica camera', price: 599.99, category: 'Phones', rating: 4.4, imageUrl: 'https://d2xsxph8kpxj0f.cloudfront.net/310519663709109008/UuNN4o4ecmA9bRiYwLnBya/xiaomi-14.png', specifications: '{"Screen": "6.36 AMOLED", "Storage": "256GB", "Camera": "50MP"}' },
  { name: 'MacBook Pro 16', description: 'Powerful laptop with M3 Max chip', price: 2499.99, category: 'Laptops', rating: 4.9, imageUrl: 'https://d2xsxph8kpxj0f.cloudfront.net/310519663709109008/UuNN4o4ecmA9bRiYwLnBya/macbook-pro-16.png', specifications: '{"Processor": "M3 Max", "RAM": "36GB", "Storage": "512GB SSD"}' },
  { name: 'Dell XPS 15', description: 'Premium Windows laptop with RTX 4070', price: 1899.99, category: 'Laptops', rating: 4.7, imageUrl: 'https://d2xsxph8kpxj0f.cloudfront.net/310519663709109008/UuNN4o4ecmA9bRiYwLnBya/dell-xps-15.png', specifications: '{"Processor": "Intel i9", "RAM": "32GB", "Storage": "1TB SSD"}' },
  { name: 'ThinkPad X1', description: 'Business laptop with legendary keyboard', price: 1299.99, category: 'Laptops', rating: 4.6, imageUrl: 'https://d2xsxph8kpxj0f.cloudfront.net/310519663709109008/UuNN4o4ecmA9bRiYwLnBya/thinkpad-x1.png', specifications: '{"Processor": "Intel i7", "RAM": "16GB", "Storage": "512GB SSD"}' },
  { name: 'ASUS ROG Gaming', description: 'High-performance gaming laptop', price: 1799.99, category: 'Laptops', rating: 4.8, imageUrl: 'https://d2xsxph8kpxj0f.cloudfront.net/310519663709109008/UuNN4o4ecmA9bRiYwLnBya/asus-rog.png', specifications: '{"Processor": "Intel i9", "RAM": "32GB", "Storage": "1TB SSD", "GPU": "RTX 4090"}' },
  { name: 'HP Pavilion 15', description: 'Budget-friendly laptop', price: 599.99, category: 'Laptops', rating: 4.2, imageUrl: 'https://d2xsxph8kpxj0f.cloudfront.net/310519663709109008/UuNN4o4ecmA9bRiYwLnBya/hp-pavilion.png', specifications: '{"Processor": "AMD Ryzen 5", "RAM": "8GB", "Storage": "256GB SSD"}' },
  { name: 'LG OLED 65"', description: '4K OLED TV with stunning picture', price: 1999.99, category: 'TVs', rating: 4.9, imageUrl: 'https://d2xsxph8kpxj0f.cloudfront.net/310519663709109008/UuNN4o4ecmA9bRiYwLnBya/lg-oled-65.png', specifications: '{"Size": "65 inch", "Resolution": "4K OLED", "RefreshRate": "120Hz"}' },
  { name: 'Samsung QN90D', description: 'Quantum Dot LED TV', price: 1499.99, category: 'TVs', rating: 4.7, imageUrl: 'https://d2xsxph8kpxj0f.cloudfront.net/310519663709109008/UuNN4o4ecmA9bRiYwLnBya/samsung-qn90d.png', specifications: '{"Size": "55 inch", "Resolution": "4K QLED", "RefreshRate": "120Hz"}' },
  { name: 'Sony X95L', description: 'Premium Mini-LED TV', price: 1799.99, category: 'TVs', rating: 4.8, imageUrl: 'https://d2xsxph8kpxj0f.cloudfront.net/310519663709109008/UuNN4o4ecmA9bRiYwLnBya/sony-x95l.png', specifications: '{"Size": "65 inch", "Resolution": "4K Mini-LED", "RefreshRate": "120Hz"}' },
  { name: 'TCL 6-Series', description: 'Budget 4K TV with great value', price: 699.99, category: 'TVs', rating: 4.3, imageUrl: 'https://d2xsxph8kpxj0f.cloudfront.net/310519663709109008/UuNN4o4ecmA9bRiYwLnBya/tcl-6series.png', specifications: '{"Size": "55 inch", "Resolution": "4K LED", "RefreshRate": "60Hz"}' },
  { name: 'Hisense U8H', description: 'Mini-LED gaming TV', price: 999.99, category: 'TVs', rating: 4.5, imageUrl: 'https://d2xsxph8kpxj0f.cloudfront.net/310519663709109008/UuNN4o4ecmA9bRiYwLnBya/hisense-u8h.png', specifications: '{"Size": "65 inch", "Resolution": "4K Mini-LED", "RefreshRate": "120Hz"}' },
  { name: 'Sony WH-1000XM5', description: 'Premium noise-cancelling headphones', price: 399.99, category: 'Audio', rating: 4.9, imageUrl: 'https://d2xsxph8kpxj0f.cloudfront.net/310519663709109008/UuNN4o4ecmA9bRiYwLnBya/sony-wh1000xm5.png', specifications: '{"Type": "Over-ear", "Battery": "30 hours", "NoiseCancel": "ANC"}' },
  { name: 'Bose QuietComfort 45', description: 'Comfortable noise-cancelling headphones', price: 379.99, category: 'Audio', rating: 4.7, imageUrl: 'https://d2xsxph8kpxj0f.cloudfront.net/310519663709109008/UuNN4o4ecmA9bRiYwLnBya/bose-qc45.png', specifications: '{"Type": "Over-ear", "Battery": "24 hours", "NoiseCancel": "ANC"}' },
  { name: 'Apple AirPods Pro', description: 'Premium wireless earbuds', price: 249.99, category: 'Audio', rating: 4.8, imageUrl: 'https://d2xsxph8kpxj0f.cloudfront.net/310519663709109008/UuNN4o4ecmA9bRiYwLnBya/airpods-pro.png', specifications: '{"Type": "True Wireless", "Battery": "6 hours", "NoiseCancel": "ANC"}' },
  { name: 'JBL Flip 6', description: 'Portable Bluetooth speaker', price: 129.99, category: 'Audio', rating: 4.4, imageUrl: 'https://d2xsxph8kpxj0f.cloudfront.net/310519663709109008/UuNN4o4ecmA9bRiYwLnBya/jbl-flip6.png', specifications: '{"Type": "Portable", "Battery": "12 hours", "Waterproof": "IPX7"}' },
  { name: 'Marshall Stanmore III', description: 'Premium home speaker', price: 299.99, category: 'Audio', rating: 4.6, imageUrl: 'https://d2xsxph8kpxj0f.cloudfront.net/310519663709109008/UuNN4o4ecmA9bRiYwLnBya/marshall-stanmore.png', specifications: '{"Type": "Home Speaker", "Power": "80W", "Connectivity": "Bluetooth, WiFi"}' },
  { name: 'iPad Pro 12.9"', description: 'Powerful tablet with M2 chip', price: 1099.99, category: 'Tablets', rating: 4.8, imageUrl: 'https://d2xsxph8kpxj0f.cloudfront.net/310519663709109008/UuNN4o4ecmA9bRiYwLnBya/ipad-pro-129.png', specifications: '{"Screen": "12.9 inch", "Processor": "M2", "Storage": "256GB"}' },
  { name: 'Samsung Galaxy Tab S9', description: 'Premium Android tablet', price: 799.99, category: 'Tablets', rating: 4.7, imageUrl: 'https://d2xsxph8kpxj0f.cloudfront.net/310519663709109008/UuNN4o4ecmA9bRiYwLnBya/galaxy-tab-s9.png', specifications: '{"Screen": "11 inch", "Processor": "Snapdragon 8 Gen 2", "Storage": "256GB"}' },
  { name: 'Microsoft Surface Pro 9', description: '2-in-1 tablet laptop', price: 999.99, category: 'Tablets', rating: 4.6, imageUrl: 'https://d2xsxph8kpxj0f.cloudfront.net/310519663709109008/UuNN4o4ecmA9bRiYwLnBya/surface-pro-9.png', specifications: '{"Screen": "13 inch", "Processor": "Intel i7", "Storage": "512GB"}' },
  { name: 'iPad Air', description: 'Balanced tablet experience', price: 599.99, category: 'Tablets', rating: 4.5, imageUrl: 'https://d2xsxph8kpxj0f.cloudfront.net/310519663709109008/UuNN4o4ecmA9bRiYwLnBya/ipad-air.png', specifications: '{"Screen": "10.9 inch", "Processor": "M1", "Storage": "256GB"}' },
  { name: 'Apple Watch Series 9', description: 'Premium smartwatch', price: 399.99, category: 'Accessories', rating: 4.7, imageUrl: 'https://d2xsxph8kpxj0f.cloudfront.net/310519663709109008/UuNN4o4ecmA9bRiYwLnBya/apple-watch-9.png', specifications: '{"Display": "OLED", "Battery": "18 hours", "Health": "ECG, Blood Oxygen"}' },
  { name: 'Samsung Galaxy Watch 6', description: 'Android smartwatch', price: 299.99, category: 'Accessories', rating: 4.6, imageUrl: 'https://d2xsxph8kpxj0f.cloudfront.net/310519663709109008/UuNN4o4ecmA9bRiYwLnBya/galaxy-watch-6.png', specifications: '{"Display": "AMOLED", "Battery": "40 hours", "Health": "Heart Rate, Sleep"}' },
  { name: 'Anker PowerBank 737', description: 'High-capacity power bank', price: 79.99, category: 'Accessories', rating: 4.5, imageUrl: 'https://d2xsxph8kpxj0f.cloudfront.net/310519663709109008/UuNN4o4ecmA9bRiYwLnBya/anker-powerbank.png', specifications: '{"Capacity": "24000mAh", "Output": "140W", "Ports": "3 USB-C"}' },
  { name: 'Belkin USB-C Hub', description: 'Multi-port USB hub', price: 49.99, category: 'Accessories', rating: 4.4, imageUrl: 'https://d2xsxph8kpxj0f.cloudfront.net/310519663709109008/UuNN4o4ecmA9bRiYwLnBya/belkin-hub.png', specifications: '{"Ports": "7 ports", "DataSpeed": "USB 3.1", "Power": "100W"}' },
  { name: 'Canon EOS R6', description: 'Professional mirrorless camera', price: 2499.99, category: 'Cameras', rating: 4.8, imageUrl: 'https://d2xsxph8kpxj0f.cloudfront.net/310519663709109008/UuNN4o4ecmA9bRiYwLnBya/canon-eos-r6.png', specifications: '{"Sensor": "Full Frame", "Megapixels": "20MP", "Video": "8K"}' },
  { name: 'Sony A7IV', description: 'Full-frame mirrorless camera', price: 1998.00, category: 'Cameras', rating: 4.7, imageUrl: 'https://d2xsxph8kpxj0f.cloudfront.net/310519663709109008/UuNN4o4ecmA9bRiYwLnBya/sony-a7iv.png', specifications: '{"Sensor": "Full Frame", "Megapixels": "61MP", "Video": "4K"}' },
  { name: 'GoPro Hero 12', description: 'Action camera', price: 499.99, category: 'Cameras', rating: 4.6, imageUrl: 'https://d2xsxph8kpxj0f.cloudfront.net/310519663709109008/UuNN4o4ecmA9bRiYwLnBya/gopro-hero-12.png', specifications: '{"Sensor": "1/1.9 inch", "Megapixels": "27MP", "Video": "5.3K"}' },
  { name: 'Fujifilm X-T5', description: 'Retro-styled mirrorless camera', price: 1699.99, category: 'Cameras', rating: 4.7, imageUrl: 'https://d2xsxph8kpxj0f.cloudfront.net/310519663709109008/UuNN4o4ecmA9bRiYwLnBya/fujifilm-xt5.png', specifications: '{"Sensor": "APS-C", "Megapixels": "40MP", "Video": "4K"}' },
];

async function seedProducts() {
  const connection = await pool.getConnection();
  try {
    console.log('Starting to seed products...');
    
    for (const product of products) {
      await connection.execute(
        'INSERT INTO products (name, description, price, category, rating, imageUrl, specifications) VALUES (?, ?, ?, ?, ?, ?, ?)',
        [product.name, product.description, product.price, product.category, product.rating, product.imageUrl, product.specifications]
      );
    }
    
    console.log(`Successfully seeded ${products.length} products!`);
  } catch (error) {
    console.error('Error seeding products:', error);
  } finally {
    await connection.release();
    await pool.end();
  }
}

seedProducts();
