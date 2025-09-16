# OPIUM ARCHIVE - Setup Instructions

## Prerequisites

1. **Node.js** (version 14 or higher)
2. **MySQL** (version 8.0 or higher)

## Installation Steps

### 1. Install Dependencies
```bash
npm install
```

### 2. Setup MySQL Database

#### Create Database
```sql
CREATE DATABASE opium_archive;
```

#### Create User (Optional - for security)
```sql
CREATE USER 'opium_user'@'localhost' IDENTIFIED BY 'your_password';
GRANT ALL PRIVILEGES ON opium_archive.* TO 'opium_user'@'localhost';
FLUSH PRIVILEGES;
```

### 3. Configure Database Connection

Edit `server.js` and update the database configuration:

```javascript
const dbConfig = {
    host: 'localhost',
    user: 'root', // or 'opium_user' if you created a specific user
    password: 'your_mysql_password', // Change this to your MySQL password
    database: 'opium_archive'
};
```

### 4. Configure Email Service

**IMPORTANT**: You need to set up Gmail App Password for email functionality.

1. **Enable 2-Factor Authentication** on your Gmail account
2. **Generate App Password**:
   - Go to Google Account settings
   - Security → 2-Step Verification → App passwords
   - Generate a new app password for "Mail"
3. **Update Email Configuration** in `server.js`:

```javascript
const emailTransporter = nodemailer.createTransporter({
    service: 'gmail',
    auth: {
        user: 'thanush.manchikanti@gmail.com', // Your Gmail
        pass: 'your_16_character_app_password' // Use the generated app password
    }
});
```

### 5. Start the Server

```bash
npm start
```

Or for development with auto-restart:
```bash
npm run dev
```

### 6. Access the Website

Open your browser and go to: `http://localhost:3000`

## Features

### Authentication
- **Sign Up**: Create new account with username, email, and password
- **Sign In**: Login with email and password
- **Protected Routes**: All pages require authentication
- **JWT Tokens**: Secure authentication with 24-hour token expiration

### Database Schema
The server automatically creates two tables:

**Users Table:**
- `id` (Primary Key)
- `username` (Unique)
- `email` (Unique)
- `password` (Hashed with bcrypt)
- `created_at` (Timestamp)

**Orders Table:**
- `id` (Primary Key)
- `user_id` (Foreign Key)
- `order_number` (Unique)
- `total_amount` (Decimal)
- `shipping_address` (Text)
- `payment_info` (JSON)
- `items` (JSON)
- `status` (Varchar)
- `created_at` (Timestamp)

### Security Features
- Password hashing with bcrypt
- JWT token authentication
- Protected API endpoints
- SQL injection prevention with prepared statements

## API Endpoints

- `POST /api/register` - User registration
- `POST /api/login` - User login
- `GET /api/verify` - Verify authentication token
- `POST /api/logout` - User logout
- `POST /api/process-order` - Process payment and create order

## Troubleshooting

### Database Connection Issues
1. Ensure MySQL is running
2. Check database credentials in `server.js`
3. Verify database exists: `SHOW DATABASES;`

### Port Issues
If port 3000 is in use, change the PORT in `server.js`:
```javascript
const PORT = process.env.PORT || 3001; // Change to different port
```

### Authentication Issues
1. Clear browser localStorage
2. Check JWT secret key in server
3. Verify token expiration

### Email Issues
1. Ensure Gmail App Password is correctly set
2. Check 2-Factor Authentication is enabled
3. Verify email configuration in server.js
4. Check console logs for email sending errors

## File Structure
```
opium-archive/
├── css/                 # Separated CSS files
├── pictures/           # Product images
├── index.html          # Main website (protected)
├── cart.html           # Shopping cart (protected)
├── login.html          # Login page
├── register.html       # Registration page
├── server.js           # Backend server
├── package.json        # Dependencies
└── setup.md           # This file
```

## Development

To modify the website:
1. Edit HTML/CSS files as needed
2. Restart server with `npm run dev`
3. Changes to static files don't require restart

## Production Deployment

For production:
1. Set environment variables
2. Use PM2 or similar process manager
3. Configure reverse proxy (nginx)
4. Use HTTPS
5. Set secure database credentials
