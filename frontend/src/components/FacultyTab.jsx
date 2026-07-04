import React, { useState } from 'react';
import { Plus, Edit2, Trash2, X } from 'lucide-react';

export default function FacultyTab({ faculty, departments, onAdd, onUpdate, onDelete }) {
  const [showModal, setShowModal] = useState(false);
  const [editingFaculty, setEditingFaculty] = useState(null);
  
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [departmentId, setDepartmentId] = useState('');
  const [maxWorkload, setMaxWorkload] = useState(20);
  const [selectedUnavail, setSelectedUnavail] = useState(new Set());

  const days = ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY'];
  const periods = [1, 2, 3, 4, 5, 6];

  const handleOpenAdd = () => {
    setEditingFaculty(null);
    setName('');
    setEmail('');
    setDepartmentId(departments[0]?.id || '');
    setMaxWorkload(20);
    setSelectedUnavail(new Set());
    setShowModal(true);
  };

  const handleOpenEdit = (fac) => {
    setEditingFaculty(fac);
    setName(fac.name);
    setEmail(fac.email);
    setDepartmentId(fac.department?.id || '');
    setMaxWorkload(fac.maxWorkload);
    
    // Parse unavailable slots
    const set = new Set();
    if (fac.unavailableSlots) {
      fac.unavailableSlots.split(',').forEach(s => {
        if (s.trim()) set.add(s.trim().toUpperCase());
      });
    }
    setSelectedUnavail(set);
    setShowModal(true);
  };

  const toggleUnavail = (day, period) => {
    const key = `${day}-${period}`;
    const copy = new Set(selectedUnavail);
    if (copy.has(key)) {
      copy.delete(key);
    } else {
      copy.add(key);
    }
    setSelectedUnavail(copy);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const unavailStr = Array.from(selectedUnavail).join(',');
    
    const payload = {
      name,
      email,
      department: { id: parseInt(departmentId) },
      maxWorkload: parseInt(maxWorkload),
      unavailableSlots: unavailStr
    };

    if (editingFaculty) {
      onUpdate(editingFaculty.id, payload);
    } else {
      onAdd(payload);
    }
    setShowModal(false);
  };

  return (
    <div>
      <div className="header" style={{ marginBottom: '1.5rem' }}>
        <div>
          <h2 style={{ fontSize: '1.5rem', fontWeight: '700' }}>Faculty Members</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Configure instructors, department mapping, workload caps, and blocked slots.</p>
        </div>
        <button className="btn btn-primary" onClick={handleOpenAdd}>
          <Plus size={18} /> Add Faculty
        </button>
      </div>

      <div className="card" style={{ padding: '0', overflow: 'hidden' }}>
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Department</th>
                <th>Max Workload (Hrs/Wk)</th>
                <th>Unavailable Days-Periods</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {faculty.length === 0 ? (
                <tr>
                  <td colSpan="6" style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '2rem' }}>
                    No faculty found. Click "Add Faculty" or "Seed Database" to add records.
                  </td>
                </tr>
              ) : (
                faculty.map((fac) => (
                  <tr key={fac.id}>
                    <td style={{ fontWeight: '600' }}>{fac.name}</td>
                    <td style={{ color: 'var(--text-secondary)' }}>{fac.email}</td>
                    <td><span style={{ background: 'rgba(99, 102, 241, 0.1)', color: 'var(--primary)', padding: '2px 8px', borderRadius: '4px', fontSize: '0.8rem', fontWeight: '600' }}>{fac.department?.name}</span></td>
                    <td style={{ textAlign: 'center' }}>{fac.maxWorkload}</td>
                    <td style={{ maxWidth: '280px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', color: 'var(--text-secondary)' }}>
                      {fac.unavailableSlots ? fac.unavailableSlots.split(',').join(', ') : 'None'}
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
                        <button className="btn btn-secondary btn-icon" onClick={() => handleOpenEdit(fac)}>
                          <Edit2 size={14} />
                        </button>
                        <button className="btn btn-danger btn-icon" onClick={() => onDelete(fac.id)}>
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: '600px' }}>
            <div className="modal-header">
              <h3 className="modal-title">{editingFaculty ? 'Edit Faculty member' : 'Add New Faculty member'}</h3>
              <button className="modal-close" onClick={() => setShowModal(false)}>
                <X size={20} />
              </button>
            </div>
            
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">Full Name</label>
                <input 
                  type="text" 
                  className="form-control" 
                  value={name} 
                  onChange={(e) => setName(e.target.value)} 
                  required 
                  placeholder="e.g. Dr. Richard Feynman"
                />
              </div>

              <div className="form-group">
                <label className="form-label">Email Address</label>
                <input 
                  type="email" 
                  className="form-control" 
                  value={email} 
                  onChange={(e) => setEmail(e.target.value)} 
                  required 
                  placeholder="e.g. feynman@university.edu"
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="form-group">
                  <label className="form-label">Department</label>
                  <select 
                    className="form-control" 
                    value={departmentId} 
                    onChange={(e) => setDepartmentId(e.target.value)}
                    required
                  >
                    {departments.map(dept => (
                      <option key={dept.id} value={dept.id}>{dept.name}</option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Max Weekly Workload</label>
                  <input 
                    type="number" 
                    className="form-control" 
                    value={maxWorkload} 
                    onChange={(e) => setMaxWorkload(e.target.value)} 
                    required 
                    min="1"
                    max="40"
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label" style={{ marginBottom: '0.75rem' }}>Unavailable Time Slots (Block Off)</label>
                <div style={{ 
                  display: 'grid', 
                  gridTemplateColumns: 'repeat(7, 1fr)', 
                  gap: '4px',
                  background: 'rgba(0,0,0,0.2)',
                  padding: '8px',
                  borderRadius: '8px'
                }}>
                  {/* Headers */}
                  <div style={{ fontSize: '0.65rem', fontWeight: 'bold', color: 'var(--text-muted)', display: 'flex', alignItems: 'center' }}>Day</div>
                  {periods.map(p => (
                    <div key={p} style={{ fontSize: '0.65rem', fontWeight: 'bold', color: 'var(--text-muted)', textAlign: 'center' }}>P{p}</div>
                  ))}

                  {days.map(day => (
                    <React.Fragment key={day}>
                      <div style={{ fontSize: '0.7rem', fontWeight: '600', textTransform: 'capitalize', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center' }}>
                        {day.substring(0, 3)}
                      </div>
                      {periods.map(period => {
                        const key = `${day}-${period}`;
                        const isActive = selectedUnavail.has(key);
                        return (
                          <div 
                            key={period} 
                            onClick={() => toggleUnavail(day, period)}
                            style={{
                              height: '24px',
                              borderRadius: '4px',
                              background: isActive ? 'var(--danger)' : 'rgba(255,255,255,0.05)',
                              border: isActive ? '1px solid var(--danger)' : '1px solid rgba(255,255,255,0.02)',
                              cursor: 'pointer',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              fontSize: '0.6rem',
                              fontWeight: 'bold',
                              color: isActive ? 'white' : 'var(--text-muted)',
                              transition: 'all 0.15s ease'
                            }}
                          >
                            {isActive ? 'Block' : ''}
                          </div>
                        );
                      })}
                    </React.Fragment>
                  ))}
                </div>
              </div>

              <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end', marginTop: '2rem' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  {editingFaculty ? 'Save Changes' : 'Create Faculty'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
