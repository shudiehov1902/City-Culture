import { loadEvents } from './data/eventsService.js';
import { filterFavorites } from './favorites.js';

function initYear(){
  const y = document.getElementById('year'); if (y) y.textContent = new Date().getFullYear();
}

async function renderFav(){
  const all = await loadEvents();
  const fav = filterFavorites(all);
  const grid = document.getElementById('favGrid');
  const empty = document.getElementById('favEmpty');
  grid.innerHTML = '';
  fav.forEach(e => {
    const card = document.createElement('event-card');
    for (const [k,v] of Object.entries({ id:e.id, title:e.title, image:e.image, short:e.short, date:e.date, time:e.time||'', place:e.place, url:e.url, type:e.type }))
      card.setAttribute(k, v);
    grid.appendChild(card);
  });
  empty.hidden = fav.length !== 0;
}

initYear();
document.addEventListener('DOMContentLoaded', renderFav);
