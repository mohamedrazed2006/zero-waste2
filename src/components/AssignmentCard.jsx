import StatusBadge from './StatusBadge';

/**
 * AssignmentCard — Detailed worker assignment with priority and SLA
 */

const PRIORITY_CONFIG = {
    HIGH: { color: 'var(--crimson-400)', bg: 'rgba(239, 68, 68, 0.1)', icon: '🔴', label: 'High Priority' },
    MEDIUM: { color: 'var(--amber-400)', bg: 'rgba(245, 158, 11, 0.1)', icon: '🟡', label: 'Medium Priority' },
    LOW: { color: 'var(--emerald-400)', bg: 'rgba(16, 185, 129, 0.1)', icon: '🟢', label: 'Low Priority' },
};

export default function AssignmentCard({ assignment, onResolve, onNavigate, compact = false }) {
    const priority = PRIORITY_CONFIG[assignment.priority] || PRIORITY_CONFIG.MEDIUM;
    const isOverdue = assignment.slaRemaining && assignment.slaRemaining <= 0;
    const isUrgent = assignment.slaRemaining && assignment.slaRemaining <= 30;

    return (
        <div className={`assignment-card ${isOverdue ? 'assignment-overdue' : ''} ${compact ? 'assignment-compact' : ''}`}>
            {/* Priority strip */}
            <div className="assignment-strip" style={{ background: priority.color }} />

            <div className="assignment-content">
                {/* Header */}
                <div className="assignment-header">
                    <div className="flex-between" style={{ width: '100%' }}>
                        <span className="assignment-id">{assignment.id}</span>
                        <StatusBadge status={assignment.status} />
                    </div>
                </div>

                {/* Category + Priority */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)', margin: 'var(--space-sm) 0' }}>
                    <span className="assignment-priority" style={{ background: priority.bg, color: priority.color }}>
                        {priority.icon} {priority.label}
                    </span>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{assignment.category}</span>
                </div>

                {/* Location */}
                <div className="assignment-location">
                    <span>📍</span>
                    <span>{assignment.address || 'Madurai'}</span>
                </div>

                {/* SLA Timer */}
                {assignment.slaRemaining != null && (
                    <div className={`assignment-sla ${isOverdue ? 'sla-overdue' : isUrgent ? 'sla-urgent' : ''}`}>
                        <span>⏱️</span>
                        <span>
                            {isOverdue
                                ? `Overdue by ${Math.abs(assignment.slaRemaining)} min`
                                : `${assignment.slaRemaining} min remaining`}
                        </span>
                        <div className="sla-bar">
                            <div
                                className="sla-bar-fill"
                                style={{
                                    width: `${isOverdue ? 100 : Math.max(0, 100 - (assignment.slaRemaining / 120) * 100)}%`,
                                    background: isOverdue ? 'var(--crimson-400)' : isUrgent ? 'var(--amber-400)' : 'var(--emerald-400)',
                                }}
                            />
                        </div>
                    </div>
                )}

                {/* Actions */}
                {!compact && assignment.status === 'ASSIGNED' && (
                    <div className="assignment-actions">
                        <button className="btn btn-primary btn-sm" onClick={() => onResolve?.(assignment)} id={`resolve-${assignment.id}`}>
                            ✅ Resolve
                        </button>
                        <button className="btn btn-ghost btn-sm" onClick={() => onNavigate?.(assignment)}>
                            🗺️ Navigate
                        </button>
                    </div>
                )}
            </div>

            <style>{`
        .assignment-card {
          display: flex; overflow: hidden;
          background: var(--bg-glass); backdrop-filter: blur(12px);
          border: 1px solid var(--border-subtle); border-radius: var(--radius-lg);
          transition: all var(--transition-base);
        }
        .assignment-card:hover {
          border-color: var(--border-default); transform: translateY(-2px);
          box-shadow: 0 8px 32px rgba(0, 0, 0, 0.2);
        }
        .assignment-overdue { border-color: rgba(239, 68, 68, 0.3) !important; }
        .assignment-strip { width: 4px; flex-shrink: 0; }
        .assignment-content { flex: 1; padding: var(--space-md); }
        .assignment-header { margin-bottom: var(--space-xs); }
        .assignment-id {
          font-family: var(--font-mono); font-size: 0.8rem; color: var(--teal-400); font-weight: 600;
        }
        .assignment-priority {
          padding: 0.15rem 0.5rem; border-radius: var(--radius-full);
          font-size: 0.7rem; font-weight: 600;
        }
        .assignment-location {
          display: flex; align-items: center; gap: var(--space-xs);
          font-size: 0.85rem; color: var(--text-secondary);
          margin: var(--space-sm) 0;
        }
        .assignment-sla {
          display: flex; align-items: center; gap: var(--space-sm); flex-wrap: wrap;
          padding: var(--space-sm); background: var(--bg-elevated);
          border-radius: var(--radius-sm); font-size: 0.8rem;
          margin: var(--space-sm) 0;
        }
        .sla-overdue { background: rgba(239, 68, 68, 0.08); color: var(--crimson-400); }
        .sla-urgent { background: rgba(245, 158, 11, 0.08); color: var(--amber-400); }
        .sla-bar {
          flex: 1; height: 3px; background: var(--bg-surface);
          border-radius: var(--radius-full); min-width: 60px; overflow: hidden;
        }
        .sla-bar-fill { height: 100%; border-radius: var(--radius-full); transition: width 0.5s ease; }
        .assignment-actions {
          display: flex; gap: var(--space-sm); margin-top: var(--space-md);
        }
        .assignment-compact { font-size: 0.9rem; }
        .assignment-compact .assignment-content { padding: var(--space-sm) var(--space-md); }
      `}</style>
        </div>
    );
}
