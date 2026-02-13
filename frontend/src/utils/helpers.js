/**
 * Get array of month options (YYYY-MM) for last 12 months
 */
export function getMonthOptions() {
  const options = [];
  const d = new Date();
  for (let i = 0; i < 12; i++) {
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    options.push({ value: `${year}-${month}`, label: `${year}-${month}` });
    d.setMonth(d.getMonth() - 1);
  }
  return options;
}

/**
 * Current month in YYYY-MM
 */
export function getCurrentMonth() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

/**
 * Days in month (1..31)
 */
export function getDaysInMonth(yearMonth) {
  const [y, m] = yearMonth.split('-').map(Number);
  const last = new Date(y, m, 0).getDate();
  return Array.from({ length: last }, (_, i) => i + 1);
}

/**
 * Debounce function
 */
export function debounce(fn, ms) {
  let timeout;
  return function (...args) {
    clearTimeout(timeout);
    timeout = setTimeout(() => fn.apply(this, args), ms);
  };
}

/**
 * Export array of objects to CSV string
 */
export function exportToCSV(data, columns) {
  const headers = columns.map((c) => (typeof c === 'string' ? c : c.label)).join(',');
  const rows = data.map((row) =>
    columns.map((col) => {
      const key = typeof col === 'string' ? col : col.key;
      const value = row[key];
      const str = value == null ? '' : String(value);
      return str.includes(',') || str.includes('"') ? `"${str.replace(/"/g, '""')}"` : str;
    }).join(',')
  );
  return [headers, ...rows].join('\n');
}

/**
 * Download blob as file
 */
export function downloadBlob(content, filename, mime = 'text/csv;charset=utf-8;') {
  const blob = new Blob([content], { type: mime });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = filename;
  link.click();
  URL.revokeObjectURL(link.href);
}
