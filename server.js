const express = require('express');
const cors = require('cors');
const db = require('./db');

const app = express();
const PORT = 3000;

// Middlewares
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// ========== RUTAS DE AUTENTICACIÓN ==========

// Registro de usuario
app.post('/api/register', (req, res) => {
    const { nombre, email, password } = req.body;
    
    // Verificar si el email ya existe
    db.query('SELECT * FROM usuarios WHERE email = ?', [email], (err, results) => {
        if (err) {
            return res.status(500).json({ error: 'Error en el servidor' });
        }
        
        if (results.length > 0) {
            return res.status(400).json({ error: 'El email ya está registrado' });
        }
        
        // Insertar nuevo usuario
        db.query(
            'INSERT INTO usuarios (nombre, email, password) VALUES (?, ?, ?)',
            [nombre, email, password],
            (err, result) => {
                if (err) {
                    return res.status(500).json({ error: 'Error al registrar usuario' });
                }
                res.json({ message: 'Usuario registrado exitosamente', userId: result.insertId });
            }
        );
    });
});

// Login de usuario
app.post('/api/login', (req, res) => {
    const { email, password } = req.body;
    
    db.query(
        'SELECT id, nombre, email FROM usuarios WHERE email = ? AND password = ?',
        [email, password],
        (err, results) => {
            if (err) {
                return res.status(500).json({ error: 'Error en el servidor' });
            }
            
            if (results.length === 0) {
                return res.status(401).json({ error: 'Email o contraseña incorrectos' });
            }
            
            res.json({ user: results[0] });
        }
    );
});

// ========== RUTAS DE PRODUCTOS ==========

// Obtener todos los productos
app.get('/api/productos', (req, res) => {
    db.query('SELECT * FROM productos', (err, results) => {
        if (err) {
            return res.status(500).json({ error: 'Error al obtener productos' });
        }
        res.json(results);
    });
});

// Buscar productos
app.get('/api/productos/buscar', (req, res) => {
    const { q } = req.query;
    
    db.query(
        'SELECT * FROM productos WHERE nombre LIKE ? OR categoria LIKE ?',
        [`%${q}%`, `%${q}%`],
        (err, results) => {
            if (err) {
                return res.status(500).json({ error: 'Error al buscar productos' });
            }
            res.json(results);
        }
    );
});

// Obtener un producto por ID
app.get('/api/productos/:id', (req, res) => {
    const { id } = req.params;
    
    db.query('SELECT * FROM productos WHERE id = ?', [id], (err, results) => {
        if (err) {
            return res.status(500).json({ error: 'Error al obtener producto' });
        }
        
        if (results.length === 0) {
            return res.status(404).json({ error: 'Producto no encontrado' });
        }
        
        res.json(results[0]);
    });
});

// ========== RUTAS DE PEDIDOS ==========

// Crear un pedido
app.post('/api/pedidos', (req, res) => {
    const { usuario_id, items, total } = req.body;
    
    // Insertar pedido
    db.query(
        'INSERT INTO pedidos (usuario_id, total) VALUES (?, ?)',
        [usuario_id, total],
        (err, result) => {
            if (err) {
                return res.status(500).json({ error: 'Error al crear pedido' });
            }
            
            const pedido_id = result.insertId;
            
            // Insertar items del pedido
            const itemsPromises = items.map(item => {
                return new Promise((resolve, reject) => {
                    db.query(
                        'INSERT INTO pedido_items (pedido_id, producto_id, cantidad, precio_unitario) VALUES (?, ?, ?, ?)',
                        [pedido_id, item.id, item.quantity, item.price],
                        (err) => {
                            if (err) reject(err);
                            else resolve();
                        }
                    );
                });
            });
            
            Promise.all(itemsPromises)
                .then(() => {
                    res.json({ message: 'Pedido creado exitosamente', pedido_id });
                })
                .catch(() => {
                    res.status(500).json({ error: 'Error al guardar items del pedido' });
                });
        }
    );
});

// Obtener pedidos de un usuario
app.get('/api/pedidos/usuario/:usuario_id', (req, res) => {
    const { usuario_id } = req.params;
    
    db.query(
        `SELECT p.id, p.total, p.fecha, p.estado
         FROM pedidos p
         WHERE p.usuario_id = ?
         ORDER BY p.fecha DESC`,
        [usuario_id],
        (err, pedidos) => {
            if (err) {
                return res.status(500).json({ error: 'Error al obtener pedidos' });
            }
            
            // Para cada pedido, obtener sus items
            const pedidosConItems = pedidos.map(pedido => {
                return new Promise((resolve, reject) => {
                    db.query(
                        `SELECT pi.cantidad, pi.precio_unitario, pr.nombre, pr.imagen, pr.categoria
                         FROM pedido_items pi
                         JOIN productos pr ON pi.producto_id = pr.id
                         WHERE pi.pedido_id = ?`,
                        [pedido.id],
                        (err, items) => {
                            if (err) reject(err);
                            else resolve({ ...pedido, items });
                        }
                    );
                });
            });
            
            Promise.all(pedidosConItems)
                .then(resultado => res.json(resultado))
                .catch(() => res.status(500).json({ error: 'Error al obtener detalles de pedidos' }));
        }
    );
});

// Iniciar servidor
app.listen(PORT, () => {
    console.log(`🚀 Servidor corriendo en http://localhost:${PORT}`);
});