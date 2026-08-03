import { useEffect, useState } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { getDevices, getLogs } from '../api.js';
import StatusBadge from '../components/StatusBadge.jsx';
import socket from '../socket.js';

export default function Dashboard() {
  const [devices, setDevices] = useState([]);
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [live, setLive] = useState(false);

  useEffect(() => {
    async function load() {
      try {
        const [d, l] = await Promise.all([getDevices(), getLogs()]);
        setDevices(d);
        setLogs(l);
        setError(null);
      } catch (e) {
        setError('Could not reach the backend API. Is the server running on port 5000?');
      } finally {
        setLoading(false);
      }
    }
    load();

    function handleDevicesUpdate(updatedDevices) {
      setDevices(updatedDevices);
      getLogs().then(setLogs).catch(() => {});
    }

    socket.on('connect', () => setLive(true));
    socket.on('disconnect', () => setLive(false));
    socket.on('devices:update', handleDevicesUpdate);

    return () => {
      socket.off('devices:update', handleDevicesUpdate);
      socket.off('connect');
      socket.off('disconnect');
    };
  }, []);

  const onlineCount = devices.filter(d => d.status === 'online').length;
  const offlineCount = devices.filter(d => d.status === 'offline').length;
  const avgLatency = logs.length
    ? (logs.reduce((sum, l) => sum + (l.latency_ms || 0), 0) / logs.length).toFixed(1)
    : '—';

  const chartData = [...logs].reverse().slice(-20).map(l => ({
    time: new Date(l.checked_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    latency: l.latency_ms
  }));

  return (
    <>
      <h1 className="page-title">Dashboard</h1>
      <p className="page-subtitle">
        Live overview of all monitored devices
        {' '}<span className={`status-badge ${live ? 'online' : 'offline'}`} style={{ marginLeft: 8 }}>
          <span className="status-dot" />{live ? 'live' : 'disconnected'}
        </span>
      </p>

      {error && <div className="empty-state">{error}</div>}

      <div className="stat-grid">
        <div className="stat-card">
          <div className="stat-label">Total Devices</div>
          <div className="stat-value">{loading ? '—' : devices.length}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Online</div>
          <div className="stat-value online">{loading ? '—' : onlineCount}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Offline</div>
          <div className="stat-value offline">{loading ? '—' : offlineCount}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Avg Latency</div>
          <div className="stat-value">{avgLatency}<span style={{fontSize: 14, color: 'var(--text-muted)'}}> ms</span></div>
        </div>
      </div>

      <div className="panel">
        <div className="panel-header">
          <span className="panel-title">Latency (recent pings)</span>
        </div>
        <div style={{ padding: '16px 20px', height: 220 }}>
          {chartData.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <CartesianGrid stroke="#232C3A" strokeDasharray="3 3" />
                <XAxis dataKey="time" stroke="#7C8A9A" fontSize={12} />
                <YAxis stroke="#7C8A9A" fontSize={12} unit="ms" />
                <Tooltip contentStyle={{ background: '#1A2230', border: '1px solid #232C3A' }} />
                <Line type="monotone" dataKey="latency" stroke="#4C9AFF" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div className="empty-state">No monitoring data yet</div>
          )}
        </div>
      </div>

      <div className="panel">
        <div className="panel-header">
          <span className="panel-title">Devices</span>
        </div>
        {devices.length === 0 && !loading ? (
          <div className="empty-state">No devices added yet. Go to the Devices page to add one.</div>
        ) : (
          <table>
            <thead>
              <tr><th>Hostname</th><th>IP Address</th><th>Type</th><th>Status</th></tr>
            </thead>
            <tbody>
              {devices.map(d => (
                <tr key={d.id}>
                  <td>{d.hostname}</td>
                  <td className="mono">{d.ip_address}</td>
                  <td>{d.device_type}</td>
                  <td><StatusBadge status={d.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}
