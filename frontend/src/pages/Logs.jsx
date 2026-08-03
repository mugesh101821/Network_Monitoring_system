import { useEffect, useState } from 'react';
import { getLogs } from '../api.js';
import StatusBadge from '../components/StatusBadge.jsx';

export default function Logs() {
  const [logs, setLogs] = useState([]);

  useEffect(() => {
    getLogs().then(setLogs).catch(() => {});
  }, []);

  return (
    <>
      <h1 className="page-title">Monitoring Logs</h1>
      <p className="page-subtitle">Raw ping results recorded by the Python monitoring service</p>

      <div className="panel">
        {logs.length === 0 ? (
          <div className="empty-state">No logs yet. Start the monitor.py service to begin collecting data.</div>
        ) : (
          <table>
            <thead>
              <tr><th>Device</th><th>IP</th><th>Status</th><th>Latency</th><th>Packet Loss</th><th>Checked At</th></tr>
            </thead>
            <tbody>
              {logs.map(l => (
                <tr key={l.id}>
                  <td>{l.hostname}</td>
                  <td className="mono">{l.ip_address}</td>
                  <td><StatusBadge status={l.status} /></td>
                  <td className="mono">{l.latency_ms != null ? `${l.latency_ms.toFixed(1)} ms` : '—'}</td>
                  <td className="mono">{l.packet_loss_percent}%</td>
                  <td className="mono">{new Date(l.checked_at).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}
