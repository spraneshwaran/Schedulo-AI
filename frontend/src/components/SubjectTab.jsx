import React, { useState } from 'react';
import { Plus, Edit2, Trash2, X } from 'lucide-react';

export default function SubjectTab({ subjects, departments, onAdd, onUpdate, onDelete }) {
  const [showModal, setShowModal] = useState(false);
  const [editingSubject, setEditingSubject] = useState(null);

  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [shortName, setShortName] = useState('');
  const [semester, setSemester] = useState(1);
  const [type, setType] = useState('THEORY');
  const [departmentId, setDepartmentId] = useState('');
  const [filterType, setFilterType] = useState('ALL'); // 'ALL', 'THEORY', 'LAB', 'PLACEMENT'

  const filteredSubjects = subjects.filter(sub => {
    if (filterType === 'ALL') return true;
    return sub.type?.toUpperCase() === filterType;
  });

  const handleOpenAdd = () => {
    setEditingSubject(null);
    setCode('');
    setName('');
    setShortName('');
    setSemester(1);
    setType('THEORY');
    setDepartmentId(departments[0]?.id || '');
    setShowModal(true);
  };

  const handleOpenEdit = (sub) => {
    setEditingSubject(sub);
    setCode(sub.code);
    setName(sub.name);
    setShortName(sub.shortName || '');
    setSemester(sub.semester);
    setType(sub.type);
    setDepartmentId(sub.department?.id || '');
    setShowModal(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const payload = {
      code,
      name,
      shortName,
      semester: parseInt(semester) || 1,
      type,
      department: { id: parseInt(departmentId) || null }
    };

    if (editingSubject) {
      onUpdate(editingSubject.id, payload);
    } else {
      onAdd(payload);
    }
    setShowModal(false);
  };

  return (
    <div>
      <div className="header" style={{ marginBottom: '1.5rem' }}>
        <div>
          <h2 style={{ fontSize: '1.5rem', fontWeight: '700' }}>Subject Catalog</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Define courses, required lectures per week, type (Theory/Lab), and targeted semesters.</p>
        </div>
        <button className="btn btn-primary" onClick={handleOpenAdd}>
          <Plus size={18} /> Add Subject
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
            All Subjects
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
                <th>Code</th>
                <th>Name</th>
                <th>Short Name</th>
                <th>Semester</th>
                <th>Type</th>
                <th>Department</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredSubjects.length === 0 ? (
                <tr>
                  <td colSpan="7" style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '2rem' }}>
                    No subjects found matching the filter type.
                  </td>
                </tr>
              ) : (
                filteredSubjects.map((sub) => (
                  <tr key={sub.id}>
                    <td style={{ fontWeight: '700', color: 'var(--primary)' }}>{sub.code}</td>
                    <td style={{ fontWeight: '600' }}>{sub.name}</td>
                    <td style={{ fontWeight: '600', color: 'var(--text-secondary)' }}>{sub.shortName || '-'}</td>
                    <td style={{ textAlign: 'center' }}>Sem {sub.semester}</td>
                    <td>
                      <span style={{ 
                        background: sub.type === 'LAB' ? 'rgba(139, 92, 246, 0.08)' : sub.type === 'PLACEMENT' ? 'rgba(16, 185, 129, 0.08)' : 'rgba(13, 148, 136, 0.08)', 
                        color: sub.type === 'LAB' ? 'var(--secondary)' : sub.type === 'PLACEMENT' ? 'var(--success)' : 'var(--primary)', 
                        padding: '2px 8px', 
                        borderRadius: '4px', 
                        fontSize: '0.8rem', 
                        fontWeight: '600' 
                      }}>
                        {sub.type}
                      </span>
                    </td>
                    <td><span style={{ color: 'var(--text-secondary)' }}>{sub.department?.name}</span></td>
                    <td style={{ textAlign: 'right' }}>
                      <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
                        <button className="btn btn-secondary btn-icon" onClick={() => handleOpenEdit(sub)}>
                          <Edit2 size={14} />
                        </button>
                        <button className="btn btn-danger btn-icon" onClick={() => onDelete(sub.id)}>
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
          <div className="modal-content">
            <div className="modal-header">
              <h3 className="modal-title">{editingSubject ? 'Edit Subject Details' : 'Add New Subject'}</h3>
              <button className="modal-close" onClick={() => setShowModal(false)}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 2fr 1.2fr', gap: '1rem' }}>
                <div className="form-group">
                  <label className="form-label">Subject Code</label>
                  <input 
                    type="text" 
                    className="form-control" 
                    value={code} 
                    onChange={(e) => setCode(e.target.value)} 
                    required 
                    placeholder="CS301"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Subject Name</label>
                  <input 
                    type="text" 
                    className="form-control" 
                    value={name} 
                    onChange={(e) => setName(e.target.value)} 
                    required 
                    placeholder="e.g. Compiler Design"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Short Name</label>
                  <input 
                    type="text" 
                    className="form-control" 
                    value={shortName} 
                    onChange={(e) => setShortName(e.target.value)} 
                    required 
                    placeholder="e.g. CD"
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '1rem' }}>
                <div className="form-group">
                  <label className="form-label">Type</label>
                  <select 
                    className="form-control" 
                    value={type} 
                    onChange={(e) => setType(e.target.value)}
                  >
                    <option value="THEORY">Theory</option>
                    <option value="LAB">Laboratory</option>
                    <option value="PLACEMENT">Placement</option>
                  </select>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.5fr', gap: '1rem' }}>
                <div className="form-group">
                  <label className="form-label">Semester</label>
                  <input 
                    type="number" 
                    className="form-control" 
                    value={semester} 
                    onChange={(e) => setSemester(e.target.value)} 
                    required 
                    min="1"
                    max="8"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Department Mapping</label>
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
              </div>

              <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end', marginTop: '2rem' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  {editingSubject ? 'Save Changes' : 'Create Subject'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
