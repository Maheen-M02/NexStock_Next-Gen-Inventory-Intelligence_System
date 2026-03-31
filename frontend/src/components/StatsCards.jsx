// ─────────────────────────────────────────────────────────
// Enterprise Stats Cards Component
// ─────────────────────────────────────────────────────────

import { 
  FaBoxes, FaExclamationTriangle, FaTags, FaCubes,
  FaArrowUp, FaArrowDown, FaMinus
} from 'react-icons/fa';

function StatsCards({ materials }) {
  const total = materials.length;
  const lowStock = materials.filter(m => m.quantity <= m.min_stock).length;
  const criticalStock = materials.filter(m => m.quantity === 0).length;
  const categories = [...new Set(materials.map(m => m.category).filter(Boolean))].length;
  const totalQty = materials.reduce((sum, m) => sum + (m.quantity || 0), 0);
  const totalValue = materials.reduce((sum, m) => sum + ((m.quantity || 0) * (m.unit_cost || 0)), 0);
  
  // Calculate trends (mock data for demo)
  const trends = {
    materials: { change: 5.2, direction: 'up' },
    lowStock: { change: -12.3, direction: 'down' },
    categories: { change: 0, direction: 'neutral' },
    totalQty: { change: 8.7, direction: 'up' },
    value: { change: 15.4, direction: 'up' },
    efficiency: { change: 3.2, direction: 'up' }
  };

  const cards = [
    {
      icon: <FaBoxes />,
      label: 'Total Materials',
      value: total.toLocaleString(),
      color: 'primary',
      trend: trends.materials,
      subtitle: 'Active inventory items'
    },
    {
      icon: <FaExclamationTriangle />,
      label: 'Stock Alerts',
      value: lowStock,
      color: lowStock > 0 ? 'danger' : 'success',
      trend: trends.lowStock,
      subtitle: criticalStock > 0 ? `${criticalStock} out of stock` : 'All items stocked'
    },
    {
      icon: <FaTags />,
      label: 'Categories',
      value: categories,
      color: 'warning',
      trend: trends.categories,
      subtitle: 'Product classifications'
    },
    {
      icon: <FaCubes />,
      label: 'Total Quantity',
      value: totalQty.toLocaleString(),
      color: 'success',
      trend: trends.totalQty,
      subtitle: 'Units in inventory'
    }
  ];

  const getTrendIcon = (trend) => {
    if (trend.direction === 'up') return <FaArrowUp />;
    if (trend.direction === 'down') return <FaArrowDown />;
    return <FaMinus />;
  };

  const getTrendClass = (trend) => {
    if (trend.direction === 'up') return 'stat-trend--up';
    if (trend.direction === 'down') return 'stat-trend--down';
    return 'stat-trend--neutral';
  };

  return (
    <div className="stats-grid">
      {cards.map((card, i) => (
        <div className="stat-card" key={i}>
          <div className={`stat-icon stat-icon--${card.color}`}>
            {card.icon}
          </div>
          <div className="stat-content">
            <p className="stat-label">{card.label}</p>
            <h3 className="stat-value">{card.value}</h3>
            <div className={`stat-trend ${getTrendClass(card.trend)}`}>
              {getTrendIcon(card.trend)}
              <span>{Math.abs(card.trend.change)}%</span>
              <span className="stat-period">vs last month</span>
            </div>
            <p className="stat-subtitle">{card.subtitle}</p>
          </div>
        </div>
      ))}
    </div>
  );
}

export default StatsCards;
