// server.js
const express = require('express');
const cors = require('cors');
const http = require('http');
const { Server } = require('socket.io');
require('dotenv').config();

const pool = require('./config/db');
const deviceRoutes = require('./routes/deviceRoutes');
const logRoutes = require('./routes/logRoutes');
const alertRoutes = require('./routes/alertRoutes');
const reportRoutes = require('./routes/reportRoutes');

const app = express();

app.use(cors({
    origin: process.env.FRONTEND_URL || '*'
}));
app.use(express.json());

app.use('/api/devices', deviceRoutes);
app.use('/api/logs', logRoutes);
app.use('/api/alerts', alertRoutes);
app.use('/api/reports', reportRoutes);

app.get('/', (req, res) => {
    res.json({ message: 'Network Monitoring System API is running' });
});

const server = http.createServer(app);
const io = new Server(server, {
    cors: { origin: '*' }
});

io.on('connection', (socket) => {
    console.log('Client connected:', socket.id);
    socket.on('disconnect', () => console.log('Client disconnected:', socket.id));
});

app.post('/api/internal/notify', async (req, res) => {
    try {
        const [devices] = await pool.query('SELECT * FROM devices');
        const [alerts] = await pool.query(
            `SELECT a.*, d.hostname FROM alerts a
             JOIN devices d ON a.device_id = d.id
             WHERE a.is_resolved = FALSE
             ORDER BY a.created_at DESC`
        );

        io.emit('devices:update', devices);
        io.emit('alerts:update', alerts);

        res.json({ message: 'Broadcast sent', devices: devices.length, alerts: alerts.length });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});