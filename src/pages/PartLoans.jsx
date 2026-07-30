import { useState } from 'react';
import { useStore } from '../services/store';
import { SendHorizonal, RotateCcw, ClipboardList, Barcode, Calendar, User, Hash, CheckCircle, XCircle, Clock } from 'lucide-react';
import { useAuth } from '../services/AuthContext';

const TODAY = new Date().toISOString().split('T')[0];

export default function PartLoans() {
  const { parts, products, technicians, partLoans, lendPart, returnPart } = useStore();

  const { role } = useAuth();
  const isAdmin = role === 'admin';

  // ── Lend form state ──
  const emptyLend = { partId: '', technicianId: '', dateOut: TODAY, jobNumber: '', quantity: 1 };
  const [lendForm, setLendForm] = useState(emptyLend);
  const [lendTab, setLendTab] = useState(isAdmin ? 'lend' : 'list'); // 'lend' | 'list'

  // ── Return modal state ──
  const [returnModal, setReturnModal] = useState(null); // { loanId, ... }
  const [returnForm, setReturnForm] = useState({ dateReturn: TODAY, returnStatus: 'good' });

  // ── Filter ──
  const [filterStatus, setFilterStatus] = useState('all'); // 'all' | 'out' | 'returned'

  const getProductName = (productId) => {
    const p = products.find(prod => prod.id === productId);
    return p ? `${p.name} (${p.brand})` : '-';
  };

  const getSelectedPart = () => parts.find(p => p.id === lendForm.partId);

  const handleLend = (e) => {
    e.preventDefault();
    const part = getSelectedPart();
    if (!part) return;
    if ((lendForm.quantity || 1) > part.quantity) {
      alert(`Stok tidak cukup! Stok saat ini: ${part.quantity}`);
      return;
    }
    lendPart({ ...lendForm, quantity: parseInt(lendForm.quantity) || 1 });
    setLendForm(emptyLend);
  };

  const openReturnModal = (loan) => {
    setReturnModal(loan);
    setReturnForm({ dateReturn: TODAY, returnStatus: 'good' });
  };

  const handleReturn = (e) => {
    e.preventDefault();
    if (returnModal) {
      returnPart(returnModal.id, returnForm);
      setReturnModal(null);
    }
  };

  const filteredLoans = partLoans.filter(loan => {
    if (filterStatus === 'out') return !loan.dateReturn;
    if (filterStatus === 'returned') return !!loan.dateReturn;
    return true;
  });

  const outCount = partLoans.filter(l => !l.dateReturn).length;
  const returnedCount = partLoans.filter(l => !!l.dateReturn).length;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>

      {/* Tab Navigation */}
      <div style={{ display: 'flex', gap: '0.5rem', borderBottom: '2px solid var(--border-color)', paddingBottom: '0' }}>
        {[
          ...(isAdmin ? [{ key: 'lend', label: 'Beri Part ke Teknisi', icon: SendHorizonal }] : []),
          { key: 'list', label: 'Daftar Peminjaman', icon: ClipboardList },
        ].map(tab => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.key}
              className={`tab-btn ${lendTab === tab.key ? 'active' : ''}`}
              onClick={() => setLendTab(tab.key)}
            >
              <Icon size={16} /> {tab.label}
              {tab.key === 'list' && outCount > 0 && (
                <span className="tab-badge">{outCount}</span>
              )}
            </button>
          );
        })}
      </div>

      {/* ── TAB: Lend Part ── */}
      {isAdmin && lendTab === 'lend' && (
        <div style={{ maxWidth: '600px' }}>
          <div className="card">
            <h3 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <SendHorizonal size={20} color="var(--accent-primary)" />
              Pemberian Part ke Teknisi
            </h3>
            <form onSubmit={handleLend} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>

              {/* Part Selection */}
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label>Pilih Part</label>
                <select className="form-control" required
                  value={lendForm.partId}
                  onChange={e => setLendForm({ ...lendForm, partId: e.target.value, quantity: 1 })}>
                  <option value="" disabled>Pilih part...</option>
                  {parts.map(p => (
                    <option key={p.id} value={p.id} disabled={p.quantity === 0}>
                      {p.partNumber || '-'} - {p.barcode} - {p.name} — Stok: {p.quantity} ({getProductName(p.productId)})
                    </option>
                  ))}
                </select>
              </div>

              {/* Show barcode + part name info */}
              {getSelectedPart() && (
                <div className="part-info-card">
                  <div>
                    <span className="part-info-label">Nama Part</span>
                    <span className="part-info-value">{getSelectedPart()?.name}</span>
                  </div>
                  <div>
                    <span className="part-info-label">Part Number</span>
                    <span className="part-info-value" style={{ fontWeight: 600 }}>{getSelectedPart()?.partNumber || '-'}</span>
                  </div>
                  <div>
                    <span className="part-info-label">Barcode</span>
                    <span className="part-info-value barcode-mono">
                      <Barcode size={13} style={{ marginRight: '4px', verticalAlign: 'middle' }} />
                      {getSelectedPart()?.barcode}
                    </span>
                  </div>
                  <div>
                    <span className="part-info-label">Jenis Produk</span>
                    <span className="part-info-value">{getProductName(getSelectedPart()?.productId)}</span>
                  </div>
                  <div>
                    <span className="part-info-label">Stok Tersedia</span>
                    <span className="part-info-value" style={{ color: 'var(--success)', fontWeight: 700 }}>
                      {getSelectedPart()?.quantity}
                    </span>
                  </div>
                </div>
              )}

              {/* Quantity */}
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label>Jumlah</label>
                <input type="number" className="form-control" required min="1"
                  max={getSelectedPart()?.quantity || 1}
                  value={lendForm.quantity}
                  onChange={e => setLendForm({ ...lendForm, quantity: parseInt(e.target.value) || 1 })} />
              </div>

              {/* Technician */}
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label><User size={14} style={{ verticalAlign: 'middle', marginRight: '4px' }} />Nama Teknisi</label>
                <select className="form-control" required
                  value={lendForm.technicianId}
                  onChange={e => setLendForm({ ...lendForm, technicianId: e.target.value })}>
                  <option value="" disabled>Pilih teknisi...</option>
                  {technicians.map(t => (
                    <option key={t.id} value={t.id}>{t.name}</option>
                  ))}
                </select>
              </div>

              {/* Date Out */}
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label><Calendar size={14} style={{ verticalAlign: 'middle', marginRight: '4px' }} />Tanggal Pemberian</label>
                <input type="date" className="form-control" required
                  value={lendForm.dateOut}
                  onChange={e => setLendForm({ ...lendForm, dateOut: e.target.value })} />
              </div>

              {/* Job Number / APID */}
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label><Hash size={14} style={{ verticalAlign: 'middle', marginRight: '4px' }} />Nomor Job / APID</label>
                <input type="text" className="form-control"
                  value={lendForm.jobNumber}
                  onChange={e => setLendForm({ ...lendForm, jobNumber: e.target.value })}
                  placeholder="Contoh: APID20260726000043"
                  style={{ fontFamily: 'monospace', letterSpacing: '0.04em' }} />
                <small style={{ color: 'var(--text-secondary)', fontSize: '0.72rem' }}>
                  Nomor referensi job (opsional). Bisa diisi manual.
                </small>
              </div>

              <button type="submit" className="btn btn-primary" style={{ justifyContent: 'center', padding: '0.85rem' }}>
                <SendHorizonal size={18} /> Beri Part ke Teknisi
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ── TAB: Loan List ── */}
      {lendTab === 'list' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {/* Filter */}
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            {[
              { key: 'all', label: `Semua (${partLoans.length})` },
              { key: 'out', label: `Sedang Keluar (${outCount})` },
              { key: 'returned', label: `Sudah Kembali (${returnedCount})` },
            ].map(f => (
              <button
                key={f.key}
                className={`btn ${filterStatus === f.key ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => setFilterStatus(f.key)}
              >
                {f.label}
              </button>
            ))}
          </div>

          {/* Loan Cards */}
          {filteredLoans.length === 0 ? (
            <div className="card" style={{ textAlign: 'center', padding: '3rem' }}>
              <p>Tidak ada data peminjaman.</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {filteredLoans.map(loan => (
                <div key={loan.id} className={`loan-card ${loan.dateReturn ? 'returned' : 'out'}`}>
                  {/* Status Badge */}
                  <div className="loan-status-badge">
                    {loan.dateReturn ? (
                      loan.returnStatus === 'good'
                        ? <span className="status-good"><CheckCircle size={14} /> Good</span>
                        : <span className="status-defect"><XCircle size={14} /> Defect</span>
                    ) : (
                      <span className="status-out"><Clock size={14} /> Keluar</span>
                    )}
                  </div>

                  <div className="loan-card-body">
                    {/* Part Info */}
                    <div className="loan-section">
                      <div className="loan-field">
                        <span className="loan-label">Nama Part</span>
                        <span className="loan-value">{loan.partName}</span>
                      </div>
                      <div className="loan-field">
                        <span className="loan-label">Barcode</span>
                        <span className="loan-value barcode-mono">
                          <Barcode size={12} style={{ marginRight: '3px', verticalAlign: 'middle' }} />
                          {loan.partBarcode}
                        </span>
                      </div>
                      <div className="loan-field">
                        <span className="loan-label">Jenis Produk</span>
                        <span className="loan-value">{getProductName(loan.productId)}</span>
                      </div>
                      <div className="loan-field">
                        <span className="loan-label">Jumlah</span>
                        <span className="loan-value">{loan.quantity || 1} unit</span>
                      </div>
                    </div>

                    {/* Technician & Date Info */}
                    <div className="loan-section">
                      <div className="loan-field">
                        <span className="loan-label"><User size={11} /> Teknisi</span>
                        <span className="loan-value" style={{ fontWeight: 700 }}>{loan.technicianName}</span>
                      </div>
                      {loan.jobNumber && (
                        <div className="loan-field">
                          <span className="loan-label"><Hash size={11} /> No. Job / APID</span>
                          <span className="loan-value job-number">{loan.jobNumber}</span>
                        </div>
                      )}
                      <div className="loan-field">
                        <span className="loan-label"><Calendar size={11} /> Tgl Keluar</span>
                        <span className="loan-value">{formatDate(loan.dateOut)}</span>
                      </div>
                      {loan.dateReturn && (
                        <div className="loan-field">
                          <span className="loan-label"><Calendar size={11} /> Tgl Kembali</span>
                          <span className="loan-value">{formatDate(loan.dateReturn)}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Action */}
                  {isAdmin && !loan.dateReturn && (
                    <div className="loan-card-footer">
                      <button
                        className="btn btn-return"
                        onClick={() => openReturnModal(loan)}
                      >
                        <RotateCcw size={15} /> Catat Kembali
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ── Return Modal ── */}
      {returnModal && (
        <div className="modal-overlay" onClick={() => setReturnModal(null)}>
          <div className="modal-box" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <RotateCcw size={20} color="var(--accent-primary)" />
                Catat Pengembalian Part
              </h3>
              <button className="modal-close" onClick={() => setReturnModal(null)}>
                <XCircle size={22} />
              </button>
            </div>

            {/* Summary */}
            <div className="part-info-card" style={{ margin: '1rem 0' }}>
              <div>
                <span className="part-info-label">Part</span>
                <span className="part-info-value">{returnModal.partName}</span>
              </div>
              <div>
                <span className="part-info-label">Barcode</span>
                <span className="part-info-value barcode-mono">{returnModal.partBarcode}</span>
              </div>
              <div>
                <span className="part-info-label">Teknisi</span>
                <span className="part-info-value">{returnModal.technicianName}</span>
              </div>
              {returnModal.jobNumber && (
                <div>
                  <span className="part-info-label">No. Job / APID</span>
                  <span className="part-info-value job-number">{returnModal.jobNumber}</span>
                </div>
              )}
            </div>

            <form onSubmit={handleReturn} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label>Tanggal Kembali</label>
                <input type="date" className="form-control" required
                  value={returnForm.dateReturn}
                  onChange={e => setReturnForm({ ...returnForm, dateReturn: e.target.value })} />
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label>Status Kondisi Part</label>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                  <label className={`status-option ${returnForm.returnStatus === 'good' ? 'selected-good' : ''}`}>
                    <input type="radio" name="returnStatus" value="good"
                      checked={returnForm.returnStatus === 'good'}
                      onChange={() => setReturnForm({ ...returnForm, returnStatus: 'good' })} />
                    <CheckCircle size={22} />
                    <div>
                      <div style={{ fontWeight: 700 }}>Good</div>
                      <div style={{ fontSize: '0.72rem', opacity: 0.8 }}>Kondisi baik, stok kembali</div>
                    </div>
                  </label>
                  <label className={`status-option ${returnForm.returnStatus === 'defect' ? 'selected-defect' : ''}`}>
                    <input type="radio" name="returnStatus" value="defect"
                      checked={returnForm.returnStatus === 'defect'}
                      onChange={() => setReturnForm({ ...returnForm, returnStatus: 'defect' })} />
                    <XCircle size={22} />
                    <div>
                      <div style={{ fontWeight: 700 }}>Defect</div>
                      <div style={{ fontSize: '0.72rem', opacity: 0.8 }}>Part rusak, stok tidak kembali</div>
                    </div>
                  </label>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '0.75rem' }}>
                <button type="submit" className="btn btn-primary" style={{ flex: 1, justifyContent: 'center', padding: '0.75rem' }}>
                  Simpan Pengembalian
                </button>
                <button type="button" className="btn btn-secondary" onClick={() => setReturnModal(null)}>
                  Batal
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function formatDate(dateStr) {
  if (!dateStr) return '-';
  const d = new Date(dateStr + 'T00:00:00');
  return d.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' });
}
