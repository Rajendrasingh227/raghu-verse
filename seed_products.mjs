import mysql from 'mysql2/promise';

const products = [
  {
    name: 'iPhone 15 Pro Max',
    category: 'Phones',
    price: '1299.99',
    description: 'Latest flagship smartphone with advanced camera system and A17 Pro chip',
    image: 'https://d2xsxph8kpxj0f.cloudfront.net/310519663709109008/UuNN4o4ecmA9bRiYwLnBya/iphone-15-pro-khStWyYJWXWPpaHfrALj7R.webp',
    specs: JSON.stringify({ Screen: '6.7 OLED', Storage: '256GB', RAM: '8GB', Camera: '48MP' }),
    rating: 5
  },
  {
    name: 'MacBook Pro 16"',
    category: 'Laptops',
    price: '2499.99',
    description: 'Powerful laptop for professionals with M3 Max chip',
    image: 'https://d2xsxph8kpxj0f.cloudfront.net/310519663709109008/UuNN4o4ecmA9bRiYwLnBya/macbook-pro-16-9onsrkS9DX6fwzJPkWfmmi.webp',
    specs: JSON.stringify({ Processor: 'M3 Max', RAM: '36GB', Storage: '1TB SSD' }),
    rating: 5
  },
  {
    name: 'Samsung 65" 4K Smart TV',
    category: 'TVs',
    price: '1199.99',
    description: 'Crystal clear 4K resolution with HDR and smart features',
    image: 'https://d2xsxph8kpxj0f.cloudfront.net/310519663709109008/UuNN4o4ecmA9bRiYwLnBya/samsung-tv-65-ZiTkQiucrRxqqiWZTgrkyU.webp',
    specs: JSON.stringify({ Resolution: '4K', 'Refresh Rate': '120Hz', Smart: 'Yes' }),
    rating: 4
  },
  {
    name: 'Sony WH-1000XM5 Headphones',
    category: 'Audio',
    price: '399.99',
    description: 'Industry-leading noise cancellation with premium sound',
    image: 'https://d2xsxph8kpxj0f.cloudfront.net/310519663709109008/UuNN4o4ecmA9bRiYwLnBya/sony-headphones-V3RxXSktK3nPZm9bWi3h8t.webp',
    specs: JSON.stringify({ 'Noise Cancellation': 'Active', Battery: '8 hours' }),
    rating: 5
  },
  {
    name: 'iPad Air',
    category: 'Tablets',
    price: '599.99',
    description: 'Versatile tablet with M1 chip and stunning display',
    image: 'https://d2xsxph8kpxj0f.cloudfront.net/310519663709109008/UuNN4o4ecmA9bRiYwLnBya/ipad-air-PpZwzj7p69WWZmpugqXrzM.webp',
    specs: JSON.stringify({ Display: '10.9 Liquid Retina', Processor: 'M1' }),
    rating: 4
  }
];

async function seed() {
  let connection;
  try {
    connection = await mysql.createConnection({
      host: 'localhost',
      user: 'root',
      password: '',
      database: 'raghu_verse'
    });

    // Insert categories
    const categories = ['Phones', 'Laptops', 'TVs', 'Audio', 'Tablets', 'Accessories', 'Cameras'];
    for (const cat of categories) {
      await connection.execute(
        'INSERT IGNORE INTO categories (name) VALUES (?)',
        [cat]
      );
    }

    // Insert products
    for (const prod of products) {
      await connection.execute(
        'INSERT INTO products (name, category, price, description, specifications, rating, imageUrl) VALUES (?, ?, ?, ?, ?, ?, ?)',
        [prod.name, prod.category, prod.price, prod.description, prod.specs, prod.rating, prod.image]
      );
    }

    console.log('✅ Products seeded successfully!');
  } catch (error) {
    console.error('Error:', error.message);
  } finally {
    if (connection) await connection.end();
  }
}

seed();
