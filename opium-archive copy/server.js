const express = require('express');
const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const nodemailer = require('nodemailer');
const path = require('path');
const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());
app.use(express.static('.'));

// Database connection
const dbConfig = {
    host: 'localhost',
    user: 'root',
    password: '', // Change this to your MySQL password
    database: 'opium_archive'
};

let db;

// Email configuration
const emailTransporter = nodemailer.createTransporter({
    service: 'gmail',
    auth: {
        user: 'thanush.manchikanti@gmail.com', // Your Gmail
        pass: 'byrq lhwr gweh aquq' // You'll need to set up an App Password
    }
});

async function connectDB() {
    try {
        db = await mysql.createConnection(dbConfig);
        console.log('Connected to MySQL database');
        
        // Create users table if it doesn't exist
        await db.execute(`
            CREATE TABLE IF NOT EXISTS users (
                id INT AUTO_INCREMENT PRIMARY KEY,
                username VARCHAR(50) UNIQUE NOT NULL,
                email VARCHAR(100) UNIQUE NOT NULL,
                password VARCHAR(255) NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);
        
        // Create orders table if it doesn't exist
        await db.execute(`
            CREATE TABLE IF NOT EXISTS orders (
                id INT AUTO_INCREMENT PRIMARY KEY,
                user_id INT NOT NULL,
                order_number VARCHAR(20) UNIQUE NOT NULL,
                total_amount DECIMAL(10,2) NOT NULL,
                shipping_address TEXT NOT NULL,
                payment_info JSON NOT NULL,
                items JSON NOT NULL,
                status VARCHAR(20) DEFAULT 'pending',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (user_id) REFERENCES users(id)
            )
        `);
        console.log('Database tables ready');
    } catch (error) {
        console.error('Database connection failed:', error);
        process.exit(1);
    }
}

// Auth middleware
function authenticateToken(req, res, next) {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
        return res.status(401).json({ message: 'Access token required' });
    }

    jwt.verify(token, 'opium_secret_key', (err, user) => {
        if (err) {
            return res.status(403).json({ message: 'Invalid token' });
        }
        req.user = user;
        next();
    });
}

// Routes
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'login.html'));
});

app.get('/login', (req, res) => {
    res.sendFile(path.join(__dirname, 'login.html'));
});

app.get('/register', (req, res) => {
    res.sendFile(path.join(__dirname, 'register.html'));
});

// Protected routes - require authentication
app.get('/index.html', authenticateToken, (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

app.get('/cart.html', authenticateToken, (req, res) => {
    res.sendFile(path.join(__dirname, 'cart.html'));
});

// API Routes
app.post('/api/register', async (req, res) => {
    try {
        const { username, email, password } = req.body;

        // Check if user already exists
        const [existingUsers] = await db.execute(
            'SELECT id FROM users WHERE email = ? OR username = ?',
            [email, username]
        );

        if (existingUsers.length > 0) {
            return res.status(400).json({ message: 'User already exists' });
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Insert new user
        await db.execute(
            'INSERT INTO users (username, email, password) VALUES (?, ?, ?)',
            [username, email, hashedPassword]
        );

        res.status(201).json({ message: 'User registered successfully' });
    } catch (error) {
        console.error('Registration error:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
});

app.post('/api/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        // Find user by email
        const [users] = await db.execute(
            'SELECT * FROM users WHERE email = ?',
            [email]
        );

        if (users.length === 0) {
            return res.status(401).json({ message: 'Invalid credentials' });
        }

        const user = users[0];

        // Verify password
        const isValidPassword = await bcrypt.compare(password, user.password);
        if (!isValidPassword) {
            return res.status(401).json({ message: 'Invalid credentials' });
        }

        // Generate JWT token
        const token = jwt.sign(
            { userId: user.id, email: user.email, username: user.username },
            'opium_secret_key',
            { expiresIn: '24h' }
        );

        res.json({
            message: 'Login successful',
            token,
            user: {
                id: user.id,
                username: user.username,
                email: user.email
            }
        });
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
});

// Verify token endpoint
app.get('/api/verify', authenticateToken, (req, res) => {
    res.json({ valid: true, user: req.user });
});

// Logout endpoint
app.post('/api/logout', (req, res) => {
    res.json({ message: 'Logged out successfully' });
});

// Process order endpoint
app.post('/api/process-order', authenticateToken, async (req, res) => {
    try {
        const orderData = req.body;
        const userId = req.user.userId;
        
        // Generate order number
        const orderNumber = 'OP' + Date.now().toString().slice(-8);
        
        // Calculate totals
        const subtotal = orderData.items.reduce((sum, item) => {
            const price = parseFloat(item.price.replace('$', ''));
            return sum + (price * item.quantity);
        }, 0);
        
        const afterDiscount = subtotal - orderData.discountAmount;
        const tax = afterDiscount * 0.08;
        const total = afterDiscount + tax;
        
        // Prepare shipping address
        const shippingAddress = `${orderData.firstName} ${orderData.lastName}\n${orderData.address}\n${orderData.city}, ${orderData.state} ${orderData.zipCode}\n${orderData.country}`;
        
        // Prepare payment info (masked for security)
        const paymentInfo = {
            cardNumber: '**** **** **** ' + orderData.cardNumber.slice(-4),
            expiryDate: orderData.expiryDate,
            cardName: orderData.cardName
        };
        
        // Save order to database
        await db.execute(
            'INSERT INTO orders (user_id, order_number, total_amount, shipping_address, payment_info, items) VALUES (?, ?, ?, ?, ?, ?)',
            [
                userId,
                orderNumber,
                total,
                shippingAddress,
                JSON.stringify(paymentInfo),
                JSON.stringify(orderData.items)
            ]
        );
        
        // Get user email
        const [users] = await db.execute('SELECT email, username FROM users WHERE id = ?', [userId]);
        const userEmail = users[0].email;
        const username = users[0].username;
        
        // Send confirmation email to customer
        await sendOrderConfirmationEmail(userEmail, username, orderNumber, orderData, total);
        
        // Send order notification to admin
        await sendAdminOrderNotification(orderNumber, orderData, total, shippingAddress, userEmail);
        
        res.json({
            message: 'Order processed successfully',
            orderNumber: orderNumber,
            total: total.toFixed(2)
        });
        
    } catch (error) {
        console.error('Order processing error:', error);
        res.status(500).json({ message: 'Order processing failed' });
    }
});

// Email functions
async function sendOrderConfirmationEmail(userEmail, username, orderNumber, orderData, total) {
    const orderItems = orderData.items.map(item => 
        `- ${item.title} (Size: ${item.size}, Qty: ${item.quantity}) - ${item.price}`
    ).join('\n');
    
    const emailContent = `
Dear ${username},

Thank you for your order with OPIUM ARCHIVE!

ORDER NUMBER: ${orderNumber}

ORDER DETAILS:
${orderItems}

${orderData.promoApplied ? `DISCOUNT (50%): -$${orderData.discountAmount.toFixed(2)}` : ''}
SUBTOTAL: $${orderData.items.reduce((sum, item) => {
    const price = parseFloat(item.price.replace('$', ''));
    return sum + (price * item.quantity);
}, 0).toFixed(2)}
TAX: $${(total * 0.08 / 1.08).toFixed(2)}
TOTAL: $${total.toFixed(2)}

SHIPPING ADDRESS:
${orderData.firstName} ${orderData.lastName}
${orderData.address}
${orderData.city}, ${orderData.state} ${orderData.zipCode}
${orderData.country}

Your order is being processed and will be shipped within 3-5 business days.

BLACK ON BLACK.
OPIUM ARCHIVE
    `;
    
    try {
        await emailTransporter.sendMail({
            from: 'thanush.manchikanti@gmail.com',
            to: userEmail,
            subject: `Order Confirmation - ${orderNumber} - OPIUM ARCHIVE`,
            text: emailContent
        });
        console.log('Order confirmation email sent to:', userEmail);
    } catch (error) {
        console.error('Failed to send confirmation email:', error);
    }
}

async function sendAdminOrderNotification(orderNumber, orderData, total, shippingAddress, userEmail) {
    const orderItems = orderData.items.map(item => 
        `- ${item.title} (Size: ${item.size}, Qty: ${item.quantity}) - ${item.price}`
    ).join('\n');
    
    const emailContent = `
NEW ORDER RECEIVED - OPIUM ARCHIVE

ORDER NUMBER: ${orderNumber}

CUSTOMER EMAIL: ${userEmail}

ORDER DETAILS:
${orderItems}

${orderData.promoApplied ? `DISCOUNT (50%): -$${orderData.discountAmount.toFixed(2)}` : ''}
SUBTOTAL: $${orderData.items.reduce((sum, item) => {
    const price = parseFloat(item.price.replace('$', ''));
    return sum + (price * item.quantity);
}, 0).toFixed(2)}
TAX: $${(total * 0.08 / 1.08).toFixed(2)}
TOTAL: $${total.toFixed(2)}

SHIPPING ADDRESS:
${shippingAddress}

PAYMENT INFO:
Card: ${orderData.cardNumber ? '**** **** **** ' + orderData.cardNumber.slice(-4) : 'N/A'}
Expiry: ${orderData.expiryDate}
Name: ${orderData.cardName}

Please process and ship this order ASAP.

OPIUM ARCHIVE SYSTEM
    `;
    
    try {
        await emailTransporter.sendMail({
            from: 'thanush.manchikanti@gmail.com',
            to: 'thanush.manchikanti@gmail.com',
            subject: `NEW ORDER - ${orderNumber} - OPIUM ARCHIVE`,
            text: emailContent
        });
        console.log('Admin notification email sent');
    } catch (error) {
        console.error('Failed to send admin notification:', error);
    }
}

// Start server
async function startServer() {
    await connectDB();
    app.listen(PORT, () => {
        console.log(`Server running on http://localhost:${PORT}`);
        console.log('Make sure MySQL is running and create the database:');
        console.log('CREATE DATABASE opium_archive;');
    });
}

startServer().catch(console.error);
