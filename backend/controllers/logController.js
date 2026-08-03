const pool = require('../config/db');

exports.getAllLogs = async (req, res) => {
    try {
        const [rows] = await pool.query(
            `SELECT ml.*, d.hostname, d.ip_address
             FROM monitoring_logs ml
             JOIN devices d ON ml.device_id = d.id
             ORDER BY ml.checked_at DESC
             LIMIT 100`
        );
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.getLogsByDevice = async (req, res) => {
    try {
        const [rows] = await pool.query(
            `SELECT * FROM monitoring_logs
             WHERE device_id = ?
             ORDER BY checked_at DESC
             LIMIT 200`,
            [req.params.deviceId]
        );
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};