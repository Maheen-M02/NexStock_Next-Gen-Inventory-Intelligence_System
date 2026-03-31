// ─────────────────────────────────────────────────────────
// Enterprise Low Stock Alerts Widget
// ─────────────────────────────────────────────────────────

import { FaExclamationTriangle, FaCheckCircle, FaExclamationCircle } from 'react-icons/fa';

function LowStockAlerts({ materials }) {
  const lowItems = materials
    .filter((m) => m.quantity <= m.min_stock)
    .sort((a, b) => a.quantity - b.quantity);

  const criticalItems = lowItems.filter(m => m.quantity === 0);
  const warningItems = lowItems.filter(m => m.quantity > 0);

  return (
    <div className="widget">
      <div className="widget-header">
        <div className="widget-title">
          <FaExclamationTriangle className="widget-icon widget-icon--danger" />
          Stock Alerts
        </div>
        {lowItems.length > 0 ? (
          <span className="widget-badge widget-badge--danger">{lowItems.length}</span>
        ) : (
          <span className="widget-badge">All Good</span>
        )}
      </div>

      <div className="widget-content">
        {lowItems.length === 0 ? (
          <div className="widget-empty">
            <div className="empty-icon">
              <FaCheckCircle />
            </div>
            <h4 className="empty-title">All Stock Levels Optimal</h4>
            <p className="empty-description">
              All materials are above minimum stock thresholds. Great job maintaining inventory levels!
            </p>
          </div>
        ) : (
          <div className="alert-sections">
            {criticalItems.length > 0 && (
              <div className="alert-section">
                <div className="alert-section-header">
                  <FaExclamationCircle className="alert-section-icon critical" />
                  <span className="alert-section-title">Critical - Out of Stock</span>
                  <span className="alert-section-count">{criticalItems.length}</span>
                </div>
                <ul className="alert-list">
                  {criticalItems.map((m) => (
                    <li key={m.id} className="alert-item alert-item--critical">
                      <div className="alert-info">
                        <span className="alert-name">{m.name}</span>
                        <span className="alert-detail">
                          Out of stock • Min: {m.min_stock} {m.unit || 'units'}
                        </span>
                      </div>
                      <div className="alert-metrics">
                        <div className="alert-progress">
                          <div className="alert-fill alert-fill--critical" style={{ width: '0%' }} />
                        </div>
                        <span className="alert-percentage alert-percentage--critical">0%</span>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {warningItems.length > 0 && (
              <div className="alert-section">
                <div className="alert-section-header">
                  <FaExclamationTriangle className="alert-section-icon warning" />
                  <span className="alert-section-title">Low Stock Warning</span>
                  <span className="alert-section-count">{warningItems.length}</span>
                </div>
                <ul className="alert-list">
                  {warningItems.map((m) => {
                    const pct = m.min_stock > 0 ? Math.round((m.quantity / m.min_stock) * 100) : 0;
                    return (
                      <li key={m.id} className="alert-item alert-item--warning">
                        <div className="alert-info">
                          <span className="alert-name">{m.name}</span>
                          <span className="alert-detail">
                            {m.quantity} / {m.min_stock} {m.unit || 'units'}
                          </span>
                        </div>
                        <div className="alert-metrics">
                          <div className="alert-progress">
                            <div 
                              className="alert-fill alert-fill--warning" 
                              style={{ width: `${Math.min(pct, 100)}%` }} 
                            />
                          </div>
                          <span className="alert-percentage alert-percentage--warning">{pct}%</span>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default LowStockAlerts;
