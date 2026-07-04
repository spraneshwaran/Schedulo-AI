import React, { useState } from 'react';
import { Plus, Edit2, Trash2, X } from 'lucide-react';

export default function RoomTab({ rooms, onAdd, onUpdate, onDelete }) {
  const [showModal, setShowModal] = useState(false);
  const [editingRoom, setEditingRoom] = useState(null);

  const [name, setName] = useState('');
  const [capacity, setCapacity] = useState(60);
  const [type, setType] = useState('CLASSROOM');

  const handleOpenAdd = () => {
    setEditingRoom(null);
    setName('');
    setCapacity(60);
    setType('CLASSROOM');
    setShowModal(true);
  };

  const handleOpenEdit = (rm) => {
    setEditingRoom(rm);
    setName(rm.name);
    setCapacity(rm.capacity);
    setType(rm.type);
    setShowModal(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const payload = {
      name,
      capacity: parseInt(capacity),
      type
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

      <div className="card" style={{ padding: '0', overflow: 'hidden' }}>
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Room Name</th>
                <th>Capacity</th>
                <th>Category</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {rooms.length === 0 ? (
                <tr>
                  <td colSpan="4" style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '2rem' }}>
                    No rooms found. Click "Add Room" or "Seed Database" to add records.
                  </td>
                </tr>
              ) : (
                rooms.map((rm) => (
                  <tr key={rm.id}>
                    <td style={{ fontWeight: '600' }}>{rm.name}</td>
                    <td>{rm.capacity} Seats</td>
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
                  placeholder="e.g. LHS-102 or Systems Lab"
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
                  <label className="form-label">Seating Capacity</label>
                  <input 
                    type="number" 
                    className="form-control" 
                    value={capacity} 
                    onChange={(e) => setCapacity(e.target.value)} 
                    required 
                    min="1"
                    max="500"
                  />
                </div>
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
