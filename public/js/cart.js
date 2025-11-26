// URL del API
const API_URL = 'http://localhost:3000/api';

// Carrito en memoria
let cart = [];

// Cargar carrito desde localStorage
function loadCart() {
    const savedCart = localStorage.getItem('cart');
    if (savedCart) {
        cart = JSON.parse(savedCart);
        updateCartBadge();
        renderCart();
    }
}

// Guardar carrito
function saveCart() {
    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartBadge();
}

// Agregar al carrito
async function addToCart(productId) {
    const product = await getProductById(productId);
    
    if (!product) {
        alert('❌ Producto no encontrado');
        return;
    }
    
    const existingItem = cart.find(item => item.id === productId);
    
    if (existingItem) {
        if (existingItem.quantity >= product.stock) {
            alert('❌ No hay más stock disponible');
            return;
        }
        existingItem.quantity++;
    } else {
        cart.push({
            id: product.id,
            name: product.nombre,
            price: Number(product.precio),
            category: product.categoria,
            image: product.imagen,
            quantity: 1,
            stock: product.stock
        });
    }
    
    saveCart();
    showNotification('✅ Producto agregado al carrito');
}

// Remover del carrito
function removeFromCart(productId) {
    cart = cart.filter(item => item.id !== productId);
    saveCart();
    renderCart();
    showNotification('🗑️ Producto eliminado del carrito');
}

// Actualizar cantidad
async function updateQuantity(productId, change) {
    const item = cart.find(i => i.id === productId);
    const product = await getProductById(productId);
    
    if (!item || !product) return;
    
    const newQuantity = item.quantity + change;
    
    if (newQuantity > product.stock) {
        alert('❌ No hay suficiente stock');
        return;
    }
    
    if (newQuantity <= 0) {
        removeFromCart(productId);
        return;
    }
    
    item.quantity = newQuantity;
    saveCart();
    renderCart();
}

// Calcular total
function calculateTotal() {
    return cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
}

// Actualizar badge
function updateCartBadge() {
    const badge = document.getElementById('cartBadge');
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    
    if (totalItems > 0) {
        badge.textContent = totalItems;
        badge.classList.remove('hidden');
    } else {
        badge.classList.add('hidden');
    }
}

// Renderizar carrito
function renderCart() {
    const emptyCart = document.getElementById('emptyCart');
    const cartContent = document.getElementById('cartContent');
    const cartItems = document.getElementById('cartItems');
    
    if (cart.length === 0) {
        emptyCart.classList.remove('hidden');
        cartContent.classList.add('hidden');
        return;
    }
    
    emptyCart.classList.add('hidden');
    cartContent.classList.remove('hidden');
    
    cartItems.innerHTML = cart.map(item => `
        <div class="cart-item">
            <div class="cart-item-image">${item.image}</div>
            <div class="cart-item-info">
                <div class="cart-item-name">${item.name}</div>
                <div class="cart-item-category">${item.category}</div>
                <div class="cart-item-price">$${item.price.toLocaleString('es-AR')}</div>
            </div>
            <div class="cart-item-controls">
                <button class="btn-quantity" onclick="updateQuantity(${item.id}, -1)">−</button>
                <span class="item-quantity">${item.quantity}</span>
                <button class="btn-quantity" onclick="updateQuantity(${item.id}, 1)">+</button>
            </div>
            <div class="cart-item-total">
                <div class="item-total-price">$${(item.price * item.quantity).toLocaleString('es-AR')}</div>
                <button class="btn-remove" onclick="removeFromCart(${item.id})">🗑️</button>
            </div>
        </div>
    `).join('');
    
    const total = calculateTotal();
    document.getElementById('subtotal').textContent = '$' + total.toLocaleString('es-AR');
    document.getElementById('total').textContent = '$' + total.toLocaleString('es-AR');
}

// Finalizar compra
async function handleCheckout() {
    if (cart.length === 0) {
        alert('❌ El carrito está vacío');
        return;
    }
    
    const currentUser = JSON.parse(localStorage.getItem('currentUser'));
    
    if (!currentUser) {
        alert('❌ Debes iniciar sesión');
        return;
    }
    
    const orderData = {
        usuario_id: currentUser.id,
        items: cart.map(item => ({
            id: item.id,
            quantity: item.quantity,
            price: item.price
        })),
        total: calculateTotal()
    };
    
    try {
        const response = await fetch(`${API_URL}/pedidos`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(orderData)
        });
        
        const data = await response.json();
        
        if (response.ok) {
            alert(`✅ ¡Compra realizada con éxito!\n\nNúmero de pedido: #${data.pedido_id}`);
            clearCart();
            showView('orders');
            loadOrders();
        } else {
            alert('❌ ' + data.error);
        }
    } catch (error) {
        console.error('Error:', error);
        alert('❌ Error al procesar la compra');
    }
}

// Limpiar carrito
function clearCart() {
    cart = [];
    localStorage.removeItem('cart');
    updateCartBadge();
    renderCart();
}

// Mostrar notificación
function showNotification(message) {
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 100px;
        right: 20px;
        background: #1f2937;
        color: white;
        padding: 16px 24px;
        border-radius: 12px;
        box-shadow: 0 10px 30px rgba(0,0,0,0.3);
        z-index: 10000;
        font-size: 16px;
        font-weight: 500;
        animation: slideIn 0.3s ease-out;
    `;
    notification.textContent = message;
    
    const style = document.createElement('style');
    style.textContent = `
        @keyframes slideIn {
            from { transform: translateX(400px); opacity: 0; }
            to { transform: translateX(0); opacity: 1; }
        }
    `;
    document.head.appendChild(style);
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.animation = 'slideIn 0.3s ease-out reverse';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}