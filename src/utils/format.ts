export function formatUGX(amount?: number | null): string {
  const num = typeof amount === 'number' && !isNaN(amount) ? amount : 0;
  return new Intl.NumberFormat('en-UG', {
    style: 'currency',
    currency: 'UGX',
    maximumFractionDigits: 0,
  }).format(num).replace('UGX', 'UGX ');
}

export function formatDate(val?: any): string {
  if (!val) return '—';
  try {
    let d: Date;
    if (typeof val === 'string') {
      d = new Date(val);
    } else if (typeof val === 'number') {
      d = new Date(val);
    } else if (val && typeof val.seconds === 'number') {
      d = new Date(val.seconds * 1000);
    } else if (val && typeof val.toDate === 'function') {
      d = val.toDate();
    } else {
      d = new Date(val);
    }
    if (isNaN(d.getTime())) return 'Recently';
    return d.toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return 'Recently';
  }
}

export function generateOrderNumber(): string {
  const datePart = new Date().toISOString().slice(2, 10).replace(/-/g, '');
  const randomPart = Math.floor(1000 + Math.random() * 9000);
  return `KIG-${datePart}-${randomPart}`;
}

