// ─────────────────────────────────────────────────────────
// Enterprise Add Material Form Component
// ─────────────────────────────────────────────────────────

import { useState } from 'react';
import { FaPlus, FaCheckCircle, FaTimes } from 'react-icons/fa';
import { addMaterial } from '../services/api';

function AddMaterialForm({ onMaterialAdded }) {
  const [form, setForm] = useState({
    name: '',
    category: '',
    quantity: '',
    unit: 'pcs',
    min_stock: '10',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isOpen, setIsOpen] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!form.name.trim()) {
      setError('Material name is required');
      return;
    }

    try {
      setLoading(true);
      const res = await addMaterial({
        ...form,
        quantity: Number(form.quantity) || 0,
        min_stock: Number(form.min_stock) || 10,
      });
      setForm({ name: '', category: '', quantity: '', unit: 'pcs', min_stock: '10' });
      setSuccess(`"${res.data.name}" added successfully!`);
      setTimeout(() => setSuccess(''), 3000);
      onMaterialAdded();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to add material');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="form-section">
      <div className="form-header">
        <div>
          <h3 className="form-title">Add New Material</h3>
          <p className="form-description">
            Add a new item to your inventory with all necessary details
          </p>
        </div>
        <button 
          className={`btn-${isOpen ? 'secondary' : 'primary'}`}
          onClick={() => setIsOpen(!isOpen)}
        >
          {isOpen ? <FaTimes /> : <FaPlus />}
          {isOpen ? 'Close Form' : 'Add Material'}
        </button>
      </div>

      {success && (
        <div className="form-message form-message--success">
          <FaCheckCircle />
          {success}
        </div>
      )}

      {isOpen && (
        <div className="form-content">
          {error && (
            <div className="form-message form-message--error">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="form-grid">
              <div className="form-group">
                <label className="form-label" htmlFor="name">Material Name *</label>
                <input 
                  id="name" 
                  name="name" 
                  className="form-input"
                  placeholder="e.g. Steel Pipes, Cement Bags" 
                  value={form.name} 
                  onChange={handleChange} 
                  required 
                />
                <span className="form-hint">Enter a descriptive name for the material</span>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="category">Category</label>
                <input 
                  id="category" 
                  name="category" 
                  className="form-input"
                  placeholder="e.g. Construction, Tools" 
                  value={form.category} 
                  onChange={handleChange} 
                />
                <span className="form-hint">Group similar materials together</span>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="quantity">Initial Quantity</label>
                <input 
                  id="quantity" 
                  name="quantity" 
                  type="number" 
                  className="form-input"
                  placeholder="0" 
                  value={form.quantity} 
                  onChange={handleChange} 
                  min="0" 
                />
                <span className="form-hint">Current stock amount</span>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="unit">Unit of Measurement</label>
                <select 
                  id="unit" 
                  name="unit" 
                  className="form-select"
                  value={form.unit} 
                  onChange={handleChange}
                >
                  <option value="pcs">Pieces</option>
                  <option value="kg">Kilograms</option>
                  <option value="liters">Liters</option>
                  <option value="bags">Bags</option>
                  <option value="boxes">Boxes</option>
                  <option value="meters">Meters</option>
                  <option value="tons">Tons</option>
                  <option value="rolls">Rolls</option>
                </select>
                <span className="form-hint">How this material is measured</span>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="min_stock">Minimum Stock Level</label>
                <input 
                  id="min_stock" 
                  name="min_stock" 
                  type="number" 
                  className="form-input"
                  placeholder="10" 
                  value={form.min_stock} 
                  onChange={handleChange} 
                  min="0" 
                />
                <span className="form-hint">Alert threshold for low stock</span>
              </div>
            </div>

            <div className="form-actions">
              <button 
                type="submit" 
                className="btn-primary" 
                disabled={loading}
              >
                <FaPlus />
                {loading ? 'Adding Material...' : 'Add to Inventory'}
              </button>
              <button 
                type="button" 
                className="btn-secondary" 
                onClick={() => setIsOpen(false)}
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

export default AddMaterialForm;
