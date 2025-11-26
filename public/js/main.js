// URL del API
const API_URL = 'http://localhost:3000/api';

// Variable global para productos
let allProducts = [];

// Inicialización
document.addEventListener('DOMContentLoaded', function() {
    checkSession();
});

// Cambiar entre vistas
function showView(viewName) {
    document.getElementById('catalogView').classList.add('hidden');
    document.getElementById('cartView').classList.add('hidden');
    document.getElementById('ordersView').classList.add('hidden');
    
    document.getElementById('btnCatalog').classList.remove('active');
    document.getElementById('btnOrders').classList.remove('active');
    
    switch(viewName) {
        case 'catalog':
            document.getElementById('catalogView').classList.remove('hidden');
            document.getElementById('btnCatalog').classList.add('active');
            break;
        case 'cart':
            document.getElementById('cartView').classList.remove('hidden');
            renderCart();
            break;
        case 'orders':
            document.getElementById('ordersView').classList.remove('hidden');
            document.getElementById('btnOrders').classList.add('active');
            loadOrders();
            break;
    }
}

// Cargar catálogo desde la base de datos
async function loadCatalog() {
    try {
        const response = await fetch(`${API_URL}/productos`);
        const productos = await response.json();
        
        allProducts = productos;
        renderProducts(productos);
    } catch (error) {
        console.error('Error al cargar productos:', error);
        alert('❌ Error al cargar el catálogo');
    }
}

// Renderizar productos
function renderProducts(productos) {
    const productGrid = document.getElementById('productGrid');
    
    if (productos.length === 0) {
        productGrid.innerHTML = `
            <div style="grid-column: 1/-1; text-align: center; padding: 60px; color: #6b7280;">
                <div style="font-size: 60px; margin-bottom: 20px;">🔍</div>
                <p style="font-size: 20px;">No se encontraron productos</p>
            </div>
        `;
        return;
    }
    
    productGrid.innerHTML = productos.map(product => `
        <div class="product-card">
            <div class="product-image">${product.imagen}</div>
            <div class="product-info">
                <div class="product-name">${product.nombre}</div>
                <div class="product-category">${product.categoria}</div>
                <div class="product-price">$${Number(product.precio).toLocaleString('es-AR')}</div>
                <div class="product-stock">Stock disponible: ${product.stock} unidades</div>
                <button class="btn-add-cart" onclick="addToCart(${product.id})">
                    Agregar al carrito
                </button>
            </div>
        </div>
    `).join('');
}

// Filtrar productos
async function filterProducts() {
    const searchTerm = document.getElementById('searchInput').value.trim();
    
    if (searchTerm === '') {
        renderProducts(allProducts);
        return;
    }
    
    try {
        const response = await fetch(`${API_URL}/productos/buscar?q=${encodeURIComponent(searchTerm)}`);
        const productos = await response.json();
        renderProducts(productos);
    } catch (error) {
        console.error('Error al buscar productos:', error);
    }
}

// Cargar pedidos del usuario
async function loadOrders() {
    const currentUser = JSON.parse(localStorage.getItem('currentUser'));
    
    if (!currentUser) return;
    
    try {
        const response = await fetch(`${API_URL}/pedidos/usuario/${currentUser.id}`);
        const pedidos = await response.json();
        
        const emptyOrders = document.getElementById('emptyOrders');
        const ordersContent = document.getElementById('ordersContent');
        
        if (pedidos.length === 0) {
            emptyOrders.classList.remove('hidden');
            ordersContent.classList.add('hidden');
            return;
        }
        
        emptyOrders.classList.add('hidden');
        ordersContent.classList.remove('hidden');
        
        ordersContent.innerHTML = pedidos.map(order => `
            <div class="order-card">
                <div class="order-header">
                    <div>
                        <div class="order-id">Pedido #${order.id}</div>
                        <div class="order-date">${new Date(order.fecha).toLocaleString('es-AR')}</div>
                    </div>
                    <div class="order-status">${order.estado}</div>
                </div>
                
                <div class="order-items">
                    ${order.items.map(item => `
                        <div class="order-item">
                            <div class="order-item-info">
                                <div class="order-item-icon">${item.imagen}</div>
                                <div>
                                    <div class="order-item-name">${item.nombre}</div>
                                    <div class="order-item-quantity">Cantidad: ${item.cantidad}</div>
                                </div>
                            </div>
                            <div class="order-item-price">
                                $${(Number(item.precio_unitario) * item.cantidad).toLocaleString('es-AR')}
                            </div>
                        </div>
                    `).join('')}
                </div>
                
                <div class="order-total">
                    <div class="order-total-label">Total</div>
                    <div class="order-total-price">$${Number(order.total).toLocaleString('es-AR')}</div>
                </div>
            </div>
        `).join('');
    } catch (error) {
        console.error('Error al cargar pedidos:', error);
        alert('❌ Error al cargar el historial de pedidos');
    }
}

// Obtener producto por ID desde el API
async function getProductById(id) {
    try {
        const response = await fetch(`${API_URL}/productos/${id}`);
        return await response.json();
    } catch (error) {
        console.error('Error al obtener producto:', error);
        return null;
    }
}

console.log('🛒 TechShop cargado - Conectado a MySQL');