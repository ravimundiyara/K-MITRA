require('dotenv').config();
const express = require("express");
const fs = require("fs");
const cors = require("cors");
const axios = require("axios");
const { OpenAI } = require('openai');
const mysql = require('mysql2/promise');

const app = express();

app.use(cors());
app.use(express.json({ limit: '10mb' }));

// Initialize MySQL Database Connection
const db = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  port: process.env.DB_PORT,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

// Initialize Database - Creates database if it doesn't exist first
async function initDatabase() {
  try {
    // First create database if it doesn't exist (connect without specifying database first)
    const tempConnection = await mysql.createConnection({
      host: process.env.DB_HOST,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      port: process.env.DB_PORT,
    });
    
    await tempConnection.execute(`CREATE DATABASE IF NOT EXISTS ${process.env.DB_NAME} CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;`);
    console.log(`✅ Database '${process.env.DB_NAME}' verified/created successfully`);
    await tempConnection.end();

    // Now connect to the actual database
    const connection = await db.getConnection();
    console.log('✅ MySQL Database Connected Successfully');
    
    // Create Users Table
    try {
      await connection.execute(`
        CREATE TABLE IF NOT EXISTS users (
          id INT AUTO_INCREMENT PRIMARY KEY,
          name VARCHAR(255) NOT NULL,
          email VARCHAR(255) UNIQUE NOT NULL,
          phone VARCHAR(20),
          password VARCHAR(255) NOT NULL,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
      `);
      console.log('✅ Users table created/verified');
    } catch (e) { console.error('❌ Users table failed:', e.message); }

    // Create Products Table
    try {
      await connection.execute(`
        CREATE TABLE IF NOT EXISTS products (
          id INT AUTO_INCREMENT PRIMARY KEY,
          name VARCHAR(255) NOT NULL,
          description TEXT,
          price DECIMAL(10,2) NOT NULL,
          category VARCHAR(100),
          image TEXT,
          stock INT DEFAULT 0,
          seller_id INT,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
      `);
      console.log('✅ Products table created/verified');
    } catch (e) { console.error('❌ Products table failed:', e.message); }

    // Create Cart Table
    try {
      await connection.execute(`
        CREATE TABLE IF NOT EXISTS cart (
          id INT AUTO_INCREMENT PRIMARY KEY,
          user_id INT NOT NULL,
          product_id INT NOT NULL,
          quantity INT DEFAULT 1,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
          FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
          UNIQUE KEY unique_user_product (user_id, product_id)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
      `);
      console.log('✅ Cart table created/verified');
    } catch (e) { console.error('❌ Cart table failed:', e.message); }

    // Create Orders Table
    try {
      await connection.execute(`
        CREATE TABLE IF NOT EXISTS orders (
          id INT AUTO_INCREMENT PRIMARY KEY,
          user_id INT NOT NULL,
          total DECIMAL(10,2) NOT NULL,
          status VARCHAR(50) DEFAULT 'pending',
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (user_id) REFERENCES users(id)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
      `);
      console.log('✅ Orders table created/verified');
    } catch (e) { console.error('❌ Orders table failed:', e.message); }

    console.log('\n✅ Database initialization completed!');
    connection.release();
  } catch (error) {
    console.error('❌ FATAL: Database Connection Failed!');
    console.error('Error Message:', error.message);
    console.error('\n⚠️  PLEASE CHECK:');
    console.error('1. Is MySQL Server running on your system?');
    console.error('2. Are DB credentials correct in .env file?');
    console.error('3. Is MySQL running on port 3306?');
    console.error('4. Does MySQL user have proper permissions?');
    process.exit(1); // Exit process on database failure
  }
}

initDatabase();

// Initialize OpenAI
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

// ==================== WEATHER API (Open-Meteo) ====================
app.get("/api/weather", async (req, res) => {
  try {
    const { lat = 28.6139, lon = 77.2090 } = req.query;
    
    const response = await axios.get(`https://api.open-meteo.com/v1/forecast`, {
      params: {
        latitude: lat,
        longitude: lon,
        current: 'temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m',
        daily: 'weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum',
        timezone: 'Asia/Kolkata',
        forecast_days: 7
      }
    });

    res.json(response.data);
  } catch (error) {
    res.status(500).json({ error: 'Weather service unavailable' });
  }
});

// ==================== MANDI PRICES API (data.gov.in) ====================
app.get("/api/mandi-prices", async (req, res) => {
  try {
    const response = await axios.get(`https://api.data.gov.in/resource/9ef84268-d588-465a-a308-a864a43d0070`, {
      params: {
        'api-key': process.env.DATA_GOV_API_KEY || '579b464db66ec23bdd000001cdd394e44b8456f7f380643024526b44',
        format: 'json',
        limit: 100,
        offset: 0
      }
    });

    res.json(response.data.records);
  } catch (error) {
    res.status(500).json({ error: 'Mandi price service unavailable' });
  }
});

// ==================== CROP ANALYZER AI ====================
app.post("/api/analyze-crop", async (req, res) => {
  try {
    const { image, language = 'en' } = req.body;

    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "user",
          content: [
            { type: "text", text: `Analyze this crop image. Identify disease, pest, or health issue. Respond in ${language}. Provide:
1. Disease/Problem Name
2. Confidence Level
3. Symptoms observed
4. Treatment recommendations
5. Prevention measures
Format as JSON only.` },
            {
              type: "image_url",
              image_url: {
                url: image
              }
            }
          ]
        }
      ],
      max_tokens: 1000
    });

    res.json(JSON.parse(response.choices[0].message.content));
  } catch (error) {
    res.status(500).json({ error: 'Analysis failed', details: error.message });
  }
});

// ==================== AI CHATBOT ====================
app.post("/api/chat", async (req, res) => {
  try {
    const { message, language = 'en' } = req.body;

    const systemPrompt = `You are K-Mitra AI, an agricultural expert for Indian farmers. 
    Answer in ${language} language. Be simple, practical, helpful.
    Help with farming questions, crop diseases, weather advice, government schemes, market prices.
    Always give practical actionable advice suitable for Indian farmers.`;

    const response = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: message }
      ],
      max_tokens: 800
    });

    res.json({ reply: response.choices[0].message.content });
  } catch (error) {
    res.status(500).json({ error: 'Chat service unavailable' });
  }
});

// ==================== AUTH APIs ====================
app.post("/api/auth/signup", async (req, res) => {
  try {
    const { name, email, phone, password } = req.body;
    
    const [result] = await db.execute(
      `INSERT INTO users (name, email, phone, password) VALUES (?, ?, ?, ?)`,
      [name, email, phone, password]
    );
    
    res.json({ 
      id: result.insertId, 
      name, 
      email, 
      phone,
      message: 'Signup successful'
    });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({ error: 'Email already exists' });
    }
    res.status(500).json({ error: 'Signup failed', details: error.message });
  }
});

app.post("/api/auth/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    
    const [rows] = await db.execute(
      `SELECT id, name, email, phone FROM users WHERE email = ? AND password = ?`,
      [email, password]
    );
    
    if (rows.length === 0) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    
    res.json(rows[0]);
  } catch (error) {
    res.status(500).json({ error: 'Login failed', details: error.message });
  }
});

// ==================== ORDERS API ====================
app.post("/api/orders", async (req, res) => {
  try {
    const { user_id, total, items } = req.body;
    
    const [result] = await db.execute(
      `INSERT INTO orders (user_id, total, status) VALUES (?, ?, 'pending')`,
      [user_id, total]
    );
    
    // Also add cart items to cart table
    for (const item of items) {
      await db.execute(
        `INSERT INTO cart (user_id, product_id, quantity) VALUES (?, ?, ?)`,
        [user_id, item.id, item.qty]
      );
    }
    
    res.json({ 
      id: result.insertId, 
      message: 'Order saved successfully' 
    });
  } catch (error) {
    res.status(500).json({ error: 'Order failed', details: error.message });
  }
});

// ==================== PRODUCTS / MARKETPLACE ====================
app.get("/api/products", async (req, res) => {
  try {
    const [products] = await db.execute(`SELECT * FROM products`);
    res.json(products);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch products' });
  }
});

app.post("/api/products", async (req, res) => {
  try {
    const { name, description, price, category, image, stock, seller_id } = req.body;
    
    const [result] = await db.execute(
      `INSERT INTO products (name, description, price, category, image, stock, seller_id) 
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [name, description, price, category, image, stock, seller_id]
    );
    
    res.json({ id: result.insertId, ...req.body });
  } catch (error) {
    res.status(500).json({ error: 'Failed to add product' });
  }
});

// ==================== CART MANAGEMENT ====================
app.post("/api/cart/add", async (req, res) => {
  try {
    const { user_id, product_id, quantity = 1 } = req.body;
    
    await db.execute(
      `INSERT INTO cart (user_id, product_id, quantity) VALUES (?, ?, ?)
       ON DUPLICATE KEY UPDATE quantity = quantity + ?`,
      [user_id, product_id, quantity, quantity]
    );
    
    res.json({ message: 'Product added to cart successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to add to cart', details: error.message });
  }
});

app.get("/api/cart/:userId", async (req, res) => {
  try {
    const userId = req.params.userId;
    
    const [cartItems] = await db.execute(`
      SELECT c.id, c.quantity, p.* 
      FROM cart c 
      JOIN products p ON c.product_id = p.id 
      WHERE c.user_id = ?`,
      [userId]
    );
    
    res.json(cartItems);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch cart' });
  }
});

app.delete("/api/cart/:cartId", async (req, res) => {
  try {
    const cartId = req.params.cartId;
    
    await db.execute(`DELETE FROM cart WHERE id = ?`, [cartId]);
    
    res.json({ message: 'Item removed from cart' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to remove item' });
  }
});

app.put("/api/cart/:cartId", async (req, res) => {
  try {
    const cartId = req.params.cartId;
    const { quantity } = req.body;
    
    await db.execute(`UPDATE cart SET quantity = ? WHERE id = ?`, [quantity, cartId]);
    
    res.json({ message: 'Cart quantity updated' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update cart' });
  }
});

// ==================== SELLER DASHBOARD ====================
app.get("/api/seller/dashboard/:sellerId", async (req, res) => {
  try {
    const sellerId = req.params.sellerId;
    
    const [rows] = await db.execute(
      `SELECT COUNT(*) as totalProducts, SUM(stock) as totalStock FROM products WHERE seller_id = ?`, 
      [sellerId]
    );
    
    const stats = rows[0];
    
    res.json({
      totalProducts: stats.totalProducts,
      totalStock: stats.totalStock || 0,
      weeklyRevenue: 24750,
      ordersThisWeek: 47,
      topProducts: [
        { name: 'Hybrid Wheat Seeds', sales: 124, revenue: 31000 },
        { name: 'Urea Fertilizer', sales: 89, revenue: 28480 },
        { name: 'Neem Oil', sales: 76, revenue: 22800 }
      ]
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch dashboard data' });
  }
});

const FILE = "./data.json";

function readData() {
  return JSON.parse(fs.readFileSync(FILE));
}

function writeData(data) {
  fs.writeFileSync(FILE, JSON.stringify(data, null, 2));
}

app.get("/api/learning", (req, res) => {
  const data = readData();
  res.json(data.learning);
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`✅ K-Mitra Backend running on port ${PORT}`));