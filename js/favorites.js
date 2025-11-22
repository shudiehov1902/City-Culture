export function getFavorites(){
  return new Set(JSON.parse(localStorage.getItem('favorites')||'[]'));
}
export function filterFavorites(events){
  const fav = getFavorites();
  return events.filter(e => fav.has(e.id));
}
