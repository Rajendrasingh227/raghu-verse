import mysql from 'mysql2/promise';

async function seed() {
  let connection;
  try {
    connection = await mysql.createConnection({
      host: 'localhost',
      user: 'root',
      password: '',
      database: 'raghu_verse'
    });

    const categories = ['Phones', 'Laptops', 'Accessories', 'TVs', 'Audio', 'Cameras'];
    for (const cat of categories) {
      await connection.execute(
        'INSERT IGNORE INTO categories (name) VALUES (?)',
        [cat]
      );
    }

    const products = [
      ['iPhone 15 Pro Max', 'Phones', '1299.99', 'Latest flagship smartphone', JSON.stringify({"Screen": "6.7 OLED", "Storage": "256GB"}), 5],
      ['MacBook Pro 16"', 'Laptops', '2499.99', 'Powerful laptop', JSON.stringify({"Processor": "M3 Max", "RAM": "36GB"}), 5],
      ['Samsung 65" 4K TV', 'TVs', '1199.99', 'Crystal clear 4K', JSON.stringify({"Resolution": "4K"}), 4],
      ['Sony WH-1000XM5', 'Audio', '399.99', 'Noise cancelling', JSON.stringify({"Noise Cancellation": "Active"}), 5],
      ['iPad Air', 'Phones', '599.99', 'Versatile tablet', JSON.stringify({"Display": "10.9 Liquid Retina"}), 4],
      ['Dell XPS 13', 'Laptops', '1299.99', 'Ultra-portable', JSON.stringify({"Processor": "Intel i7"}), 4],
      ['Canon EOS R5', 'Cameras', '3899.99', 'Professional camera', JSON.stringify({"Sensor": "45MP"}), 5],
      ['AirPods Pro', 'Audio', '249.99', 'Premium earbuds', JSON.stringify({"Battery": "6 hours"}), 5],
      ['Samsung Galaxy S24', 'Phones', '999.99', 'Flagship phone', JSON.stringify({"Camera": "50MP"}), 4],
      ['USB-C Hub', 'Accessories', '49.99', 'USB-C hub', JSON.stringify({"Ports": "Multiple"}), 4]
    ];

    for (const product of products) {
      await connection.execute(
        'INSERT INTO products (name, category, price, description, specifications, rating) VALUES (?, ?, ?, ?, ?, ?)',
        product
      );
    }
    console.log('✅ Products seeded!');
  } catch (error) {
    console.error('Error:', error.message);
  } finally {
    if (connection) await connection.end();
  }
}

seed();
