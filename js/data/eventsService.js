// Загрузка events.json, кеш в localStorage, обновление по version + удаление отсутствующих id
const STORAGE_KEY = 'eventsData';
const VERSION_KEY = 'eventsVersion';

export async function loadEvents(){
  const res = await fetch('./data/events.json', { cache: 'no-store' });
  const json = await res.json();
  const netVersion = json.version ?? 0;
  const netEvents = json.events ?? [];

  const savedVersion = Number(localStorage.getItem(VERSION_KEY)||'0');
  const saved = JSON.parse(localStorage.getItem(STORAGE_KEY)||'[]');

  if (netVersion > savedVersion) {
    const savedMap = new Map(saved.map(e => [e.id, e]));
    netEvents.forEach(ev => savedMap.set(ev.id, { ...savedMap.get(ev.id), ...ev }));
    const netIds = new Set(netEvents.map(e => e.id));
    const merged = [...savedMap.values()].filter(e => netIds.has(e.id));
    localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
    localStorage.setItem(VERSION_KEY, String(netVersion));
    return merged;
  }
  if (saved.length) return saved;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(netEvents));
  localStorage.setItem(VERSION_KEY, String(netVersion));
  return netEvents;
}

export function getCachedEvents(){
  return JSON.parse(localStorage.getItem(STORAGE_KEY)||'[]');
}
