// --- Data and Application State ---
const products = [
    { index: 1, id: 'p1', name: 'Samsung TV', price: 4150 },
    { index: 2, id: 'p2', name: 'Pixel 4a', price: 2075 },
    { index: 3, id: 'p3', name: 'PS 5', price: 2490 },
    { index: 4, id: 'p4', name: 'MacBook Air', price: 6640 },
    { index: 5, id: 'p5', name: 'Apple Watch', price: 789 },
    { index: 6, id: 'p6', name: 'Air Pods', price: 623 }
];

// Holds the items the user added to their cart (with their quantity)
let cart = [];
let customerData = { name: '', email: '', phone: '' };

// --- DOM Elements ---

// Select all the popups/modals we need
const cartModal = document.getElementById('cart-modal');
const summaryModal = document.getElementById('summary-modal');

// Buttons for opening/closing modals and checking out
const cartToggleBtn = document.getElementById('cart-toggle-btn');
const closeCartBtn = document.getElementById('close-cart-btn');
const continueShoppingBtn = document.getElementById('continue-shopping-btn');
const summaryOkBtn = document.getElementById('summary-ok-btn');

// Where we inject product lists and cart items
const productsContainer = document.getElementById('products-container');
const cartItemsBody = document.getElementById('cart-items-body');
const summaryItemsBody = document.getElementById('summary-items-body');

// Elements showing totals and counts
const cartCountDisplay = document.getElementById('cart-count');
const cartTotalDisplay = document.getElementById('cart-total');
const customerNameDisplay = document.getElementById('customer-name-display');

// Form for customer details
const checkoutForm = document.getElementById('checkout-form');

// --- Initialization and Rendering ---
function init() {
    renderProducts();
    setupEventListeners();
}

function renderProducts() {
    productsContainer.innerHTML = ''; // Empty the grid before redraw

    products.forEach(product => {
        const isInCart = cart.some(item => item.id === product.id);
        const btnText = isInCart ? 'REMOVE FROM CART' : 'ADD TO CART';
        const btnClass = isInCart ? 'add-to-cart-btn remove-state' : 'add-to-cart-btn';

        const productHTML = `
            <div class="product-card">
                <div class="product-img-wrapper">
                    <!-- Note: filenames match product index (e.g. product1.png) -->
                    <img src="images/product${product.index}.png" alt="${product.name}">
                    
                    <!-- Hover overlay showing the product price -->
                    <div class="price-overlay">
                        <span>Price</span>
                        <h3>GH₵${product.price.toLocaleString()}</h3>
                    </div>
                </div>
                
                <h4 class="product-title">${product.name}</h4>
                
                <button class="${btnClass}" onclick="toggleCartItem('${product.id}')">
                    ${btnText}
                </button>
            </div>
        `;
        productsContainer.insertAdjacentHTML('beforeend', productHTML);
    });
}
// --- Cart Logic ---
function toggleCartItem(productId) {
    const productIndex = cart.findIndex(item => item.id === productId);

    if (productIndex > -1) {
        // If it's already in the cart, take it out
        cart.splice(productIndex, 1);
    } else {
        // Otherwise, find the product and add it with a starting quantity of 1
        const productToAdd = products.find(p => p.id === productId);
        cart.push({ ...productToAdd, quantity: 1 });
    }

    updateCartUI();
}

function updateItemQuantity(productId, action) {
    const item = cart.find(i => i.id === productId);
    if (!item) return;

    if (action === 'increase') {
        item.quantity += 1;
    } else if (action === 'decrease' && item.quantity > 1) {
        item.quantity -= 1;
    }

    updateCartUI();
}

function updateCartUI() {
    // Refresh the shop buttons to show ADD vs REMOVE
    renderProducts();

    // Update the header cart count badge (distinct item types)
    cartCountDisplay.textContent = cart.length;

    // Rebuild the cart modal table list
    renderCartTable();

    // Recalculate and display the new total
    calculateTotal();
}

function renderCartTable() {
    cartItemsBody.innerHTML = '';

    if (cart.length === 0) {
        cartItemsBody.innerHTML = `<tr><td colspan="5" style="text-align: center;">Your cart is empty.</td></tr>`;
        return;
    }

    cart.forEach((item, index) => {
        const itemTotal = item.price * item.quantity;
        const rowHTML = `
            <tr>
                <td>${index + 1}</td>
                <td>${item.name}</td>
                <td>GH₵${itemTotal.toLocaleString()}</td>
                <td class="qty-controls">
                    <button class="qty-btn" onclick="updateItemQuantity('${item.id}', 'decrease')">-</button>
                    <span>${item.quantity}</span>
                    <button class="qty-btn" onclick="updateItemQuantity('${item.id}', 'increase')">+</button>
                </td>
                <td>
                    <button class="remove-item-btn" onclick="toggleCartItem('${item.id}')">Remove</button>
                </td>
            </tr>
        `;
        cartItemsBody.insertAdjacentHTML('beforeend', rowHTML);
    });
}

function calculateTotal() {
    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    cartTotalDisplay.textContent = `GH₵${total.toLocaleString()}`;
    return total;
}

// --- Modal Management ---
function openCart() {
    cartModal.classList.remove('hidden');
}

function closeCart() {
    cartModal.classList.add('hidden');
}

function showSummary() {
    cartModal.classList.add('hidden'); // Hide the cart modal first

    // Put the customer's name on the success screen
    customerNameDisplay.textContent = customerData.name;

    // Populate the summary list
    summaryItemsBody.innerHTML = '';
    cart.forEach((item, index) => {
        const rowHTML = `
            <tr>
                <td>${index + 1}</td>
                <td>${item.name}</td>
                <td>${item.quantity}</td>
            </tr>
        `;
        summaryItemsBody.insertAdjacentHTML('beforeend', rowHTML);
    });

    summaryModal.classList.remove('hidden');
}

function resetApplication() {
    cart = [];
    customerData = { name: '', email: '', phone: '' };
    checkoutForm.reset();
    summaryModal.classList.add('hidden');
    updateCartUI();
    window.scrollTo({ top: 0, behavior: 'smooth' }); // Go back to the top of the page smoothly
}

// --- Form Validation and Checkout ---
function handleCheckout(e) {
    e.preventDefault(); // Stop the page from reloading on form submit

    if (cart.length === 0) {
        alert("Your cart is empty! Add some gadgets first.");
        return;
    }

    // Grab what the user typed in the inputs
    customerData.name = document.getElementById('user-name').value.trim();
    customerData.email = document.getElementById('user-email').value.trim();
    customerData.phone = document.getElementById('user-phone').value.trim();

    // Browser handles basic validation. Once valid, we start Paystack.
    initializePaystack();
}

function initializePaystack() {
    const totalAmount = calculateTotal() * 100; // Paystack expects amount in kobo (multiply by 100)

    let handler = PaystackPop.setup({
        key: 'pk_test_857c4479abb33aebf7dd625456772bba1c38fbeb', // NOTE: Swap this test key with my live key later!
        email: customerData.email,
        amount: totalAmount,
        currency: 'GHS',
        ref: 'BKTECH_' + Math.floor((Math.random() * 1000000000) + 1), // Make a unique reference number for this payment
        callback: function (response) {
            // If payment went through, show the summary modal
            showSummary();
        },
        onClose: function () {
            alert('Transaction was not completed, window closed.');
        }
    });

    handler.openIframe();
}

// --- Event Listeners ---
function setupEventListeners() {
    // Listen for clicks to open/close cart and summary windows
    cartToggleBtn.addEventListener('click', openCart);
    closeCartBtn.addEventListener('click', closeCart);
    continueShoppingBtn.addEventListener('click', closeCart);
    summaryOkBtn.addEventListener('click', resetApplication);

    // Let the user click outside the popup window to close or reset
    window.addEventListener('click', (e) => {
        if (e.target === cartModal) closeCart();
        if (e.target === summaryModal) resetApplication();
    });

    // Listen for checkout form submission
    checkoutForm.addEventListener('submit', handleCheckout);
}

// --- Newsletter Subscription ---
function handleNewsletter(e) {
    e.preventDefault();
    const emailInput = document.getElementById('newsletter-email');
    const email = emailInput ? emailInput.value.trim() : '';

    if (email) {
        alert(`🎉 Thank you for subscribing to BK-Tech (${email})! Check your inbox soon for exclusive gadget deals and discounts.`);
        if (emailInput) emailInput.value = '';
    }
}

// Start the application!
init();