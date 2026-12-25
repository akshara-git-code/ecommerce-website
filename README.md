# 🛍️ ShopEase — Full-Stack E-Commerce Website
🌐 **Live Demo:** [View ShopEase](https://ecommerce-website-luip.onrender.com)
A full-stack e-commerce web application built with **HTML, CSS, JavaScript, Node.js and Express.js**.

ShopEase provides an online shopping experience with product browsing, search, filtering, shopping cart, wishlist, checkout and order management. It also includes an admin dashboard for managing products and monitoring customer orders.

---

## 📸 Project Screenshots

### 🏠 Homepage
![ShopEase Homepage](homepage.png)

### 🛒 Shopping Cart
![Shopping Cart](cart.png)

### 🔐 Admin Login
![Admin Login](admin-login.png)

### 📊 Admin Dashboard
![Admin Dashboard](admin-dashboard.png)

---

## ✨ Features

### 👤 Customer Features
- Browse available products
- Search products by name
- Filter products by category
- Sort products by price and name
- Add and remove products from cart
- Update product quantities
- Add and remove wishlist items
- Checkout with customer details
- Cash on Delivery and demo online payment options
- View order history

### 🛠️ Admin Features
- Admin login and logout
- Protected admin dashboard
- Add new products
- Edit existing products
- Delete products
- View customer orders
- View total products, orders and sales

---

## 💻 Technologies Used

| Technology | Purpose |
|---|---|
| HTML5 | Website structure |
| CSS3 | Styling and responsive design |
| JavaScript | Frontend functionality |
| Node.js | Backend runtime |
| Express.js | Server and API handling |
| Express Session | Session management |
| bcryptjs | Password hashing |
| JSON Files | Product and order storage |
| Browser Local Storage | Client-side data storage |

---

## 📂 Project Structure

```text
ecommerce-website/
│
├── admin-login.html
├── admin.html
├── admin.css
├── admin.js
│
├── index.html
├── style.css
├── script.js
│
├── server.js
├── products.json
├── orders.json
│
├── homepage.png
├── cart.png
├── admin-login.png
├── admin-dashboard.png
│
├── package.json
├── package-lock.json
├── .gitignore
└── README.md
```

---

## ⚙️ Installation & Setup

### 1. Clone the repository

```bash
git clone https://github.com/akshara-git-code/ecommerce-website.git
```

### 2. Navigate to the project directory

```bash
cd ecommerce-website
```

### 3. Install dependencies

```bash
npm install
cp .env.example .env
```
Open the .env file and replace the placeholder values with your own admin credentials and a strong session secret. Never upload your .env file to GitHub.

### 4. Start the server

```bash
node server.js
```

### 5. Open the application

Visit the local URL configured by the Express server in your browser.

---

## 🔐 Security & Payment Notes

- Admin authentication uses password hashing with bcryptjs.
- Express sessions are used for session management.
- Online payment functionality is a demonstration and does not represent a real payment gateway.
- Product and order data are stored in JSON files.

**Note:** This project is intended as a learning and portfolio application. Production deployment would require additional security hardening, persistent database storage and real payment gateway integration.

---

## 🚀 Future Improvements

- [ ] Integrate MongoDB or another production database
- [ ] Integrate a real payment gateway
- [ ] Add product reviews and ratings
- [ ] Improve authentication and authorization
- [ ] Deploy the application online
- [ ] Add automated testing

---

## 👩‍💻 Developer

**Akshara Erramshetti**


- GitHub: [@akshara-git-code](https://github.com/akshara-git-code)
- LinkedIn: [Connect with me](https://www.linkedin.com/in/akshara-erramshetti-171a8a355/)

---

⭐ If you like this project, consider giving it a star!

*Built with passion, curiosity and a commitment to continuous learning.*
