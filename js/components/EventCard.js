
class EventCard extends HTMLElement {
    static get observedAttributes() {
        return ['title','date','time','place','image','short','url','id','type','price','organizer','long','tags'];
    }

    constructor(){
        super();
        this.attachShadow({ mode: 'open' });
        this.shadowRoot.innerHTML = `
      <style>
        :host { display:block; }
        .card {
          background:#fff;
          border:1px solid rgba(0,0,0,.08);
          border-radius:22px;
          box-shadow: 0 2px 10px rgba(0,0,0,.04), 0 20px 40px rgba(0,0,0,.05);
          overflow:hidden;
          display:grid;
          grid-template-rows:auto 1fr;
        }
        .media{ position:relative; }
        .cover{ display:block; width:100%; height:240px; object-fit:cover; object-position:center; }
        .chip{
          position:absolute; left:18px; bottom:16px;
          background:#f59e0b; color:#fff; font-weight:700; font-size:.9rem; letter-spacing:.2px;
          padding:10px 16px; border-radius:999px; box-shadow:0 6px 16px rgba(245,158,11,.35);
          text-transform:uppercase;
        }
        .badge{
          position:absolute; top:14px; right:14px;
          padding:8px 12px; border-radius:999px; font-weight:700; font-size:.85rem;
          color:#fff; background:#0ea5e9; box-shadow:0 6px 16px rgba(14,165,233,.35);
        }
        .card--soon .badge{ background:#f59e0b; }
        .card--past .badge{ display:none; }
        .ribbon{
          position:absolute; top:14px; left:14px;
          padding:8px 12px; border-radius:999px; font-weight:700; font-size:.85rem;
          background:#e5e7eb; color:#374151; box-shadow:0 6px 16px rgba(0,0,0,.1);
        }
        .body{ padding:18px 20px 20px; display:grid; gap:12px; }
        .title{ margin:0; font-weight:800; font-size:1.35rem; color:#0f172a; line-height:1.25; }
        .meta{ display:flex; flex-wrap:wrap; gap:16px; color:#6b7280; font-size:.98rem; list-style:none; padding:0; margin:0; }
        .meta li{ display:inline-flex; align-items:center; gap:8px; }
        .short{ color:#6b7280; margin:0; display:-webkit-box; -webkit-line-clamp:3; -webkit-box-orient:vertical; overflow:hidden; }
        .countdown{ display:flex; align-items:center; gap:10px; margin-top:2px; }
        .count-badge{ background:#fef3c7; color:#92400e; font-weight:700; padding:6px 10px; border-radius:999px; font-size:.85rem; }
        .count-parts{ font-variant-numeric: tabular-nums; font-weight:700; color:#6b7280; }
        .count-parts b{ font-weight:800; color:#111827; }
        .actions{ display:flex; align-items:center; justify-content:space-between; gap:12px; margin-top:2px; }
        .btn{ display:inline-flex; align-items:center; gap:10px; padding:10px 14px; border:1px solid rgba(2,132,199,.15); border-radius:14px; background:#f8fafc; cursor:pointer; font-weight:700; }
        .btn:hover{ background:#eef2f7; }
        .fav{ display:inline-flex; align-items:center; gap:8px; user-select:none; }
        .fav input{ display:none; }
        .fav i{ font-style:normal; font-weight:800; color:#d1d5db; }
        .fav input:checked + i{ color:#ef4444; }
        .card--past .cover{ filter:grayscale(1); opacity:.82; }
        .card--past{ opacity: .98; }
        [hidden]{ display:none !important; }
        .svg{ width:18px; height:18px; display:inline-block; }

        /* ----- Dialog styling ----- */
        .dialog{ border:none; border-radius:20px; padding:0; box-shadow:0 20px 60px rgba(0,0,0,.35); max-width:min(880px, 94vw); }
        .dialog__header{ display:flex; align-items:center; justify-content:space-between; gap:16px; padding:16px 20px; border-bottom:1px solid rgba(0,0,0,.08); }
        .dialog__title{ font-weight:800; font-size:1.35rem; }
        .dialog__content{ padding:0 20px 20px; }
        .dialog .cover{ height:360px; }
        .info{ display:grid; gap:12px; margin-top:14px; }
        .info-row{ display:flex; flex-wrap:wrap; gap:16px; color:#6b7280; }
        .pill{ display:inline-flex; align-items:center; gap:10px; padding:10px 16px; border-radius:999px; background:#f59e0b; color:#fff; font-weight:800; text-decoration:none; box-shadow:0 8px 18px rgba(245,158,11,.35); width:max-content; }
        .pill:hover{ filter:brightness(.98); }
        .tags{ display:flex; flex-wrap:wrap; gap:8px; margin-top:4px; }
        .tag{ background:#f3f4f6; color:#374151; padding:6px 10px; border-radius:999px; font-weight:600; font-size:.85rem; }
        .price{ font-weight:800; color:#111827; }
      </style>

      <article class="card">
        <figure class="media">
          <img class="cover" alt="" />
          <span class="ribbon" hidden>Už prebehlo</span>
          <span class="badge" hidden>Dnes</span>
          <span class="chip" hidden></span>
        </figure>
        <div class="body">
          <h3 class="title"></h3>
          <ul class="meta">
            <li><span class="svg" part="cal"></span><span class="meta-date"></span></li>
            <li><span class="svg" part="pin"></span><span class="meta-place"></span></li>
          </ul>
          <p class="short"></p>
          <div class="countdown" hidden>
            <span class="count-badge">Začína o</span>
            <span class="count-parts"><b class="d">0</b> d <b class="h">0</b>:<b class="m">00</b>:<b class="s">00</b></span>
          </div>
          <div class="actions">
            <button class="btn details">Detaily</button>
            <label class="fav">
              <input type="checkbox" class="fav-input" />
              <i>★</i>
            </label>
          </div>
        </div>

        <dialog class="dialog">
          <div class="dialog__header">
            <strong class="dialog__title"></strong>
            <button class="dialog__close" aria-label="Zavrieť" style="background:transparent;border:0;font-size:20px;cursor:pointer">✕</button>
          </div>
          <div class="dialog__content">
            <figure class="media">
              <img class="cover" alt="" />
            </figure>

            <div class="info">
              <div class="info-row">
                <span class="svg" part="cal"></span><span class="meta-date"></span>
                <span class="svg" part="pin" style="margin-left:16px"></span><span class="meta-place"></span>
              </div>
              <p class="long" hidden></p>
              <div class="info-row" hidden data-price-row>💶 <span class="price"></span></div>
              <div class="tags" hidden data-tags></div>
              <a class="pill link" target="_blank" rel="noopener">Oficiálna stránka</a>
            </div>
          </div>
        </dialog>
      </article>
    `;

        this.$ = sel => this.shadowRoot.querySelector(sel);

        this.shadowRoot.querySelectorAll('[part=cal]').forEach(el => el.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>');
        this.shadowRoot.querySelectorAll('[part=pin]').forEach(el => el.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M12 22s7-4.35 7-11a7 7 0 1 0-14 0c0 6.65 7 11 7 11Z"/><circle cx="12" cy="11" r="3"/></svg>');
    }

    connectedCallback(){
        this._bind();
        this._render();
        this._updateStatus();
        this._startTimer();
    }

    disconnectedCallback(){
        if (this._statusTimer) clearInterval(this._statusTimer);
        if (this._countTimer) clearInterval(this._countTimer);
    }

    attributeChangedCallback(){
        this._render();
        this._updateStatus();
    }

    _bind(){
        // details dialog
        this.$('.details').addEventListener('click', ()=> this.$('.dialog').showModal());
        this.$('.dialog__close').addEventListener('click', ()=> this.$('.dialog').close());

        // favorites
        const id = this.getAttribute('id') || '';
        const favInput = this.$('.fav-input');
        const saved = new Set(JSON.parse(localStorage.getItem('favorites')||'[]'));
        favInput.checked = saved.has(id);
        favInput.addEventListener('change', (e)=>{
            const s = new Set(JSON.parse(localStorage.getItem('favorites')||'[]'));
            if (e.currentTarget.checked) s.add(id); else s.delete(id);
            localStorage.setItem('favorites', JSON.stringify([...s]));
            try {
                const favored = favInput.checked;
                this.dispatchEvent(new CustomEvent('favorite-change', {
                    bubbles: true, composed: true,
                    detail: { id, title: (this.getAttribute('title') || ''), favored }
                }));
            } catch (_) {}
        });
    }

    _render(){
        const title = this.getAttribute('title') || '';
        const date  = this.getAttribute('date')  || '';
        const time  = this.getAttribute('time')  || '';
        const place = this.getAttribute('place') || '';
        const image = this.getAttribute('image') || '';
        const short = this.getAttribute('short') || '';
        const url   = this.getAttribute('url')   || '';
        const type  = this.getAttribute('type')  || '';
        const price = this.getAttribute('price') || '';
        const long  = this.getAttribute('long')  || '';
        const tags  = this.getAttribute('tags')  || ''; // comma-separated

        // card
        this.$('.title').textContent = title;
        this.$('.meta-date').textContent = [date, time].filter(Boolean).join(' • ');
        this.$('.meta-place').textContent = place;
        this.$('.short').textContent = short;

        const chip = this.$('.chip');
        chip.textContent = type ? (type.toUpperCase()) : '';
        chip.hidden = !type;


        this.shadowRoot.querySelectorAll('.cover').forEach(img => { img.src = image; img.alt = title; });


        this.$('.dialog__title').textContent = title;
        this.$('.long').textContent = long;
        this.$('.long').hidden = !long;
        this.$('.link').href = url || '#';

        if (price) {
            this.$('[data-price-row]').hidden = false;
            this.$('.price').textContent = price;
        } else {
            this.$('[data-price-row]').hidden = true;
        }

        const tagsWrap = this.$('[data-tags]');
        tagsWrap.innerHTML = '';
        const tagList = tags.split(',').map(s => s.trim()).filter(Boolean);
        if (tagList.length){
            tagsWrap.hidden = false;
            tagList.forEach(t => {
                const span = document.createElement('span');
                span.className = 'tag';
                span.textContent = t;
                tagsWrap.appendChild(span);
            });
        } else {
            tagsWrap.hidden = true;
        }
    }

    _startTimer(){
        if (this._countTimer) clearInterval(this._countTimer);
        if (this._statusTimer) clearInterval(this._statusTimer);
        this._tickCountdown(); this._updateStatus();
        this._countTimer = setInterval(()=>this._tickCountdown(), 1000);
        this._statusTimer = setInterval(()=>this._updateStatus(), 15000);
    }

    _tickCountdown(){
        const d = this.getAttribute('date') || '';
        const t = this.getAttribute('time') || '00:00';
        const el = this.$('.countdown');
        const target = new Date(`${d}T${t}:00`);
        const now = new Date();
        const ms = target.getTime() - now.getTime();
        if (isNaN(ms)) { el.hidden = true; return; }
        if (ms <= 0){ el.hidden = true; return; }

        const days = Math.floor(ms / 86400000);
        const hours = Math.floor((ms % 86400000) / 3600000);
        const mins  = Math.floor((ms % 3600000) / 60000);
        const secs  = Math.floor((ms % 60000) / 1000);

        this.$('.d').textContent = String(days);
        this.$('.h').textContent = String(hours).padStart(2,'0');
        this.$('.m').textContent = String(mins).padStart(2,'0');
        this.$('.s').textContent = String(secs).padStart(2,'0');
        el.hidden = false;
    }

    _updateStatus(){
        const d = this.getAttribute('date') || '';
        const t = this.getAttribute('time') || '00:00';
        const host = this.$('.card');
        const badge = this.$('.badge');
        const ribbon = this.$('.ribbon');

        const target = new Date(`${d}T${t}:00`);
        const now = new Date();
        const isPast = target.getTime() < now.getTime();
        const isToday = target.toDateString() === now.toDateString();
        const diffDays = Math.ceil((target - now) / 86400000);
        const isSoon = !isPast && !isToday && diffDays > 0 && diffDays <= 3;

        host.classList.toggle('card--past', isPast);
        host.classList.toggle('card--today', !isPast && isToday);
        host.classList.toggle('card--soon', isSoon);

        ribbon.hidden = !isPast;
        if (isPast) {
            badge.hidden = true;
        } else if (isToday) {
            badge.textContent = 'Dnes';
            badge.hidden = false;
        } else if (isSoon) {
            badge.textContent = 'Čoskoro';
            badge.hidden = false;
        } else {
            badge.hidden = true;
        }

    }

}

customElements.define('event-card', EventCard);
