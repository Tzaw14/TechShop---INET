-- Crear base de datos INET
CREATE DATABASE IF NOT EXISTS INET;
USE INET;

-- Tabla de usuarios
CREATE TABLE usuarios (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    fecha_registro TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabla de productos
CREATE TABLE productos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    precio DECIMAL(10, 2) NOT NULL,
    categoria VARCHAR(50) NOT NULL,
    imagen VARCHAR(10) NOT NULL,
    stock INT NOT NULL DEFAULT 0,
    descripcion TEXT
);

-- Tabla de pedidos
CREATE TABLE pedidos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    usuario_id INT NOT NULL,
    total DECIMAL(10, 2) NOT NULL,
    fecha TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    estado VARCHAR(50) DEFAULT 'Completado',
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id)
);

-- Tabla de items del pedido
CREATE TABLE pedido_items (
    id INT AUTO_INCREMENT PRIMARY KEY,
    pedido_id INT NOT NULL,
    producto_id INT NOT NULL,
    cantidad INT NOT NULL,
    precio_unitario DECIMAL(10, 2) NOT NULL,
    FOREIGN KEY (pedido_id) REFERENCES pedidos(id),
    FOREIGN KEY (producto_id) REFERENCES productos(id)
);

-- Insertar productos iniciales
INSERT INTO productos (nombre, precio, categoria, imagen, stock, descripcion) VALUES
('Laptop HP', 89999.00, 'Electrónica', '💻', 10, 'Laptop de alto rendimiento para trabajo y gaming'),
('Mouse Logitech', 4500.00, 'Accesorios', '🖱️', 25, 'Mouse ergonómico con conexión inalámbrica'),
('Teclado Mecánico', 12000.00, 'Accesorios', '⌨️', 15, 'Teclado mecánico RGB para gamers'),
('Monitor 24"', 35000.00, 'Electrónica', '🖥️', 8, 'Monitor Full HD con tecnología IPS'),
('Auriculares', 8500.00, 'Audio', '🎧', 20, 'Auriculares con cancelación de ruido'),
('Webcam HD', 15000.00, 'Accesorios', '📷', 12, 'Cámara web 1080p para videollamadas'),
('Tablet Samsung', 45000.00, 'Electrónica', '📱', 6, 'Tablet con pantalla de 10 pulgadas'),
('Impresora', 28000.00, 'Oficina', '🖨️', 5, 'Impresora multifunción con WiFi'),
('Disco SSD 500GB', 18000.00, 'Almacenamiento', '💾', 30, 'Unidad de estado sólido de alta velocidad'),
('Cámara Web Pro', 22000.00, 'Audio', '📹', 10, 'Cámara profesional para streaming');