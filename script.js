
let products = [];

let cart = JSON.parse(localStorage.getItem("cart")) || [];
let wishlist = JSON.parse(localStorage.getItem("wishlist")) || [];
let orders = [];

const API_URL = "/api/products";
const ORDERS_API_URL = "/api/orders";

const productsContainer = document.getElementById("products-container");
const wishlistContainer = document.getElementById("wishlist-container");
const cartItems = document.getElementById("cart-items");
const cartCount = document.getElementById("cart-count");
const wishlistCount = document.getElementById("wishlist-count");
const cartTotal = document.getElementById("cart-total");
const searchInput = document.getElementById("search-input");
const searchBtn = document.getElementById("search-btn");
const categoryFilter = document.getElementById("category-filter");
const sortFilter = document.getElementById("sort-filter");
const clearCartBtn = document.getElementById("clear-cart-btn");

const checkoutBtn = document.getElementById("checkout-btn");
const checkoutSection = document.getElementById("checkout");
const checkoutForm = document.getElementById("checkout-form");
const checkoutSummary = document.getElementById("checkout-summary");
const checkoutTotal = document.getElementById("checkout-total");
const orderSuccess = document.getElementById("order-success");

const orderHistoryContainer = document.getElementById("order-history-container");
const clearHistoryBtn = document.getElementById("clear-history-btn");

// Escape HTML
function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, character => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[character]);
}

// Fetch products from local JSON backend
async function fetchProducts() {
  productsContainer.innerHTML = "<p>Loading products...</p>";

  try {
    const response = await fetch(API_URL);

    if (!response.ok) {
      throw new Error("Unable to fetch products.");
    }

    const data = await response.json();

    // Our JSON database uses product.id, not MongoDB _id
    products = data.map(product => ({
      ...product,
      id: String(product.id || product._id),
      image: product.image
    }));

    // Update old cart items using the latest database products
    cart = cart.map(cartItem => {
      const latestProduct = products.find(
        product => product.id === String(cartItem.id || cartItem._id)
      );

      return latestProduct
        ? { ...latestProduct, quantity: cartItem.quantity || 1 }
        : cartItem;
    });

    // Remove cart items that no longer exist
    cart = cart.filter(item =>
      products.some(product => product.id === String(item.id))
    );

    // Update wishlist from latest products
    wishlist = wishlist
      .map(savedItem => {
        return products.find(
          product => product.id === String(savedItem.id || savedItem._id)
        );
      })
      .filter(Boolean);

    saveCart();
    saveWishlist();

    displayProducts();
    displayWishlist();
    displayCart();

  } catch (error) {
    console.error("Product error:", error);

    productsContainer.innerHTML =
      "<p>Unable to load products. Please check your server.</p>";
  }
}

// Fetch orders from JSON backend
async function fetchOrders() {
  try {
    const response = await fetch(ORDERS_API_URL);

    if (!response.ok) {
      throw new Error("Unable to fetch orders.");
    }

    orders = await response.json();
    displayOrderHistory();

  } catch (error) {
    console.error("Order history error:", error);

    orderHistoryContainer.innerHTML =
      "<p>Unable to load order history.</p>";
  }
}

// Local Storage functions
function saveCart() {
  localStorage.setItem("cart", JSON.stringify(cart));
}

function saveWishlist() {
  localStorage.setItem("wishlist", JSON.stringify(wishlist));
}

// Format price
function formatPrice(price) {
  return "₹" + Number(price).toLocaleString("en-IN");
}

// Create product cards
function createProductCard(product, isWishlist = false) {
  const isSaved = wishlist.some(
    item => String(item.id) === String(product.id)
  );

  const imageHTML = product.image
    ? `<img src="${escapeHTML(product.image)}" alt="${escapeHTML(product.name)}" loading="lazy">`
    : `<div class="product-image-placeholder">Image unavailable</div>`;

  return `
    <div class="product-card">
      ${imageHTML}

      <h3>${escapeHTML(product.name)}</h3>

      <p class="price">${formatPrice(product.price)}</p>

      <div class="product-actions">
        ${
          isWishlist
            ? `
              <button class="wishlist-btn active"
                onclick="toggleWishlist('${escapeHTML(product.id)}')">
                Remove ♥
              </button>
            `
            : `
              <button onclick="addToCart('${escapeHTML(product.id)}')">
                Add to Cart
              </button>

              <button
                class="wishlist-btn ${isSaved ? "active" : ""}"
                onclick="toggleWishlist('${escapeHTML(product.id)}')">
                ${isSaved ? "♥" : "♡"}
              </button>
            `
        }
      </div>
    </div>
  `;
}

// Display products with search, category and sorting
function displayProducts() {
  let filteredProducts = [...products];

  const searchText = searchInput.value.toLowerCase().trim();
  const selectedCategory = categoryFilter.value;
  const sortValue = sortFilter.value;

  if (searchText) {
    filteredProducts = filteredProducts.filter(product =>
      product.name.toLowerCase().includes(searchText)
    );
  }

  if (selectedCategory !== "all") {
    filteredProducts = filteredProducts.filter(product =>
      product.category.toLowerCase() === selectedCategory.toLowerCase()
    );
  }

  if (sortValue === "low-high") {
    filteredProducts.sort((a, b) => a.price - b.price);
  } else if (sortValue === "high-low") {
    filteredProducts.sort((a, b) => b.price - a.price);
  } else if (sortValue === "name") {
    filteredProducts.sort((a, b) => a.name.localeCompare(b.name));
  }

  productsContainer.innerHTML = filteredProducts.length
    ? filteredProducts.map(product => createProductCard(product)).join("")
    : "<p>No products found.</p>";
}

// Display wishlist
function displayWishlist() {
  wishlistCount.textContent = wishlist.length;

  wishlistContainer.innerHTML = wishlist.length
    ? wishlist.map(product => createProductCard(product, true)).join("")
    : "<p>Your wishlist is empty.</p>";
}

// Add product to cart
function addToCart(id) {
  const product = products.find(
    item => String(item.id) === String(id)
  );

  if (!product) return;

  const existingItem = cart.find(
    item => String(item.id) === String(id)
  );

  if (existingItem) {
    existingItem.quantity++;
  } else {
    cart.push({
      ...product,
      quantity: 1
    });
  }

  saveCart();
  displayCart();
}

// Change product quantity
function changeQuantity(id, change) {
  const item = cart.find(
    item => String(item.id) === String(id)
  );

  if (!item) return;

  item.quantity += change;

  if (item.quantity <= 0) {
    cart = cart.filter(
      item => String(item.id) !== String(id)
    );
  }

  saveCart();
  displayCart();
}

// Remove product from cart
function removeFromCart(id) {
  cart = cart.filter(
    item => String(item.id) !== String(id)
  );

  saveCart();
  displayCart();
}

// Clear cart
function clearCart() {
  cart = [];
  saveCart();
  displayCart();
}

// Display cart
function displayCart() {
  cartCount.textContent = cart.reduce(
    (total, item) => total + item.quantity,
    0
  );

  cartItems.innerHTML = cart.length
    ? cart.map(item => `
        <div class="cart-item">
          <span>
            ${escapeHTML(item.name)} - ${formatPrice(item.price)}
          </span>

          <div>
            <button onclick="changeQuantity('${escapeHTML(item.id)}', -1)">−</button>
            <span>${item.quantity}</span>
            <button onclick="changeQuantity('${escapeHTML(item.id)}', 1)">+</button>
            <button onclick="removeFromCart('${escapeHTML(item.id)}')">Remove</button>
          </div>
        </div>
      `).join("")
    : "<p>Your cart is empty.</p>";

  const total = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  cartTotal.textContent = total.toLocaleString("en-IN");
}

// Add or remove wishlist products
function toggleWishlist(id) {
  const existingItem = wishlist.find(
    item => String(item.id) === String(id)
  );

  if (existingItem) {
    wishlist = wishlist.filter(
      item => String(item.id) !== String(id)
    );
  } else {
    const product = products.find(
      item => String(item.id) === String(id)
    );

    if (!product) return;

    wishlist.push(product);
  }

  saveWishlist();
  displayProducts();
  displayWishlist();
}

// Checkout summary
function displayCheckoutSummary() {
  if (cart.length === 0) {
    checkoutSummary.innerHTML = "<p>Your cart is empty.</p>";
    checkoutTotal.textContent = "0";
    return;
  }

  checkoutSummary.innerHTML = `
    <h3>Order Summary</h3>

    ${cart.map(item => `
      <p>
        ${escapeHTML(item.name)} × ${item.quantity}
        — ${formatPrice(item.price * item.quantity)}
      </p>
    `).join("")}
  `;

  const total = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  checkoutTotal.textContent = total.toLocaleString("en-IN");
}

// Open checkout
function openCheckout() {
  if (cart.length === 0) {
    alert("Please add products to your cart first!");
    return;
  }

  orderSuccess.hidden = true;
  checkoutForm.hidden = false;

  displayCheckoutSummary();

  checkoutSection.scrollIntoView({
    behavior: "smooth"
  });
}

// Place order in local JSON database
async function placeOrder(event) {
  event.preventDefault();

  if (cart.length === 0) {
    alert("Your cart is empty!");
    return;
  }

  const customerName =
    document.getElementById("customer-name").value.trim();

  const customerEmail =
    document.getElementById("customer-email").value.trim();

  const customerPhone =
    document.getElementById("customer-phone").value.trim();

  const customerAddress =
    document.getElementById("customer-address").value.trim();

  const selectedPayment =
    document.getElementById("payment-method").value;

  const paymentMethod = selectedPayment === "cod"
    ? "Cash on Delivery"
    : "Demo Online Payment";

  // Send JSON database product IDs (p1, p2, etc.)
  const orderItems = cart.map(item => ({
    productId: String(item.id || ""),
    quantity: Number(item.quantity)
  }));

  if (orderItems.some(item => !item.productId || !item.quantity)) {
    alert("A product ID is missing. Please clear your cart and add products again.");
    return;
  }

  const orderData = {
    customerName,
    customerEmail,
    customerPhone,
    customerAddress,
    paymentMethod,
    items: orderItems
  };

  const submitButton = checkoutForm.querySelector(
    'button[type="submit"]'
  );

  if (submitButton) {
    submitButton.disabled = true;
    submitButton.textContent = "Placing Order...";
  }

  try {
    const response = await fetch(ORDERS_API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(orderData)
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.message || "Unable to place your order.");
    }

    const savedOrder = result.order || result;

    const orderId = savedOrder.id;
    const orderTotal = savedOrder.total;

    await fetchOrders();

    orderSuccess.innerHTML = `
      <h3>🎉 Order Placed Successfully!</h3>

      <p>Thank you, ${escapeHTML(customerName)}!</p>

      <p><strong>Order ID:</strong> ${escapeHTML(orderId)}</p>

      <p>
        <strong>Order Total:</strong>
        ${formatPrice(orderTotal)}
      </p>

      <p>Your order has been saved successfully!</p>
    `;

    cart = [];
    saveCart();
    displayCart();

    checkoutForm.reset();
    checkoutForm.hidden = true;
    orderSuccess.hidden = false;

    orderSuccess.scrollIntoView({
      behavior: "smooth"
    });

  } catch (error) {
    console.error("Checkout error:", error);
    alert(error.message || "Something went wrong. Please try again.");

  } finally {
    if (submitButton) {
      submitButton.disabled = false;
      submitButton.textContent = "Place Order";
    }
  }
}

// Display order history
function displayOrderHistory() {
  if (orders.length === 0) {
    orderHistoryContainer.innerHTML =
      "<p>You haven't placed any orders yet.</p>";

    if (clearHistoryBtn) clearHistoryBtn.hidden = true;
    return;
  }

  if (clearHistoryBtn) clearHistoryBtn.hidden = true;

  orderHistoryContainer.innerHTML = orders.map(order => {
    const orderDate = order.createdAt
      ? new Date(order.createdAt).toLocaleString("en-IN")
      : "Date unavailable";

    return `
      <div class="order-card">

        <h3>Order ID: ${escapeHTML(order.id)}</h3>

        <p><strong>Date:</strong> ${escapeHTML(orderDate)}</p>

        <p><strong>Customer:</strong> ${escapeHTML(order.customerName)}</p>

        <p><strong>Email:</strong> ${escapeHTML(order.customerEmail)}</p>

        <p><strong>Phone:</strong> ${escapeHTML(order.customerPhone)}</p>

        <p><strong>Address:</strong> ${escapeHTML(order.customerAddress)}</p>

        <p><strong>Payment:</strong> ${escapeHTML(order.paymentMethod)}</p>

        <h4>Products:</h4>

        <ul>
          ${(order.items || []).map(item => `
            <li>
              ${escapeHTML(item.name)} × ${item.quantity}
              — ${formatPrice(item.price * item.quantity)}
            </li>
          `).join("")}
        </ul>

        <p><strong>Total:</strong> ${formatPrice(order.total)}</p>

        <span class="order-status">${escapeHTML(order.status)}</span>

      </div>
    `;
  }).join("");
}

// Event listeners
searchBtn.addEventListener("click", displayProducts);
searchInput.addEventListener("input", displayProducts);
categoryFilter.addEventListener("change", displayProducts);
sortFilter.addEventListener("change", displayProducts);

clearCartBtn.addEventListener("click", clearCart);
checkoutBtn.addEventListener("click", openCheckout);
checkoutForm.addEventListener("submit", placeOrder);

// Initial setup
displayCart();
displayWishlist();
fetchProducts();
fetchOrders();
