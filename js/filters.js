export function applyFilters(events, { type, query }){
  const q = (query||'').trim().toLowerCase();
  return events.filter(e => {
    const typeOk = !type || e.type === type;
    const text = (e.title + ' ' + e.place).toLowerCase();
    const qOk = !q || text.includes(q);
    return typeOk && qOk;
  });
}
