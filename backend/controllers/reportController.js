const pool = require('../config/db');

const PERIOD_TO_INTERVAL = {
    daily: '1 DAY',
    weekly: '7 DAY',
    monthly: '30 DAY'
};

exports.getReport = async (req, res) => {
    try {
        const period = req.query.period || 'daily';
        const interval = PERIOD_TO_INTERVAL[period];

        if (!interval) {
            return res.status(400).json({ error: 'period must be daily, weekly, or monthly' });
        }

        const [rows] = await pool.query(
            `SELECT
                d.id,
                d.hostname,
                d.ip_address,
                d.device_type,
                COUNT(ml.id) AS total_checks,
                SUM(CASE WHEN ml.status = 'online' THEN 1 ELSE 0 END) AS online_checks,
                ROUND(
                    IFNULL(SUM(CASE WHEN ml.status = 'online' THEN 1 ELSE 0 END) / NULLIF(COUNT(ml.id), 0) * 100, 0)
                , 1) AS uptime_percent,
                ROUND(AVG(ml.latency_ms), 1) AS avg_latency_ms,
                ROUND(AVG(ml.packet_loss_percent), 1) AS avg_packet_loss
             FROM devices d
             LEFT JOIN monitoring_logs ml
                ON ml.device_id = d.id
                AND ml.checked_at >= NOW() - INTERVAL ${interval}
             GROUP BY d.id, d.hostname, d.ip_address, d.device_type
             ORDER BY uptime_percent ASC`
        );

        const [[{ total_alerts }]] = await pool.query(
            `SELECT COUNT(*) AS total_alerts FROM alerts
             WHERE created_at >= NOW() - INTERVAL ${interval}`
        );

        res.json({ period, generated_at: new Date(), total_alerts, devices: rows });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};