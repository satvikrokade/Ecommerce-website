const API_BASE = 'http://127.0.0.1:8000/api';
let USER_ID = localStorage.getItem('user_id') || '';
let USER_ROLE = localStorage.getItem('user_role') || '';

const productList = document.getElementById('product-list');
const cartDrawer = document.getElementById('cart-drawer');
const cartItemsList = document.getElementById('cart-items-list');
const cartCounter = document.getElementById('cart-counter');
const cartTotal = document.getElementById('cart-total');
const toastNotification = document.getElementById('toast');
const filterBtns = document.querySelectorAll('.filter-btn');
const productModal = document.getElementById('product-modal');
const ordersModal = document.getElementById('orders-modal');
const productForm = document.getElementById('product-form');
const ordersList = document.getElementById('orders-list');
const addProductBtn = document.getElementById('modal-open');
const cartTrigger = document.getElementById('cart-open');
const loginOverlay = document.getElementById('login-overlay');

let allProducts = [];
let orderPollInterval = null;

async function fetchProducts() {
    try {
        const response = await fetch(`${API_BASE}/products/`);
        allProducts = await response.json();
        filterBtns.forEach(btn => {
            btn.classList.toggle('active', btn.dataset.category === 'all');
        });
        renderProducts(allProducts);
    } catch (error) {
        productList.innerHTML = '<div class="error">Failed to load products.</div>';
    }
}

function renderProducts(products) {
    productList.innerHTML = products.map(product => `
        <div class="product-card">
            <div class="category-tag">${product.category}</div>
            ${USER_ROLE === 'Admin' ? `
                <div class="admin-actions">
                    <button class="delete-btn" onclick="deleteProduct(${product.id})">
                        <i class="fa-solid fa-trash"></i>
                    </button>
                </div>
            ` : ''}
            <div class="product-image">
                <i class="fa-solid ${getCategoryIcon(product.category)}"></i>
            </div>
            <div class="product-info">
                <h3>${product.name}</h3>
                <p>${product.description}</p>
                ${USER_ROLE === 'Admin' ? `
                    <div style="font-size: 0.85rem; color: var(--text-muted); margin-bottom: 10px; display: flex; align-items: center; gap: 5px;">
                        <i class="fa-solid fa-box-open"></i> Stock: <span style="font-weight: 800; color: ${product.stock_quantity > 0 ? 'var(--primary)' : 'var(--danger)'}">${product.stock_quantity}</span>
                    </div>
                ` : ''}
                <div class="product-footer">
                    <span class="price">$${parseFloat(product.price).toFixed(2)}</span>
                    ${USER_ROLE !== 'Admin' ? `
                        <button class="add-btn" onclick="addToCart(${product.id})">
                            <i class="fa-solid fa-plus"></i>
                        </button>
                    ` : ''}
                </div>
            </div>
        </div>
    `).join('');
}

async function deleteProduct(productId) {
    if (!confirm('Are you sure you want to remove this product from the catalog?')) return;
    try {
        const response = await fetch(`${API_BASE}/products/${productId}/`, { method: 'DELETE' });
        if (response.ok) {
            showToast('Product removed successfully');
            fetchProducts();
        } else {
            showToast('Failed to delete product', true);
        }
    } catch (error) {
        showToast('Network error while deleting', true);
    }
}

function getCategoryIcon(category) {
    switch (category) {
        case 'Electronics': return 'fa-laptop';
        case 'Accessories': return 'fa-headphones';
        case 'Home': return 'fa-couch';
        default: return 'fa-box';
    }
}

filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        filterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        const category = btn.dataset.category;
        if (category === 'all') {
            renderProducts(allProducts);
        } else {
            const filtered = allProducts.filter(p => p.category === category);
            renderProducts(filtered);
        }
    });
});

async function fetchCart() {
    try {
        const response = await fetch(`${API_BASE}/cart/?user_id=${USER_ID}`);
        const cartItems = await response.json();
        renderCart(cartItems);
    } catch (error) {}
}

async function addToCart(productId) {
    try {
        const response = await fetch(`${API_BASE}/cart/add_to_cart/`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ user_id: USER_ID, product_id: productId, quantity: 1 })
        });
        if (response.ok) {
            showToast('Item added to cart!');
            fetchCart();
            fetchProducts();
        } else {
            const data = await response.json();
            showToast(data.error || 'Failed to add item', true);
        }
    } catch (error) {
        showToast('Network error while adding item', true);
    }
}

function renderCart(items) {
    cartCounter.innerText = items.reduce((sum, item) => sum + item.quantity, 0);
    if (items.length === 0) {
        cartItemsList.innerHTML = '<div style="text-align:center; padding: 20px; color: var(--text-muted);">Your cart is empty</div>';
        cartTotal.innerText = '$0.00';
        return;
    }
    cartItemsList.innerHTML = items.map(item => `
        <div class="cart-item">
            <div class="cart-item-img">
                 <i class="fa-solid ${getCategoryIcon(item.product_category)}" style="font-size: 1.5rem"></i>
            </div>
            <div class="cart-item-info">
                <h4>${item.product_name}</h4>
                <div class="price">$${parseFloat(item.product_price).toFixed(2)}</div>
                <div class="quantity-ctrl">
                    <button class="qty-btn" onclick="updateQuantity(${item.id}, ${item.quantity - 1})">
                        <i class="fa-solid fa-minus"></i>
                    </button>
                    <span>${item.quantity}</span>
                    <button class="qty-btn" onclick="updateQuantity(${item.id}, ${item.quantity + 1})">
                        <i class="fa-solid fa-plus"></i>
                    </button>
                </div>
            </div>
            <div class="remove-item" onclick="removeFromCart(${item.id})">
                <i class="fa-solid fa-trash" style="color: var(--danger); cursor: pointer;"></i>
            </div>
        </div>
    `).join('');
    const total = items.reduce((sum, item) => sum + (item.product_price * item.quantity), 0);
    cartTotal.innerText = `$${total.toFixed(2)}`;
}

async function removeFromCart(itemId) {
    try {
        await fetch(`${API_BASE}/cart/${itemId}/`, { method: 'DELETE' });
        fetchCart();
    } catch (error) {
        showToast('Failed to remove item', true);
    }
}

async function updateQuantity(itemId, newQuantity) {
    if (newQuantity < 1) {
        removeFromCart(itemId);
        return;
    }
    try {
        const response = await fetch(`${API_BASE}/cart/${itemId}/`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ quantity: newQuantity })
        });
        if (response.ok) {
            fetchCart();
        } else {
            const data = await response.json();
            showToast(data.error || 'Failed to update quantity', true);
        }
    } catch (error) {
        showToast('Network error while updating quantity', true);
    }
}

async function placeOrder() {
    try {
        const response = await fetch(`${API_BASE}/orders/place_order/`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ user_id: USER_ID })
        });
        if (response.ok) {
            showToast('Order placed successfully! 🚀');
            renderCart([]);
            toggleCart(false);
            fetchProducts();
        } else {
            const data = await response.json();
            showToast(data.error || 'Failed to place order', true);
        }
    } catch (error) {
        showToast('Network error during checkout', true);
    }
}

function toggleCart(show) {
    cartDrawer.classList.toggle('active', show);
}

function showToast(msg, isError = false) {
    toastNotification.innerText = msg;
    toastNotification.style.borderColor = isError ? 'var(--danger)' : 'var(--primary)';
    toastNotification.classList.add('show');
    setTimeout(() => toastNotification.classList.remove('show'), 3000);
}

function startOrderPolling() {
    if (orderPollInterval) clearInterval(orderPollInterval);
    orderPollInterval = setInterval(() => {
        if (ordersModal.classList.contains('active')) {
            fetchOrders(true);
        }
    }, 3000);
}

function checkAuth() {
    if (!USER_ID) {
        loginOverlay.classList.remove('hidden');
    } else {
        loginOverlay.classList.add('hidden');
        document.getElementById('display-name').innerText = USER_ID;
        const isAdmin = USER_ROLE === 'Admin';
        addProductBtn.style.display = isAdmin ? 'flex' : 'none';
        cartTrigger.style.display = isAdmin ? 'none' : 'flex';
        fetchProducts();
        fetchCart();
    }
}

function login(role, name) {
    USER_ID = name;
    USER_ROLE = role;
    localStorage.setItem('user_id', name);
    localStorage.setItem('user_role', role);
    checkAuth();
}

function logout() {
    localStorage.removeItem('user_id');
    localStorage.removeItem('user_role');
    location.reload();
}

async function fetchOrders(isSilent = false) {
    if (!isSilent) ordersList.innerHTML = '<div style="text-align:center; padding: 20px;">Loading orders...</div>';
    try {
        const url = USER_ROLE === 'Admin' ? `${API_BASE}/orders/` : `${API_BASE}/orders/?user_id=${USER_ID}`;
        const response = await fetch(url);
        const orders = await response.json();
        renderOrders(orders);
    } catch (error) {
        if (!isSilent) ordersList.innerHTML = '<div class="error">Failed to load orders.</div>';
    }
}

function renderOrders(orders) {
    if (orders.length === 0) {
        ordersList.innerHTML = '<div style="text-align:center; padding: 20px; color: var(--text-muted);">No orders found.</div>';
        return;
    }

    const sortedOrders = [...orders].sort((a, b) => b.id - a.id);
    ordersList.innerHTML = sortedOrders.map(order => `
        <div class="order-card">
            <div class="order-header">
                <span class="order-id">#ORD-${order.id} ${USER_ROLE === 'Admin' ? `(${order.user_id})` : ''}</span>
                <span class="status-badge status-${order.status.toLowerCase()}">${order.status}</span>
            </div>
            <div class="order-items-list">
                ${order.items.map(item => `
                    <div style="display:flex; justify-content:space-between; margin-bottom: 5px;">
                        <span>${item.product_name} x ${item.quantity}</span>
                        <span>$${parseFloat(item.price * item.quantity).toFixed(2)}</span>
                    </div>
                `).join('')}
            </div>
            <div style="margin-top: 15px; text-align: right; border-top: 1px solid var(--glass-border); padding-top: 10px;">
                <span style="color: var(--text-muted); font-size: 0.8rem; float: left;">${new Date(order.created_at).toLocaleDateString()}</span>
                <strong>Total: $${parseFloat(order.total_amount).toFixed(2)}</strong>
            </div>
            ${USER_ROLE === 'Admin' && order.status === 'Pending' ? `
                <div class="order-actions">
                    <button class="btn-approve" onclick="manageOrder(${order.id}, 'approve')">Approve</button>
                    <button class="btn-cancel" onclick="manageOrder(${order.id}, 'cancel')">Cancel</button>
                </div>
            ` : ''}
        </div>
    `).join('');
}

async function manageOrder(orderId, action) {
    const card = document.querySelector(`.order-card:has(button[onclick*="manageOrder(${orderId}"])`);
    const actionArea = card ? card.querySelector('.order-actions') : null;
    const btn = card ? card.querySelector(`.btn-${action}`) : null;
    
    if (actionArea) {
        if (btn) btn.innerText = action === 'approve' ? 'Approving...' : 'Cancelling...';
        actionArea.style.pointerEvents = 'none';
        actionArea.style.opacity = '0.7';
    }

    try {
        const response = await fetch(`${API_BASE}/orders/${orderId}/${action}/`, { method: 'POST' });
        if (response.ok) {
            showToast(`Order ${action}d successfully`);
            fetchOrders(true);
            fetchProducts();
        } else {
            const data = await response.json();
            showToast(data.error || `Failed to ${action} order`, true);
            if (btn) {
                btn.innerText = originalText;
                btn.disabled = false;
            }
        }
    } catch (error) {
        showToast('Network error', true);
        if (btn) {
            btn.innerText = originalText;
            btn.disabled = false;
        }
    }
}

productForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const submitBtn = document.getElementById('p-submit');
    submitBtn.innerText = 'Launching...';
    submitBtn.disabled = true;
    const pData = {
        name: document.getElementById('p-name').value,
        description: document.getElementById('p-desc').value,
        price: parseFloat(document.getElementById('p-price').value),
        stock_quantity: parseInt(document.getElementById('p-stock').value),
        category: document.getElementById('p-cat').value
    };
    try {
        const response = await fetch(`${API_BASE}/products/`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(pData)
        });
        if (response.ok) {
            showToast('New product added to catalog!');
            productForm.reset();
            productModal.classList.remove('active');
            fetchProducts();
        } else {
            const data = await response.json();
            showToast(data.error || 'Failed to add product', true);
        }
    } catch (error) {
        showToast('Network error while adding product', true);
    } finally {
        submitBtn.innerText = 'Launch Product';
        submitBtn.disabled = false;
    }
});

document.getElementById('cart-open').addEventListener('click', () => toggleCart(true));
document.getElementById('cart-close').addEventListener('click', () => toggleCart(false));
document.getElementById('checkout-btn').addEventListener('click', placeOrder);
document.getElementById('modal-open').addEventListener('click', () => productModal.classList.add('active'));
document.getElementById('modal-close').addEventListener('click', () => productModal.classList.remove('active'));
document.getElementById('orders-open').addEventListener('click', () => {
    ordersModal.classList.add('active');
    fetchOrders();
    startOrderPolling();
});
document.getElementById('orders-close').addEventListener('click', () => {
    ordersModal.classList.remove('active');
    if (orderPollInterval) clearInterval(orderPollInterval);
});

checkAuth();
