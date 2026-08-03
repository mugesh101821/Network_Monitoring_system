import { useEffect, useState } from 'react';
import { getReport } from '../api.js';

const PERIODS = [
  { key: 'daily', label: 'Last 24 Hours' },
  { key: 'weekly', label: 'Last 7 Days' },
  { key: 'monthly', label: 'Last 30 Days' }
];

export default function Reports() {
  const [period, setPeriod] = useState('daily');
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    getReport(period)
      .then(setReport)
      .catch(() => setReport(null))
      .finally(() => setLoading(false));
  }, [period]);

  const devices = report?.devices || [];

  return (
    <>
      <h1 className="page-title">Reports</h1>
      <p className="page-subtitle">Uptime, downtime, and latency summary per device</p>

      <div className="form-row">
        {PERIODS.map(p => (
          <button
            key={p.key}
            className={p.key === period ? 'btn btn-primary' : 'btn'}
            onClick={() => setPeriod(p.key)}
          >
            {p.label}
          </button>
        ))}
      </div>

      {report && (
        <div className="stat-grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)' }}>
          <div className="stat-card">
            <div className="stat-label">Devices Reported</div>
            <div className="stat-value">{devices.length}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Alerts Raised ({period})</div>
            <div className="stat-value warning">{report.total_alerts}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Avg Uptime Across Devices</div>
            <div className="stat-value online">
              {devices.length
                ? (devices.reduce((s, d) => s + Number(d.uptime_percent || 0), 0) / devices.length).toFixed(1)
                : '—'}%
            </div>
          </div>
        </div>
      )}

      <div className="panel">
        <div className="panel-header">
          <span className="panel-title">Per-Device Breakdown</span>
        </div>
        {loading ? (
          <div className="empty-state">Loading report…</div>
        ) : devices.length === 0 ? (
          <div className="empty-state">No devices to report on yet.</div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Device</th><th>IP</th><th>Checks</th>
                <th>Uptime</th><th>Avg Latency</th><th>Avg Packet Loss</th>
              </tr>
            </thead>
            <tbody>
              {devices.map(d => (
                <tr key={d.id}>
                  <td>{d.hostname}</td>
                  <td className="mono">{d.ip_address}</td>
                  <td className="mono">{d.total_checks}</td>
                  <td className="mono" style={{
                    color: d.uptime_percent >= 99 ? 'var(--status-online)'
                         : d.uptime_percent >= 90 ? 'var(--status-warning)'
                         : 'var(--status-offline)'
                  }}>
                    {d.uptime_percent}%
                  </td>
                  <td className="mono">{d.avg_latency_ms != null ? `${d.avg_latency_ms} ms` : '—'}</td>
                  <td className="mono">{d.avg_packet_loss != null ? `${d.avg_packet_loss}%` : '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}
