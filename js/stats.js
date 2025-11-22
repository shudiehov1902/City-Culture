import { $ } from './dom.js';

let chart;

export function buildStats(events){
  const ctx = $('#statsChart');
  const counts = events.reduce((acc,e)=>{ acc[e.type]=(acc[e.type]||0)+1; return acc; }, {});
  const labels = Object.keys(counts);
  const data = Object.values(counts);
  if (chart) chart.destroy();
  chart = new Chart(ctx, {
    type: 'bar',
    data: { labels, datasets: [{ label: 'Počet akcií', data }] },
    options: { responsive: true, plugins:{ legend:{ display:false } } }
  });
}

export function exportCSV(events, fromDate, toDate){
  const inRange = events.filter(e => {
    const d = new Date(e.date);
    return (!fromDate || d >= new Date(fromDate)) && (!toDate || d <= new Date(toDate));
  });
  const rows = [['id','title','type','date','time','place']].concat(
    inRange.map(e=>[e.id,e.title,e.type,e.date,e.time||'',e.place])
  );
  const csv = rows.map(r=>r.map(v=>"\""+String(v).replaceAll('"','""')+"\"").join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'city-culture-export.csv';
  a.click();
  URL.revokeObjectURL(a.href);
}

export function exportPNG(){
  const url = chart.toBase64Image('image/png', 1);
  const a = document.createElement('a');
  a.href = url; a.download = 'stats.png'; a.click();
}
