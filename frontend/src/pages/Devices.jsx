import { useEffect, useState } from 'react';
import { getDevices, addDevice, deleteDevice } from '../api.js';
import StatusBadge from '../components/StatusBadge.jsx';

const EMPTY_FORM = { hostname: '', ip_address: '', device_type: 'router', location: '' };

export default function Devices() {
  const [devices, setDevices] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState(null);

  async function loadDevices() {
    try {
      setDevices(await getDevices());
    } catch {
      setFormError('Could not load devices from the API.');
    }
  }

  useEffect(() => { loadDevices(); }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    setFormError(null);

    if (!form.hostname || !form.ip_address) {
      setFormError('Hostname and IP address are required.');
      return;
    }

    setSubmitting(true);
    try {
      await addDevice(form);
      setForm(EMPTY_FORM);
      await loadDevices();
    } catch (err) {
      setFormError(err.response?.data?.error || 'Failed to add device.');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(id) {
    if (!confirm('Remove this device? Its monitoring history will also be deleted.')) return;
    await deleteDevice(id);
    await loadDevices();
  }

  return (
    <>
      <h1 className="page-title">Devices</h1>
      <p className="page-subtitle">Add and manage the devices being monitored</p>

      <div className="panel">
        <div className="panel-header"><span className="panel-title">Add Device</span></div>
        <form onSubmit={handleSubmit} style={{ padding: '16px 20px' }}>
          <div className="form-row">
            <input
              placeholder="Hostname (e.g. core-router-1)"
              value={form.hostname}
              onChange={e => setForm({ ...form, hostname: e.target.value })}
            />
            <input
              placeholder="IP Address (e.g. 192.168.1.1)"
              value={form.ip_address}
              onChange={e => setForm({ ...form, ip_address: e.target.value })}
            />
            <select
              value={form.device_type}
              onChange={e => setForm({ ...form, device_type: e.target.value })}
            >
              <option value="router">Router</option>
              <option value="switch">Switch</option>
              <option value="server">Server</option>
              <option value="other">Other</option>
            </select>
            <input
              placeholder="Location (optional)"
              value={form.location}
              onChange={e => setForm({ ...form, location: e.target.value })}
            />
            <button className="btn btn-primary" disabled={submitting}>
              {submitting ? 'Adding…' : 'Add Device'}
            </button>
          </div>
          {formError && <div style={{ color: 'var(--status-offline)', fontSize: 13 }}>{formError}</div>}
        </form>
      </div>

      <div className="panel">
        <div className="panel-header"><span className="panel-title">All Devices ({devices.length})</span></div>
        {devices.length === 0 ? (
          <div className="empty-state">No devices yet — add one above to start monitoring.</div>
        ) : (
          <table>
            <thead>
              <tr><th>Hostname</th><th>IP Address</th><th>Type</th><th>Location</th><th>Status</th><th></th></tr>
            </thead>
            <tbody>
              {devices.map(d => (
                <tr key={d.id}>
                  <td>{d.hostname}</td>
                  <td className="mono">{d.ip_address}</td>
                  <td>{d.device_type}</td>
                  <td>{d.location || '—'}</td>
                  <td><StatusBadge status={d.status} /></td>
                  <td><button className="btn" onClick={() => handleDelete(d.id)}>Remove</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}
