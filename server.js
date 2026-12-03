require('dotenv').config();
const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const { Pool } = require('pg');
const path = require('path');
const multer = require('multer');
const fs = require('fs');
const { exec } = require('child_process');

const app = express();
const PORT = process.env.PORT || 3000;

// ...middlewares y configuración...

// Endpoint para guardar el QR generado en la inscripción
app.post('/api/save-qr-inscripcion', async (req, res) => {
    const { inscripcion_id, qr_code } = req.body;
    if (!inscripcion_id || !qr_code) {
        return res.status(400).json({ success: false, message: 'Faltan datos: id o qr_code.' });
    }
    try {
        const update = await pool.query('UPDATE inscriptions SET qr_code = $1 WHERE id = $2', [qr_code, inscripcion_id]);
        if (update.rowCount === 0) {
            return res.status(404).json({ success: false, message: 'Inscripción no encontrada.' });
        }
        res.json({ success: true, message: 'QR guardado correctamente.' });
    } catch (err) {
        console.error('Error guardando QR:', err);
        res.status(500).json({ success: false, message: 'Error al guardar el QR.' });
    }
});

// Endpoint para enviar código QR por email
app.post('/api/send-codigo-email', async (req, res) => {
    const { email, qrCode } = req.body;
    if (!email || !qrCode) {
        return res.status(400).json({ success: false, message: 'Faltan datos: email o código.' });
    }
    try {
        // Configuración de nodemailer
        const nodemailer = require('nodemailer');
        const transporter = nodemailer.createTransport({
            service: 'gmail',
            auth: {
                user: process.env.EMAIL_USER,
                pass: process.env.EMAIL_PASS
            }
        });
        const mailOptions = {
            from: process.env.EMAIL_USER,
            to: email,
            subject: 'Tu código QR para Monkey Ranch',
            html: `<h2>¡Gracias por tu inscripción!</h2><p>Adjunto tu código QR para acceso:</p><img src="${qrCode}" alt="QR" style="max-width:220px;">`
        };
        await transporter.sendMail(mailOptions);
        res.json({ success: true, message: 'Email enviado correctamente.' });
    } catch (err) {
        console.error('Error enviando email:', err);
        res.status(500).json({ success: false, message: 'Error al enviar el email.' });
    }
});
// ...existing code...
// Endpoint para guardar el QR generado en la inscripción
// Endpoint para enviar código QR por email
// (Mover estos endpoints después de la inicialización de app)

function backupDatabase() {
    exec('bash backup_database.sh', (error, stdout, stderr) => {
        if (error) {
            console.error(`Error al respaldar la base de datos: ${error.message}`);
            return;
        }
        if (stderr) {
            console.error(`stderr: ${stderr}`);
        }
        console.log(`stdout: ${stdout}`);
    });
}
// DELETE endpoint for comprobantes VIP
app.delete('/api/comprobantes-vip/:id', async (req, res) => {
    const { id } = req.params;
    try {
        const result = await pool.query('DELETE FROM comprobantes_vip WHERE id = $1 RETURNING id', [id]);
        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Comprobante VIP no encontrado'
            });
        }
        res.json({
            success: true,
            message: 'Comprobante VIP eliminado exitosamente'
        });
        backupDatabase();
    } catch (err) {
        console.error('Error deleting comprobante VIP:', err);
        return res.status(500).json({
            success: false,
            message: 'Error al eliminar el comprobante VIP'
        });
    }
});

// DELETE endpoint for comprobantes de estacionamiento
app.delete('/api/comprobantes-estacionamiento/:id', async (req, res) => {
    const { id } = req.params;
    try {
        const result = await pool.query('DELETE FROM comprobantes_estacionamiento WHERE id = $1 RETURNING id', [id]);
        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Comprobante de estacionamiento no encontrado'
            });
        }
        res.json({
            success: true,
            message: 'Comprobante de estacionamiento eliminado exitosamente'
        });
        backupDatabase();
    } catch (err) {
        console.error('Error deleting comprobante de estacionamiento:', err);
        return res.status(500).json({
            success: false,
            message: 'Error al eliminar el comprobante de estacionamiento'
        });
    }
});

// DELETE endpoint for comprobantes generales
app.delete('/api/comprobantes-generales/:id', async (req, res) => {
    const { id } = req.params;
    try {
        const result = await pool.query('DELETE FROM comprobantes_generales WHERE id = $1 RETURNING id', [id]);
        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Comprobante general no encontrado'
            });
        }
        res.json({
            success: true,
            message: 'Comprobante general eliminado exitosamente'
        });
        backupDatabase();
    } catch (err) {
        console.error('Error deleting comprobante general:', err);
        return res.status(500).json({
            success: false,
            message: 'Error al eliminar el comprobante general'
        });
    }
});
// Deployed: 2026-02-20 15:15 UTC - Force rebuild with lastVisitTime query
// ...existing code...
// Endpoint para obtener el fondo base64
app.get('/api/fondo', async (req, res) => {
    try {
        const result = await pool.query('SELECT imagen_base64 FROM fondos WHERE nombre = $1 LIMIT 1', ['moviles']);
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Fondo no encontrado' });
        }
        res.json({ imagen_base64: result.rows[0].imagen_base64 });
    } catch (err) {
        res.status(500).json({ error: 'Error al obtener fondo' });
    }
});

// ...existing code...

// ...existing code...

// ...existing code...
// ...existing code...

// ...eliminado, ya está declarado más abajo

// Crear carpeta de uploads si no existe
// ...eliminado, ya está declarado más arriba

// Configuración de multer
// ...eliminado, ya está declarado más arriba

// Crear carpeta de uploads si no existe
const uploadDir = 'uploads';
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir);
}

// Configuración de multer
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
        cb(null, Date.now() + '-' + file.originalname);
    }
});

const upload = multer({ 
    storage: storage,
    limits: { fileSize: 10 * 1024 * 1024 }, // 10MB max
    fileFilter: (req, file, cb) => {
        const allowed = ['image/jpeg', 'image/png', 'image/gif', 'application/pdf'];
        if (allowed.includes(file.mimetype)) {
            cb(null, true);
        } else {
            cb(new Error('Tipo de archivo no permitido'));
        }
    }
});

// Middleware
app.use(cors({
    origin: '*',  // Permitir cualquier origen para debugging
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: false
}));
app.use(express.json({ limit: '30mb' }));
app.use(bodyParser.json({ limit: '30mb' }));
app.use(bodyParser.urlencoded({ limit: '30mb', extended: true }));

// Request logging middleware for API routes
app.use((req, res, next) => {
    if (req.path.startsWith('/api/')) {
        console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`, {
            headers: req.headers,
            body: req.body
        });
    }
    next();
});

function shouldCountPageVisit(req) {
    if (req.method !== 'GET') {
        return false;
    }
    if (req.path.startsWith('/api/') || req.path.startsWith('/uploads')) {
        return false;
    }
    // Excluir admin completamente
    if (req.path.endsWith('admin.html') || req.path === '/admin.html') {
        return false;
    }
    if (/\.(css|js|png|jpg|jpeg|gif|svg|ico|webp|map)$/i.test(req.path)) {
        return false;
    }
    const acceptHeader = req.headers.accept || '';
    return acceptHeader.includes('text/html');
}

async function recordPageVisit() {
    await pool.query(
        `INSERT INTO page_visits (visit_date, count, last_visit_timestamp)
         VALUES (CURRENT_DATE, 1, CURRENT_TIMESTAMP)
         ON CONFLICT (visit_date)
         DO UPDATE SET count = page_visits.count + 1, last_visit_timestamp = CURRENT_TIMESTAMP`
    );
}

// Track page visits for HTML pages
app.use((req, res, next) => {
    if (shouldCountPageVisit(req)) {
        recordPageVisit().catch(err => {
            console.error('Error recording page visit:', err.message);
        });
    }
    next();
});

// Servir archivos estáticos desde la carpeta uploads
app.use('/uploads', express.static('uploads'));

// API routes should come BEFORE static file serving
// This ensures /api/* requests don't try to find static files first

// PostgreSQL Database setup
function getDatabaseConnectionString() {
    if (process.env.DATABASE_URL) {
        return process.env.DATABASE_URL;
    }

    const host = process.env.DATABASE_HOST;
    const user = process.env.DATABASE_USER;
    const database = process.env.DATABASE_NAME;
    const password = process.env.DATABASE_PASSWORD;

    if (host && user && database) {
        const encodedUser = encodeURIComponent(user);
        const encodedPassword = password ? encodeURIComponent(password) : '';
        return `postgresql://${encodedUser}${password ? `:${encodedPassword}` : ''}@${host}/${database}`;
    }

    return 'postgresql://localhost:5432/monkey_ranch';
}

const pool = new Pool({
    connectionString: getDatabaseConnectionString(),
    ssl: process.env.DATABASE_URL ? { rejectUnauthorized: false } : (process.env.DATABASE_HOST && !['localhost', '127.0.0.1', '::1'].includes(process.env.DATABASE_HOST) ? { rejectUnauthorized: false } : false)
});

// Test connection and initialize
pool.connect((err, client, release) => {
    if (err) {
        console.error('Error connecting to PostgreSQL:', err);
    } else {
        console.log('Connected to PostgreSQL database');
        release();
        initializeDatabase();
    }
});

// Initialize database tables
async function initializeDatabase() {
    try {
        // Contacts table (general contact form)
        await pool.query(`
            CREATE TABLE IF NOT EXISTS contacts (
                id SERIAL PRIMARY KEY,
                nombre VARCHAR(255) NOT NULL,
                email VARCHAR(255) NOT NULL,
                telefono VARCHAR(50),
                mensaje TEXT NOT NULL,
                instagram VARCHAR(255),
                facebook VARCHAR(255),
                club_exclusivo VARCHAR(50),
                fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);
        
        // Add telefono column if it doesn't exist
        await pool.query(`
            ALTER TABLE contacts 
            ADD COLUMN IF NOT EXISTS telefono VARCHAR(50)
        `);
        
        // Add instagram column if it doesn't exist
        await pool.query(`
            ALTER TABLE contacts 
            ADD COLUMN IF NOT EXISTS instagram VARCHAR(255)
        `);
        
        // Add facebook column if it doesn't exist
        await pool.query(`
            ALTER TABLE contacts 
            ADD COLUMN IF NOT EXISTS facebook VARCHAR(255)
        `);

        // Add club_exclusivo column if it doesn't exist
        await pool.query(`
            ALTER TABLE contacts 
            ADD COLUMN IF NOT EXISTS club_exclusivo VARCHAR(50)
        `);
        
        console.log('Contacts table ready');

        // Responsivas / waiver forms
        await pool.query(`
            CREATE TABLE IF NOT EXISTS responsivas (
                id SERIAL PRIMARY KEY,
                nombre VARCHAR(255) NOT NULL,
                email VARCHAR(255) NOT NULL,
                telefono VARCHAR(50) NOT NULL,
                fecha_nacimiento DATE NOT NULL,
                documento_tipo VARCHAR(100) NOT NULL,
                documento_numero VARCHAR(100) NOT NULL,
                direccion TEXT NOT NULL,
                emergencia_nombre VARCHAR(255) NOT NULL,
                emergencia_telefono VARCHAR(50) NOT NULL,
                servicio VARCHAR(100) NOT NULL,
                observaciones TEXT,
                consentimiento BOOLEAN NOT NULL DEFAULT FALSE,
                firma TEXT,
                fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);
        await pool.query(`ALTER TABLE responsivas ADD COLUMN IF NOT EXISTS firma TEXT`);
        await pool.query(`ALTER TABLE responsivas ADD COLUMN IF NOT EXISTS ine_imagen TEXT`);
        console.log('Responsivas table ready');

        // Page visits table
        await pool.query(`
            CREATE TABLE IF NOT EXISTS page_visits (
                visit_date DATE PRIMARY KEY,
                count INT NOT NULL DEFAULT 0,
                last_visit_timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);
        // Agregar columna last_visit_timestamp si no existe
        await pool.query(`
            ALTER TABLE page_visits
            ADD COLUMN IF NOT EXISTS last_visit_timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        `);
        console.log('Page visits table ready');

        // VIP registrations table
        await pool.query(`
            CREATE TABLE IF NOT EXISTS vip_registrations (
                id SERIAL PRIMARY KEY,
                nombre VARCHAR(255) NOT NULL,
                email VARCHAR(255) NOT NULL,
                whatsapp VARCHAR(50) NOT NULL,
                boletos VARCHAR(50) NOT NULL,
                fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);
        console.log('VIP registrations table ready');

        // Inscriptions table (motocross/trackday)
        await pool.query(`
            CREATE TABLE IF NOT EXISTS inscriptions (
                id SERIAL PRIMARY KEY,
                nombre VARCHAR(255) NOT NULL,
                email VARCHAR(255) NOT NULL,
                telefono VARCHAR(50) NOT NULL,
                cc VARCHAR(50) NOT NULL,
                club_exclusivo VARCHAR(50),
                edad INT,
                numero_moto VARCHAR(100),
                numero_licencia VARCHAR(100),
                categoria VARCHAR(100),
                fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                comprobante TEXT,
                comprobante_tipo VARCHAR(50),
                transponder_option VARCHAR(50),
                transponder_number VARCHAR(100),
                transponder_brand VARCHAR(100),
                transponder_model VARCHAR(100),
                transponder_notes TEXT,
                total_cost VARCHAR(50)
            )
        `);
        // Eliminar columnas personas y vehiculos si existen
        await pool.query(`
            ALTER TABLE inscriptions 
            DROP COLUMN IF EXISTS personas,
            DROP COLUMN IF EXISTS vehiculos
        `);
        console.log('Inscriptions table ready');

        // Ticket purchases (General) table
        await pool.query(`
            CREATE TABLE IF NOT EXISTS ticket_purchases (
                id SERIAL PRIMARY KEY,
                nombre VARCHAR(255) NOT NULL,
                email VARCHAR(255) NOT NULL,
                telefono VARCHAR(50) NOT NULL,
                cantidad INT NOT NULL,
                fecha_evento DATE NOT NULL,
                precio VARCHAR(50) NOT NULL,
                comprobante BYTEA,
                comprobante_tipo VARCHAR(50),
                fecha_compra TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);
        
        // Add comprobante columns if they don't exist and ensure proper type
        try {
            await pool.query(`
                ALTER TABLE ticket_purchases 
                ADD COLUMN IF NOT EXISTS comprobante TEXT,
                ADD COLUMN IF NOT EXISTS comprobante_tipo VARCHAR(50)
            `);
        } catch (e) {
            // Column might already exist, try to alter its type
            try {
                await pool.query(`ALTER TABLE ticket_purchases ALTER COLUMN comprobante TYPE TEXT`);
            } catch (e2) {}
        }
        console.log('Ticket purchases table ready');

        // VIP ticket purchases table
        await pool.query(`
            CREATE TABLE IF NOT EXISTS vip_purchases (
                id SERIAL PRIMARY KEY,
                nombre VARCHAR(255) NOT NULL,
                email VARCHAR(255) NOT NULL,
                telefono VARCHAR(50) NOT NULL,
                cantidad INT NOT NULL,
                duracion INT NOT NULL,
                fecha_evento DATE NOT NULL,
                precio VARCHAR(50) NOT NULL,
                comprobante BYTEA,
                comprobante_tipo VARCHAR(50),
                fecha_compra TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);
        
        // Add comprobante columns if they don't exist and ensure proper type
        try {
            await pool.query(`
                ALTER TABLE vip_purchases 
                ADD COLUMN IF NOT EXISTS comprobante TEXT,
                ADD COLUMN IF NOT EXISTS comprobante_tipo VARCHAR(50)
            `);
        } catch (e) {
            // Column might already exist, try to alter its type
            try {
                await pool.query(`ALTER TABLE vip_purchases ALTER COLUMN comprobante TYPE TEXT`);
            } catch (e2) {}
        }
        console.log('VIP purchases table ready');

        // Parking purchases table
        await pool.query(`
            CREATE TABLE IF NOT EXISTS parking_purchases (
                id SERIAL PRIMARY KEY,
                nombre VARCHAR(255) NOT NULL,
                email VARCHAR(255) NOT NULL,
                telefono VARCHAR(50) NOT NULL,
                placas VARCHAR(50),
                cantidad INT NOT NULL,
                fecha_evento DATE,
                precio VARCHAR(50) NOT NULL,
                comprobante BYTEA,
                comprobante_tipo VARCHAR(50),
                fecha_compra TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);
        
        // Add comprobante columns if they don't exist and ensure proper type
        try {
            await pool.query(`
                ALTER TABLE parking_purchases 
                ADD COLUMN IF NOT EXISTS comprobante TEXT,
                ADD COLUMN IF NOT EXISTS comprobante_tipo VARCHAR(50)
            `);
        } catch (e) {
            // Column might already exist, try to alter its type
            try {
                await pool.query(`ALTER TABLE parking_purchases ALTER COLUMN comprobante TYPE TEXT`);
            } catch (e2) {}
        }
        console.log('Parking purchases table ready');

        // Comprobantes Generales table
        await pool.query(`
            CREATE TABLE IF NOT EXISTS comprobantes_generales (
                id SERIAL PRIMARY KEY,
                nombre VARCHAR(255) NOT NULL,
                email VARCHAR(255) NOT NULL,
                telefono VARCHAR(50) NOT NULL,
                cantidad INT NOT NULL,
                total VARCHAR(50) NOT NULL,
                fecha_evento DATE NOT NULL,
                comprobante BYTEA NOT NULL,
                comprobante_tipo VARCHAR(50),
                fecha_carga TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);
        
        // Add comprobante columns if they don't exist and ensure proper type
        try {
            await pool.query(`
                ALTER TABLE comprobantes_generales 
                DROP COLUMN IF EXISTS comprobante_url,
                ADD COLUMN IF NOT EXISTS comprobante TEXT,
                ADD COLUMN IF NOT EXISTS comprobante_tipo VARCHAR(50)
            `);
        } catch (e) {
            // Column might already exist, try to alter its type
            try {
                await pool.query(`ALTER TABLE comprobantes_generales ALTER COLUMN comprobante TYPE TEXT`);
            } catch (e2) {}
        }
        console.log('Comprobantes Generales table ready');

        // Comprobantes VIP table
        await pool.query(`
            CREATE TABLE IF NOT EXISTS comprobantes_vip (
                id SERIAL PRIMARY KEY,
                nombre VARCHAR(255) NOT NULL,
                email VARCHAR(255) NOT NULL,
                telefono VARCHAR(50) NOT NULL,
                cantidad INT NOT NULL,
                duracion INT NOT NULL,
                total VARCHAR(50) NOT NULL,
                fecha_evento DATE NOT NULL,
                comprobante BYTEA NOT NULL,
                comprobante_tipo VARCHAR(50),
                fecha_carga TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);
        
        // Add comprobante columns if they don't exist and ensure proper type
        try {
            await pool.query(`
                ALTER TABLE comprobantes_vip 
                DROP COLUMN IF EXISTS comprobante_url,
                ADD COLUMN IF NOT EXISTS comprobante TEXT,
                ADD COLUMN IF NOT EXISTS comprobante_tipo VARCHAR(50)
            `);
        } catch (e) {
            // Column might already exist, try to alter its type
            try {
                await pool.query(`ALTER TABLE comprobantes_vip ALTER COLUMN comprobante TYPE TEXT`);
            } catch (e2) {}
        }
        console.log('Comprobantes VIP table ready');

        // Comprobantes Estacionamiento table
        await pool.query(`
            CREATE TABLE IF NOT EXISTS comprobantes_estacionamiento (
                id SERIAL PRIMARY KEY,
                nombre VARCHAR(255) NOT NULL,
                email VARCHAR(255) NOT NULL,
                telefono VARCHAR(50) NOT NULL,
                placas VARCHAR(50) NOT NULL,
                cantidad INT NOT NULL,
                total VARCHAR(50) NOT NULL,
                fecha_evento DATE NOT NULL,
                comprobante BYTEA NOT NULL,
                comprobante_tipo VARCHAR(50),
                fecha_carga TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);
        
        // Add comprobante columns if they don't exist and ensure proper type
        try {
            await pool.query(`
                ALTER TABLE comprobantes_estacionamiento 
                DROP COLUMN IF EXISTS comprobante_url,
                ADD COLUMN IF NOT EXISTS comprobante TEXT,
                ADD COLUMN IF NOT EXISTS comprobante_tipo VARCHAR(50)
            `);
        } catch (e) {
            // Column might already exist, try to alter its type
            try {
                await pool.query(`ALTER TABLE comprobantes_estacionamiento ALTER COLUMN comprobante TYPE TEXT`);
            } catch (e2) {}
        }
        console.log('Comprobantes Estacionamiento table ready');

        // Codes table - stores code images with contact info
        await pool.query(`
            CREATE TABLE IF NOT EXISTS codigos (
                id SERIAL PRIMARY KEY,
                imagen TEXT NOT NULL,
                nombre VARCHAR(255) NOT NULL,
                correo VARCHAR(255) NOT NULL,
                telefono VARCHAR(50) NOT NULL,
                fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);
        console.log('Codigos table ready');

        // Transponder table - stores transponder registration data
        await pool.query(`
            CREATE TABLE IF NOT EXISTS transponder (
                id SERIAL PRIMARY KEY,
                inscripcion_id INT REFERENCES inscriptions(id) ON DELETE CASCADE,
                transponder_option VARCHAR(50) NOT NULL,
                transponder_brand VARCHAR(100),
                transponder_model VARCHAR(100),
                transponder_notes TEXT,
                fecha_registro TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);
        console.log('Transponder table ready');
    } catch (err) {
        console.error('Error creating tables:', err);
    }
}

// Routes
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

// Health check endpoint
app.get('/api/status', (req, res) => {
    res.json({ 
        success: true, 
        message: 'Backend is running',
        timestamp: new Date().toISOString()
    });
});

// GET endpoint to fetch all contacts (admin use)
// DELETE endpoint to remove a contact by id
app.delete('/api/contacts/:id', async (req, res) => {
    const { id } = req.params;
    try {
        const result = await pool.query('DELETE FROM contacts WHERE id = $1 RETURNING id', [id]);
        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Contacto no encontrado'
            });
        }
        res.json({
            success: true,
            message: 'Contacto eliminado exitosamente'
        });
    } catch (err) {
        console.error('Error deleting contact:', err);
        return res.status(500).json({
            success: false,
            message: 'Error al eliminar el contacto'
        });
    }
});
app.get('/api/contacts', async (req, res) => {
    try {
        const result = await pool.query('SELECT * FROM contacts ORDER BY fecha_creacion DESC');

        res.json({
            success: true,
            count: result.rows.length,
            data: result.rows
        });
    } catch (err) {
        console.error('Error fetching contacts:', err);
        return res.status(500).json({
            success: false,
            message: 'Error al obtener contactos'
        });
    }
});

// POST endpoint for contact form
app.post('/api/contact', async (req, res) => {
    const { nombre, email, telefono, mensaje } = req.body;

    // Validation
    if (!nombre || !email || !telefono || !mensaje) {
        return res.status(400).json({
            success: false,
            message: 'Por favor, completa todos los campos'
        });
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        return res.status(400).json({
            success: false,
            message: 'Por favor, ingresa un email válido'
        });
    }

    // Get optional social media fields
    const instagram = req.body.instagram || null;
    const facebook = req.body.facebook || null;
    const club_exclusivo = req.body.club_exclusivo || null;

    // Insert into database
    try {
        const result = await pool.query(
            'INSERT INTO contacts (nombre, email, telefono, mensaje, instagram, facebook, club_exclusivo) VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING id',
            [nombre, email, telefono, mensaje, instagram, facebook, club_exclusivo]
        );

        res.status(201).json({
            success: true,
            message: '¡Gracias por tu mensaje! Nos pondremos en contacto pronto.',
            id: result.rows[0].id
        });
    } catch (err) {
        console.error('Error inserting contact:', err);
        return res.status(500).json({
            success: false,
            message: 'Error al guardar el contacto'
        });
    }
});

// POST endpoint for VIP registration
app.post('/api/vip', async (req, res) => {
    const { nombre, email, whatsapp, boletos } = req.body;

    // Validation
    if (!nombre || !email || !whatsapp || !boletos) {
        return res.status(400).json({
            success: false,
            message: 'Por favor, completa todos los campos'
        });
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        return res.status(400).json({
            success: false,
            message: 'Por favor, ingresa un email válido'
        });
    }

    // Insert into database
    try {
        const result = await pool.query(
            'INSERT INTO vip_registrations (nombre, email, whatsapp, boletos) VALUES ($1, $2, $3, $4) RETURNING id',
            [nombre, email, whatsapp, boletos]
        );

        res.status(201).json({
            success: true,
            message: '¡Gracias por tu registro VIP! Nos pondremos en contacto pronto.',
            id: result.rows[0].id
        });
    } catch (err) {
        console.error('Error inserting VIP registration:', err);
        return res.status(500).json({
            success: false,
            message: 'Error al guardar el registro VIP'
        });
    }
});

// GET endpoint to fetch all VIP registrations
app.get('/api/vip', async (req, res) => {
    try {
        const result = await pool.query('SELECT * FROM vip_registrations ORDER BY fecha_creacion DESC');

        res.json({
            success: true,
            count: result.rows.length,
            data: result.rows
        });
    } catch (err) {
        console.error('Error fetching VIP registrations:', err);
        return res.status(500).json({
            success: false,
            message: 'Error al obtener registros VIP'
        });
    }
});

// POST endpoint for inscriptions (motocross/trackday)
app.post('/api/inscripcion', async (req, res) => {
    const { nombre, email, telefono, cc, club_exclusivo, edad, numero_moto, numero_licencia, categoria, comprobante, comprobante_tipo, total, transponder, transponder_brand, transponder_model, transponder_notes } = req.body;

    // Log incoming data for debugging
    console.log('POST /api/inscripcion - req.body:', req.body);

    // Validation
    if (!nombre || !email || !telefono || !cc || !edad || !numero_moto || !numero_licencia) {
        console.warn('Faltan campos requeridos:', { nombre, email, telefono, cc, edad, numero_moto, numero_licencia });
        return res.status(400).json({
            success: false,
            message: 'Por favor, completa todos los campos requeridos'
        });
    }
    // Validar comprobante y total
    if (!comprobante || !comprobante_tipo || !total) {
        return res.status(400).json({
            success: false,
            message: 'Faltan comprobante, tipo de comprobante o total.'
        });
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        console.warn('Email inválido:', email);
        return res.status(400).json({
            success: false,
            message: 'Por favor, ingresa un email válido'
        });
    }

    // Verificar si ya existe una inscripción con el mismo email
    try {
        const existing = await pool.query(
            'SELECT id FROM inscriptions WHERE email = $1',
            [email]
        );
        if (existing.rows.length > 0) {
            return res.status(409).json({
                success: false,
                message: 'Ya existe una inscripción con este email',
                id: existing.rows[0].id
            });
        }
        const result = await pool.query(
            `INSERT INTO inscriptions 
                (nombre, email, telefono, cc, club_exclusivo, edad, numero_moto, numero_licencia, categoria, comprobante, comprobante_tipo, total_cost, transponder_option, transponder_brand, transponder_model, transponder_notes)
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16) RETURNING id`,
            [
                nombre, email, telefono, cc, club_exclusivo || null, parseInt(edad), numero_moto, numero_licencia, categoria || null,
                comprobante, comprobante_tipo, total,
                transponder || null, transponder_brand || null, transponder_model || null, transponder_notes || null
            ]
        );
        res.status(201).json({
            success: true,
            message: '¡Inscripción completada! Te contactaremos pronto.',
            id: result.rows[0].id
        });
    } catch (err) {
        console.error('Error inserting inscription:', err);
        // Log detailed error info
        if (err && err.detail) {
            console.error('Detalle del error:', err.detail);
        }
        return res.status(500).json({
            success: false,
            message: 'Error al guardar la inscripción',
            error: err.message || err.toString()
        });
    }
});

// GET endpoint to fetch all inscriptions
app.get('/api/inscripciones', async (req, res) => {
    try {

        const result = await pool.query(`
            SELECT 
                i.*,
                COALESCE(t.transponder_option, i.transponder_option) AS transponder_option,
                COALESCE(t.transponder_brand, i.transponder_brand) AS transponder_brand,
                COALESCE(t.transponder_model, i.transponder_model) AS transponder_model,
                COALESCE(t.transponder_notes, i.transponder_notes) AS transponder_notes
            FROM inscriptions i
            LEFT JOIN transponder t ON i.id = t.inscripcion_id
            ORDER BY i.fecha_creacion DESC
        `);

        res.json({
            success: true,
            count: result.rows.length,
            data: result.rows
        });
    } catch (err) {
        console.error('Error fetching inscriptions:', err);
        return res.status(500).json({
            success: false,
            message: 'Error al obtener inscripciones'
        });
    }
});

// DELETE endpoint for inscriptions
app.delete('/api/inscripciones/:id', async (req, res) => {
    const { id } = req.params;

    try {
        const result = await pool.query('DELETE FROM inscriptions WHERE id = $1 RETURNING id', [id]);

        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Inscripción no encontrada'
            });
        }

        res.json({
            success: true,
            message: 'Inscripción eliminada exitosamente'
        });
    } catch (err) {
        console.error('Error deleting inscription:', err);
        return res.status(500).json({
            success: false,
            message: 'Error al eliminar la inscripción'
        });
    }
});

// POST endpoint for inscription proof of payment
app.post('/api/inscription-proof', async (req, res) => {
    try {
        const { 
            nombre, email, telefono, cantidad, fecha_evento, total, inscripcion_id, 
            comprobante_base64, comprobante_tipo, 
            transponder_option, transponder_brand, transponder_model, transponder_notes 
        } = req.body;

        // LOGS INICIALES
        console.log('--- INSCRIPTION PROOF REQUEST ---');
        console.log('Request body:', req.body);
        console.log('inscripcion_id recibido:', inscripcion_id);
        console.log('nombre:', nombre, 'email:', email);

        if (!comprobante_base64) {
            console.log('Falta comprobante_base64');
            return res.status(400).json({
                success: false,
                message: 'Por favor, sube un comprobante'
            });
        }

        console.log('Inscription proof upload - Base64:', { nombre, email, tipo: comprobante_tipo, size: comprobante_base64.length });
        
        // Validate base64
        if (!/^[A-Za-z0-9+/=]*$/.test(comprobante_base64)) {
            console.log('Formato de archivo inválido');
            return res.status(400).json({
                success: false,
                message: 'Formato de archivo inválido'
            });
        }

        // Store base64 string directly (simpler and avoids encoding issues)
        const comprobanteData = comprobante_base64;

        // Get the inscription ID from the latest inscription if not provided
        let inscriptionId = inscripcion_id;
        if (!inscriptionId) {
            console.log('inscripcion_id no proporcionado, buscando por nombre/email...');
            const latestInscription = await pool.query(
                'SELECT id FROM inscriptions WHERE nombre = $1 AND email = $2 ORDER BY fecha_creacion DESC LIMIT 1',
                [nombre, email]
            );
            if (latestInscription.rows.length > 0) {
                inscriptionId = latestInscription.rows[0].id;
                console.log('inscriptionId encontrado por nombre/email:', inscriptionId);
            } else {
                console.log('No se encontró inscripción por nombre/email');
            }
        }
        
        // LOG: Verifica si el id existe en la base
        if (inscriptionId) {
            const checkInscription = await pool.query('SELECT id FROM inscriptions WHERE id = $1', [inscriptionId]);
            if (checkInscription.rows.length === 0) {
                console.log('inscriptionId no existe en inscriptions:', inscriptionId);
                return res.status(404).json({
                    success: false,
                    message: 'Inscripcion no encontrada para guardar el comprobante'
                });
            } else {
                console.log('inscriptionId existe en inscriptions:', inscriptionId);
            }
        } else {
            console.log('inscriptionId sigue siendo null/undefined');
            return res.status(404).json({
                success: false,
                message: 'Inscripcion no encontrada para guardar el comprobante'
            });
        }

        // Store base64 string directly in TEXT column
        try {
            // Actualizar comprobante, tipo, total_cost y transponder_option en inscriptions
            const updateResult = await pool.query(
                `UPDATE inscriptions SET 
                    comprobante = $1,
                    comprobante_tipo = $2,
                    total_cost = $3,
                    transponder_option = $4
                WHERE id = $5`,
                [comprobanteData, comprobante_tipo, total, transponder_option, inscriptionId]
            );

            if (updateResult.rowCount === 0) {
                console.log('No se pudo actualizar inscription, rowCount=0');
                return res.status(404).json({
                    success: false,
                    message: 'Inscripcion no encontrada para guardar el comprobante'
                });
            }

            // Store transponder data in separate table
            if (transponder_option) {
                // Check if transponder record already exists
                const existingTransponder = await pool.query(
                    'SELECT id FROM transponder WHERE inscripcion_id = $1',
                    [inscriptionId]
                );

                if (existingTransponder.rows.length > 0) {
                    // Update existing record
                    await pool.query(
                        `UPDATE transponder SET 
                            transponder_option = $1,
                            transponder_brand = $2,
                            transponder_model = $3,
                            transponder_notes = $4,
                            fecha_registro = CURRENT_TIMESTAMP
                        WHERE inscripcion_id = $5`,
                        [transponder_option, transponder_brand, transponder_model, transponder_notes, inscriptionId]
                    );
                } else {
                    // Insert new record
                    await pool.query(
                        `INSERT INTO transponder 
                            (inscripcion_id, transponder_option, transponder_brand, transponder_model, transponder_notes) 
                        VALUES ($1, $2, $3, $4, $5)`,
                        [inscriptionId, transponder_option, transponder_brand, transponder_model, transponder_notes]
                    );
                }
            }
        } catch (updateErr) {
            console.error('Error updating inscription:', updateErr.message);
            throw updateErr;
        }

        res.json({
            success: true,
            message: '¡Comprobante recibido! Verificaremos tu inscripción pronto.',
            inscripcion_id: inscriptionId
        });
    } catch (err) {
        console.error('Error uploading inscription proof:', err.message, err.stack);
        return res.status(500).json({
            success: false,
            message: 'Error al guardar el comprobante: ' + err.message
        });
    }
});

// POST endpoint for ticket purchases (General)
app.post('/api/ticket-purchase', async (req, res) => {
    const { nombre, email, telefono, cantidad, fecha_evento, precio, comprobante } = req.body;

    // Validation
    if (!nombre || !email || !telefono || !cantidad || !fecha_evento) {
        return res.status(400).json({
            success: false,
            message: 'Por favor, completa todos los campos'
        });
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        return res.status(400).json({
            success: false,
            message: 'Por favor, ingresa un email válido'
        });
    }

    try {
        const result = await pool.query(
            'INSERT INTO ticket_purchases (nombre, email, telefono, cantidad, fecha_evento, precio, comprobante) VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING id',
            [nombre, email, telefono, parseInt(cantidad), fecha_evento, precio, comprobante || null]
        );

        res.status(201).json({
            success: true,
            message: '¡Compra de tickets procesada exitosamente! Nos contactaremos pronto.',
            id: result.rows[0].id
        });
    } catch (err) {
        console.error('Error inserting ticket purchase:', err);
        return res.status(500).json({
            success: false,
            message: 'Error al guardar la compra'
        });
    }
});

// POST endpoint for uploading ticket proof
app.post('/api/ticket-purchase-proof', async (req, res) => {
    try {
        const { nombre, email, telefono, cantidad, fecha_evento, total, compra_id, comprobante_base64, comprobante_tipo } = req.body;

        if (!comprobante_base64) {
            return res.status(400).json({
                success: false,
                message: 'Por favor, sube un comprobante'
            });
        }

        console.log('Ticket proof upload - Base64:', { nombre, email, tipo: comprobante_tipo, size: comprobante_base64.length });
        
        // Validate base64
        if (!/^[A-Za-z0-9+/=]*$/.test(comprobante_base64)) {
            return res.status(400).json({
                success: false,
                message: 'Formato de archivo inválido'
            });
        }

        // Store base64 string directly (simpler and avoids encoding issues)
        const comprobanteData = comprobante_base64;

        // Get the purchase ID from the latest ticket purchase if not provided
        let purchaseId = compra_id;
        if (!purchaseId) {
            const latestPurchase = await pool.query(
                'SELECT id FROM ticket_purchases WHERE nombre = $1 AND email = $2 ORDER BY fecha_compra DESC LIMIT 1',
                [nombre, email]
            );
            if (latestPurchase.rows.length > 0) {
                purchaseId = latestPurchase.rows[0].id;
            }
        }
        
        if (purchaseId) {
            // Store base64 string directly in TEXT column
            try {
                await pool.query(
                    'UPDATE ticket_purchases SET comprobante = $1, comprobante_tipo = $2 WHERE id = $3',
                    [comprobanteData, comprobante_tipo || 'application/octet-stream', purchaseId]
                );
            } catch (updateErr) {
                console.error('Error updating ticket purchase:', updateErr.message);
                throw updateErr;
            }
        }
        
        // Also insert into comprobantes_generales table
        try {
            await pool.query(
                'INSERT INTO comprobantes_generales (nombre, email, telefono, cantidad, total, fecha_evento, comprobante, comprobante_tipo) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)',
                [nombre, email, telefono, cantidad, total, fecha_evento, comprobanteData, comprobante_tipo || 'application/octet-stream']
            );
            console.log('Inserted into comprobantes_generales for:', email);
        } catch (insertErr) {
            console.warn('Warning: Could not insert into comprobantes_generales:', insertErr.message);
        }

        res.json({
            success: true,
            message: '¡Comprobante recibido! Verificaremos tu pago pronto.',
            compra_id: purchaseId
        });
    } catch (err) {
        console.error('Error uploading ticket proof:', err.message, err.stack);
        return res.status(500).json({
            success: false,
            message: 'Error al guardar el comprobante: ' + err.message
        });
    }
});

// GET endpoint to fetch all ticket purchases
app.get('/api/ticket-purchases', async (req, res) => {
    try {
        const result = await pool.query('SELECT * FROM ticket_purchases ORDER BY fecha_compra DESC');

        res.json({
            success: true,
            count: result.rows.length,
            data: result.rows
        });
    } catch (err) {
        console.error('Error fetching ticket purchases:', err);
        return res.status(500).json({
            success: false,
            message: 'Error al obtener compras de tickets'
        });
    }
});

// DELETE endpoint for ticket purchases
app.delete('/api/ticket-purchases/:id', async (req, res) => {
    const { id } = req.params;

    try {

        // Then delete the ticket purchase
        const result = await pool.query('DELETE FROM ticket_purchases WHERE id = $1 RETURNING id', [id]);

        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Compra de ticket no encontrada'
            });
        }

        res.json({
            success: true,
            message: 'Ticket eliminado exitosamente'
        });
    } catch (err) {
        console.error('Error deleting ticket purchase:', err);
        return res.status(500).json({
            success: false,
            message: 'Error al eliminar el ticket'
        });
    }
});

// POST endpoint for VIP ticket purchases
app.post('/api/vip-purchase', async (req, res) => {
    const { nombre, email, telefono, cantidad, duracion, fecha_evento, precio, comprobante } = req.body;

    // Validation
    if (!nombre || !email || !telefono || !cantidad || !duracion || !fecha_evento) {
        return res.status(400).json({
            success: false,
            message: 'Por favor, completa todos los campos'
        });
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        return res.status(400).json({
            success: false,
            message: 'Por favor, ingresa un email válido'
        });
    }

    try {
        const result = await pool.query(
            'INSERT INTO vip_purchases (nombre, email, telefono, cantidad, duracion, fecha_evento, precio, comprobante) VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING id',
            [nombre, email, telefono, parseInt(cantidad), parseInt(duracion), fecha_evento, precio, comprobante || null]
        );

        res.status(201).json({
            success: true,
            message: '¡Compra VIP procesada exitosamente! Nos contactaremos pronto.',
            id: result.rows[0].id
        });
    } catch (err) {
        console.error('Error inserting VIP purchase:', err);
        return res.status(500).json({
            success: false,
            message: 'Error al guardar la compra VIP'
        });
    }
});

// POST endpoint for uploading VIP ticket proof
app.post('/api/vip-purchase-proof', async (req, res) => {
    try {
        const { nombre, email, telefono, cantidad, duracion, fecha_evento, total, compra_id, comprobante_base64, comprobante_tipo } = req.body;

        if (!comprobante_base64) {
            return res.status(400).json({
                success: false,
                message: 'Por favor, sube un comprobante'
            });
        }

        console.log('VIP proof upload - Base64:', { nombre, email, tipo: comprobante_tipo, size: comprobante_base64.length });
        
        // Validate base64
        if (!/^[A-Za-z0-9+/=]*$/.test(comprobante_base64)) {
            return res.status(400).json({
                success: false,
                message: 'Formato de archivo inválido'
            });
        }

        // Store base64 string directly
        const comprobanteData = comprobante_base64;
        
        // Get the purchase ID from the latest VIP purchase if not provided
        let purchaseId = compra_id;
        if (!purchaseId) {
            const latestPurchase = await pool.query(
                'SELECT id FROM vip_purchases WHERE nombre = $1 AND email = $2 ORDER BY fecha_compra DESC LIMIT 1',
                [nombre, email]
            );
            if (latestPurchase.rows.length > 0) {
                purchaseId = latestPurchase.rows[0].id;
            }
        }
        
        if (purchaseId) {
            // Update VIP purchase with proof
            try {
                await pool.query(
                    'UPDATE vip_purchases SET comprobante = $1, comprobante_tipo = $2 WHERE id = $3',
                    [comprobanteData, comprobante_tipo || 'application/octet-stream', purchaseId]
                );
            } catch (updateErr) {
                console.error('Error updating VIP purchase:', updateErr.message);
                throw updateErr;
            }
        }
        
        // Also insert into comprobantes_vip table
        try {
            await pool.query(
                'INSERT INTO comprobantes_vip (nombre, email, telefono, cantidad, duracion, total, fecha_evento, comprobante, comprobante_tipo) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)',
                [nombre, email, telefono, cantidad, duracion, total, fecha_evento, comprobanteData, comprobante_tipo || 'application/octet-stream']
            );
            console.log('Inserted into comprobantes_vip for:', email);
        } catch (insertErr) {
            console.warn('Warning: Could not insert into comprobantes_vip:', insertErr.message);
        }

        res.json({
            success: true,
            message: '¡Comprobante recibido! Verificaremos tu pago pronto.',
            compra_id: purchaseId
        });
    } catch (err) {
        console.error('Error uploading VIP proof:', err.message, err.stack);
        return res.status(500).json({
            success: false,
            message: 'Error al guardar el comprobante: ' + err.message
        });
    }
});

// GET endpoint to fetch all VIP ticket purchases
app.get('/api/vip-purchases', async (req, res) => {
    try {
        const result = await pool.query('SELECT * FROM vip_purchases ORDER BY fecha_compra DESC');

        res.json({
            success: true,
            count: result.rows.length,
            data: result.rows
        });
    } catch (err) {
        console.error('Error fetching VIP purchases:', err);
        return res.status(500).json({
            success: false,
            message: 'Error al obtener compras VIP'
        });
    }
});

// DELETE endpoint for VIP purchases
app.delete('/api/vip-purchases/:id', async (req, res) => {
    const { id } = req.params;

    try {

        // Then delete the VIP purchase
        const result = await pool.query('DELETE FROM vip_purchases WHERE id = $1 RETURNING id', [id]);

        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Compra VIP no encontrada'
            });
        }

        res.json({
            success: true,
            message: 'Ticket VIP eliminado exitosamente'
        });
    } catch (err) {
        console.error('Error deleting VIP purchase:', err);
        return res.status(500).json({
            success: false,
            message: 'Error al eliminar el ticket VIP'
        });
    }
});

// POST endpoint for parking purchases
app.post('/api/parking-purchase', async (req, res) => {

    const { nombre, email, telefono, placas, cantidad, fecha_evento, precio, comprobante } = req.body;

    // Validation: placas y fecha_evento ahora son opcionales
    if (!nombre || !email || !telefono || !cantidad) {
        return res.status(400).json({
            success: false,
            message: 'Por favor, completa todos los campos'
        });
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        return res.status(400).json({
            success: false,
            message: 'Por favor, ingresa un email válido'
        });
    }

    try {

        const result = await pool.query(
            'INSERT INTO parking_purchases (nombre, email, telefono, placas, cantidad, fecha_evento, precio, comprobante) VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING id',
            [
                nombre,
                email,
                telefono,
                placas !== undefined ? placas : null,
                parseInt(cantidad),
                fecha_evento !== undefined ? fecha_evento : null,
                precio,
                comprobante || null
            ]
        );

        res.status(201).json({
            success: true,
            message: '¡Estacionamiento apartado exitosamente! Nos contactaremos pronto.',
            id: result.rows[0].id
        });
    } catch (err) {
        console.error('Error inserting parking purchase:', err);
        return res.status(500).json({
            success: false,
            message: 'Error al guardar el estacionamiento'
        });
    }
});

// POST endpoint for uploading parking proof
app.post('/api/parking-purchase-proof', async (req, res) => {
    try {
        const { nombre, email, telefono, placas, cantidad, fecha_evento, total, compra_id, comprobante_base64, comprobante_tipo } = req.body;

        if (!comprobante_base64) {
            return res.status(400).json({
                success: false,
                message: 'Por favor, sube un comprobante'
            });
        }

        console.log('Parking proof upload - Base64:', { nombre, email, tipo: comprobante_tipo, size: comprobante_base64.length });
        
        // Validate base64
        if (!/^[A-Za-z0-9+/=]*$/.test(comprobante_base64)) {
            return res.status(400).json({
                success: false,
                message: 'Formato de archivo inválido'
            });
        }

        // Store base64 string directly
        const comprobanteData = comprobante_base64;
        
        // Get the purchase ID from the latest parking purchase if not provided
        let purchaseId = compra_id;
        if (!purchaseId) {
            const latestPurchase = await pool.query(
                'SELECT id FROM parking_purchases WHERE nombre = $1 AND email = $2 ORDER BY fecha_compra DESC LIMIT 1',
                [nombre, email]
            );
            if (latestPurchase.rows.length > 0) {
                purchaseId = latestPurchase.rows[0].id;
            }
        }
        
        if (purchaseId) {
            // Update parking purchase with proof
            try {
                await pool.query(
                    'UPDATE parking_purchases SET comprobante = $1, comprobante_tipo = $2 WHERE id = $3',
                    [comprobanteData, comprobante_tipo || 'application/octet-stream', purchaseId]
                );
            } catch (updateErr) {
                console.error('Error updating parking purchase:', updateErr.message);
                throw updateErr;
            }
        }
        
        // Also insert into comprobantes_estacionamiento table
        try {
            await pool.query(
                'INSERT INTO comprobantes_estacionamiento (nombre, email, telefono, placas, cantidad, total, fecha_evento, comprobante, comprobante_tipo) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)',
                [nombre, email, telefono, placas, cantidad, total, fecha_evento, comprobanteData, comprobante_tipo || 'application/octet-stream']
            );
            console.log('Inserted into comprobantes_estacionamiento for:', email);
        } catch (insertErr) {
            console.warn('Warning: Could not insert into comprobantes_estacionamiento:', insertErr.message);
        }

        res.json({
            success: true,
            message: '¡Comprobante recibido! Procesaremos tu solicitud pronto.',
            compra_id: purchaseId
        });
    } catch (err) {
        console.error('Error uploading parking proof:', err.message, err.stack);
        return res.status(500).json({
            success: false,
            message: 'Error al guardar el comprobante: ' + err.message
        });
    }
});

// GET endpoint to fetch all parking purchases
app.get('/api/parking-purchases', async (req, res) => {
    try {
        const result = await pool.query('SELECT * FROM parking_purchases ORDER BY fecha_compra DESC');

        res.json({
            success: true,
            count: result.rows.length,
            data: result.rows
        });
    } catch (err) {
        console.error('Error fetching parking purchases:', err);
        return res.status(500).json({
            success: false,
            message: 'Error al obtener estacionamientos'
        });
    }
});

// GET endpoint for page visits (afluencia)
app.get('/api/visits', async (req, res) => {
    try {
        const rawDays = parseInt(req.query.days || '7', 10);
        const days = Math.min(Math.max(rawDays, 1), 90);
        const result = await pool.query(
            `SELECT visit_date, count, last_visit_timestamp
             FROM page_visits
             WHERE visit_date >= CURRENT_DATE - ($1 || ' days')::interval
             ORDER BY visit_date ASC`,
            [days - 1]
        );

        // Obtener el último timestamp de cualquier página
        const lastVisitResult = await pool.query(
            `SELECT MAX(last_visit_timestamp) as last_visit_time FROM page_visits`
        );
        const lastVisitTime = lastVisitResult.rows[0]?.last_visit_time || null;

        res.json({
            success: true,
            data: result.rows,
            lastVisitTime: lastVisitTime
        });
    } catch (err) {
        console.error('Error fetching visits:', err);
        return res.status(500).json({
            success: false,
            message: 'Error al obtener afluencia'
        });
    }
});

// POST endpoint to track page visits (for static hosting)
app.post('/api/visits/track', async (req, res) => {
    try {
        const path = req.body.path || '';
        // Excluir admin completamente
        if (path.includes('admin')) {
            res.json({ success: true });
            return;
        }
        await recordPageVisit();
        res.json({ success: true });
    } catch (err) {
        console.error('Error recording visit:', err);
        return res.status(500).json({
            success: false,
            message: 'Error al registrar afluencia'
        });
    }
});

// DELETE endpoint for parking purchases
app.delete('/api/parking-purchases/:id', async (req, res) => {
    const { id } = req.params;

    try {

        // Then delete the parking purchase
        const result = await pool.query('DELETE FROM parking_purchases WHERE id = $1 RETURNING id', [id]);

        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Compra de estacionamiento no encontrada'
            });
        }

        res.json({
            success: true,
            message: 'Estacionamiento eliminado exitosamente'
        });
    } catch (err) {
        console.error('Error deleting parking purchase:', err);
        return res.status(500).json({
            success: false,
            message: 'Error al eliminar el estacionamiento'
        });
    }
});

// POST endpoint for general ticket proof
app.post('/api/comprobante-general', upload.single('comprobante'), async (req, res) => {
    const { nombre, email, telefono, cantidad, total, fecha_evento } = req.body;

    if (!req.file) {
        return res.status(400).json({
            success: false,
            message: 'Por favor, sube un comprobante'
        });
    }

    try {
        const comprobanteUrl = `${process.env.BACKEND_URL || 'https://monkey-ranch-api.onrender.com'}/uploads/${req.file.filename}`;
        
        await pool.query(
            'INSERT INTO comprobantes_generales (nombre, email, telefono, cantidad, total, fecha_evento, comprobante_url) VALUES ($1, $2, $3, $4, $5, $6, $7)',
            [nombre, email, telefono, parseInt(cantidad), total, fecha_evento, comprobanteUrl]
        );

        res.json({
            success: true,
            message: '¡Comprobante recibido! Procesaremos tu compra pronto.',
            comprobante_url: comprobanteUrl
        });
    } catch (err) {
        console.error('Error uploading proof:', err);
        return res.status(500).json({
            success: false,
            message: 'Error al guardar el comprobante'
        });
    }
});

// GET endpoint for general proofs
app.get('/api/comprobantes-generales', async (req, res) => {
    try {
        const result = await pool.query('SELECT * FROM comprobantes_generales ORDER BY fecha_carga DESC');

        res.json({
            success: true,
            count: result.rows.length,
            data: result.rows
        });
    } catch (err) {
        console.error('Error fetching proofs:', err);
        return res.status(500).json({
            success: false,
            message: 'Error al obtener comprobantes'
        });
    }
});

// POST endpoint for VIP ticket proof
app.post('/api/comprobante-vip', upload.single('comprobante'), async (req, res) => {
    const { nombre, email, telefono, cantidad, duracion, total, fecha_evento } = req.body;

    if (!req.file) {
        return res.status(400).json({
            success: false,
            message: 'Por favor, sube un comprobante'
        });
    }

    try {
        const comprobanteUrl = `${process.env.BACKEND_URL || 'https://monkey-ranch-api.onrender.com'}/uploads/${req.file.filename}`;
        
        await pool.query(
            'INSERT INTO comprobantes_vip (nombre, email, telefono, cantidad, duracion, total, fecha_evento, comprobante_url) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)',
            [nombre, email, telefono, parseInt(cantidad), parseInt(duracion), total, fecha_evento, comprobanteUrl]
        );

        res.json({
            success: true,
            message: '¡Comprobante recibido! Procesaremos tu compra pronto.',
            comprobante_url: comprobanteUrl
        });
    } catch (err) {
        console.error('Error uploading proof:', err);
        return res.status(500).json({
            success: false,
            message: 'Error al guardar el comprobante'
        });
    }
});

// GET endpoint for VIP proofs
app.get('/api/comprobantes-vip', async (req, res) => {
    try {
        const result = await pool.query('SELECT * FROM comprobantes_vip ORDER BY fecha_carga DESC');

        res.json({
            success: true,
            count: result.rows.length,
            data: result.rows
        });
    } catch (err) {
        console.error('Error fetching proofs:', err);
        return res.status(500).json({
            success: false,
            message: 'Error al obtener comprobantes VIP'
        });
    }
});

// POST endpoint for parking proof
app.post('/api/comprobante-estacionamiento', upload.single('comprobante'), async (req, res) => {
    const { nombre, email, telefono, placas, cantidad, total, fecha_evento } = req.body;

    if (!req.file) {
        return res.status(400).json({
            success: false,
            message: 'Por favor, sube un comprobante'
        });
    }

    try {
        const comprobanteUrl = `${process.env.BACKEND_URL || 'https://monkey-ranch-api.onrender.com'}/uploads/${req.file.filename}`;
        
        await pool.query(
            'INSERT INTO comprobantes_estacionamiento (nombre, email, telefono, placas, cantidad, total, fecha_evento, comprobante_url) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)',
            [nombre, email, telefono, placas, parseInt(cantidad), total, fecha_evento, comprobanteUrl]
        );

        res.json({
            success: true,
            message: '¡Comprobante recibido! Procesaremos tu solicitud pronto.',
            comprobante_url: comprobanteUrl
        });
    } catch (err) {
        console.error('Error uploading proof:', err);
        return res.status(500).json({
            success: false,
            message: 'Error al guardar el comprobante'
        });
    }
});

// GET endpoint for parking proofs
app.get('/api/comprobantes-estacionamiento', async (req, res) => {
    try {
        const result = await pool.query('SELECT * FROM comprobantes_estacionamiento ORDER BY fecha_carga DESC');

        res.json({
            success: true,
            count: result.rows.length,
            data: result.rows
        });
    } catch (err) {
        console.error('Error fetching proofs:', err);
        return res.status(500).json({
            success: false,
            message: 'Error al obtener comprobantes de estacionamiento'
        });
    }
});

// Endpoint para guardar compra de tickets generales
app.post('/api/save-ticket-purchase', async (req, res) => {
    try {
        console.log('POST /api/save-ticket-purchase - Request body:', req.body);
        const { nombre, email, telefono, cantidad, fecha_evento, total } = req.body;
        
        if (!nombre || !email || !telefono || !cantidad || !fecha_evento) {
            console.warn('Missing required fields:', { nombre, email, telefono, cantidad, fecha_evento });
            return res.status(400).json({ success: false, message: 'Datos incompletos' });
        }

        const result = await pool.query(
            `INSERT INTO ticket_purchases (nombre, email, telefono, cantidad, fecha_evento, precio) 
             VALUES ($1, $2, $3, $4, $5, $6) RETURNING id`,
            [nombre, email, telefono, parseInt(cantidad), fecha_evento, total]
        );

        console.log('Ticket purchase saved with ID:', result.rows[0].id);
        res.json({ success: true, message: 'Compra guardada', id: result.rows[0].id });
    } catch (error) {
        console.error('Error saving ticket purchase:', error.message, error.stack);
        res.status(500).json({ success: false, message: 'Error: ' + error.message });
    }
});

// Endpoint para guardar compra VIP
app.post('/api/save-vip-purchase', async (req, res) => {
    try {
        console.log('POST /api/save-vip-purchase - Request body:', req.body);
        const { nombre, email, telefono, cantidad, duracion, fecha_evento, total } = req.body;
        
        if (!nombre || !email || !telefono || !cantidad || !duracion || !fecha_evento) {
            console.warn('Missing required fields:', { nombre, email, telefono, cantidad, duracion, fecha_evento });
            return res.status(400).json({ success: false, message: 'Datos incompletos' });
        }

        const result = await pool.query(
            `INSERT INTO vip_purchases (nombre, email, telefono, cantidad, duracion, fecha_evento, precio) 
             VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING id`,
            [nombre, email, telefono, parseInt(cantidad), parseInt(duracion), fecha_evento, total]
        );

        console.log('VIP purchase saved with ID:', result.rows[0].id);
        res.json({ success: true, message: 'Compra VIP guardada', id: result.rows[0].id });
    } catch (error) {
        console.error('Error saving VIP purchase:', error.message, error.stack);
        res.status(500).json({ success: false, message: 'Error: ' + error.message });
    }
});

// Endpoint para guardar compra de estacionamiento
app.post('/api/save-parking-purchase', async (req, res) => {
    try {
        console.log('POST /api/save-parking-purchase - Request body:', req.body);
        const { nombre, email, telefono, placas, cantidad, fecha_evento, total } = req.body;
        
        if (!nombre || !email || !telefono || !placas || !cantidad || !fecha_evento) {
            console.warn('Missing required fields:', { nombre, email, telefono, placas, cantidad, fecha_evento });
            return res.status(400).json({ success: false, message: 'Datos incompletos' });
        }

        const result = await pool.query(
            `INSERT INTO parking_purchases (nombre, email, telefono, placas, cantidad, fecha_evento, precio) 
             VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING id`,
            [nombre, email, telefono, placas, parseInt(cantidad), fecha_evento, total]
        );

        console.log('Parking purchase saved with ID:', result.rows[0].id);
        res.json({ success: true, message: 'Compra de estacionamiento guardada', id: result.rows[0].id });
    } catch (error) {
        console.error('Error saving parking purchase:', error.message, error.stack);
        res.status(500).json({ success: false, message: 'Error: ' + error.message });
    }
});

// GET endpoints to retrieve proofs from database
app.get('/api/comprobante/:table/:id', async (req, res) => {
    try {
        const { table, id } = req.params;
        
        // Whitelist allowed tables
        const allowedTables = ['ticket_purchases', 'vip_purchases', 'parking_purchases', 'comprobantes_generales', 'comprobantes_vip', 'comprobantes_estacionamiento'];
        if (!allowedTables.includes(table)) {
            return res.status(400).json({ success: false, message: 'Tabla no válida' });
        }
        
        const result = await pool.query(
            `SELECT comprobante, comprobante_tipo FROM ${table} WHERE id = $1`,
            [id]
        );
        
        if (result.rows.length === 0) {
            return res.status(404).json({ success: false, message: 'Comprobante no encontrado' });
        }
        
        const { comprobante, comprobante_tipo } = result.rows[0];
        
        if (!comprobante) {
            return res.status(404).json({ success: false, message: 'Comprobante vacío' });
        }
        
        res.set('Content-Type', comprobante_tipo || 'application/octet-stream');
        res.set('Cache-Control', 'public, max-age=31536000');
        res.send(comprobante);
    } catch (err) {
        console.error('Error retrieving comprobante:', err);
        res.status(500).json({ success: false, message: 'Error al recuperar comprobante' });
    }
});

// Endpoint to get all codes
app.get('/api/codigos', async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT id, imagen, nombre, correo, telefono, fecha_creacion 
             FROM codigos 
             ORDER BY fecha_creacion DESC`
        );
        
        res.json({ 
            success: true, 
            data: result.rows 
        });
    } catch (err) {
        console.error('Error fetching codes:', err);
        res.status(500).json({ success: false, message: 'Error al obtener códigos' });
    }
});

// Endpoint to create a new code with image
app.post('/api/codigos', async (req, res) => {
    try {
        const { imagen, nombre, correo, telefono } = req.body;
        
        if (!imagen || !nombre || !correo || !telefono) {
            return res.status(400).json({ 
                success: false, 
                message: 'Faltan campos requeridos (imagen, nombre, correo, telefono)' 
            });
        }
        
        const result = await pool.query(
            `INSERT INTO codigos (imagen, nombre, correo, telefono)
             VALUES ($1, $2, $3, $4)
             RETURNING id, imagen, nombre, correo, telefono, fecha_creacion`,
            [imagen, nombre, correo, telefono]
        );
        
        res.json({ 
            success: true, 
            message: 'Código creado exitosamente',
            data: result.rows[0]
        });
    } catch (err) {
        console.error('Error creating code:', err);
        res.status(500).json({ success: false, message: 'Error al crear código' });
    }
});

// Endpoint to delete a code
app.delete('/api/codigos/:id', async (req, res) => {
    try {
        const { id } = req.params;
        
        const result = await pool.query(
            'DELETE FROM codigos WHERE id = $1 RETURNING id',
            [id]
        );
        
        if (result.rows.length === 0) {
            return res.status(404).json({ success: false, message: 'Código no encontrado' });
        }
        
        res.json({ success: true, message: 'Código eliminado exitosamente' });
    } catch (err) {
        console.error('Error deleting code:', err);
        res.status(500).json({ success: false, message: 'Error al eliminar código' });
    }
});

// Static file serving (after all API routes)
app.use(express.static(path.join(__dirname)));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// POST endpoint for responsiva / waiver form
app.post('/api/responsivas', async (req, res) => {
    const {
        nombre, email, telefono, fecha_nacimiento, documento_tipo,
        direccion, emergencia_nombre, emergencia_telefono,
        servicio, observaciones, consentimiento, firma, ine_imagen
    } = req.body;

    if (!nombre || !email || !telefono || !fecha_nacimiento || !documento_tipo ||
        !direccion || !emergencia_nombre || !emergencia_telefono || !servicio || !ine_imagen) {
        return res.status(400).json({
            success: false,
            message: 'Por favor, completa todos los campos obligatorios y agrega la imagen de tu INE'
        });
    }

    if (!consentimiento) {
        return res.status(400).json({ success: false, message: 'Debes aceptar la responsiva y las reglas de seguridad' });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        return res.status(400).json({ success: false, message: 'Por favor, ingresa un email válido' });
    }

    if (!firma || !firma.startsWith('data:image/png;base64,')) {
        return res.status(400).json({ success: false, message: 'Por favor, agrega tu firma' });
    }

    if (!/^data:image\/[^;]+;base64,/.test(ine_imagen)) {
        return res.status(400).json({ success: false, message: 'La imagen del INE no tiene un formato válido' });
    }

    try {
        await pool.query('ALTER TABLE responsivas ADD COLUMN IF NOT EXISTS ine_imagen TEXT');

        const result = await pool.query(
            `INSERT INTO responsivas (
                nombre, email, telefono, fecha_nacimiento, documento_tipo,
                documento_numero, direccion, emergencia_nombre, emergencia_telefono,
                servicio, observaciones, consentimiento, firma, ine_imagen
            ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)
            RETURNING id`,
            [
                nombre.trim(), email.trim().toLowerCase(), telefono.trim(), fecha_nacimiento,
                documento_tipo, '', direccion.trim(), emergencia_nombre.trim(),
                emergencia_telefono.trim(), servicio,
                observaciones ? observaciones.trim() : null, true, firma, ine_imagen
            ]
        );

        res.status(201).json({
            success: true,
            message: 'Carta responsiva guardada correctamente.',
            id: result.rows[0].id
        });
    } catch (err) {
        console.error('Error inserting responsiva:', err);
        return res.status(500).json({ success: false, message: 'Error al guardar la responsiva' });
    }
});

// GET endpoint for responsiva records (admin)
app.get('/api/responsivas', async (req, res) => {
    try {
        await pool.query(`
            CREATE TABLE IF NOT EXISTS responsivas (
                id SERIAL PRIMARY KEY,
                nombre VARCHAR(255) NOT NULL,
                email VARCHAR(255) NOT NULL,
                telefono VARCHAR(50) NOT NULL,
                fecha_nacimiento DATE,
                documento_tipo VARCHAR(100) NOT NULL,
                documento_numero VARCHAR(100) NOT NULL,
                direccion TEXT NOT NULL,
                emergencia_nombre VARCHAR(255) NOT NULL,
                emergencia_telefono VARCHAR(50) NOT NULL,
                servicio VARCHAR(100) NOT NULL,
                observaciones TEXT,
                consentimiento BOOLEAN NOT NULL DEFAULT FALSE,
                firma TEXT,
                fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);

        await pool.query(`ALTER TABLE responsivas ADD COLUMN IF NOT EXISTS firma TEXT`);
        await pool.query(`ALTER TABLE responsivas ADD COLUMN IF NOT EXISTS ine_imagen TEXT`);

        const result = await pool.query(
            'SELECT * FROM responsivas ORDER BY fecha_creacion DESC'
        );

        res.json({
            success: true,
            count: result.rows.length,
            data: result.rows
        });
    } catch (err) {
        console.error('Error fetching responsivas:', err);
        return res.status(500).json({
            success: false,
            message: 'Error al obtener las responsivas',
            error: err.message
        });
    }
});

// 404 handler
app.use((req, res) => {
    console.warn(`404 - Route not found: ${req.method} ${req.path}`);
    res.status(404).json({
        success: false,
        message: `Endpoint not found: ${req.method} ${req.path}`
    });
});

// Start server
app.listen(PORT, () => {
    console.log(`🐵 Monkey Ranch server running on port ${PORT}`);
    console.log(`Available endpoints:`);
    console.log(`  POST /api/save-ticket-purchase`);
    console.log(`  POST /api/save-vip-purchase`);
    console.log(`  POST /api/save-parking-purchase`);
});

// Handle graceful shutdown
process.on('SIGINT', async () => {
    try {
        await pool.end();
        console.log('Database connection closed');
    } catch (err) {
        console.error('Error closing database:', err);
    }
    process.exit(0);
});

// CORS configured for monkeyranch.com.mx and www.monkeyranch.com.mx
