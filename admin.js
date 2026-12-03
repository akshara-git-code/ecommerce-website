
const productForm = document.getElementById("product-form");
const productsList = document.getElementById("admin-products");
const ordersList = document.getElementById("admin-orders");

const productName = document.getElementById("product-name");
const productPrice = document.getElementById("product-price");
const productCategory = document.getElementById("product-category");
const productImage = document.getElementById("product-image");

const saveButton = document.getElementById("save-product-btn");
const cancelButton = document.getElementById("cancel-edit-btn");

let editingProductId = null;

// -------------------- AUTHENTICATION --------------------

async function checkAdminLogin() {
    try {
        const response = await fetch("/api/admin/check");
        const result = await response.json();

        if (!response.ok || !result.isAdmin) {
            window.location.href = "/admin-login.html";
            return false;
        }

        return true;
    } catch (error) {
        alert("Could not verify admin login.");
        window.location.href = "/admin-login.html";
        return false;
    }
}

async function logoutAdmin() {
    try {
        const response = await fetch("/api/admin/logout", {
            method: "POST"
        });

        if (!response.ok) {
            throw new Error("Logout failed.");
        }

        window.location.href = "/admin-login.html";
    } catch (error) {
        alert(error.message);
    }
}

document.getElementById("logout-btn").addEventListener("click", logoutAdmin);

// -------------------- PRODUCTS --------------------

async function loadProducts() {
    try {
        const response = await fetch("/api/products");

        if (!response.ok) {
            throw new Error("Could not load products.");
        }

        const products = await response.json();

        document.getElementById("total-products").textContent = products.length;

        displayProducts(products);
    } catch (error) {
        productsList.textContent = error.message;
    }
}

function displayProducts(products) {
    productsList.innerHTML = "";

    if (products.length === 0) {
        productsList.textContent = "No products available.";
        return;
    }

    products.forEach(product => {
        const card = document.createElement("div");
        card.className = "product-card";

        const image = document.createElement("img");
        image.src = product.image;
        image.alt = product.name;

        const info = document.createElement("div");
        info.className = "product-info";

        const name = document.createElement("h3");
        name.textContent = product.name;

        const price = document.createElement("p");
        price.textContent = `Price: ₹${product.price}`;

        const category = document.createElement("p");
        category.textContent = `Category: ${product.category}`;

        info.append(name, price, category);

        const editButton = document.createElement("button");
        editButton.className = "edit-btn";
        editButton.textContent = "Edit";
        editButton.addEventListener("click", () => editProduct(product.id));

        const deleteButton = document.createElement("button");
        deleteButton.className = "delete-btn";
        deleteButton.textContent = "Delete";
        deleteButton.addEventListener("click", () => deleteProduct(product.id));

        card.append(image, info, editButton, deleteButton);
        productsList.appendChild(card);
    });
}

// -------------------- ADD / UPDATE PRODUCT --------------------

productForm.addEventListener("submit", async event => {
    event.preventDefault();

    const product = {
        name: productName.value.trim(),
        price: Number(productPrice.value),
        category: productCategory.value.trim(),
        image: productImage.value.trim()
    };

    if (
        !product.name ||
        !product.category ||
        !product.image ||
        !Number.isFinite(product.price) ||
        product.price <= 0
    ) {
        alert("Please enter valid product details.");
        return;
    }

    const isEditing = editingProductId !== null;

    const url = isEditing
        ? `/api/products/${encodeURIComponent(editingProductId)}`
        : "/api/products";

    try {
        saveButton.disabled = true;

        const response = await fetch(url, {
            method: isEditing ? "PUT" : "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(product)
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Could not save product.");
        }

        alert(isEditing ? "Product updated!" : "Product added!");

        resetProductForm();
        await loadProducts();
    } catch (error) {
        alert(error.message);
    } finally {
        saveButton.disabled = false;
    }
});

// -------------------- EDIT PRODUCT --------------------

async function editProduct(id) {
    try {
        const response = await fetch("/api/products");

        if (!response.ok) {
            throw new Error("Could not load products.");
        }

        const products = await response.json();

        const product = products.find(
            item => String(item.id) === String(id)
        );

        if (!product) {
            alert("Product not found.");
            return;
        }

        editingProductId = product.id;

        productName.value = product.name;
        productPrice.value = product.price;
        productCategory.value = product.category;
        productImage.value = product.image;

        saveButton.textContent = "Update Product";
        document.getElementById("form-heading").textContent = "Edit Product";
        cancelButton.hidden = false;

        productForm.scrollIntoView({
            behavior: "smooth",
            block: "center"
        });
    } catch (error) {
        alert(error.message);
    }
}

// -------------------- DELETE PRODUCT --------------------

async function deleteProduct(id) {
    const confirmed = confirm("Are you sure you want to delete this product?");

    if (!confirmed) return;

    try {
        const response = await fetch(
            `/api/products/${encodeURIComponent(id)}`,
            { method: "DELETE" }
        );

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Could not delete product.");
        }

        alert("Product deleted successfully!");

        if (String(editingProductId) === String(id)) {
            resetProductForm();
        }

        await loadProducts();
    } catch (error) {
        alert(error.message);
    }
}

// -------------------- RESET FORM --------------------

function resetProductForm() {
    productForm.reset();
    editingProductId = null;

    saveButton.textContent = "Add Product";
    document.getElementById("form-heading").textContent = "Add New Product";
    cancelButton.hidden = true;
}

cancelButton.addEventListener("click", resetProductForm);

// -------------------- ORDERS --------------------

async function loadOrders() {
    try {
        const response = await fetch("/api/orders");

        if (!response.ok) {
            throw new Error("Could not load orders.");
        }

        const orders = await response.json();

        displayOrders(orders);

        document.getElementById("total-orders").textContent = orders.length;

        const totalSales = orders.reduce(
            (sum, order) => sum + Number(order.total || 0),
            0
        );

        document.getElementById("total-sales").textContent =
            `₹${totalSales.toLocaleString("en-IN")}`;

    } catch (error) {
        ordersList.textContent = error.message;
    }
}

function displayOrders(orders) {
    ordersList.innerHTML = "";

    if (orders.length === 0) {
        ordersList.textContent = "No orders received yet.";
        return;
    }

    orders.forEach(order => {
        const card = document.createElement("div");
        card.className = "order-card";

        const heading = document.createElement("h3");
        heading.textContent = `Order: ${order.id}`;

        const customer = document.createElement("p");
        customer.textContent =
            `Customer: ${order.customer?.name || "N/A"}`;

        const email = document.createElement("p");
        email.textContent =
            `Email: ${order.customer?.email || "N/A"}`;

        const phone = document.createElement("p");
        phone.textContent =
            `Phone: ${order.customer?.phone || "N/A"}`;

        const address = document.createElement("p");
        address.textContent =
            `Address: ${order.customer?.address || "N/A"}`;

        const total = document.createElement("p");
        total.textContent = `Total: ₹${order.total}`;

        const payment = document.createElement("p");
        payment.textContent = `Payment: ${order.paymentMethod}`;

        const status = document.createElement("p");
        status.textContent = `Status: ${order.status}`;

        const date = document.createElement("p");
        date.textContent = order.createdAt
            ? `Date: ${new Date(order.createdAt).toLocaleString()}`
            : "Date: N/A";

        const itemsHeading = document.createElement("strong");
        itemsHeading.textContent = "Products:";

        const itemsList = document.createElement("ul");

        (order.items || []).forEach(item => {
            const li = document.createElement("li");
            li.textContent =
                `${item.name} × ${item.quantity} — ₹${item.subtotal}`;
            itemsList.appendChild(li);
        });

        card.append(
            heading,
            customer,
            email,
            phone,
            address,
            total,
            payment,
            status,
            date,
            itemsHeading,
            itemsList
        );

        ordersList.appendChild(card);
    });
}

// -------------------- START DASHBOARD --------------------

async function startDashboard() {
    const isLoggedIn = await checkAdminLogin();

    if (!isLoggedIn) return;

    await Promise.all([
        loadProducts(),
        loadOrders()
    ]);
}

startDashboard();
