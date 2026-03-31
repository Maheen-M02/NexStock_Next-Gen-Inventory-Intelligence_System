// ─────────────────────────────────────────────────────────
// Enterprise Inventory Summary Component
// ─────────────────────────────────────────────────────────

import { FaBoxes, FaExclamationTriangle, FaTags, FaCubes, FaDollarSign } from 'react-icons/fa';

function InventorySummary({ materials }) {
  const total = materials.length;
  const lowStock = materials.filter(m => m.quantity <= m.min_stock).length;
  const criticalStock = materials.filter(m => m.quantity === 0).length;
  const categories = [...new Set(materials.map(m => m.category).filter(Boolean))].length;
  const totalQty = materials.reduce((sum, m) => sum + (m.quantity || 0), 0);
  const totalValue = materials.reduce((sum, m) => sum + ((m.quantity || 0) * (m.unit_cost || 0)), 0);

  const summaryItems = [
    { 
      icon: <FaBoxes />, 
      label: 'Total Materials', 
      value: total.toLocaleString(),
      color: 'primary',
      subtitle: 'Active items'
    },
    { 
      icon: <FaCubes />, 
      label: 'Total Quantity', 
      value: totalQty.toLocaleString(),
      color: 'success',
      subtitle: 'Units in stock'
    },
    { 
      icon: <FaTags />, 
      label: 'Categories', 
      value: categories,
      color: 'warning',
      subtitle: 'Product groups'
    },
    { 
      icon: <FaExclamationTriangle />, 
      label: 'Stock Alerts', 
      value: lowStock,
      color: lowStock > 0 ? 'danger' : 'success',
      subtitle: criticalStock > 0 ? `${criticalStock} critical` : 'All stocked'
    }
  ];

  return (
    <div className="inventory-summary-container">
      <div className="summary-header">
        <h2 className="summary-title">Inventory Overview</h2>
        <p className="summary-subtitle">Real-time inventory metrics and status</p>
      </div>
      
      <div className="summary-grid">
        {summaryItems.map((item) => (
          <div key={item.label} className={`summary-card summary-card--${item.color}`}>
            <div className={`summary-icon summary-icon--${item.color}`}>
              {item.icon}
            </div>
            <div className="summary-content">
              <div className="summary-value">{item.value}</div>
              <div className="summary-label">{item.label}</div>
              <div className="summary-subtitle">{item.subtitle}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default InventorySummary;
