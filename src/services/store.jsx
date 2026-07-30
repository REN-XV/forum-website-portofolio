import { createContext, useContext, useState, useEffect } from 'react';

const StoreContext = createContext();

export function useStore() {
  return useContext(StoreContext);
}

const initialProducts = [
  { id: '1', name: 'Air Conditioner (AC)', brand: 'Haier' },
  { id: '2', name: 'Air Conditioner (AC)', brand: 'TCL' },
  { id: '3', name: 'Television (TV)', brand: 'Haier' },
  { id: '4', name: 'Television (TV)', brand: 'TCL' },
  { id: '5', name: 'Washing Machine', brand: 'Haier' },
  { id: '6', name: 'CCTV', brand: 'Generic' },
  { id: '7', name: 'Smart Door Lock', brand: 'Generic' },
  { id: '8', name: 'Refrigerator', brand: 'Haier' },
];

const initialParts = [
  { id: '101', productId: '1', partNumber: 'COMP-1PK-HR', name: 'Compressor 1PK', quantity: 5, barcode: 'HR-AC-COMP-1' },
  { id: '102', productId: '1', partNumber: 'FRN-R32-00', name: 'Freon R32', quantity: 20, barcode: 'HR-AC-FRN-32' },
  { id: '103', productId: '3', partNumber: 'PNL-32-HR-00', name: 'LED Panel 32"', quantity: 2, barcode: 'HR-TV-PNL-32' },
  { id: '104', productId: '4', partNumber: 'MB-43-TC-00', name: 'Mainboard TCL 43"', quantity: 4, barcode: 'TC-TV-MB-43' },
];

const initialTechnicians = [
  { id: 't1', name: 'Budi Santoso' },
  { id: 't2', name: 'Ahmad Fauzi' },
  { id: 't3', name: 'Dewi Rahayu' },
];

// partLoans: records of parts given to and returned from technicians
// Each loan: { id, partId, partName, partBarcode, productId, technicianId, technicianName,
//              dateOut, jobNumber, dateReturn, returnStatus (null | 'good' | 'defect') }

export function StoreProvider({ children }) {
  const [products, setProducts] = useState(() => {
    const saved = localStorage.getItem('inventory_products');
    return saved ? JSON.parse(saved) : initialProducts;
  });

  const [parts, setParts] = useState(() => {
    const saved = localStorage.getItem('inventory_parts');
    return saved ? JSON.parse(saved) : initialParts;
  });

  const [technicians, setTechnicians] = useState(() => {
    const saved = localStorage.getItem('inventory_technicians');
    return saved ? JSON.parse(saved) : initialTechnicians;
  });

  const [partLoans, setPartLoans] = useState(() => {
    const saved = localStorage.getItem('inventory_partloans');
    return saved ? JSON.parse(saved) : [];
  });

  const [history, setHistory] = useState(() => {
    const saved = localStorage.getItem('inventory_history');
    return saved ? JSON.parse(saved) : [];
  });

  const [lowStockThreshold, setLowStockThreshold] = useState(() => {
    const saved = localStorage.getItem('inventory_low_stock_threshold');
    return saved ? parseInt(saved, 10) : 5;
  });

  useEffect(() => {
    localStorage.setItem('inventory_products', JSON.stringify(products));
  }, [products]);

  useEffect(() => {
    localStorage.setItem('inventory_parts', JSON.stringify(parts));
  }, [parts]);

  useEffect(() => {
    localStorage.setItem('inventory_technicians', JSON.stringify(technicians));
  }, [technicians]);

  useEffect(() => {
    localStorage.setItem('inventory_partloans', JSON.stringify(partLoans));
  }, [partLoans]);

  useEffect(() => {
    localStorage.setItem('inventory_history', JSON.stringify(history));
  }, [history]);

  useEffect(() => {
    localStorage.setItem('inventory_low_stock_threshold', lowStockThreshold.toString());
  }, [lowStockThreshold]);

  const addHistory = (action, details) => {
    const newLog = {
      id: Date.now().toString(),
      timestamp: new Date().toISOString(),
      action,
      details,
    };
    setHistory(prev => [newLog, ...prev]);
  };

  // ─── Parts CRUD ───────────────────────────────────────────────────────────
  const addPart = (part) => {
    const newPart = { ...part, id: Date.now().toString() };
    setParts(prev => [...prev, newPart]);
    const product = products.find(p => p.id === part.productId);
    addHistory('ADD_PART', `Tambah part "${part.name}" (Barcode: ${part.barcode}) ke ${product?.name || 'Unknown'} (${product?.brand || ''})`);
  };

  const updatePart = (id, updatedFields) => {
    setParts(prev => prev.map(p => {
      if (p.id === id) {
        const oldPart = { ...p };
        const newPart = { ...p, ...updatedFields };
        let changes = [];
        if (oldPart.quantity !== newPart.quantity)
          changes.push(`Stok: ${oldPart.quantity} → ${newPart.quantity}`);
        if (oldPart.name !== newPart.name)
          changes.push(`Nama: ${oldPart.name} → ${newPart.name}`);
        if (oldPart.partNumber !== newPart.partNumber)
          changes.push(`Part Number: ${oldPart.partNumber} → ${newPart.partNumber}`);
        if (oldPart.barcode !== newPart.barcode)
          changes.push(`Barcode: ${oldPart.barcode} → ${newPart.barcode}`);
        if (changes.length > 0)
          addHistory('UPDATE_PART', `Edit part "${oldPart.name}": ${changes.join(', ')}`);
        return newPart;
      }
      return p;
    }));
  };

  const deletePart = (id) => {
    const part = parts.find(p => p.id === id);
    if (part) {
      setParts(prev => prev.filter(p => p.id !== id));
      addHistory('DELETE_PART', `Hapus part "${part.name}"`);
    }
  };

  // ─── Products CRUD ────────────────────────────────────────────────────────
  const addProduct = (product) => {
    const newProduct = { ...product, id: Date.now().toString() };
    setProducts(prev => [...prev, newProduct]);
    addHistory('ADD_PRODUCT', `Tambah jenis produk: ${product.name} (${product.brand})`);
  };

  const deleteProduct = (id) => {
    const product = products.find(p => p.id === id);
    if (product) {
      setProducts(prev => prev.filter(p => p.id !== id));
      setParts(prev => prev.filter(p => p.productId !== id));
      addHistory('DELETE_PRODUCT', `Hapus jenis produk: ${product.name} (${product.brand})`);
    }
  };

  // ─── Technicians CRUD ─────────────────────────────────────────────────────
  const addTechnician = (name) => {
    const newTech = { id: Date.now().toString(), name };
    setTechnicians(prev => [...prev, newTech]);
    addHistory('ADD_TECHNICIAN', `Tambah teknisi: ${name}`);
    return newTech;
  };

  const updateTechnician = (id, name) => {
    setTechnicians(prev => prev.map(t => t.id === id ? { ...t, name } : t));
    addHistory('UPDATE_TECHNICIAN', `Edit nama teknisi menjadi: ${name}`);
  };

  const deleteTechnician = (id) => {
    const tech = technicians.find(t => t.id === id);
    if (tech) {
      setTechnicians(prev => prev.filter(t => t.id !== id));
      addHistory('DELETE_TECHNICIAN', `Hapus teknisi: ${tech.name}`);
    }
  };

  // ─── Part Loans ───────────────────────────────────────────────────────────
  const lendPart = (loanData) => {
    // loanData: { partId, technicianId, dateOut, jobNumber, quantity }
    const part = parts.find(p => p.id === loanData.partId);
    const tech = technicians.find(t => t.id === loanData.technicianId);
    if (!part || !tech) return;

    const newLoan = {
      id: Date.now().toString(),
      partId: loanData.partId,
      partName: part.name,
      partBarcode: part.barcode,
      productId: part.productId,
      technicianId: loanData.technicianId,
      technicianName: tech.name,
      dateOut: loanData.dateOut,
      jobNumber: loanData.jobNumber || '',
      quantity: loanData.quantity || 1,
      dateReturn: null,
      returnStatus: null,
    };
    setPartLoans(prev => [newLoan, ...prev]);

    // Decrease stock
    setParts(prev => prev.map(p =>
      p.id === loanData.partId
        ? { ...p, quantity: Math.max(0, p.quantity - (loanData.quantity || 1)) }
        : p
    ));

    addHistory('LEND_PART', `Part "${part.name}" (Barcode: ${part.barcode}) diberikan ke ${tech.name} | Job: ${loanData.jobNumber || '-'} | Tgl: ${loanData.dateOut}`);
  };

  const returnPart = (loanId, returnData) => {
    // returnData: { dateReturn, returnStatus: 'good' | 'defect' }
    setPartLoans(prev => prev.map(loan => {
      if (loan.id === loanId) {
        const updated = { ...loan, dateReturn: returnData.dateReturn, returnStatus: returnData.returnStatus };
        // If Good, add back to stock
        if (returnData.returnStatus === 'good') {
          setParts(prev2 => prev2.map(p =>
            p.id === loan.partId
              ? { ...p, quantity: p.quantity + (loan.quantity || 1) }
              : p
          ));
        }
        const statusLabel = returnData.returnStatus === 'good' ? 'Good ✓' : 'Defect ✗';
        addHistory('RETURN_PART', `Part "${loan.partName}" kembali dari ${loan.technicianName} | Status: ${statusLabel} | Tgl: ${returnData.dateReturn}`);
        return updated;
      }
      return loan;
    }));
  };

  return (
    <StoreContext.Provider value={{
      products,
      parts,
      technicians,
      partLoans,
      history,
      addPart,
      updatePart,
      deletePart,
      addProduct,
      deleteProduct,
      addTechnician,
      updateTechnician,
      deleteTechnician,
      lendPart,
      returnPart,
      addHistory,
      lowStockThreshold,
      setLowStockThreshold,
    }}>
      {children}
    </StoreContext.Provider>
  );
}
