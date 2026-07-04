import React, { useState } from 'react';
import { Plus, Edit2, Trash2, X } from 'lucide-react';

export default function SubjectTab({ subjects, departments, onAdd, onUpdate, onDelete }) {
  const [showModal, setShowModal] = useState(false);
  const [editingSubject, setEditingSubject] = useState(null);

  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [semester, setSemester] = useState(1);
  const [periodsPerWeek, setPeriodsPerWeek] = useState(4);
  const [type, setType] = useState('THEORY');
  const [departmentId, setDepartmentId] = useState('');

  const handleOpenAdd = () => {
    setEditingSubject(null);
    setCode('');
    setName('');
    setSemester(1);
    setPeriodsPerWeek(4);
    setType('THEORY');
    setDepartmentId(departments[0]?.id || '');
    setShowModal(true);
  };

  const handleOpenEdit = (sub) => {
    setEditingSubject(sub);
    setCode(sub.code);
    setName(sub.name);
    setSemester(sub.semester);
    setPeriodsPerWeek(sub.periodsPerWeek);
    setType(sub.type);
    setDepartmentId(sub.department?.id || '');
    setShowModal(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const payload = {
      code,
      name,
      semester: parseInt(semester),
      periodsPerWeek: parseInt(periodsPerWeek),
      type,
      department: { id: parseInt(departmentId) }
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

      <div className="card" style={{ padding: '0', overflow: 'hidden' }}>
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Code</th>
                <th>Name</th>
                <th>Semester</th>
                <th>Type</th>
                <th>Periods/Week</th>
                <th>Department</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {subjects.length === 0 ? (
                <tr>
                  <td colSpan="7" style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '2rem' }}>
                    No subjects found. Click "Add Subject" or "Seed Database" to add records.
                  </td>
                </tr>
              ) : (
                subjects.map((sub) => (
                  <tr key={sub.id}>
                    <td style={{ fontWeight: '700', color: 'var(--primary)' }}>{sub.code}</td>
                    <td style={{ fontWeight: '600' }}>{sub.name}</td>
                    <td style={{ textAlign: 'center' }}>Sem {sub.semester}</td>
                    <td>
                      <span style={{ 
                        background: sub.type === 'LAB' ? 'rgba(168, 85, 247, 0.1)' : 'rgba(59, 130, 246, 0.1)', 
                        color: sub.type === 'LAB' ? 'var(--secondary)' : 'var(--accent)', 
                        padding: '2px 8px', 
                        borderRadius: '4px', 
                        fontSize: '0.8rem', 
                        fontWeight: '600' 
                      }}>
                        {sub.type}
                      </span>
                    </td>
                    <td style={{ textAlign: 'center', fontWeight: '600' }}>{sub.periodsPerWeek}</td>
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
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '1rem' }}>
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
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="form-group">
                  <label className="form-label">Type</label>
                  <select 
                    className="form-control" 
                    value={type} 
                    onChange={(e) => {
                      setType(e.target.value);
                      if (e.target.value === 'LAB') setPeriodsPerWeek(3); // default lab duration
                    }}
                  >
                    <option value="THEORY">Theory</option>
                    <option value="LAB">Laboratory</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Periods per Week</label>
                  <input 
                    type="number" 
                    className="form-control" 
                    value={periodsPerWeek} 
                    onChange={(e) => setPeriodsPerWeek(e.target.value)} 
                    required 
                    min="1"
                    max="10"
                  />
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
