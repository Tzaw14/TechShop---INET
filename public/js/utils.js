// js/utils.js - Funciones compartidas entre todas las páginas

const API_URL = 'http://localhost:3000/api';

// Verificar si el usuario tiene sesión activa
function checkAuth() {
    const currentUser = localStorage.getItem('currentUser');
    if (!currentUser && window.location.pathname !== '/index.html' && window.location.pathname !== '/register.html' && window.location.pathname !== '/') {
        window.location.href = 'index.html';
        return null;
    }
    return currentUser ? JSON.parse(currentUser) : null;
}

// Actualizar nombre de usuario en navbar
function updateUserName() {
    const userNameElement = document.getElementById('userName');
    if (userNameElement) {
        const user = checkAuth();
        if (user) {
            userNameElement.textContent = user.nombre;
        }
    }
}

// Manejar logout
function handleLogout() {
    if (confirm('¿Seguro que quieres cerrar sesión?')) {
        localStorage.removeItem('currentUser');
        localStorage.removeItem('cart');
        window.location.href = 'index.html';
    }
}

// Actualizar badge del carrito
function updateCartBadge() {
    const badge = document.getElementById('cartBadge');
    if (!badge) return;
    
    const cart = JSON.parse(localStorage.getItem('cart') || '[]');
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    
    if (totalItems > 0) {
        badge.textContent = totalItems;
        badge.classList.remove('hidden');
    } else {
        badge.classList.add('hidden');
    }
}

// Mostrar notificación temporal
function showNotification(message) {
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed; top: 100px; right: 20px;
        background: #1f2937; color: white;
        padding: 16px 24px; border-radius: 12px;
        box-shadow: 0 10px 30px rgba(0,0,0,0.3);
        z-index: 10000; font-weight: 500;
        animation: slideIn 0.3s ease-out;
    `;
    notification.textContent = message;
    
    if (!document.getElementById('notificationStyle')) {
        const style = document.createElement('style');
        style.id = 'notificationStyle';
        style.textContent = `
            @keyframes slideIn {
                from { transform: translateX(400px); opacity: 0; }
                to { transform: translateX(0); opacity: 1; }
            }
        `;
        document.head.appendChild(style);
    }
    
    document.body.appendChild(notification);
    setTimeout(() => notification.remove(), 3000);
}

// Obtener producto por ID desde el API
async function getProductById(id) {
    try {
        const response = await fetch(`${API_URL}/productos/${id}`);
        if (!response.ok) throw new Error('Producto no encontrado');
        return await response.json();
    } catch (error) {
        console.error('Error al obtener producto:', error);
        return null;
    }
}

// Inicializar elementos comunes al cargar la página
document.addEventListener('DOMContentLoaded', function() {
    updateUserName();
    updateCartBadge();
});