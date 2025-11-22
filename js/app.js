import { loadEvents } from './data/eventsService.js';
import { applyFilters } from './filters.js';
import { buildStats, exportCSV, exportPNG } from './stats.js';
import { $, $$ } from './dom.js';
import { formatFullDate, isSoon, isToday } from './utils/date.js';

function renderEvents(events){
    const grid = $('#eventsGrid');
    grid.innerHTML = '';
    const frag = document.createDocumentFragment();
    events.forEach(e => {
        const card = document.createElement('event-card');
        for (const [k,v] of Object.entries({
            id:e.id, title:e.title, image:e.image, short:e.short, date:e.date, time:e.time||'', place:e.place, url:e.url, type:e.type
        })) card.setAttribute(k, v);
        if (isToday(e.date)) card.classList.add('event-card--today');
        else if (isSoon(e.date)) card.classList.add('event-card--soon');
        frag.appendChild(card);
        for (const [k,v] of Object.entries({
            id:e.id, title:e.title, image:e.image, short:e.short,
            date:e.date, time:e.time||'', place:e.place, url:e.url, type:e.type,
            price:e.price||'', long:e.long||'',
            tags:(e.tags||[]).join(', '),
            organizer:e.organizer||''
        })) card.setAttribute(k, v);
    });
    grid.appendChild(frag);
    $('#emptyState').hidden = events.length !== 0;



}

async function init(){
    $('#currentDate').textContent = formatFullDate(new Date());
    $('#year').textContent = new Date().getFullYear();

    AOS.init({ once: true });

    const all = await loadEvents();
    renderEvents(all);
    buildStats(all);

    const state = { type:'', query:'' };
    $('#typeSelect').addEventListener('change', e => {
        state.type = e.target.value; apply();
    });
    $('#searchInput').addEventListener('input', e => { state.query = e.target.value; apply(); });

    function apply(){
        const filtered = applyFilters(all, state);
        renderEvents(filtered);
        buildStats(filtered);
    }

    $('#btnExportCSV').addEventListener('click', () => {
        const from = $('#fromDate').value; const to = $('#toDate').value;
        exportCSV(all, from, to);
    });
    $('#btnExportPNG').addEventListener('click', exportPNG);



    function fieldError(el, msg){
        const label = el.closest('.contact__field');
        let box = label.querySelector('.field-error');
        if (!box) {
            box = document.createElement('div');
            box.className = 'field-error';
            label.appendChild(box);
        }
        if (msg) {
            el.setAttribute('aria-invalid', 'true');
            box.textContent = msg;
        } else {
            el.removeAttribute('aria-invalid');
            box.textContent = '';
        }
    }

    function validateEmail(value) {
        const v = (value || "").trim();
        if (!v) return "E-mail je povinný.";
        if (/\s/.test(v)) return "E-mail nesmie obsahovať medzery.";

        const atCount = (v.match(/@/g) || []).length;
        if (atCount !== 1) return "E-mail musí obsahovať presne jeden „@“.";

        const [local, domain] = v.split("@");
        if (!local || local.length < 3) return "Pred „@“ musia byť aspoň 3 znaky.";

        if (!domain || domain.startsWith(".") || domain.endsWith(".")) {
            return "Za „@“ musí byť platná doména.";
        }
        const labels = domain.split(".");
        if (labels.length < 2) {
            return "Musí byť aspoň 2 úrovne domény (napr. example.com).";
        }

        const tld = labels[labels.length - 1];
        if (!/^[A-Za-z]{2,4}$/.test(tld)) {
            return "Vrcholová doména (TLD) má mať 2–4 písmená.";
        }

        const labelRe = /^[A-Za-z0-9-]{1,63}$/;
        for (let i = 0; i < labels.length - 1; i++) {
            const lab = labels[i];
            if (!labelRe.test(lab) || lab.startsWith("-") || lab.endsWith("-")) {
                return "Doménové časti môžu obsahovať len písmená, číslice a „-“ (nie na zač./konci).";
            }
        }

        const localRe = /^[A-Za-z0-9._%+-]+$/;
        if (!localRe.test(local)) {
            return "Neplatná lokálna časť e-mailu.";
        }
        if(v.trim().length>50){
            return "Email musí mať max. 50 znakov."
        }
        return "";
    }

    function validateContact(form){
        let errors = 0;
        const name = form.querySelector('[name="name"]');
        const email = form.querySelector('[name="email"]');
        const message = form.querySelector('[name="message"]');

        // Name
        let msg = '';
        if (!name.value.trim()) msg = 'Meno je povinné.';
        else if (name.value.trim().length < 2) msg = 'Meno musí mať aspoň 2 znaky.';
        fieldError(name, msg); if (msg) errors++;

        // Email
        msg = validateEmail(email.value);
        fieldError(email, msg); if (msg) errors++;

        // Message
        msg = '';
        if (!message.value.trim()) msg = 'Správa je povinná.';
        else if (message.value.trim().length < 10) msg = 'Správa musí mať aspoň 10 znakov.';
        fieldError(message, msg); if (msg) errors++;

        return errors;
    }

    const formEl = $('#contactForm');
    formEl?.addEventListener('input', (e)=>{
        const t = e.target;
        if (!(t instanceof HTMLInputElement || t instanceof HTMLTextAreaElement)) return;
        if (t.name === 'email') fieldError(t, validateEmail(t.value));
        if (t.name === 'name') {
            const v = t.value.trim();
            fieldError(t, v ? (v.length<2 ? 'Meno musí mať aspoň 2 znaky.' : '') : 'Meno je povinné.');
        }
        if (t.name === 'message') {
            const v = t.value.trim();
            fieldError(t, v ? (v.length<10 ? 'Správa musí mať aspoň 10 znakov.' : '') : 'Správa je povinná.');
        }
    });

    formEl?.addEventListener('submit', async (e)=>{
        e.preventDefault();
        const form = e.currentTarget;

        const errors = validateContact(form);
        if (errors) return;


        const hp = form.querySelector('[name="website"]')?.value;
        if (hp) return;

        const fd = new FormData(form);

        fd.delete('website');


        fd.set('apikey',  'f2804e9dee0d5ba2d78183b193de605b');
        fd.set('from',    'xshudiehov@stuba.sk');
        fd.set('sender',  'Vladyslav Shudiehov');
        fd.set('to',      'feistu01@gmail.com');
        fd.set('subject', 'City Culture – kontaktný formulár');

        try {
            await fetch('https://form2mail.iolab.sk/form2mail.php', {
                method: 'POST',
                mode: 'no-cors',
                body: fd,
                headers: { 'Accept': 'application/json' }
            });
        } catch(_) {  }


        const ok = $('#contactSuccess');
        ok.hidden = false;
        ok.classList.add('is-visible');


        clearTimeout(window.__contactOkTimer);
        window.__contactOkTimer = setTimeout(()=>{
            ok.classList.remove('is-visible');
            ok.hidden = true;
        }, 5000);

        form.reset();
        form.querySelectorAll('[aria-invalid="true"]').forEach(el => el.removeAttribute('aria-invalid'));
        form.querySelectorAll('.field-error').forEach(el => el.textContent = '');
    });


    function ensureToastRoot(){
        let root = document.getElementById('toastRoot');
        if (!root){
            root = document.createElement('div');
            root.id = 'toastRoot';
            root.setAttribute('aria-live','polite');
            root.setAttribute('aria-atomic','true');
            document.body.appendChild(root);
        }
        return root;
    }

    function notify(msg, variant='ok'){
        const root = ensureToastRoot();
        const el = document.createElement('div');
        el.className = `toast toast--${variant}`;
        el.textContent = msg;
        root.appendChild(el);
        requestAnimationFrame(()=> el.classList.add('is-visible'));
        setTimeout(()=>{
            el.classList.remove('is-visible');
            setTimeout(()=> el.remove(), 250);
        }, 2500);
    }


    document.addEventListener('favorite-change', (e)=>{
        const { title = '', favored } = e.detail || {};
        notify(
            favored ? `Pridané medzi obľúbené: ${title}` : `Odstránené z obľúbených: ${title}`,
            favored ? 'ok' : 'info'
        );
    });

    function openDetailFromMap(id){
        const card = document.querySelector(`event-card[id="${id}"]`);
        if (!card) return;
        card.scrollIntoView({ behavior: 'smooth', block: 'center' });


        const btn = card.querySelector('.js-details, .btn, [data-action="details"]');
        if (btn) { btn.click(); return; }


        card.dispatchEvent(new CustomEvent('open-details', { bubbles:true, composed:true, detail:{ id }}));
    }


    document.addEventListener('click', (ev)=>{
        const a = ev.target.closest('.map-detail');
        if (!a) return;
        ev.preventDefault();
        openDetailFromMap(a.dataset.id);
    });



}

document.addEventListener('DOMContentLoaded', init);
