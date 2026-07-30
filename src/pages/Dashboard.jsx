import { useStore } from '../services/store';
import { Package, Activity, BarChart3, AlertCircle, ArrowLeftRight, Users } from 'lucide-react';

export default function Dashboard() {
  const { parts, products, history, lowStockThreshold, setLowStockThreshold, partLoans, technicians } = useStore();

  const totalParts = parts.reduce((sum, part) => sum + Number(part.quantity), 0);
  const lowStockParts = parts.filter(part => Number(part.quantity) < lowStockThreshold);
  const totalProducts = products.length;
  const outLoans = partLoans.filter(l => !l.dateReturn).length;

  return (
    <div>
      {/* Stats Cards */}
      <div className="dashboard-stats">
        <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ padding: '0.75rem', backgroundColor: 'rgba(59, 130, 246, 0.1)', borderRadius: '0.75rem', color: 'var(--accent-primary)', flexShrink: 0 }}>
            <Package size={28} />
          </div>
          <div>
            <p style={{ fontSize: '0.8rem', fontWeight: 500 }}>Total Stok Part</p>
            <h2 style={{ fontSize: '1.75rem', margin: 0 }}>{totalParts}</h2>
          </div>
        </div>

        <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ padding: '0.75rem', backgroundColor: 'rgba(34, 197, 94, 0.1)', borderRadius: '0.75rem', color: 'var(--success)', flexShrink: 0 }}>
            <BarChart3 size={28} />
          </div>
          <div>
            <p style={{ fontSize: '0.8rem', fontWeight: 500 }}>Jenis Produk</p>
            <h2 style={{ fontSize: '1.75rem', margin: 0 }}>{totalProducts}</h2>
          </div>
        </div>

        <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ padding: '0.75rem', backgroundColor: 'rgba(239, 68, 68, 0.1)', borderRadius: '0.75rem', color: 'var(--danger)', flexShrink: 0 }}>
            <AlertCircle size={28} />
          </div>
          <div>
            <p style={{ fontSize: '0.8rem', fontWeight: 500 }}>Stok Menipis</p>
            <h2 style={{ fontSize: '1.75rem', margin: 0 }}>{lowStockParts.length}</h2>
          </div>
        </div>

        <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ padding: '0.75rem', backgroundColor: 'rgba(139, 92, 246, 0.1)', borderRadius: '0.75rem', color: '#8b5cf6', flexShrink: 0 }}>
            <ArrowLeftRight size={28} />
          </div>
          <div>
            <p style={{ fontSize: '0.8rem', fontWeight: 500 }}>Part Sedang Keluar</p>
            <h2 style={{ fontSize: '1.75rem', margin: 0 }}>{outLoans}</h2>
          </div>
        </div>
      </div>

      {/* Panels */}
      <div className="dashboard-panels">
        <div className="glass-panel">
          <h3 style={{ fontSize: '1rem' }}>Aktivitas Terbaru</h3>
          <div style={{ marginTop: '1rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {history.slice(0, 5).map(log => (
              <div key={log.id} style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
                <Activity size={18} color="var(--accent-primary)" style={{ marginTop: '0.2rem', flexShrink: 0 }} />
                <div style={{ minWidth: 0 }}>
                  <p style={{ color: 'var(--text-primary)', fontWeight: 500, fontSize: '0.85rem', wordBreak: 'break-word' }}>{log.details}</p>
                  <span style={{ fontSize: '0.7rem', color: 'var(--text-secondary)' }}>
                    {new Date(log.timestamp).toLocaleString('id-ID', {
                      day: '2-digit', month: 'short', year: 'numeric',
                      hour: '2-digit', minute: '2-digit'
                    })}
                  </span>
                </div>
              </div>
            ))}
            {history.length === 0 && <p style={{ fontSize: '0.875rem' }}>Belum ada aktivitas.</p>}
          </div>
        </div>

        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
            <h3 style={{ margin: 0, fontSize: '1rem' }}>Stok Menipis</h3>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Batas:</label>
              <input
                type="number"
                className="form-control"
                style={{ width: '70px', padding: '0.25rem 0.5rem' }}
                value={lowStockThreshold}
                onChange={(e) => setLowStockThreshold(parseInt(e.target.value) || 0)}
                min="0"
              />
            </div>
          </div>
          <div className="table-container" style={{ marginTop: '1rem' }}>
            <table>
              <thead>
                <tr>
                  <th>Nama Part</th>
                  <th>Stok</th>
                </tr>
              </thead>
              <tbody>
                {lowStockParts.map(part => (
                  <tr key={part.id}>
                    <td style={{ fontSize: '0.875rem' }}>{part.name}</td>
                    <td>
                      <span className="badge" style={{ backgroundColor: 'rgba(239, 68, 68, 0.1)', color: 'var(--danger)' }}>
                        {part.quantity}
                      </span>
                    </td>
                  </tr>
                ))}
                {lowStockParts.length === 0 && (
                  <tr>
                    <td colSpan="2" style={{ textAlign: 'center', fontSize: '0.875rem' }}>Semua stok dalam kondisi baik!</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
