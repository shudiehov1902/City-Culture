import { loadEvents } from './data/eventsService.js';

function el(tag, cls, text){
    const e=document.createElement(tag);
    if(cls) e.className=cls;
    if(text) e.textContent=text;
    return e;
}
function getParam(name){ const u=new URL(location.href); return u.searchParams.get(name); }
function setParam(name,value){ const u=new URL(location.href); if(value&&value.length) u.searchParams.set(name,value); else u.searchParams.delete(name); history.replaceState(null,'',u.toString()); }
const LS_ROUTE='mapRoute', LS_START='mapStart';

let placingStartByClick=false, startMarker=null;

async function init(){
    const year=document.getElementById('year'); if(year) year.textContent=new Date().getFullYear();
    const map=L.map('map').setView([48.1486,17.1077],13);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{attribution:'&copy; OpenStreetMap'}).addTo(map);
    const cluster=L.markerClusterGroup(); map.addLayer(cluster);

    const events=await loadEvents();
    const byId=new Map(); const selectedOrder=[];

    const list=document.getElementById('mapList');
    const search=document.getElementById('mapSearch');
    const btnRoute=document.getElementById('buildRoute');
    const btnSelectAll=document.getElementById('selectAll');
    const btnClearAll=document.getElementById('clearAll');
    const btnShare=document.getElementById('shareLink');
    const btnExport=document.getElementById('exportRoute');
    const btnImport=document.getElementById('importRoute');
    const inputFile=document.getElementById('importFile');

    const startSearch=document.getElementById('startSearch');
    const btnStartSearch=document.getElementById('startSearchBtn');
    const btnStartByClick=document.getElementById('startByClick');
    const btnStartClear=document.getElementById('startClear');
    const btnRouteFromStart=document.getElementById('buildRouteFromStart');
    const startStatus=document.getElementById('startStatus');

    function updateRouteBtn(){ btnRoute.disabled=selectedOrder.length<2; btnRoute.textContent=`Trasa (${selectedOrder.length})`; }
    function updateRouteFromStartBtn(){ const ok=!!startMarker && selectedOrder.length>=1; if(btnRouteFromStart) btnRouteFromStart.disabled=!ok; }
    function saveSelection(){ localStorage.setItem(LS_ROUTE, JSON.stringify(selectedOrder)); setParam('route', selectedOrder.join(',')); }

    function toggleSelected(id,on){
        const item=byId.get(id); if(!item) return;
        if(on){ if(!item.selected){ item.selected=true; selectedOrder.push(id); item.marker._icon&&item.marker._icon.classList.add('marker-selected'); } }
        else { if(item.selected){ item.selected=false; const i=selectedOrder.indexOf(id); if(i>=0) selectedOrder.splice(i,1); item.marker._icon&&item.marker._icon.classList.remove('marker-selected'); } }
        const row=document.getElementById('row-'+id);
        if(row){ row.setAttribute('aria-selected', item.selected?'true':'false'); const cb=row.querySelector('input[type="checkbox"]'); if(cb) cb.checked=!!item.selected; }
        updateRouteBtn(); updateRouteFromStartBtn(); saveSelection();
    }

    function popupContent(e){
        const dt = [e.date, e.time].filter(Boolean).join(' ');
        return `
    <div class="map-popup">
      <div class="map-popup__title"><strong>${e.title}</strong></div>
      <div class="map-popup__line">${dt}</div>
      <div class="map-popup__line">${e.place || ''}</div>
      <a href="#" class="btn btn--pill map-detail" data-id="${e.id}">Detaily</a>
    </div>`;
    }


    function showMapDetail(eventData){
        let root = document.getElementById('mapDetail');
        if (!root){
            root = document.createElement('div');
            root.id = 'mapDetail';
            root.className = 'map-modal';
            root.innerHTML = `
      <div class="map-modal__dialog" role="dialog" aria-modal="true" aria-label="Detaily">
        <button class="map-modal__close" aria-label="Zavrieť">×</button>
        <div class="map-modal__body"></div>
      </div>`;
            document.body.appendChild(root);


            const close = () => root.classList.remove('is-open');
            root.addEventListener('click', (ev)=>{ if (ev.target === root || ev.target.classList.contains('map-modal__close')) close(); });
            document.addEventListener('keydown', (ev)=>{ if (ev.key === 'Escape') close(); });
        }

        const b = root.querySelector('.map-modal__body');
        b.innerHTML = `
  ${eventData.image ? `
    <div class="map-modal__media">
      <img src="${eventData.image}" alt="">
    </div>` : ``}
  <h3 class="map-modal__title">${eventData.title}</h3>
  <p class="map-modal__meta">${[eventData.date, eventData.time].filter(Boolean).join(' • ')}</p>
  <p class="map-modal__meta">${eventData.place || ''}</p>
  <p class="map-modal__text">${eventData.long || eventData.short || ''}</p>
  ${eventData.url ? `<a class="btn btn--pill" href="${eventData.url}" target="_blank" rel="noopener">Oficiálna stránka</a>` : ``}
`;

        root.classList.add('is-open');
    }


    document.addEventListener('click', (ev)=>{
        const a = ev.target.closest('.map-detail');
        if (!a) return;
        ev.preventDefault();
        const id = a.dataset.id;
        const item = byId.get(id);
        if (item) showMapDetail(item.event);
    });


    const frag=document.createDocumentFragment();
    events.forEach(e=>{
        if(!e.coords) return;
        const marker = L.marker(e.coords).bindPopup(popupContent(e));
        cluster.addLayer(marker);
        byId.set(e.id,{event:e,marker,selected:false});

        const row=el('div','map__list-item'); row.id='row-'+e.id; row.setAttribute('role','option'); row.setAttribute('aria-selected','false');
        const cb=el('input'); cb.type='checkbox'; cb.setAttribute('aria-label','Vybrať pre trasu');
        const body=el('div');
        const title=el('div','map__list-title',e.title);
        const meta=el('div','map__list-meta',`${e.date}${e.time?' • '+e.time:''} • ${e.place}`);
        body.appendChild(title); body.appendChild(meta);
        const badge=el('span','map__badge', e.type||'');
        row.appendChild(cb); row.appendChild(body); row.appendChild(badge);
        frag.appendChild(row);

        cb.addEventListener('change',()=>toggleSelected(e.id,cb.checked));
        row.addEventListener('click',(ev)=>{ if(ev.target.tagName.toLowerCase()==='input') return; cb.checked=!cb.checked; toggleSelected(e.id,cb.checked); marker.openPopup(); map.panTo(marker.getLatLng()); });
        marker.on('click',()=>{ const sel=!byId.get(e.id).selected; toggleSelected(e.id, sel); });
    });
    if(list) list.appendChild(frag);


    const urlRoute=(getParam('route')||''); const lsRoute=localStorage.getItem(LS_ROUTE)||'';
    const toRestore=(urlRoute?urlRoute:lsRoute).split(',').filter(Boolean);
    toRestore.forEach(id=>{ if(byId.has(id)) toggleSelected(id,true); });
    updateRouteBtn(); updateRouteFromStartBtn();


    function applyFilter(){ const q=(search&&search.value||'').toLowerCase().trim(); byId.forEach(({event},id)=>{ const row=document.getElementById('row-'+id); if(!row) return; const text=(event.title+' '+event.place).toLowerCase(); row.style.display=(!q||text.includes(q))?'':'none'; }); }
    if(search) search.addEventListener('input', applyFilter);


    if(btnSelectAll) btnSelectAll.addEventListener('click',()=>{ byId.forEach((_,id)=>toggleSelected(id,true)); });
    if(btnClearAll) btnClearAll.addEventListener('click',()=>{ byId.forEach((_,id)=>toggleSelected(id,false)); if(window.routeControl){ map.removeControl(window.routeControl); window.routeControl=null; } });
    if(btnRoute) btnRoute.addEventListener('click',()=>{
        if(selectedOrder.length<2) return;
        const waypoints=selectedOrder.map(id=>{ const ll=byId.get(id).marker.getLatLng(); return L.latLng(ll.lat,ll.lng); });
        if(window.routeControl) map.removeControl(window.routeControl);
        window.routeControl=L.Routing.control({waypoints,draggableWaypoints:false}).addTo(map);
        const group=L.featureGroup(selectedOrder.map(id=>byId.get(id).marker)); map.fitBounds(group.getBounds().pad(0.2));
    });


    function setStart(latlng){
        if(!startMarker){ startMarker=L.marker(latlng,{draggable:true}).addTo(map).bindPopup('Môj bod'); startMarker.on('dragend',()=>updateStartStatus(startMarker.getLatLng())); }
        else { startMarker.setLatLng(latlng); }
        updateStartStatus(latlng);
        const s=latlng.lat.toFixed(5)+','+latlng.lng.toFixed(5);
        setParam('start',s); localStorage.setItem(LS_START,s);
    }
    function clearStart(){ if(startMarker){ map.removeLayer(startMarker); startMarker=null; } if(startStatus) startStatus.textContent=''; setParam('start',''); localStorage.removeItem(LS_START); updateRouteFromStartBtn(); }
    function updateStartStatus(latlng){ if(startStatus) startStatus.textContent=`Štart: ${latlng.lat.toFixed(5)}, ${latlng.lng.toFixed(5)}`; updateRouteFromStartBtn(); }

    async function geocode(q){ const url=`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(q)}`; const res=await fetch(url,{headers:{'Accept':'application/json'}}); const data=await res.json(); return data&&data[0]?{lat:parseFloat(data[0].lat),lon:parseFloat(data[0].lon)}:null; }

    if(btnStartSearch) btnStartSearch.addEventListener('click', async()=>{ const q=(startSearch&&startSearch.value||'').trim(); if(!q) return; const found=await geocode(q); if(!found){ alert('Nenašlo sa. Skúste presnejšiu adresu.'); return; } const ll=L.latLng(found.lat,found.lon); setStart(ll); map.setView(ll,15); });
    if(btnStartByClick) btnStartByClick.addEventListener('click',()=>{ placingStartByClick=!placingStartByClick; btnStartByClick.textContent=placingStartByClick?'Kliknite na mapu…':'Bod kliknutím'; });
    map.on('click',(ev)=>{ if(!placingStartByClick) return; setStart(ev.latlng); placingStartByClick=false; if(btnStartByClick) btnStartByClick.textContent='Bod kliknutím'; });
    if(btnStartClear) btnStartClear.addEventListener('click', clearStart);


    const sParam=getParam('start')||localStorage.getItem(LS_START)||'';
    if(sParam){ const [a,b]=sParam.split(',').map(parseFloat); if(!isNaN(a)&&!isNaN(b)){ const ll=L.latLng(a,b); setStart(ll); } }


    if(btnRouteFromStart) btnRouteFromStart.addEventListener('click',()=>{
        if(!startMarker){ alert('Najprv nastavte štart.'); return; }
        const targetId=selectedOrder.find(id=>byId.get(id)?.selected);
        if(!targetId){ alert('Vyberte jednu akciu v zozname.'); return; }
        const waypoints=[ startMarker.getLatLng(), byId.get(targetId).marker.getLatLng() ];
        if(window.routeControl) map.removeControl(window.routeControl);
        window.routeControl=L.Routing.control({waypoints,draggableWaypoints:false}).addTo(map);
        const group=L.featureGroup([ L.marker(waypoints[0]), byId.get(targetId).marker ]); map.fitBounds(group.getBounds().pad(0.2));
    });


    if(btnShare) btnShare.addEventListener('click', async()=>{
        try{
            const u=new URL(location.href);
            if(selectedOrder.length) u.searchParams.set('route', selectedOrder.join(','));
            if(startMarker){ const s=startMarker.getLatLng(); u.searchParams.set('start', `${s.lat.toFixed(5)},${s.lng.toFixed(5)}`); }
            await navigator.clipboard.writeText(u.toString()); btnShare.textContent='Skopírované!'; setTimeout(()=>btnShare.textContent='Zdieľať',1200);
        }catch(e){ alert('Nepodarilo sa skopírovať odkaz.'); }
    });
    if(btnExport) btnExport.addEventListener('click',()=>{
        const payload={route:selectedOrder};
        if(startMarker){ const s=startMarker.getLatLng(); payload.start=[s.lat,s.lng]; }
        const blob=new Blob([JSON.stringify(payload,null,2)],{type:'application/json'});
        const a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download='city-culture-route.json'; a.click(); URL.revokeObjectURL(a.href);
    });
    if(btnImport && inputFile){
        btnImport.addEventListener('click',()=> inputFile.click());
        inputFile.addEventListener('change', async(e)=>{
            const file=e.target.files[0]; if(!file) return;
            try{
                const text=await file.text(); const data=JSON.parse(text);

                byId.forEach((_,id)=>toggleSelected(id,false));
                (data.route||[]).forEach(id=>{ if(byId.has(id)) toggleSelected(id,true); });

                if(Array.isArray(data.start)&&data.start.length===2){
                    const ll=L.latLng(parseFloat(data.start[0]), parseFloat(data.start[1]));
                    if(!isNaN(ll.lat)&&!isNaN(ll.lng)) setStart(ll);
                }
            }catch(err){ alert('Súbor nie je platný JSON.'); }
            finally{ inputFile.value=''; }
        });
    }


    const allMarkers=[]; byId.forEach(({marker})=> allMarkers.push(marker));
    if(allMarkers.length){ const group=L.featureGroup(allMarkers); map.fitBounds(group.getBounds().pad(0.2)); }
}
document.addEventListener('DOMContentLoaded', init);
