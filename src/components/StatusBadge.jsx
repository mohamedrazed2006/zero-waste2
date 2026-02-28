const STATUS_CONFIG = {
    PENDING: { className: 'badge-pending', label: 'Pending', dot: '🟡' },
    ASSIGNED: { className: 'badge-assigned', label: 'Assigned', dot: '🔵' },
    RESOLVED: { className: 'badge-resolved', label: 'Resolved', dot: '🟢' },
    REJECTED: { className: 'badge-rejected', label: 'Rejected', dot: '🔴' },
};

export default function StatusBadge({ status }) {
    const config = STATUS_CONFIG[status] || STATUS_CONFIG.PENDING;
    return (
        <span className={`badge ${config.className}`}>
            {config.label}
        </span>
    );
}
