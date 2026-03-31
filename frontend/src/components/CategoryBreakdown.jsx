// ─────────────────────────────────────────────────────────
// Enterprise Category Breakdown Widget
// ─────────────────────────────────────────────────────────

import { FaTags, FaChartPie, FaBoxes } from 'react-icons/fa';

const ENTERPRISE_COLORS = [
  { bg: 'linear-gradient(135deg, #2563eb 0%, #3b82f6 100%)', dot: '#2563eb' },
  { bg: 'linear-gradient(135deg, #8b5cf6 0%, #a78bfa 100%)', dot: '#8b5cf6' },
  { bg: 'linear-gradient(135deg, #06b6d4 0%, #22d3ee 100%)', dot: '#06b6d4' },
  { bg: 'linear-gradient(135deg, #10b981 0%, #34d399 100%)', dot: '#10b981' },
  { bg: 'linear-gradient(135deg, #f59e0b 0%, #fbbf24 100%)', dot: '#f59e0b' },
  { bg: 'linear-gradient(135deg, #ef4444 0%, #f87171 100%)', dot: '#ef4444' },
  { bg: 'linear-gradient(135deg, #ec4899 0%, #f472b6 100%)', dot: '#ec4899' },
  { bg: 'linear-gradient(135deg, #14b8a6 0%, #2dd4bf 100%)', dot: '#14b8a6' }
];

function CategoryBreakdown({ materials }) {
  // Group by category with enhanced analytics
  const groups = {};
  let totalValue = 0;
  
  materials.forEach((m) => {
    const cat = m.category || 'Uncategorized';
    const value = (m.quantity || 0) * (m.unit_cost || 0);
    totalValue += value;
    
    if (!groups[cat]) {
      groups[cat] = { 
        count: 0, 
        qty: 0, 
        value: 0,
        lowStock: 0,
        avgCost: 0
      };
    }
    groups[cat].count += 1;
    groups[cat].qty += m.quantity || 0;
    groups[cat].value += value;
    if (m.quantity <= m.min_stock) groups[cat].lowStock += 1;
  });

  // Calculate averages and sort
  const sorted = Object.entries(groups)
    .map(([name, data]) => ({
      name,
      ...data,
      avgCost: data.count > 0 ? data.value / data.count : 0,
      valuePercent: totalValue > 0 ? (data.value / totalValue) * 100 : 0
    }))
    .sort((a, b) => b.value - a.value);

  const maxQty = Math.max(...sorted.map((c) => c.qty), 1);

  return (
    <div className="widget">
      <div className="widget-header">
        <div className="widget-title">
          <FaTags className="widget-icon widget-icon--primary" />
          Category Analytics
        </div>
        <span className="widget-badge">{sorted.length} Categories</span>
      </div>

      <div className="widget-content">
        {sorted.length === 0 ? (
          <div className="widget-empty">
            <div className="empty-icon">
              <FaChartPie />
            </div>
            <h4 className="empty-title">No Categories Found</h4>
            <p className="empty-description">
              Start organizing your inventory by adding categories to your materials.
            </p>
          </div>
        ) : (
          <div className="category-list">
            {sorted.map((cat, i) => {
              const colorScheme = ENTERPRISE_COLORS[i % ENTERPRISE_COLORS.length];
              return (
                <div key={cat.name} className="category-item">
                  <div className="category-info">
                    <span
                      className="category-dot"
                      style={{ background: colorScheme.dot }}
                    />
                    <div className="category-details">
                      <span className="category-name">{cat.name}</span>
                      <span className="category-count">
                        {cat.count} items • {cat.lowStock > 0 ? `${cat.lowStock} low stock` : 'All stocked'}
                      </span>
                    </div>
                  </div>
                  <div className="category-metrics">
                    <div className="category-stats">
                      <div className="category-stat">
                        <span className="stat-value">{cat.qty.toLocaleString()}</span>
                        <span className="stat-label">Units</span>
                      </div>
                      <div className="category-stat">
                        <span className="stat-value">{cat.valuePercent.toFixed(1)}%</span>
                        <span className="stat-label">Value</span>
                      </div>
                    </div>
                    <div className="category-progress">
                      <div
                        className="category-fill"
                        style={{
                          width: `${(cat.qty / maxQty) * 100}%`,
                          background: colorScheme.bg,
                        }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export default CategoryBreakdown;
