// ========================================
// DOM ELEMENTS
// ========================================

const productGrid = document.getElementById("productGrid");
const productCount = document.getElementById("productCount");

const searchInput = document.getElementById("searchInput");
const searchButton = document.getElementById("searchButton");

const filterButtons = document.querySelectorAll(".filter-btn");

const loading = document.getElementById("loading");
const errorMessage = document.getElementById("errorMessage");

const cartButton = document.getElementById("cartButton");
const closeCart = document.getElementById("closeCart");
const cartDrawer = document.getElementById("cartDrawer");
const cartOverlay = document.getElementById("cartOverlay");

const cartItems = document.getElementById("cartItems");
const cartCount = document.getElementById("cartCount");

const subtotalElement = document.getElementById("subtotal");
const taxElement = document.getElementById("tax");
const shippingElement = document.getElementById("shipping");
const totalElement = document.getElementById("total");

const checkoutButton = document.getElementById("checkoutButton");

const checkoutModal = document.getElementById("checkoutModal");
const closeModal = document.getElementById("closeModal");
const continueShopping = document.getElementById("continueShopping");


// ========================================
// VARIABLES
// ========================================

const API_URL = "https://fakestoreapi.com/products";

let allProducts = [];

let selectedCategory = "all";

let cart = loadCart();


// ========================================
// LOAD CART FROM LOCAL STORAGE
// ========================================

function loadCart() {

    try {
        const savedCart = JSON.parse(
            localStorage.getItem("shopEaseCart")
        );

        return Array.isArray(savedCart) ? savedCart : [];

    } catch (error) {

        console.error("Unable to load saved cart:", error);

        return [];

    }

}


// ========================================
// FETCH PRODUCTS FROM API
// ========================================

async function fetchProducts() {

    loading.classList.remove("hidden");
    errorMessage.classList.add("hidden");

    productGrid.innerHTML = "";

    try {

        const response = await fetch(API_URL);

        if (!response.ok) {
            throw new Error("Unable to fetch products.");
        }

        allProducts = await response.json();

        displayProducts(allProducts);

    } catch (error) {

        console.error("Product fetching error:", error);

        productCount.textContent = "Products unavailable";

        errorMessage.textContent =
            "Unable to load products. Please check your internet connection and try again.";

        errorMessage.classList.remove("hidden");

    } finally {

        loading.classList.add("hidden");

    }

}


// ========================================
// DISPLAY PRODUCTS
// ========================================

function displayProducts(products) {

    productGrid.innerHTML = "";

    productCount.textContent =
        `${products.length} products available`;

    if (products.length === 0) {

        productGrid.innerHTML = `
            <p class="no-products">
                No products found. Try another search.
            </p>
        `;

        return;

    }

    products.forEach(function (product) {

        const productCard = document.createElement("article");

        productCard.classList.add("product-card");

        const category = formatCategory(product.category);

        const rating = Number(product.rating?.rate || 0);

        const reviewCount = Number(product.rating?.count || 0);

        const stars = "★".repeat(Math.round(rating)) +
            "☆".repeat(5 - Math.round(rating));

        productCard.innerHTML = `

            <div class="product-image-container">

                <span class="product-badge">
                    ${escapeHTML(category)}
                </span>

                <img
                    src="${escapeHTML(product.image)}"
                    alt="${escapeHTML(product.title)}"
                    class="product-image"
                    loading="lazy"
                >

            </div>

            <div class="product-info">

                <p class="product-category">
                    ${escapeHTML(category)}
                </p>

                <h3 class="product-title">
                    ${escapeHTML(product.title)}
                </h3>

                <p class="product-rating">
                    ${stars}
                    <span>${rating.toFixed(1)} (${reviewCount})</span>
                </p>

                <div class="product-bottom">

                    <p class="product-price">
                        ${formatPrice(product.price)}
                    </p>

                    <button
                        class="add-cart-btn"
                        data-product-id="${product.id}"
                    >
                        + Add
                    </button>

                </div>

            </div>

        `;

        productGrid.appendChild(productCard);

    });

}


// ========================================
// FORMAT CATEGORY
// ========================================

function formatCategory(category) {

    return category
        .split(" ")
        .map(word =>
            word.charAt(0).toUpperCase() + word.slice(1)
        )
        .join(" ");

}


// ========================================
// FORMAT PRICE
// ========================================

function formatPrice(price) {

    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "USD"
    }).format(price);

}


// ========================================
// ESCAPE HTML
// ========================================

function escapeHTML(value) {

    return String(value).replace(/[&<>"']/g, function (character) {

        const entities = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        };

        return entities[character];

    });

}


// ========================================
// SEARCH PRODUCTS
// ========================================

function searchProducts() {

    const searchTerm = searchInput.value
        .trim()
        .toLowerCase();

    filterProducts(searchTerm);

}


function filterProducts(searchTerm = searchInput.value.trim().toLowerCase()) {

    let filteredProducts = allProducts;

    // Apply category filter
    if (selectedCategory !== "all") {

        filteredProducts = filteredProducts.filter(product =>
            product.category === selectedCategory
        );

    }

    // Apply search filter
    if (searchTerm) {

        filteredProducts = filteredProducts.filter(product =>
            product.title.toLowerCase().includes(searchTerm) ||
            product.category.toLowerCase().includes(searchTerm)
        );

    }

    displayProducts(filteredProducts);

}


// Search button
searchButton.addEventListener("click", searchProducts);


// Search while typing
searchInput.addEventListener("input", searchProducts);


// ========================================
// CATEGORY FILTERING
// ========================================

filterButtons.forEach(function (button) {

    button.addEventListener("click", function () {

        filterButtons.forEach(btn =>
            btn.classList.remove("active")
        );

        button.classList.add("active");

        selectedCategory = button.dataset.category;

        filterProducts();

    });

});


// ========================================
// ADD PRODUCT TO CART
// ========================================

function addToCart(productId) {

    const product = allProducts.find(item =>
        item.id === productId
    );

    if (!product) return;

    const existingItem = cart.find(item =>
        item.id === productId
    );

    if (existingItem) {

        existingItem.quantity++;

    } else {

        cart.push({
            id: product.id,
            title: product.title,
            price: product.price,
            image: product.image,
            quantity: 1
        });

    }

    saveCart();

    updateCart();

}


// Handle Add buttons using event delegation
productGrid.addEventListener("click", function (event) {

    const addButton = event.target.closest(".add-cart-btn");

    if (!addButton) return;

    const productId = Number(addButton.dataset.productId);

    addToCart(productId);

    const originalText = addButton.textContent;

    addButton.textContent = "Added ✓";

    setTimeout(function () {

        addButton.textContent = originalText;

    }, 800);

});


// ========================================
// SAVE CART TO LOCAL STORAGE
// ========================================

function saveCart() {

    localStorage.setItem(
        "shopEaseCart",
        JSON.stringify(cart)
    );

}


// ========================================
// UPDATE CART DISPLAY
// ========================================

function updateCart() {

    cartItems.innerHTML = "";

    if (cart.length === 0) {

        cartItems.innerHTML = `
            <p class="empty-cart">
                Your cart is empty.
            </p>
        `;

    } else {

        cart.forEach(function (item) {

            const cartItem = document.createElement("div");

            cartItem.classList.add("cart-item");

            cartItem.innerHTML = `

                <img
                    src="${escapeHTML(item.image)}"
                    alt="${escapeHTML(item.title)}"
                >

                <div class="cart-item-info">

                    <h4>${escapeHTML(item.title)}</h4>

                    <p class="cart-item-price">
                        ${formatPrice(item.price)}
                    </p>

                    <div class="quantity-controls">

                        <button
                            data-action="decrease"
                            data-id="${item.id}"
                        >−</button>

                        <span>${item.quantity}</span>

                        <button
                            data-action="increase"
                            data-id="${item.id}"
                        >+</button>

                    </div>

                    <button
                        class="remove-btn"
                        data-action="remove"
                        data-id="${item.id}"
                    >
                        Remove
                    </button>

                </div>

            `;

            cartItems.appendChild(cartItem);

        });

    }

    updateCartCount();

    calculateTotal();

}


// ========================================
// UPDATE CART BADGE
// ========================================

function updateCartCount() {

    const totalQuantity = cart.reduce(
        (total, item) => total + item.quantity,
        0
    );

    cartCount.textContent = totalQuantity;

}


// ========================================
// UPDATE QUANTITY
// ========================================

function updateQuantity(productId, change) {

    const item = cart.find(product =>
        product.id === productId
    );

    if (!item) return;

    item.quantity += change;

    if (item.quantity <= 0) {

        removeFromCart(productId);

        return;

    }

    saveCart();

    updateCart();

}


// ========================================
// REMOVE PRODUCT FROM CART
// ========================================

function removeFromCart(productId) {

    cart = cart.filter(item =>
        item.id !== productId
    );

    saveCart();

    updateCart();

}


// Handle cart buttons
cartItems.addEventListener("click", function (event) {

    const button = event.target.closest("button");

    if (!button) return;

    const productId = Number(button.dataset.id);

    const action = button.dataset.action;

    if (action === "increase") {

        updateQuantity(productId, 1);

    } else if (action === "decrease") {

        updateQuantity(productId, -1);

    } else if (action === "remove") {

        removeFromCart(productId);

    }

});


// ========================================
// CALCULATE TOTAL
// ========================================

function calculateTotal() {

    const subtotal = cart.reduce(
        (total, item) =>
            total + item.price * item.quantity,
        0
    );

    const tax = subtotal * 0.05;

    // Free shipping for orders above $100
    const shipping = subtotal === 0
        ? 0
        : subtotal >= 100
            ? 0
            : 10;

    const total = subtotal + tax + shipping;

    subtotalElement.textContent = formatPrice(subtotal);

    taxElement.textContent = formatPrice(tax);

    shippingElement.textContent =
        shipping === 0 && subtotal > 0
            ? "FREE"
            : formatPrice(shipping);

    totalElement.textContent = formatPrice(total);

    checkoutButton.disabled = cart.length === 0;

}


// ========================================
// OPEN AND CLOSE CART DRAWER
// ========================================

function openCart() {

    cartDrawer.classList.add("active");

    cartOverlay.classList.add("active");

    document.body.style.overflow = "hidden";

}


function closeCartDrawer() {

    cartDrawer.classList.remove("active");

    cartOverlay.classList.remove("active");

    document.body.style.overflow = "";

}


cartButton.addEventListener("click", openCart);

closeCart.addEventListener("click", closeCartDrawer);

cartOverlay.addEventListener("click", closeCartDrawer);


// ========================================
// CHECKOUT
// ========================================

function checkout() {

    if (cart.length === 0) return;

    // Simulated checkout: no real payment is processed
    checkoutModal.classList.add("active");

    closeCartDrawer();

    cart = [];

    saveCart();

    updateCart();

}


checkoutButton.addEventListener("click", checkout);


// ========================================
// CLOSE CHECKOUT MODAL
// ========================================

function closeCheckoutModal() {

    checkoutModal.classList.remove("active");

}


closeModal.addEventListener("click", closeCheckoutModal);

continueShopping.addEventListener(
    "click",
    closeCheckoutModal
);


// Close modal by clicking outside
checkoutModal.addEventListener("click", function (event) {

    if (event.target === checkoutModal) {
        closeCheckoutModal();
    }

});


// Close drawer and modal with Escape
document.addEventListener("keydown", function (event) {

    if (event.key === "Escape") {

        closeCartDrawer();

        closeCheckoutModal();

    }

});


// ========================================
// INITIALIZE WEBSITE
// ========================================

fetchProducts();

updateCart();
