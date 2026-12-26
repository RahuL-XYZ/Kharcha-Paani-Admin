const calendar = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Asia/Kolkata',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

function expenseDay(value) {
  if (value == null || value === '') return null;
  if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)) {
    const date = new Date(value);
    return Number.isFinite(date.valueOf()) && date.toISOString().slice(0, 10) === value ? value : null;
  }
  let date;
  if (typeof value?.toDate === 'function') date = value.toDate();
  else if (typeof value?.seconds === 'number') date = new Date(value.seconds * 1000);
  else if (value instanceof Date || typeof value === 'string' || typeof value === 'number') date = new Date(value);
  if (!date || !Number.isFinite(date.valueOf())) return null;
  const parts = Object.fromEntries(calendar.formatToParts(date).map(({ type, value: part }) => [type, part]));
  return [parts.year.padStart(4, '0'), parts.month, parts.day].join('-');
}

export function summarizeExpenses(records, start = '', end = '') {
  const months = new Map();
  const categories = new Map();
  let volume = 0;
  let count = 0;
  let undated = 0;
  for (const record of records) {
    const day = expenseDay(record.date);
    if (!day) undated += 1;
    if (start && (!day || day < start)) continue;
    if (end && (!day || day > end)) continue;

    const numeric = Number(record.amount);
    const amount = Number.isFinite(numeric) ? numeric : 0;
    const category = record.category || 'Other';
    categories.set(category, (categories.get(category) ?? 0) + amount);
    volume += amount;
    count += 1;
    if (day) {
      const month = day.slice(0, 7);
      months.set(month, (months.get(month) ?? 0) + amount);
    }
  }
  return {
    volume,
    count,
    undated,
    months: [...months].sort(([a], [b]) => a.localeCompare(b)).map(([month, amount]) => ({ month, amount })),
    categories: [...categories].sort((a, b) => b[1] - a[1]).map(([name, amount]) => ({ name, amount })),
  };
}
