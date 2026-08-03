const pool = require('../config/db');

exports.getAllAlerts = async (req, res) => {
    try {
        const [rows] = await pool.query(
            `SELECT a.*, d.hostname, d.ip_address
             FROM alerts a
             JOIN devices d ON a.device_id = d.id
             ORDER BY a.created_at DESC`
        );
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.resolveAlert = async (req, res) => {
    try {
        const [result] = await pool.query(
            'UPDATE alerts SET is_resolved = TRUE WHERE id = ?',
            [req.params.id]
        );
        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'Alert not found' });
        }
        res.json({ message: 'Alert marked as resolved' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};