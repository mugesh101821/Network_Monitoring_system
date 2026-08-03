import { useEffect, useState } from 'react';
import { getAlerts, resolveAlert } from '../api.js';
import socket from '../socket.js';

export default function Alerts() {
  const [alerts, setAlerts] = useState([]);

  async function load() {
    getAlerts().then(setAlerts).catch(() => {});
  }

  useEffect(() => {
    load();
    function handleAlertsUpdate(updatedAlerts) {
      setAlerts(updatedAlerts);
    }
    socket.on('alerts:update', handleAlertsUpdate);
    return () => socket.off('alerts:update', handleAlertsUpdate);
  }, []);

  async function handleResolve(id) {
    await resolveAlert(id);
    await load();
  }

  const active = alerts.filter(a => !a.is_resolved);

  return (
    <>
      <h1 className="page-title">Alerts</h1>
      <p className="page-subtitle">Devices that are offline, slow, or dropping packets</p>

      <div className="panel">
        {active.length === 0 ? (
          <div className="empty-state">No active alerts. Everything looks healthy.</div>
        ) : (
          <table>
            <thead>
              <tr><th>Device</th><th>Type</th><th>Severity</th><th>Message</th><th>Raised At</th><th></th></tr>
            </thead>
            <tbody>
              {active.map(a => (
                <tr key={a.id}>
                  <td>{a.hostname}</td>
                  <td className="mono">{a.alert_type}</td>
                  <td className={`severity-${a.severity}`}>{a.severity}</td>
                  <td>{a.message}</td>
                  <td className="mono">{new Date(a.created_at).toLocaleString()}</td>
                  <td><button className="btn" onClick={() => handleResolve(a.id)}>Resolve</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}
