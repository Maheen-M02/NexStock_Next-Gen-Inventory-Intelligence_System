// ─────────────────────────────────────────────────────────
// Enterprise Materials Table Component
// ─────────────────────────────────────────────────────────

import { useState } from 'react';
import { FaEdit, FaTrash, FaSave, FaTimes, FaSearch, FaBoxOpen, FaFilter } from 'react-icons/fa';
import { updateMaterial, deleteMaterial } from '../services/api';

function MaterialsTable({ materials, onRefresh, searchQuery = '' }) {
  const [editId, setEditId] = useState(null);
  const [editData, setEditData] = useState({});
  const [loading, setLoading] = useState(false);
  const [localSearch, setLocalSearch] = useState('');

  // Use either prop search or local search
  const search = searchQuery || localSearch;

  const startEdit = (material) => {
    setEditId(material.id);
    setEditData({
      name: material.name,
      category: material.category || '',
      quantity: material.quantity,
      unit: material.unit,
      min_stock: material.min_stock,
    });
  };

  const cancelEdit = () => { setEditId(null); setEditData({}); };

  const saveEdit = async (id) => {
    try {
      setLoading(true);
      await updateMaterial(id, {
        ...editData,
        quantity: Number(editData.quantity),
        min_stock: Number(editData.min_stock),
      });
      setEditId(null);
      onRefresh();
    } catch (err) {
      alert(err.response?.data?.error || 'Update failed');
    } finally { setLoading(false); }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete "${name}"? This cannot be undone.`)) return;
    try {
      setLoading(true);
      await deleteMaterial(id);
      onRefresh();
    } catch (err) {
      alert(err.response?.data?.error || 'Delete failed');
    } finally { setLoading(false); }
  };

  const handleEditChange = (e) => {
    setEditData({ ...editData, [e.target.name]: e.target.value });
  };

  // Filter materials by search term
  const filtered = materials.filter(m =>
    m.name.toLowerCase().includes(search.toLowerCase()) ||
    (m.category || '').toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="table-container">
      {/* Enterprise Table Header */}
      <div className="table-header">
        <div className="table-title-section">
          <h3 className="table-title">Materials Inventory</h3>
          <p className="table-subtitle">
            {materials.length} total items {search && `• ${filtered.length} matching search`}
          </p>
        </div>
        
        <div className="table-controls">
          {!searchQuery && (
            <div className="table-search-container">
              <FaSearch className="table-search-icon" />
              <input
                type="text"
                className="table-search-input"
                placeholder="Search materials..."
                value={localSearch}
                onChange={(e) => setLocalSearch(e.target.value)}
              />
            </div>
          )}
          <button className="table-filter-btn">
            <FaFilter />
            Filter
          </button>
        </div>
      </div>

      {/* Table Content */}
      {materials.length === 0 ? (
        <div className="table-empty">
          <div className="table-empty-icon">
            <FaBoxOpen />
          </div>
          <h4 className="table-empty-title">No materials yet</h4>
          <p className="table-empty-description">
            Start building your inventory by adding your first material above.
          </p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="table-empty">
          <div className="table-empty-icon">
            <FaSearch />
          </div>
          <h4 className="table-empty-title">No results found</h4>
          <p className="table-empty-description">
            Try adjusting your search terms or filters.
          </p>
        </div>
      ) : (
        <div className="table-wrapper">
          <table className="enterprise-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Material</th>
                <th>Category</th>
                <th>Quantity</th>
                <th>Unit</th>
                <th>Min Stock</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((m) => {
                const isEditing = editId === m.id;
                const isLow = m.quantity <= m.min_stock;
                const isCritical = m.quantity === 0;
                const pct = m.min_stock > 0 ? Math.min((m.quantity / m.min_stock) * 100, 100) : 100;

                return (
                  <tr key={m.id} className={isLow ? 'low-stock-row' : ''}>
                    <td className="cell-id">#{m.id}</td>

                    <td className="cell-material">
                      {isEditing ? (
                        <input 
                          className="form-input"
                          name="name" 
                          value={editData.name} 
                          onChange={handleEditChange} 
                        />
                      ) : (
                        <div className="material-info">
                          <span className="material-name">{m.name}</span>
                          <span className="material-sku">SKU-{String(m.id).padStart(4, '0')}</span>
                        </div>
                      )}
                    </td>

                    <td>
                      {isEditing ? (
                        <input 
                          className="form-input"
                          name="category" 
                          value={editData.category} 
                          onChange={handleEditChange} 
                        />
                      ) : (
                        <span className="cell-category">{m.category || 'Uncategorized'}</span>
                      )}
                    </td>

                    <td className="cell-quantity">
                      {isEditing ? (
                        <input 
                          className="form-input"
                          name="quantity" 
                          type="number" 
                          value={editData.quantity} 
                          onChange={handleEditChange} 
                          min="0" 
                        />
                      ) : (
                        <>
                          <span className="quantity-number">{m.quantity.toLocaleString()}</span>
                          <div className="quantity-bar">
                            <div
                              className={`quantity-fill ${isCritical ? 'quantity-fill--critical' : isLow ? 'quantity-fill--low' : 'quantity-fill--normal'}`}
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </>
                      )}
                    </td>

                    <td>
                      {isEditing ? (
                        <select 
                          className="form-select"
                          name="unit" 
                          value={editData.unit} 
                          onChange={handleEditChange}
                        >
                          <option value="pcs">Pieces</option>
                          <option value="kg">Kilograms</option>
                          <option value="liters">Liters</option>
                          <option value="bags">Bags</option>
                          <option value="boxes">Boxes</option>
                          <option value="meters">Meters</option>
                        </select>
                      ) : (
                        m.unit || 'pcs'
                      )}
                    </td>

                    <td>
                      {isEditing ? (
                        <input 
                          className="form-input"
                          name="min_stock" 
                          type="number" 
                          value={editData.min_stock} 
                          onChange={handleEditChange} 
                          min="0" 
                        />
                      ) : (
                        <span className="quantity-number">{m.min_stock}</span>
                      )}
                    </td>

                    <td>
                      <span className={`cell-status ${isCritical ? 'status-critical' : isLow ? 'status-low' : 'status-ok'}`}>
                        {isCritical ? 'Out of Stock' : isLow ? 'Low Stock' : 'In Stock'}
                      </span>
                    </td>

                    <td className="cell-actions">
                      {isEditing ? (
                        <>
                          <button 
                            className="action-btn action-btn--save" 
                            onClick={() => saveEdit(m.id)} 
                            disabled={loading} 
                            title="Save changes"
                          >
                            <FaSave />
                          </button>
                          <button 
                            className="action-btn action-btn--cancel" 
                            onClick={cancelEdit} 
                            title="Cancel editing"
                          >
                            <FaTimes />
                          </button>
                        </>
                      ) : (
                        <>
                          <button 
                            className="action-btn action-btn--edit" 
                            onClick={() => startEdit(m)} 
                            title="Edit material"
                          >
                            <FaEdit />
                          </button>
                          <button 
                            className="action-btn action-btn--delete" 
                            onClick={() => handleDelete(m.id, m.name)} 
                            disabled={loading} 
                            title="Delete material"
                          >
                            <FaTrash />
                          </button>
                        </>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default MaterialsTable;
