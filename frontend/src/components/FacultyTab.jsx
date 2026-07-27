import React, { useState } from 'react';
import { Plus, Edit2, Trash2, X } from 'lucide-react';

export default function FacultyTab({ faculty, departments, timeSlots = [], subjects = [], onAdd, onUpdate, onDelete }) {
  const [showModal, setShowModal] = useState(false);
  const [editingFaculty, setEditingFaculty] = useState(null);
  
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [departmentId, setDepartmentId] = useState('');
  const [maxWorkload, setMaxWorkload] = useState(20);
  const [selectedUnavail, setSelectedUnavail] = useState(new Set());
  const [selectedSubjects, setSelectedSubjects] = useState(new Set());
  const [filterType, setFilterType] = useState('ALL'); // 'ALL', 'THEORY', 'LAB', 'PLACEMENT'

  const filteredFaculty = faculty.filter(fac => {
    if (filterType === 'ALL') return true;
    if (!fac.subjects || fac.subjects.length === 0) return false;
    return fac.subjects.some(sub => sub.type?.toUpperCase() === filterType);
  });

  // Dynamically calculate days and periods from configured timeSlots
  const dynamicDays = Array.from(new Set(timeSlots.map(ts => ts.day)));
  const days = dynamicDays.length > 0 ? dynamicDays : ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY'];
  
  const maxPeriodNo = timeSlots.length > 0 ? Math.max(...timeSlots.map(ts => ts.periodNo)) : 6;
  const periods = Array.from({ length: maxPeriodNo }, (_, i) => i + 1);

  const handleOpenAdd = () => {
    setEditingFaculty(null);
    setName('');
    setEmail('');
    setDepartmentId(departments[0]?.id || '');
    setMaxWorkload(20);
    setSelectedUnavail(new Set());
    setSelectedSubjects(new Set());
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

    const subjSet = new Set();
    if (fac.subjects) {
      fac.subjects.forEach(s => subjSet.add(s.id));
    }
    setSelectedSubjects(subjSet);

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
      department: { id: parseInt(departmentId) || null },
      maxWorkload: parseInt(maxWorkload) || 0,
      unavailableSlots: unavailStr,
      subjects: Array.from(selectedSubjects).map(id => ({ id }))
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

      {/* Filter Buttons */}
      <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
        <span style={{ fontSize: '0.85rem', fontWeight: '600', color: 'var(--text-secondary)' }}>Filter Type:</span>
        <div style={{ display: 'flex', background: 'rgba(0,0,0,0.04)', padding: '4px', borderRadius: '8px' }}>
          <button 
            className={`btn ${filterType === 'ALL' ? 'btn-primary' : 'btn-secondary'}`} 
            onClick={() => setFilterType('ALL')}
            style={{ padding: '6px 14px', fontSize: '0.8rem', boxShadow: 'none' }}
          >
            All Instructors
          </button>
          <button 
            className={`btn ${filterType === 'THEORY' ? 'btn-primary' : 'btn-secondary'}`} 
            onClick={() => setFilterType('THEORY')}
            style={{ padding: '6px 14px', fontSize: '0.8rem', boxShadow: 'none' }}
          >
            Theory Only
          </button>
          <button 
            className={`btn ${filterType === 'LAB' ? 'btn-primary' : 'btn-secondary'}`} 
            onClick={() => setFilterType('LAB')}
            style={{ padding: '6px 14px', fontSize: '0.8rem', boxShadow: 'none' }}
          >
            Lab Only
          </button>
          <button 
            className={`btn ${filterType === 'PLACEMENT' ? 'btn-primary' : 'btn-secondary'}`} 
            onClick={() => setFilterType('PLACEMENT')}
            style={{ padding: '6px 14px', fontSize: '0.8rem', boxShadow: 'none' }}
          >
            Placement Only
          </button>
        </div>
      </div>

      <div className="card" style={{ padding: '0', overflow: 'hidden' }}>
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Department</th>
                <th>Subjects</th>
                <th>Max Workload (Hrs/Wk)</th>
                <th>Unavailable Days-Periods</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredFaculty.length === 0 ? (
                <tr>
                  <td colSpan="7" style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '2rem' }}>
                    No faculty found matching the filter type.
                  </td>
                </tr>
              ) : (
                filteredFaculty.map((fac) => (
                  <tr key={fac.id}>
                    <td style={{ fontWeight: '600' }}>{fac.name}</td>
                    <td style={{ color: 'var(--text-secondary)' }}>{fac.email}</td>
                    <td><span style={{ background: 'rgba(99, 102, 241, 0.1)', color: 'var(--primary)', padding: '2px 8px', borderRadius: '4px', fontSize: '0.8rem', fontWeight: '600' }}>{fac.department?.name}</span></td>
                    <td>
                      <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap', maxWidth: '200px' }}>
                        {fac.subjects && fac.subjects.length > 0 ? (
                          fac.subjects.map(s => (
                            <span key={s.id} style={{ background: 'rgba(59, 130, 246, 0.1)', border: '1px solid rgba(59, 130, 246, 0.2)', color: '#60a5fa', padding: '2px 6px', borderRadius: '4px', fontSize: '0.75rem', fontWeight: '600' }}>
                              {s.code}
                            </span>
                          ))
                        ) : (
                          <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>None</span>
                        )}
                      </div>
                    </td>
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

              <div className="form-group" style={{ marginTop: '1rem' }}>
                <label className="form-label">Handles Subjects</label>
                <div style={{ 
                  maxHeight: '140px', 
                  overflowY: 'auto', 
                  border: '1px solid rgba(255,255,255,0.05)', 
                  borderRadius: '8px', 
                  padding: '0.5rem',
                  background: 'rgba(0,0,0,0.15)'
                }}>
                  {subjects.length === 0 ? (
                    <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem', padding: '0.5rem', textAlign: 'center' }}>No subjects available. Please add them in the Subject Catalog.</div>
                  ) : (
                    subjects.map(sub => (
                      <label key={sub.id} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '6px 8px', cursor: 'pointer', fontSize: '0.85rem', borderRadius: '4px', transition: 'background 0.15s' }} className="subject-checkbox-item">
                        <input 
                          type="checkbox"
                          checked={selectedSubjects.has(sub.id)}
                          onChange={(e) => {
                            const copy = new Set(selectedSubjects);
                            if (e.target.checked) copy.add(sub.id);
                            else copy.delete(sub.id);
                            setSelectedSubjects(copy);
                          }}
                          style={{ accentColor: 'var(--primary)', width: '16px', height: '16px', cursor: 'pointer' }}
                        />
                        <div>
                          <span style={{ fontWeight: '600', color: '#e2e8f0', marginRight: '6px' }}>{sub.code}</span>
                          <span style={{ color: 'var(--text-secondary)' }}>{sub.name}</span>
                        </div>
                      </label>
                    ))
                  )}
                </div>
              </div>

              <div className="form-group" style={{ marginTop: '1.5rem' }}>
                <label className="form-label" style={{ marginBottom: '0.75rem' }}>Unavailable Time Slots (Block Off)</label>
                <div style={{ 
                  display: 'grid', 
                  gridTemplateColumns: `repeat(${periods.length + 1}, 1fr)`, 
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
