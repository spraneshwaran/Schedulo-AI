import React, { useState } from 'react';
import { Plus, Edit2, Trash2, X, Layers } from 'lucide-react';

export default function DepartmentTab({ departments = [], onAdd, onUpdate, onDelete }) {
  const [showModal, setShowModal] = useState(false);
  const [editingDept, setEditingDept] = useState(null);
  const [name, setName] = useState('');
  const [shortName, setShortName] = useState('');

  const handleOpenAdd = () => {
    setEditingDept(null);
    setName('');
    setShortName('');
    setShowModal(true);
  };

  const handleOpenEdit = (dept) => {
    setEditingDept(dept);
    setName(dept.name);
    setShortName(dept.shortName || '');
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;

    let success;
    if (editingDept) {
      success = await onUpdate(editingDept.id, name.trim(), shortName.trim());
    } else {
      success = await onAdd(name.trim(), shortName.trim());
    }

    if (success) {
      setShowModal(false);
    }
  };

  return (
    <div className="department-tab">
      <div className="header" style={{ marginBottom: '2rem' }}>
        <div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: '800', letterSpacing: '-0.03em', marginBottom: '0.25rem' }}>Departments</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>Configure academic departments and professional sections in the system.</p>
        </div>
        <button className="btn btn-primary" onClick={handleOpenAdd}>
          <Plus size={16} /> Add Department
        </button>
      </div>

      <div className="card" style={{ padding: '0', overflow: 'hidden' }}>
        {departments.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-secondary)' }}>
            No departments defined yet. Click Add Department to create one.
          </div>
        ) : (
          <div className="table-container" style={{ border: 'none', borderRadius: '0' }}>
            <table>
              <thead>
                <tr>
                  <th style={{ width: '80px' }}>ID</th>
                  <th>Department Name</th>
                  <th>Short Name</th>
                  <th style={{ width: '120px', textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {departments.map((dept) => (
                  <tr key={dept.id}>
                    <td style={{ color: 'var(--text-muted)', fontWeight: '600' }}>#{dept.id}</td>
                    <td style={{ fontWeight: '600', color: 'var(--text-primary)' }}>{dept.name}</td>
                    <td>
                      <span style={{ 
                        background: 'rgba(99, 102, 241, 0.1)', 
                        color: 'var(--primary)', 
                        padding: '2px 8px', 
                        borderRadius: '4px', 
                        fontSize: '0.8rem', 
                        fontWeight: '600' 
                      }}>
                        {dept.shortName || '-'}
                      </span>
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
                        <button 
                          className="btn btn-secondary btn-icon" 
                          onClick={() => handleOpenEdit(dept)}
                          title="Edit Department"
                        >
                          <Edit2 size={14} />
                        </button>
                        <button 
                          className="btn btn-danger btn-icon" 
                          onClick={() => {
                            if (window.confirm(`Delete department "${dept.name}"? This might affect subjects and faculty mapped to it.`)) {
                              onDelete(dept.id);
                            }
                          }}
                          title="Delete Department"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add/Edit Modal */}
      {showModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h3 className="modal-title">
                {editingDept ? 'Edit Department' : 'Create New Department'}
              </h3>
              <button className="modal-close" onClick={() => setShowModal(false)}>
                <X size={18} />
              </button>
            </div>
            
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">Department Name</label>
                <input 
                  type="text" 
                  className="form-control" 
                  value={name} 
                  onChange={(e) => setName(e.target.value)} 
                  placeholder="e.g. Computer Science & Engineering"
                  required
                />
              </div>

              <div className="form-group" style={{ marginTop: '1rem' }}>
                <label className="form-label">Short Name (Abbreviation)</label>
                <input 
                  type="text" 
                  className="form-control" 
                  value={shortName} 
                  onChange={(e) => setShortName(e.target.value)} 
                  placeholder="e.g. CSE"
                  required
                />
              </div>

              <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end', marginTop: '2rem' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  {editingDept ? 'Save Changes' : 'Create Department'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
