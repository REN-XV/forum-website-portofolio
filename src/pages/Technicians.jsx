import { useState } from 'react';
import { useStore } from '../services/store';
import { UserPlus, Edit2, Trash2, User, Check, X } from 'lucide-react';
import { useAuth } from '../services/AuthContext';

export default function Technicians() {
  const { technicians, addTechnician, updateTechnician, deleteTechnician } = useStore();
  const { role } = useAuth();
  const isAdmin = role === 'admin';

  const [newName, setNewName] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editingName, setEditingName] = useState('');

  const handleAdd = (e) => {
    e.preventDefault();
    const trimmed = newName.trim();
    if (trimmed) {
      addTechnician(trimmed);
      setNewName('');
    }
  };

  const handleEditStart = (tech) => {
    setEditingId(tech.id);
    setEditingName(tech.name);
  };

  const handleEditSave = (id) => {
    const trimmed = editingName.trim();
    if (trimmed) {
      updateTechnician(id, trimmed);
      setEditingId(null);
    }
  };

  const handleEditCancel = () => {
    setEditingId(null);
    setEditingName('');
  };

  const handleDelete = (tech) => {
    if (window.confirm(`Yakin ingin menghapus teknisi "${tech.name}"?`)) {
      deleteTechnician(tech.id);
    }
  };

  return (
    <div style={{ maxWidth: '700px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>

      {/* Add Technician Form */}
      {isAdmin && (
        <div className="card">
          <h3 style={{ marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <UserPlus size={20} color="var(--accent-primary)" />
            Tambah Teknisi Baru
          </h3>
          <form onSubmit={handleAdd} style={{ display: 'flex', gap: '0.75rem' }}>
            <input
              type="text"
              className="form-control"
              placeholder="Masukkan nama teknisi..."
              value={newName}
              onChange={e => setNewName(e.target.value)}
              style={{ flex: 1 }}
              required
            />
            <button type="submit" className="btn btn-primary" style={{ whiteSpace: 'nowrap' }}>
              <UserPlus size={16} /> Tambah
            </button>
          </form>
        </div>
      )}

      {/* Technician List */}
      <div className="card">
        <h3 style={{ marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <User size={20} color="var(--accent-primary)" />
          Daftar Teknisi ({technicians.length})
        </h3>

        {technicians.length === 0 ? (
          <p style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-secondary)' }}>
            Belum ada teknisi terdaftar.
          </p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            {technicians.map((tech, index) => (
              <div key={tech.id} className="technician-row">
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flex: 1 }}>
                  <div className="technician-avatar">
                    {tech.name.charAt(0).toUpperCase()}
                  </div>
                  {editingId === tech.id ? (
                    <input
                      type="text"
                      className="form-control"
                      value={editingName}
                      onChange={e => setEditingName(e.target.value)}
                      onKeyDown={e => {
                        if (e.key === 'Enter') handleEditSave(tech.id);
                        if (e.key === 'Escape') handleEditCancel();
                      }}
                      autoFocus
                      style={{ flex: 1 }}
                    />
                  ) : (
                    <div style={{ flex: 1 }}>
                      <p style={{ margin: 0, fontWeight: 600, color: 'var(--text-primary)' }}>{tech.name}</p>
                      <span style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>Teknisi #{index + 1}</span>
                    </div>
                  )}
                </div>

                {isAdmin && (
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    {editingId === tech.id ? (
                      <>
                        <button className="btn btn-primary" style={{ padding: '0.35rem 0.75rem' }} onClick={() => handleEditSave(tech.id)}>
                          <Check size={15} />
                        </button>
                        <button className="btn btn-secondary" style={{ padding: '0.35rem 0.75rem' }} onClick={handleEditCancel}>
                          <X size={15} />
                        </button>
                      </>
                    ) : (
                      <>
                        <button className="btn btn-secondary" style={{ padding: '0.35rem 0.75rem' }} onClick={() => handleEditStart(tech)}>
                          <Edit2 size={15} />
                        </button>
                        <button className="btn btn-danger" style={{ padding: '0.35rem 0.75rem' }} onClick={() => handleDelete(tech)}>
                          <Trash2 size={15} />
                        </button>
                      </>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
