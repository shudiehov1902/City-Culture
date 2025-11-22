export function formatFullDate(d){
  return new Intl.DateTimeFormat('sk-SK', {
    weekday:'long', year:'numeric', month:'2-digit', day:'2-digit'
  }).format(d);
}

export function isToday(dateStr){
  const d = new Date(dateStr);
  const now = new Date();
  return d.getFullYear()===now.getFullYear() &&
         d.getMonth()===now.getMonth() &&
         d.getDate()===now.getDate();
}

export function isSoon(dateStr, days=3){
  const d = new Date(dateStr);
  const startOfToday = new Date(); startOfToday.setHours(0,0,0,0);
  const diffDays = (d - startOfToday) / 86400000;
  return diffDays > 0 && diffDays <= days;
}


export function countdownTo(target){
  const now = new Date();
  const ms = target - now;
  if (ms <= 0) return { days:0, hours:0, mins:0, secs:0, done:true };
  const secs = Math.floor(ms/1000)%60;
  const mins = Math.floor(ms/60000)%60;
  const hours = Math.floor(ms/3600000)%24;
  const days = Math.floor(ms/86400000);
  return { days, hours, mins, secs, done:false };
}
