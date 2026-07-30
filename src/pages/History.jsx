import { useStore } from '../services/store';
import { Clock, PlusCircle, RefreshCw, Trash2, Tag, SendHorizonal, RotateCcw, Users, UserPlus, UserMinus } from 'lucide-react';

export default function History() {
  const { history } = useStore();

  const getIcon = (action) => {
    switch (action) {
      case 'ADD_PART':
        return <PlusCircle size={20} color="var(--success)" />;
      case 'UPDATE_PART':
        return <RefreshCw size={20} color="var(--accent-primary)" />;
      case 'DELETE_PART':
        return <Trash2 size={20} color="var(--danger)" />;
      case 'ADD_PRODUCT':
        return <Tag size={20} color="#8b5cf6" />;
      case 'DELETE_PRODUCT':
        return <Trash2 size={20} color="#8b5cf6" />;
      case 'LEND_PART':
        return <SendHorizonal size={20} color="#f59e0b" />;
      case 'RETURN_PART':
        return <RotateCcw size={20} color="var(--success)" />;
      case 'ADD_TECHNICIAN':
        return <UserPlus size={20} color="var(--accent-primary)" />;
      case 'UPDATE_TECHNICIAN':
        return <RefreshCw size={20} color="var(--accent-primary)" />;
      case 'DELETE_TECHNICIAN':
        return <UserMinus size={20} color="var(--danger)" />;
      default:
        return <Clock size={20} color="var(--text-secondary)" />;
    }
  };

  const getActionLabel = (action) => {
    const map = {
      ADD_PART: 'Tambah Part',
      UPDATE_PART: 'Edit Part',
      DELETE_PART: 'Hapus Part',
      ADD_PRODUCT: 'Tambah Produk',
      DELETE_PRODUCT: 'Hapus Produk',
      LEND_PART: 'Part Keluar',
      RETURN_PART: 'Part Kembali',
      ADD_TECHNICIAN: 'Tambah Teknisi',
      UPDATE_TECHNICIAN: 'Edit Teknisi',
      DELETE_TECHNICIAN: 'Hapus Teknisi',
    };
    return map[action] || action.replace(/_/g, ' ');
  };

  return (
    <div className="card" style={{ maxWidth: '800px', margin: '0 auto' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '2rem' }}>
        <Clock size={24} color="var(--accent-primary)" />
        <h2 style={{ margin: 0 }}>History Log</h2>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        {history.length === 0 ? (
          <p style={{ textAlign: 'center', color: 'var(--text-secondary)', padding: '2rem' }}>
            Belum ada riwayat aktivitas.
          </p>
        ) : (
          history.map((log) => (
            <div key={log.id} style={{
              display: 'flex',
              gap: '1rem',
              paddingBottom: '1.5rem',
              borderBottom: '1px solid var(--border-color)'
            }}>
              <div style={{
                width: '40px',
                height: '40px',
                borderRadius: '50%',
                backgroundColor: 'var(--bg-primary)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0
              }}>
                {getIcon(log.action)}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '1rem' }}>
                  <p style={{ color: 'var(--text-primary)', fontWeight: 500, margin: 0, wordBreak: 'break-word' }}>
                    {log.details}
                  </p>
                  <span style={{
                    fontSize: '0.75rem',
                    color: 'var(--text-secondary)',
                    whiteSpace: 'nowrap',
                    backgroundColor: 'var(--bg-primary)',
                    padding: '0.25rem 0.5rem',
                    borderRadius: '0.5rem'
                  }}>
                    {new Date(log.timestamp).toLocaleString('id-ID', {
                      day: '2-digit', month: 'short', year: 'numeric',
                      hour: '2-digit', minute: '2-digit'
                    })}
                  </span>
                </div>
                <span style={{
                  display: 'inline-block',
                  marginTop: '0.5rem',
                  fontSize: '0.7rem',
                  fontWeight: 600,
                  padding: '0.1rem 0.4rem',
                  borderRadius: '0.25rem',
                  backgroundColor: 'var(--border-color)',
                  color: 'var(--text-secondary)',
                  textTransform: 'uppercase'
                }}>
                  {getActionLabel(log.action)}
                </span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
