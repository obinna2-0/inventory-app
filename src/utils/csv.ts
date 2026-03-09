
import { Product, Sale, LedgerEntry, StaffMember, Company, UserRole, View, LedgerEntryType, LedgerDirection } from '../../types';

export const exportToCSV = (
  company: Company | null,
  staffList: StaffMember[],
  products: Product[],
  sales: Sale[],
  ledger: LedgerEntry[]
): string => {
  const lines: string[] = [];
  
  // Header
  lines.push('Type,F1,F2,F3,F4,F5,F6,F7,F8,F9,F10,F11');

  // Company
  if (company) {
    lines.push(`COMPANY,"${company.name}","${company.adminPassword}",${company.isRegistered}`);
  }

  // Staff
  staffList.forEach(s => {
    lines.push(`STAFF,"${s.id}","${s.name}","${s.password}","${s.role}","${s.permissions.join(';')}",${s.passwordChanged || false}`);
  });

  // Products
  products.forEach(p => {
    lines.push(`PRODUCT,"${p.id}","${p.name}",${p.quantity},${p.costPrice},${p.sellingPrice},${p.lowStockAlertLevel}`);
  });

  // Sales
  sales.forEach(s => {
    // items: productId;name;quantity;sellingPrice|...
    const itemsStr = s.items.map(i => `${i.productId};${i.name};${i.quantity};${i.sellingPrice}`).join('|');
    // payments: id;amount;timestamp|...
    const paymentsStr = s.payments.map(p => `${p.id};${p.amount};${p.timestamp}`).join('|');
    
    lines.push(`SALE,"${s.id}","${s.timestamp}",${s.totalAmount},${s.amountPaid},${s.isManual || false},"${s.customerInfo?.name || ''}","${s.customerInfo?.phone || ''}","${s.sellerName || ''}","${itemsStr}","${paymentsStr}"`);
  });

  // Ledger
  ledger.forEach(l => {
    lines.push(`LEDGER,"${l.id}","${l.timestamp}","${l.type}","${l.description}",${l.amount},"${l.direction}",${l.runningBalance}`);
  });

  return lines.join('\n');
};

export const importFromCSV = (csv: string) => {
  const lines = csv.split('\n');
  const data: any = {
    company: null,
    staff: [],
    inventory: [],
    sales: [],
    ledger: []
  };

  lines.forEach((line, index) => {
    if (index === 0 || !line.trim()) return; // Skip header and empty lines
    
    // Simple CSV parser that handles quotes
    const parts: string[] = [];
    let current = '';
    let inQuotes = false;
    for (let i = 0; i < line.length; i++) {
      const char = line[i];
      if (char === '"') {
        inQuotes = !inQuotes;
      } else if (char === ',' && !inQuotes) {
        parts.push(current);
        current = '';
      } else {
        current += char;
      }
    }
    parts.push(current);

    const type = parts[0];
    
    try {
      if (type === 'COMPANY') {
        data.company = {
          name: parts[1],
          adminPassword: parts[2],
          isRegistered: parts[3] === 'true'
        };
      } else if (type === 'STAFF') {
        data.staff.push({
          id: parts[1],
          name: parts[2],
          password: parts[3],
          role: parts[4] as UserRole,
          permissions: parts[5] ? parts[5].split(';') as View[] : [],
          passwordChanged: parts[6] === 'true'
        });
      } else if (type === 'PRODUCT') {
        data.inventory.push({
          id: parts[1],
          name: parts[2],
          quantity: parseFloat(parts[3]),
          costPrice: parseFloat(parts[4]),
          sellingPrice: parseFloat(parts[5]),
          lowStockAlertLevel: parseFloat(parts[6])
        });
      } else if (type === 'SALE') {
        const items = parts[9] ? parts[9].split('|').map(itemStr => {
          const [productId, name, quantity, sellingPrice] = itemStr.split(';');
          return { productId, name, quantity: parseFloat(quantity), sellingPrice: parseFloat(sellingPrice), costPrice: 0 };
        }) : [];
        
        const payments = parts[10] ? parts[10].split('|').map(payStr => {
          const [id, amount, timestamp] = payStr.split(';');
          return { id, amount: parseFloat(amount), timestamp };
        }) : [];

        data.sales.push({
          id: parts[1],
          timestamp: parts[2],
          totalAmount: parseFloat(parts[3]),
          amountPaid: parseFloat(parts[4]),
          isManual: parts[5] === 'true',
          customerInfo: {
            name: parts[6],
            phone: parts[7]
          },
          sellerName: parts[8],
          items,
          payments,
          totalProfit: 0, // Recalculated on load or just default
          paymentStatus: (parseFloat(parts[4]) >= parseFloat(parts[3])) ? 'PAID' : 'CREDIT'
        });
      } else if (type === 'LEDGER') {
        data.ledger.push({
          id: parts[1],
          timestamp: parts[2],
          type: parts[3] as LedgerEntryType,
          description: parts[4],
          amount: parseFloat(parts[5]),
          direction: parts[6] as LedgerDirection,
          runningBalance: parseFloat(parts[7])
        });
      }
    } catch (e) {
      console.error('Error parsing CSV line:', line, e);
    }
  });

  return data;
};

export const downloadCSV = (filename: string, headers: string[], rows: (string | number | boolean)[][]) => {
  const csvContent = [
    headers.join(','),
    ...rows.map(row => row.map(val => `"${(val === null || val === undefined ? '' : val).toString().replace(/"/g, '""')}"`).join(','))
  ].join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};
