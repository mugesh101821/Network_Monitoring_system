export default function StatusBadge({ status }) {
  const label = status || 'unknown';
  return (
    <span className={`status-badge ${label}`}>
      <span className="status-dot" />
      {label}
    </span>
  );
}
