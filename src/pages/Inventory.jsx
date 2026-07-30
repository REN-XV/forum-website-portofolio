import { useState } from 'react';
import { useStore } from '../services/store';
import { Plus, Edit2, Trash2, FolderPlus, Barcode } from 'lucide-react';
import { useAuth } from '../services/AuthContext';

export default function Inventory() {
  const { parts, products, addPart, updatePart, deletePart, addProduct, deleteProduct, lowStockThreshold } = useStore();
  const [selectedProduct, setSelectedProduct] = useState('all');
  const { role } = useAuth();
  const isAdmin = role === 'admin';

  const emptyForm = { id: null, name: '', partNumber: '', productId: '', barcode: '', quantity: 0 };
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState(emptyForm);

  const [showAddProduct, setShowAddProduct] = useState(false);
  const [productData, setProductData] = useState({ name: '', brand: '' });

  const filteredParts = selectedProduct === 'all'
    ? parts
    : parts.filter(p => p.productId === selectedProduct);

  const handleEdit = (part) => {
    setFormData(part);
    setIsEditing(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = (id) => {
    if (window.confirm('Yakin ingin menghapus part ini?')) {
      deletePart(id);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (isEditing) {
      updatePart(formData.id, formData);
    } else {
      addPart({ ...formData, id: undefined });
    }
    setFormData(emptyForm);
    setIsEditing(false);
  };

  const handleAddProduct = (e) => {
    e.preventDefault();
    if (productData.name && productData.brand) {
      addProduct(productData);
      setProductData({ name: '', brand: '' });
      setShowAddProduct(false);
    }
  };

  const handleDeleteProduct = () => {
    if (selectedProduct !== 'all') {
      if (window.confirm('Yakin ingin menghapus jenis produk ini? Semua part terkait juga akan dihapus!')) {
        deleteProduct(selectedProduct);
        setSelectedProduct('all');
      }
    }
  };

  const getProductName = (productId) => {
    const p = products.find(prod => prod.id === productId);
    return p ? `${p.name} (${p.brand})` : 'Unknown';
  };

  return (
    <div style={{ display: 'flex', gap: '1.5rem', flexDirection: 'column' }}>

      {/* Filter & Product Management */}
      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <div className="filter-bar">
          <div className="filter-controls">
            <label style={{ fontWeight: 500 }}>Filter Jenis Produk:</label>
            <select
              className="form-control"
              value={selectedProduct}
              onChange={(e) => setSelectedProduct(e.target.value)}
              style={{ minWidth: '180px' }}
            >
              <option value="all">Semua Produk</option>
              {products.map(p => (
                <option key={p.id} value={p.id}>{p.name} - {p.brand}</option>
              ))}
            </select>
            {selectedProduct !== 'all' && isAdmin && (
              <button
                className="btn btn-danger"
                onClick={handleDeleteProduct}
                title="Hapus Jenis Produk"
                style={{ padding: '0.5rem' }}
              >
                <Trash2 size={18} />
              </button>
            )}
          </div>

          {isAdmin && (
            <button
              className="btn btn-secondary"
              onClick={() => setShowAddProduct(!showAddProduct)}
            >
              <FolderPlus size={18} />
              {showAddProduct ? 'Batal' : 'Jenis Produk Baru'}
            </button>
          )}
        </div>

        {showAddProduct && (
          <form onSubmit={handleAddProduct} className="add-product-form">
            <div className="form-group" style={{ marginBottom: 0, flex: 1 }}>
              <label>Nama Produk</label>
              <input type="text" className="form-control" required placeholder="Contoh: Air Conditioner (AC)"
                value={productData.name} onChange={e => setProductData({ ...productData, name: e.target.value })} />
            </div>
            <div className="form-group" style={{ marginBottom: 0, flex: 1 }}>
              <label>Brand</label>
              <input type="text" className="form-control" required placeholder="Contoh: Haier"
                value={productData.brand} onChange={e => setProductData({ ...productData, brand: e.target.value })} />
            </div>
            <button type="submit" className="btn btn-primary" style={{ padding: '0.75rem 1.5rem' }}>
              Tambah
            </button>
          </form>
        )}
      </div>

      <div className="inventory-layout">

        {/* Desktop Table */}
        <div className="desktop-table">
          <div className="glass-panel" style={{ padding: 0, overflow: 'hidden' }}>
            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>Part Number</th>
                    <th>Part Barcode</th>
                    <th>Nama Part</th>
                    <th>Jenis Produk</th>
                    <th>Stok</th>
                    {isAdmin && <th>Aksi</th>}
                  </tr>
                </thead>
                <tbody>
                  {filteredParts.map(part => (
                    <tr key={part.id}>
                      <td style={{ fontWeight: 600, color: 'var(--text-secondary)' }}>
                        {part.partNumber || '-'}
                      </td>
                      <td>
                        <span className="badge badge-barcode">
                          <Barcode size={12} style={{ marginRight: '4px', verticalAlign: 'middle' }} />
                          {part.barcode}
                        </span>
                      </td>
                      <td style={{ fontWeight: 500 }}>{part.name}</td>
                      <td>{getProductName(part.productId)}</td>
                      <td>
                        <span className={`badge ${part.quantity < lowStockThreshold ? '' : 'badge-success'}`}
                          style={part.quantity < lowStockThreshold ? { backgroundColor: 'rgba(239, 68, 68, 0.1)', color: 'var(--danger)' } : {}}>
                          {part.quantity}
                        </span>
                      </td>
                      {isAdmin && (
                        <td>
                          <div style={{ display: 'flex', gap: '0.5rem' }}>
                            <button className="btn btn-secondary" style={{ padding: '0.25rem 0.5rem' }} onClick={() => handleEdit(part)}>
                              <Edit2 size={16} />
                            </button>
                            <button className="btn btn-danger" style={{ padding: '0.25rem 0.5rem' }} onClick={() => handleDelete(part.id)}>
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </td>
                      )}
                    </tr>
                  ))}
                  {filteredParts.length === 0 && (
                    <tr>
                      <td colSpan="6" style={{ textAlign: 'center', padding: '2rem' }}>Tidak ada part ditemukan.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Mobile Part Cards */}
        <div className="mobile-parts-list">
          {filteredParts.map(part => (
            <div key={part.id} className="mobile-part-card">
              <div className="mobile-part-card-header">
                <div>
                  <h4>{part.name}</h4>
                  <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.25rem' }}>
                    <span className="badge" style={{ fontSize: '0.65rem', backgroundColor: 'var(--bg-secondary)', color: 'var(--text-secondary)', border: '1px solid var(--border-color)' }}>
                      PN: {part.partNumber || '-'}
                    </span>
                    <span className="badge badge-barcode" style={{ fontSize: '0.65rem' }}>
                      <Barcode size={10} style={{ marginRight: '3px', verticalAlign: 'middle' }} />
                      {part.barcode}
                    </span>
                  </div>
                </div>
                <span className={`badge ${part.quantity < lowStockThreshold ? '' : 'badge-success'}`}
                  style={part.quantity < lowStockThreshold ? { backgroundColor: 'rgba(239, 68, 68, 0.1)', color: 'var(--danger)' } : {}}>
                  Stok: {part.quantity}
                </span>
              </div>
              <div className="mobile-part-card-body">
                <div>
                  <div className="label">Jenis Produk</div>
                  <div className="value">{getProductName(part.productId)}</div>
                </div>
              </div>
              {isAdmin && (
                <div className="mobile-part-card-footer">
                  <button className="btn btn-secondary" onClick={() => handleEdit(part)}>
                    <Edit2 size={16} /> Edit
                  </button>
                  <button className="btn btn-danger" onClick={() => handleDelete(part.id)}>
                    <Trash2 size={16} /> Hapus
                  </button>
                </div>
              )}
            </div>
          ))}
          {filteredParts.length === 0 && (
            <div className="card" style={{ textAlign: 'center', padding: '2rem' }}>
              <p>Tidak ada part ditemukan.</p>
            </div>
          )}
        </div>

        {/* Add/Edit Form */}
        {isAdmin && (
          <div className="card">
            <h3 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Plus size={20} color="var(--accent-primary)" />
            {isEditing ? 'Edit Part' : 'Tambah Part Baru'}
          </h3>
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label>Nama Part</label>
              <input type="text" className="form-control" required
                value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })}
                placeholder="Contoh: Compressor 1PK" />
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label>Part Number</label>
              <input type="text" className="form-control" required
                maxLength={20}
                value={formData.partNumber} onChange={e => setFormData({ ...formData, partNumber: e.target.value })}
                placeholder="Contoh: PN-COMP-01"
                style={{ textTransform: 'uppercase' }} />
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label>Part Barcode</label>
              <input type="text" className="form-control" required
                value={formData.barcode} onChange={e => setFormData({ ...formData, barcode: e.target.value })}
                placeholder="Contoh: N22207AP0S3H00BN"
                style={{ fontFamily: 'monospace', letterSpacing: '0.05em' }} />
              <small style={{ color: 'var(--text-secondary)', fontSize: '0.72rem' }}>
                Kode unik per unit. Bisa scan barcode atau input manual.
              </small>
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label>Jenis Produk</label>
              <select className="form-control" required
                value={formData.productId} onChange={e => setFormData({ ...formData, productId: e.target.value })}>
                <option value="" disabled>Pilih jenis produk...</option>
                {products.map(p => (
                  <option key={p.id} value={p.id}>{p.name} - {p.brand}</option>
                ))}
              </select>
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label>Jumlah Stok</label>
              <input type="number" className="form-control" required min="0"
                value={formData.quantity} onChange={e => setFormData({ ...formData, quantity: parseInt(e.target.value) || 0 })} />
            </div>

            <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.5rem' }}>
              <button type="submit" className="btn btn-primary" style={{ flex: 1, justifyContent: 'center', padding: '0.75rem' }}>
                {isEditing ? 'Update Part' : 'Simpan Part'}
              </button>
              {isEditing && (
                <button type="button" className="btn btn-secondary" onClick={() => { setIsEditing(false); setFormData(emptyForm); }}>
                  Batal
                </button>
              )}
            </div>
          </form>
        </div>
        )}

      </div>
    </div>
  );
}
