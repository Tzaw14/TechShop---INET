const mysql = require('mysql2');

// Configuración de conexión a MySQL
const connection = mysql.createConnection({
    host: 'localhost',
    user: 'root',           // Cambia si tu usuario es diferente
    password: '',           // Cambia si tienes contraseña
    database: 'INET'
});

// Conectar a la base de datos
connection.connect((err) => {
    if (err) {
        console.error('❌ Error conectando a la base de datos:', err);
        return;
    }
    console.log('✅ Conectado a la base de datos INET');
});

module.exports = connection;