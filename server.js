
require("dotenv").config();

const express = require("express");
const session = require("express-session");
const bcrypt = require("bcryptjs");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;

const productsFile = path.join(__dirname, "products.json");
const ordersFile = path.join(__dirname, "orders.json");

if (!process.env.ADMIN_USERNAME || !process.env.ADMIN_PASSWORD || !process.env.SESSION_SECRET) {
    console.error("Missing ADMIN_USERNAME, ADMIN_PASSWORD or SESSION_SECRET in .env");
    process.exit(1);
}

const adminPasswordHash = bcrypt.hashSync(process.env.ADMIN_PASSWORD, 12);

app.use(express.json());

app.use(
    session({
        secret: process.env.SESSION_SECRET,
        resave: false,
        saveUninitialized: false,
        cookie: {
            httpOnly: true,
            sameSite: "lax",
            secure: false,
            maxAge: 1000 * 60 * 60 * 2
        }
    })
);

function readData(file) {
    try {
        return JSON.parse(fs.readFileSync(file, "utf8"));
    } catch (error) {
        console.error("Could not read:", file, error.message);
        return [];
    }
}

function writeData(file, data) {
    fs.writeFileSync(file, JSON.stringify(data, null, 2));
}

function requireAdmin(req, res, next) {
    if (req.session && req.session.isAdmin) {
        return next();
    }

    return res.status(401).json({ message: "Please log in as admin." });
}

// -------------------- PUBLIC STORE FILES --------------------

app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "index.html"));
});

app.get("/style.css", (req, res) => {
    res.sendFile(path.join(__dirname, "style.css"));
});

app.get("/script.js", (req, res) => {
    res.sendFile(path.join(__dirname, "script.js"));
});

// -------------------- ADMIN LOGIN --------------------

app.get("/admin", (req, res) => {
    res.redirect("/admin-login.html");
});

app.get("/admin-login.html", (req, res) => {
    if (req.session.isAdmin) {
        return res.redirect("/admin.html");
    }

    res.sendFile(path.join(__dirname, "admin-login.html"));
});

app.post("/api/admin/login", async (req, res) => {
    try {
        const { username, password } = req.body;

        if (
            username !== process.env.ADMIN_USERNAME ||
            typeof password !== "string" ||
            !(await bcrypt.compare(password, adminPasswordHash))
        ) {
            return res.status(401).json({ message: "Invalid username or password." });
        }

        req.session.regenerate((error) => {
            if (error) {
                return res.status(500).json({ message: "Could not start login session." });
            }

            req.session.isAdmin = true;

            req.session.save((saveError) => {
                if (saveError) {
                    return res.status(500).json({ message: "Could not save login session." });
                }

                res.json({ message: "Login successful." });
            });
        });
    } catch (error) {
        console.error("Login error:", error);
        res.status(500).json({ message: "Login failed." });
    }
});

app.get("/api/admin/check", (req, res) => {
    res.json({ isAdmin: Boolean(req.session.isAdmin) });
});

app.post("/api/admin/logout", requireAdmin, (req, res) => {
    req.session.destroy((error) => {
        if (error) {
            return res.status(500).json({ message: "Logout failed." });
        }

        res.clearCookie("connect.sid");
        res.json({ message: "Logged out successfully." });
    });
});

// Protect the dashboard page itself.
app.get("/admin.html", (req, res) => {
    if (!req.session.isAdmin) {
        return res.redirect("/admin-login.html");
    }

    res.sendFile(path.join(__dirname, "admin.html"));
});

// Dashboard assets
app.get("/admin.css", (req, res) => {
    res.sendFile(path.join(__dirname, "admin.css"));
});

app.get("/admin.js", (req, res) => {
    res.sendFile(path.join(__dirname, "admin.js"));
});

// -------------------- PRODUCTS API --------------------

// Public: customers can view products.
app.get("/api/products", (req, res) => {
    res.json(readData(productsFile));
});

// Admin only: add product.
app.post("/api/products", requireAdmin, (req, res) => {
    const { name, price, category, image } = req.body;

    if (
        !name ||
        !category ||
        !image ||
        !Number.isFinite(Number(price)) ||
        Number(price) <= 0
    ) {
        return res.status(400).json({ message: "Please provide valid product details." });
    }

    const products = readData(productsFile);

    const newProduct = {
        id: `p${Date.now()}`,
        name: String(name).trim(),
        price: Number(price),
        category: String(category).trim(),
        image: String(image).trim()
    };

    products.push(newProduct);
    writeData(productsFile, products);

    res.status(201).json(newProduct);
});

// Admin only: update product.
app.put("/api/products/:id", requireAdmin, (req, res) => {
    const products = readData(productsFile);
    const index = products.findIndex(
        product => String(product.id) === String(req.params.id)
    );

    if (index === -1) {
        return res.status(404).json({ message: "Product not found." });
    }

    const { name, price, category, image } = req.body;

    if (
        !name ||
        !category ||
        !image ||
        !Number.isFinite(Number(price)) ||
        Number(price) <= 0
    ) {
        return res.status(400).json({ message: "Please provide valid product details." });
    }

    products[index] = {
        ...products[index],
        name: String(name).trim(),
        price: Number(price),
        category: String(category).trim(),
        image: String(image).trim()
    };

    writeData(productsFile, products);
    res.json(products[index]);
});

// Admin only: delete product.
app.delete("/api/products/:id", requireAdmin, (req, res) => {
    const products = readData(productsFile);
    const updatedProducts = products.filter(
        product => String(product.id) !== String(req.params.id)
    );

    if (updatedProducts.length === products.length) {
        return res.status(404).json({ message: "Product not found." });
    }

    writeData(productsFile, updatedProducts);
    res.json({ message: "Product deleted successfully." });
});

// -------------------- ORDERS API --------------------

// Public: customer checkout.
app.post("/api/orders", (req, res) => {
    try {
        const body = req.body;
        const customer = body.customer || {
            name: body.customerName,
            email: body.customerEmail,
            phone: body.customerPhone,
            address: body.customerAddress
        };

        const paymentMethod = body.paymentMethod || "Cash on Delivery";
        const items = body.items;

        if (
            !customer.name ||
            !customer.email ||
            !customer.phone ||
            !customer.address ||
            !Array.isArray(items) ||
            items.length === 0
        ) {
            return res.status(400).json({ message: "Please provide complete order details." });
        }

        if (!["Cash on Delivery", "Demo Online Payment"].includes(paymentMethod)) {
            return res.status(400).json({ message: "Invalid payment method." });
        }

        const products = readData(productsFile);
        const orderItems = [];

        for (const item of items) {
            const productId = String(item.productId || item.id || "");
            const quantity = Number(item.quantity);

            if (!productId || !Number.isInteger(quantity) || quantity < 1) {
                return res.status(400).json({ message: "Invalid product or quantity." });
            }

            const product = products.find(
                p => String(p.id) === productId
            );

            if (!product) {
                return res.status(400).json({ message: "A product in your cart no longer exists." });
            }

            orderItems.push({
                productId: product.id,
                name: product.name,
                price: Number(product.price),
                image: product.image,
                quantity,
                subtotal: Number(product.price) * quantity
            });
        }

        const total = orderItems.reduce(
            (sum, item) => sum + item.subtotal,
            0
        );

        const orders = readData(ordersFile);

        const newOrder = {
            id: `order-${Date.now()}`,
            customer: {
                name: String(customer.name).trim(),
                email: String(customer.email).trim(),
                phone: String(customer.phone).trim(),
                address: String(customer.address).trim()
            },
            items: orderItems,
            total,
            paymentMethod,
            status: "Placed",
            createdAt: new Date().toISOString()
        };

        orders.push(newOrder);
        writeData(ordersFile, orders);

        res.status(201).json(newOrder);
    } catch (error) {
        console.error("Order error:", error);
        res.status(500).json({ message: "Could not place your order." });
    }
});

// Admin only: view all orders.
app.get("/api/orders", requireAdmin, (req, res) => {
    const orders = readData(ordersFile);

    orders.sort(
        (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
    );

    res.json(orders);
});

// -------------------- START SERVER --------------------

app.listen(PORT, () => {
    console.log(`ShopEase server running at http://localhost:${PORT}`);
    console.log("Storage: Local JSON files");
});
