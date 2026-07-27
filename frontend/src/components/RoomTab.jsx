import React, { useState } from 'react';
import { Plus, Edit2, Trash2, X } from 'lucide-react';

export default function RoomTab({ rooms, entries, onAdd, onUpdate, onDelete }) {
  const [showModal, setShowModal] = useState(false);
  const [editingRoom, setEditingRoom] = useState(null);
 
  const [name, setName] = useState('');
  const [studentCount, setStudentCount] = useState(60);
  const [type, setType] = useState('CLASSROOM');
  const [allottedClass, setAllottedClass] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [isCustomClass, setIsCustomClass] = useState(false);
 
  const classes = Array.from(new Set(
    (entries || []).map(e => e.className)
      .concat(rooms.map(r => r.allottedClass))
  ))
  .filter(Boolean)
  .sort();

  const handleOpenAdd = () => {
    setEditingRoom(null);
    setName('');
    setStudentCount(60);
    setType('CLASSROOM');
    setAllottedClass('');
    setIsCustomClass(false);
    setShowModal(true);
  };
 
  const handleOpenEdit = (rm) => {
    setEditingRoom(rm);
    setName(rm.name);
    setStudentCount(rm.studentCount !== undefined ? rm.studentCount : rm.capacity || 60);
    setType(rm.type);
    setAllottedClass(rm.allottedClass || '');
    setIsCustomClass(false);
    setShowModal(true);
  };
 
  const handleSubmit = (e) => {
    e.preventDefault();
    const payload = {
      name,
      studentCount: parseInt(studentCount),
      type,
      allottedClass
    };
 
    if (editingRoom) {
      onUpdate(editingRoom.id, payload);
    } else {
      onAdd(payload);
    }
    setShowModal(false);
  };

  return (
    <div>
      <div className="header" style={{ marginBottom: '1.5rem' }}>
        <div>
          <h2 style={{ fontSize: '1.5rem', fontWeight: '700' }}>Lecture Halls & Labs</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Configure physical rooms, seating capacity, and room categories (Classroom/Lab).</p>
        </div>
        <button className="btn btn-primary" onClick={handleOpenAdd}>
          <Plus size={18} /> Add Room
        </button>
      </div>

      {/* Filter Buttons */}
      <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
        <span style={{ fontSize: '0.85rem', fontWeight: '600', color: 'var(--text-secondary)' }}>Filter Category:</span>
        <div style={{ display: 'flex', background: 'rgba(0,0,0,0.04)', padding: '4px', borderRadius: '8px' }}>
          <button 
            className={`btn ${categoryFilter === 'ALL' ? 'btn-primary' : 'btn-secondary'}`} 
            onClick={() => setCategoryFilter('ALL')}
            style={{ padding: '6px 14px', fontSize: '0.8rem', boxShadow: 'none' }}
          >
            All Rooms
          </button>
          <button 
            className={`btn ${categoryFilter === 'CLASSROOM' ? 'btn-primary' : 'btn-secondary'}`} 
            onClick={() => setCategoryFilter('CLASSROOM')}
            style={{ padding: '6px 14px', fontSize: '0.8rem', boxShadow: 'none' }}
          >
            Classrooms Only
          </button>
          <button 
            className={`btn ${categoryFilter === 'LAB' ? 'btn-primary' : 'btn-secondary'}`} 
            onClick={() => setCategoryFilter('LAB')}
            style={{ padding: '6px 14px', fontSize: '0.8rem', boxShadow: 'none' }}
          >
            Labs Only
          </button>
        </div>
      </div>

      {(() => {
        const filteredRooms = rooms.filter(rm => {
          if (categoryFilter === 'ALL') return true;
          return rm.type === categoryFilter;
        });

        return (
          <div className="card" style={{ padding: '0', overflow: 'hidden' }}>
            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>Room Name</th>
                    <th>Students Count</th>
                    <th>Category</th>
                    <th>Allotted Class</th>
                    <th style={{ textAlign: 'right' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredRooms.length === 0 ? (
                    <tr>
                      <td colSpan="5" style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '2rem' }}>
                        No rooms found matching the filter.
                      </td>
                    </tr>
                  ) : (
                    filteredRooms.map((rm) => (
                  <tr key={rm.id}>
                    <td style={{ fontWeight: '600' }}>{rm.name}</td>
                    <td>{rm.studentCount !== undefined ? rm.studentCount : rm.capacity} Students</td>
                    <td>
                      <span style={{ 
                        background: rm.type === 'LAB' ? 'rgba(16, 185, 129, 0.1)' : 'rgba(99, 102, 241, 0.1)', 
                        color: rm.type === 'LAB' ? 'var(--success)' : 'var(--primary)', 
                        padding: '2px 8px', 
                        borderRadius: '4px', 
                        fontSize: '0.8rem', 
                        fontWeight: '600' 
                      }}>
                        {rm.type}
                      </span>
                    </td>
                    <td style={{ fontWeight: '600', color: 'var(--text-secondary)' }}>
                      {rm.allottedClass || 'Not Allotted'}
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
                        <button className="btn btn-secondary btn-icon" onClick={() => handleOpenEdit(rm)}>
                          <Edit2 size={14} />
                        </button>
                        <button className="btn btn-danger btn-icon" onClick={() => onDelete(rm.id)}>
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
        );
      })()}

      {showModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h3 className="modal-title">{editingRoom ? 'Edit Room Details' : 'Add New Room'}</h3>
              <button className="modal-close" onClick={() => setShowModal(false)}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">Room Name / Number</label>
                <input 
                  type="text" 
                  className="form-control" 
                  value={name} 
                  onChange={(e) => setName(e.target.value)} 
                  required 
                  placeholder="e.g. MBIII 102 or Lab 6"
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="form-group">
                  <label className="form-label">Room Category</label>
                  <select 
                    className="form-control" 
                    value={type} 
                    onChange={(e) => setType(e.target.value)}
                  >
                    <option value="CLASSROOM">Classroom</option>
                    <option value="LAB">Laboratory</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Students Count</label>
                  <input 
                    type="number" 
                    className="form-control" 
                    value={studentCount} 
                    onChange={(e) => setStudentCount(e.target.value)} 
                    required 
                    min="1"
                    max="500"
                  />
                </div>
              </div>
 
              <div className="form-group">
                <label className="form-label" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span>Allotted Class Section</span>
                  <button 
                    type="button" 
                    onClick={() => {
                      setIsCustomClass(!isCustomClass);
                      setAllottedClass('');
                    }}
                    style={{ background: 'none', border: 'none', color: 'var(--primary)', fontSize: '0.75rem', fontWeight: '600', cursor: 'pointer', padding: 0 }}
                  >
                    {isCustomClass ? 'Choose Existing' : '+ Create New'}
                  </button>
                </label>
                {isCustomClass ? (
                  <input 
                    type="text" 
                    className="form-control" 
                    value={allottedClass} 
                    onChange={(e) => setAllottedClass(e.target.value)} 
                    placeholder="e.g. III CSE A (or leave empty for shared labs)"
                  />
                ) : (
                  <select 
                    className="form-control" 
                    value={allottedClass} 
                    onChange={(e) => setAllottedClass(e.target.value)}
                  >
                    <option value="">-- Choose Class (Or None) --</option>
                    {classes.map(c => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                )}
              </div>

              <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end', marginTop: '2rem' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  {editingRoom ? 'Save Changes' : 'Create Room'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
