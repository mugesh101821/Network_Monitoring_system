// controllers/deviceController.js
// This file contains the actual logic for each device operation.
// The routes file just points a URL to a function here.

const pool = require('../config/db');

// GET /api/devices  -> list all devices
exports.getAllDevices = async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT * FROM devices ORDER BY id DESC');
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// GET /api/devices/:id -> get one device
exports.getDeviceById = async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT * FROM devices WHERE id = ?', [req.params.id]);
        if (rows.length === 0) {
            return res.status(404).json({ error: 'Device not found' });
        }
        res.json(rows[0]);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// POST /api/devices -> add a new device
exports.addDevice = async (req, res) => {
    try {
        const { hostname, ip_address, device_type, location } = req.body;

        if (!hostname || !ip_address) {
            return res.status(400).json({ error: 'hostname and ip_address are required' });
        }

        const [result] = await pool.query(
            'INSERT INTO devices (hostname, ip_address, device_type, location) VALUES (?, ?, ?, ?)',
            [hostname, ip_address, device_type || 'other', location || null]
        );

        res.status(201).json({ id: result.insertId, hostname, ip_address, device_type, location });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// PUT /api/devices/:id -> edit a device
exports.updateDevice = async (req, res) => {
    try {
        const { hostname, ip_address, device_type, location } = req.body;
        const [result] = await pool.query(
            'UPDATE devices SET hostname = ?, ip_address = ?, device_type = ?, location = ? WHERE id = ?',
            [hostname, ip_address, device_type, location, req.params.id]
        );
        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'Device not found' });
        }
        res.json({ message: 'Device updated successfully' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// DELETE /api/devices/:id -> remove a device
exports.deleteDevice = async (req, res) => {
    try {
        const [result] = await pool.query('DELETE FROM devices WHERE id = ?', [req.params.id]);
        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'Device not found' });
        }
        res.json({ message: 'Device deleted successfully' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};