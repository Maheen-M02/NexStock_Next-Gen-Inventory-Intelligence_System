import { useState } from 'react';
import { FaGlobe, FaPlug, FaCloud, FaDatabase, FaSync, FaCheck, FaTimes } from 'react-icons/fa';

function Integrations() {
  const [integrations] = useState([
    {
      id: 'aws',
      name: 'Amazon Web Services',
      description: 'Cloud infrastructure and AI services',
      status: 'connected',
      icon: <FaCloud />,
      color: 'success',
    },
    {
      id: 'erp',
      name: 'SAP ERP System', 
      description: 'Enterprise resource planning integration',
      status: 'connected',
      icon: <FaDatabase />,
      color: 'primary',
    },
  ]);

  return (
    <div className="security-container">
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon stat-icon--primary">
            <FaPlug />
          </div>
          <div className="stat-content">
            <p className="stat-label">Total Integrations</p>
            <h3 className="stat-value">{integrations.length}</h3>
            <p className="stat-subtitle">Available connections</p>
          </div>
        </div>
      </div>

      <div className="integration-grid">
        {integrations.map((integration) => (
          <div key={integration.id} className="integration-card">
            <div className="integration-header">
              <div className={`integration-icon integration-icon--${integration.color}`}>
                {integration.icon}
              </div>
              <div className="integration-info">
                <h3 className="integration-name">{integration.name}</h3>
                <p className="integration-description">{integration.description}</p>
              </div>
              <span className={`integration-status integration-status--${integration.status}`}>
                <FaCheck /> {integration.status}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default Integrations;