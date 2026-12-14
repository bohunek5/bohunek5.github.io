/* ==========================================================================
   LIK CZARTER — Logika portalu czarterowego (17 stron, kalendarz turnusów 2026,
   slider ofert specjalnych, live pogoda Giżycko/Kisajno, pełna flota, kalkulator)
   ========================================================================== */
(() => {
  'use strict';

  const DATA = window.LIK_DATA;
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const formatPLN = (n) => `${Math.round(n).toLocaleString('pl-PL')} zł`;

  /* ── 1. Mobilne menu nawigacji ── */
  const menuBtn = $('#mobile-menu-btn');
  const mainNav = $('#main-nav');
  if (menuBtn && mainNav) {
    menuBtn.addEventListener('click', () => {
      const open = mainNav.classList.toggle('is-open');
      menuBtn.setAttribute('aria-expanded', String(open));
    });
    mainNav.addEventListener('click', (e) => {
      if (e.target.closest('a')) {
        mainNav.classList.remove('is-open');
        menuBtn.setAttribute('aria-expanded', 'false');
      }
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && mainNav.classList.contains('is-open')) {
        mainNav.classList.remove('is-open');
        menuBtn.setAttribute('aria-expanded', 'false');
        menuBtn.focus();
      }
    });
  }

  /* ── Pomocnicze obliczenia sezonu i ceny ── */
  function findSeasonIdxByDate(dateStr) {
    if (!dateStr || !DATA) return null;
    const matchWeek = (DATA.weeks2026 || []).find(w => dateStr >= w.start && dateStr <= w.end);
    if (matchWeek) return matchWeek.seasonIdx;
    if (dateStr <= '2026-05-03') return 0;
    if (dateStr <= '2026-06-03') return 1;
    if (dateStr <= '2026-06-07') return 2;
    if (dateStr <= '2026-06-27') return 3;
    if (dateStr <= '2026-07-11') return 4;
    if (dateStr <= '2026-08-22') return 5;
    if (dateStr <= '2026-08-29') return 6;
    return 7;
  }

  function calcCharterQuote(yacht, seasonIdx, days, discountPct, chemToilet) {
    const baseDay = yacht.prices[seasonIdx] ?? Math.min(...yacht.prices);
    const shortSurchargeMap = { 2: 40, 3: 30, 4: 20 };
    const surchargePct = shortSurchargeMap[days] || 0;
    const rawCharter = baseDay * days;
    const afterSurcharge = rawCharter * (1 + surchargePct / 100);
    const discPct = Math.min(15, discountPct);
    const discountAmount = afterSurcharge * (discPct / 100);
    const netCharter = Math.round(afterSurcharge - discountAmount);
    const cleaning = DATA.company.cleaningFee;
    const wcFee = yacht.id === 'antila-30' ? 0 : (chemToilet ? DATA.company.chemToiletFee : 0);
    const total = netCharter + cleaning + wcFee;
    const deposit30 = Math.round(netCharter * 0.30);
    const atPickup = total - deposit30;
    return {
      baseDay, surchargePct, rawCharter, discPct, discountAmount,
      netCharter, cleaning, wcFee, total, deposit30, atPickup
    };
  }

  /* ── 2. Wyszukiwarka na stronie głównej (index.html -> flota.html) ── */
  const homeFinder = $('#home-finder-form');
  if (homeFinder && DATA) {
    let minCrew = 2;
    const fromEl = $('#finder-from');
    const toEl = $('#finder-to');
    const catEl = $('#finder-category');
    const crewVal = $('#crew-val');

    fromEl?.addEventListener('change', () => {
      if (fromEl.value && toEl && (!toEl.value || toEl.value <= fromEl.value)) {
        const d = new Date(`${fromEl.value}T12:00:00Z`);
        d.setUTCDate(d.getUTCDate() + 7);
        toEl.value = d.toISOString().slice(0, 10);
      }
    });

    $('#crew-minus')?.addEventListener('click', () => {
      minCrew = Math.max(2, minCrew - 1);
      if (crewVal) crewVal.textContent = `${minCrew} os.`;
    });
    $('#crew-plus')?.addEventListener('click', () => {
      minCrew = Math.min(10, minCrew + 1);
      if (crewVal) crewVal.textContent = `${minCrew} os.`;
    });

    homeFinder.addEventListener('submit', (e) => {
      e.preventDefault();
      const params = new URLSearchParams();
      if (fromEl?.value) {
        params.set('od', fromEl.value);
        const sIdx = findSeasonIdxByDate(fromEl.value);
        if (sIdx !== null) params.set('termin', String(sIdx));
      }
      if (toEl?.value) params.set('do', toEl.value);
      if (minCrew > 2) params.set('osoby', String(minCrew));
      if (catEl && catEl.value !== 'all') params.set('kat', catEl.value);
      const q = params.toString();
      window.location.href = `./flota.html${q ? `?${q}` : ''}`;
    });
  }

  /* ── 3. Interaktywna scena floty na stronie głównej (index.html) ── */
  const stageEl = $('#home-fleet-stage');
  const thumbsEl = $('#home-fleet-thumbs');
  if (stageEl && thumbsEl && DATA) {
    const top5 = DATA.yachts.filter(y => y.featured);
    let activeId = top5[0].id;

    const renderShowcase = () => {
      const cur = DATA.yachts.find(y => y.id === activeId) || top5[0];
      const minP = Math.min(...cur.prices);
      stageEl.innerHTML = `
        <img src="${cur.images[0]}" width="960" height="540" alt="${cur.name} (${cur.year}) — LIK Czarter Mazury">
        <div class="fleet-stage__bar">
          <div>
            <h3>${cur.name} (${cur.year})</h3>
            <div class="fleet-stage__meta">${cur.length} · ${cur.berthsLabel} koi · żagle ${cur.sailArea} · od ${formatPLN(minP)} / doba</div>
          </div>
          <a class="btn btn--primary btn--sm" href="./jacht/${cur.id}.html">Karta jachtu →</a>
        </div>
      `;

      thumbsEl.innerHTML = top5.map(y => `
        <button type="button" class="thumb-btn" data-feature="${y.id}" aria-current="${y.id === cur.id}">
          <img src="${y.images[0]}" width="240" height="150" loading="lazy" alt="${y.name}">
          <span class="thumb-btn__name">${y.name}</span>
          <span class="thumb-btn__price">od ${Math.min(...y.prices)} zł/doba</span>
        </button>
      `).join('');
    };

    thumbsEl.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-feature]');
      if (!btn) return;
      activeId = btn.dataset.feature;
      renderShowcase();
    });

    renderShowcase();
  }

  /* ── 4. Slider „Oferty specjalne 2026” w prawej kolumnie (index.html) ── */
  const offersWidget = $('#offers-widget');
  if (offersWidget && DATA?.offers2026?.length) {
    let oIdx = 0;
    const offers = DATA.offers2026;
    const renderOffer = () => {
      const cur = offers[oIdx];
      offersWidget.innerHTML = `
        <div class="offer-slide">
          <div class="offer-slide__media">
            <img src="${cur.image}" width="640" height="400" loading="lazy" alt="${cur.title}">
            <span class="offer-slide__badge">${cur.badge}</span>
          </div>
          <div>
            <h3>${cur.title}</h3>
            <p style="font-weight:700;color:var(--marine);margin-bottom:4px">${cur.subtitle}</p>
            <p>${cur.detail}</p>
          </div>
          <div class="offer-nav">
            <div class="offer-dots" role="tablist" aria-label="Oferty 2026">
              ${offers.map((_, i) => `<button type="button" data-offer-dot="${i}" aria-current="${i === oIdx}" aria-label="Oferta ${i + 1}"></button>`).join('')}
            </div>
            <div class="offer-arrows">
              <button type="button" class="offer-arrow-btn" id="offer-prev" aria-label="Poprzednia oferta">‹</button>
              <button type="button" class="offer-arrow-btn" id="offer-next" aria-label="Następna oferta">›</button>
            </div>
          </div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:4px">
            <a class="btn btn--outline btn--sm" href="./jacht/${cur.yachtId}.html">${cur.ctaLabel}</a>
            <a class="btn btn--marine btn--sm" href="./oferty.html">Wszystkie oferty</a>
          </div>
        </div>
      `;
    };
    offersWidget.addEventListener('click', (e) => {
      const dot = e.target.closest('[data-offer-dot]');
      if (dot) { oIdx = Number(dot.dataset.offerDot); renderOffer(); return; }
      if (e.target.closest('#offer-prev')) { oIdx = (oIdx - 1 + offers.length) % offers.length; renderOffer(); return; }
      if (e.target.closest('#offer-next')) { oIdx = (oIdx + 1) % offers.length; renderOffer(); }
    });
    renderOffer();
  }

  /* ── 5. Live widżet pogody żeglarskiej — Giżycko / Jezioro Kisajno ── */
  const weatherWidget = $('#weather-widget');
  if (weatherWidget) {
    const windDirLabel = (deg) => {
      const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
      return dirs[Math.round(((deg % 360) / 45)) % 8];
    };
    const toBeaufort = (ms) => {
      if (ms < 0.3) return 0; if (ms < 1.6) return 1; if (ms < 3.4) return 2;
      if (ms < 5.5) return 3; if (ms < 8.0) return 4; if (ms < 10.8) return 5;
      if (ms < 13.9) return 6; if (ms < 17.2) return 7; if (ms < 20.8) return 8;
      return 9;
    };
    const paintWeather = (w) => {
      const bft = toBeaufort(w.wind);
      weatherWidget.innerHTML = `
        <div class="weather-box">
          <div class="weather-stats">
            <strong style="font-size:15px">Giżycko · Kisajno</strong>
            <span>Temperatura: <strong>${w.temp} °C</strong></span>
            <span>Ciśnienie: <strong>${w.press} hPa</strong></span>
            <span>Zachmurzenie: <strong>${w.clouds}%</strong> · ${w.dir}</span>
          </div>
          <div class="wind-dial" aria-label="Prędkość wiatru ${w.wind} m/s, ${bft} stopni Beauforta">
            <strong>${w.wind.toFixed(1)} m/s</strong>
            <span>${bft} °B (${w.dir})</span>
          </div>
        </div>
        <p style="margin:8px 0 0;font-size:12px;color:var(--ink-muted)">
          ${w.live ? 'Dane bieżące Open-Meteo dla okolic Giżycka i Pięknej Góry.' : 'Odczyt orientacyjny dla rejonu Pięknej Góry / Kisajna.'}
        </p>
      `;
    };

    paintWeather({ temp: '—', press: '—', clouds: '—', wind: 3.5, dir: 'W', live: false });

    const ac = new AbortController();
    const tId = setTimeout(() => ac.abort(), 3800);
    fetch('https://api.open-meteo.com/v1/forecast?latitude=54.038&longitude=21.764&current=temperature_2m,wind_speed_10m,wind_direction_10m,surface_pressure,cloud_cover&wind_speed_unit=ms', { signal: ac.signal })
      .then(r => (r.ok ? r.json() : null))
      .then(json => {
        clearTimeout(tId);
        const c = json?.current;
        if (!c) return;
        paintWeather({
          temp: Math.round(c.temperature_2m),
          press: Math.round(c.surface_pressure),
          clouds: Math.round(c.cloud_cover),
          wind: Number(c.wind_speed_10m) || 0,
          dir: windDirLabel(Number(c.wind_direction_10m) || 0),
          live: true
        });
      })
      .catch(() => { clearTimeout(tId); });
  }

  /* ── 6. Wspólny Kalendarz Turnusów 2026 (index.html, cennik.html, jacht/*.html) ── */
  const calRoots = $$('[data-calendar-root]');
  if (calRoots.length && DATA?.weeks2026) {
    const months = [
      { id: 5, label: 'Maj' },
      { id: 6, label: 'Czerwiec' },
      { id: 7, label: 'Lipiec' },
      { id: 8, label: 'Sierpień' },
      { id: 9, label: 'Wrzesień' }
    ];

    calRoots.forEach(root => {
      const fixedYachtId = root.dataset.fixedYacht || '';
      const prefix = root.dataset.prefix || './';
      let selectedYachtId = fixedYachtId || DATA.yachts[0].id;
      let activeMonth = 7; // Szczyt lata domyślnie dobrze widoczny

      const yachtSelect = root.querySelector('[data-cal-yacht]');
      const monthTabs = root.querySelector('[data-cal-months]');
      const weeksGrid = root.querySelector('[data-cal-grid]');

      if (yachtSelect) {
        yachtSelect.innerHTML = DATA.yachts.map(y =>
          `<option value="${y.id}">${y.name} (${y.berthsLabel} koi · od ${Math.min(...y.prices)} zł)</option>`
        ).join('');
        yachtSelect.addEventListener('change', () => {
          selectedYachtId = yachtSelect.value;
          renderCal();
        });
      }

      const renderCal = () => {
        const y = DATA.yachts.find(item => item.id === selectedYachtId) || DATA.yachts[0];
        if (monthTabs) {
          monthTabs.innerHTML = months.map(m =>
            `<button type="button" class="month-tab" data-cal-month="${m.id}" aria-pressed="${m.id === activeMonth}">${m.label}</button>`
          ).join('');
        }
        if (weeksGrid) {
          const weeks = DATA.weeks2026.filter(w => w.month === activeMonth);
          weeksGrid.innerHTML = weeks.map(w => {
            const q = calcCharterQuote(y, w.seasonIdx, w.days, 0, false);
            const params = new URLSearchParams({
              jacht: y.id,
              od: w.start,
              do: w.end,
              termin: String(w.seasonIdx),
              dni: String(w.days),
              wycena: String(q.total)
            });
            return `
              <a class="week-card" href="${prefix}kontakt.html?${params.toString()}">
                <div class="week-card__top">
                  <span class="week-card__dates">${w.label}</span>
                  ${w.tag ? `<span class="week-card__tag">${w.tag}</span>` : `<span class="week-card__tag">${w.days} dób</span>`}
                </div>
                <div class="week-card__meta">
                  ${y.name} · ${q.baseDay} zł/doba${q.surchargePct ? ` (+${q.surchargePct}%)` : ''} + 100 zł sprzątanie
                </div>
                <div class="week-card__bottom">
                  <span class="week-card__total tabular">${formatPLN(q.total)}</span>
                  <span style="font-size:12.5px;font-weight:700;color:var(--marine)">Rezerwuj turnus →</span>
                </div>
              </a>
            `;
          }).join('');
        }
      };

      monthTabs?.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-cal-month]');
        if (!btn) return;
        activeMonth = Number(btn.dataset.calMonth);
        renderCal();
      });

      renderCal();
    });
  }

  /* ── 7. Strona pełnej floty (flota.html) z filtrami URL i sortowaniem ── */
  const fleetPageGrid = $('#fleet-page-grid');
  if (fleetPageGrid && DATA) {
    const urlParams = new URLSearchParams(window.location.search);
    const fState = {
      fromDate: urlParams.get('od') || '',
      toDate: urlParams.get('do') || '',
      seasonIdx: urlParams.has('termin') ? Number(urlParams.get('termin')) : null,
      minCrew: Math.min(10, Math.max(2, Number(urlParams.get('osoby')) || 2)),
      category: urlParams.get('kat') || 'all',
      sort: urlParams.get('sort') || 'default'
    };
    if (fState.seasonIdx === null && fState.fromDate) {
      fState.seasonIdx = findSeasonIdxByDate(fState.fromDate);
    }

    const seasonSel = $('#fleet-season');
    const crewVal = $('#fleet-crew-val');
    const sortSel = $('#fleet-sort');
    const statusEl = $('#fleet-status');

    if (seasonSel) {
      seasonSel.innerHTML = `<option value="any">Dowolny termin 2026 (ceny „od”)</option>` +
        DATA.seasons2026.map((s, i) => `<option value="${i}">${s.full}</option>`).join('');
      if (fState.seasonIdx !== null && !Number.isNaN(fState.seasonIdx)) {
        seasonSel.value = String(fState.seasonIdx);
      }
    }
    if (sortSel) sortSel.value = fState.sort;

    const syncControls = () => {
      if (crewVal) crewVal.textContent = `${fState.minCrew} os.`;
      $$('.filter-tab').forEach(b => {
        b.setAttribute('aria-pressed', String(b.dataset.filter === fState.category));
      });
    };

    const parseLengthNum = (str) => parseFloat(str.replace(',', '.')) || 0;

    const renderFleetPage = () => {
      let list = DATA.yachts.filter(y => {
        if (y.maxCrew < fState.minCrew) return false;
        if (fState.category === 'under7') return y.category === 'under7';
        if (fState.category === 'mid') return y.category === 'mid';
        if (fState.category === 'over82') return y.category === 'over82';
        if (fState.category === 'heating') return y.heating;
        if (fState.category === 'cabins3') return y.cabins >= 3;
        return true;
      });

      const getPrice = (y) => (fState.seasonIdx !== null ? y.prices[fState.seasonIdx] : Math.min(...y.prices));
      if (fState.sort === 'price-asc') list = [...list].sort((a, b) => getPrice(a) - getPrice(b));
      else if (fState.sort === 'price-desc') list = [...list].sort((a, b) => getPrice(b) - getPrice(a));
      else if (fState.sort === 'length-desc') list = [...list].sort((a, b) => parseLengthNum(b.length) - parseLengthNum(a.length));
      else if (fState.sort === 'crew-desc') list = [...list].sort((a, b) => b.maxCrew - a.maxCrew);

      if (statusEl) {
        const termTxt = fState.seasonIdx !== null ? ` · termin ${DATA.seasons2026[fState.seasonIdx].label}` : ' · najniższe stawki sezonu 2026';
        statusEl.textContent = `Pokazano ${list.length} z ${DATA.yachts.length} jachtów (min. ${fState.minCrew} os.)${termTxt}.`;
      }

      if (!list.length) {
        fleetPageGrid.innerHTML = `
          <div class="card" style="grid-column:1/-1;text-align:center">
            <p style="margin:0 0 14px"><strong>Brak jachtu dla tych filtrów.</strong></p>
            <button type="button" class="btn btn--outline btn--sm" id="reset-filters-btn">Pokaż wszystkie 9 jachtów</button>
          </div>`;
        $('#reset-filters-btn')?.addEventListener('click', () => {
          fState.minCrew = 2; fState.category = 'all'; fState.seasonIdx = null; fState.sort = 'default';
          if (seasonSel) seasonSel.value = 'any';
          if (sortSel) sortSel.value = 'default';
          syncControls(); renderFleetPage();
        });
        return;
      }

      fleetPageGrid.innerHTML = list.map(y => {
        const price = getPrice(y);
        const prefix = fState.seasonIdx !== null ? '' : 'od ';
        const tags = [
          y.heating ? 'Ogrzewanie Webasto' : null,
          y.thruster ? 'Ster strumieniowy' : null,
          y.cabins >= 3 ? '3 zamykane kabiny' : null,
          y.deposit === 500 ? 'Kaucja 500 zł' : null
        ].filter(Boolean);
        const altImg = y.images[1]
          ? `<img class="yacht-card__img-alt" src="${y.images[1]}" width="640" height="400" loading="lazy" alt="${y.name} — wnętrze / mesa">`
          : '';
        const p = new URLSearchParams({ jacht: y.id });
        if (fState.fromDate) p.set('od', fState.fromDate);
        if (fState.toDate) p.set('do', fState.toDate);
        if (fState.seasonIdx !== null) p.set('termin', String(fState.seasonIdx));

        return `
          <article class="yacht-card">
            <a class="yacht-card__media" href="./jacht/${y.id}.html" aria-label="Zobacz kartę jachtu ${y.name}">
              <img src="${y.images[0]}" width="640" height="400" loading="lazy" alt="${y.name} — czarter jachtu Mazury LIK Czarter">
              ${altImg}
              <span class="yacht-card__badge">${y.badge}</span>
            </a>
            <div class="yacht-card__body">
              <div class="yacht-card__meta-top">
                <span>${y.categoryLabel}</span>
                <span>Rocznik ${y.year}</span>
              </div>
              <h2 class="yacht-card__title"><a href="./jacht/${y.id}.html">${y.name}</a></h2>
              <div class="yacht-specs">
                <div><span>Długość</span><strong>${y.length.split(' ')[0]} m</strong></div>
                <div><span>Koje</span><strong>${y.berthsLabel}</strong></div>
                <div><span>Żagle</span><strong>${y.sailArea}</strong></div>
              </div>
              <p class="yacht-card__desc">${y.shortDesc}</p>
              ${tags.length ? `<div class="yacht-tags">${tags.map(t => `<span class="tag">${t}</span>`).join('')}</div>` : ''}
              <div class="yacht-card__foot">
                <div class="yacht-card__price-line">
                  <span class="yacht-card__price tabular">${prefix}${formatPLN(price)} <small>/ doba</small></span>
                  <span style="font-size:12px;color:var(--ink-muted)">Kaucja ${formatPLN(y.deposit)}</span>
                </div>
                <div class="yacht-card__actions">
                  <a class="btn btn--outline btn--sm" href="./jacht/${y.id}.html">Karta jachtu</a>
                  <a class="btn btn--primary btn--sm" href="./kontakt.html?${p.toString()}">Rezerwuj</a>
                </div>
              </div>
            </div>
          </article>
        `;
      }).join('');
    };

    seasonSel?.addEventListener('change', () => {
      fState.seasonIdx = seasonSel.value === 'any' ? null : Number(seasonSel.value);
      renderFleetPage();
    });
    sortSel?.addEventListener('change', () => {
      fState.sort = sortSel.value;
      renderFleetPage();
    });
    $('#fleet-crew-minus')?.addEventListener('click', () => {
      fState.minCrew = Math.max(2, fState.minCrew - 1);
      syncControls(); renderFleetPage();
    });
    $('#fleet-crew-plus')?.addEventListener('click', () => {
      fState.minCrew = Math.min(10, fState.minCrew + 1);
      syncControls(); renderFleetPage();
    });
    $$('.filter-tab').forEach(btn => {
      btn.addEventListener('click', () => {
        fState.category = btn.dataset.filter;
        syncControls(); renderFleetPage();
      });
    });

    syncControls();
    renderFleetPage();
  }

  /* ── 8. Karta pojedynczego jachtu (jacht/*.html): galeria + lightbox + kalkulator ── */
  const yachtDetailRoot = $('[data-yacht-page]');
  if (yachtDetailRoot && DATA) {
    const yachtId = yachtDetailRoot.dataset.yachtPage;
    const yacht = DATA.yachts.find(y => y.id === yachtId);

    const mainImg = $('#detail-main-img');
    const lightbox = $('#photo-lightbox');
    const lightboxImg = $('#lightbox-img');
    $$('[data-thumb-src]').forEach(btn => {
      btn.addEventListener('click', () => {
        if (mainImg) mainImg.src = btn.dataset.thumbSrc;
        $$('[data-thumb-src]').forEach(b => b.classList.toggle('is-active', b === btn));
      });
    });
    $('#open-lightbox-btn')?.addEventListener('click', () => {
      if (lightbox && lightboxImg && mainImg) {
        lightboxImg.src = mainImg.src;
        lightboxImg.alt = mainImg.alt;
        lightbox.showModal();
      }
    });
    if (lightbox && !('closedBy' in HTMLDialogElement.prototype)) {
      const outside = (e) => {
        const r = lightbox.getBoundingClientRect();
        return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
      };
      let down = false;
      lightbox.addEventListener('pointerdown', (e) => { down = outside(e); });
      lightbox.addEventListener('pointerup', (e) => { if (down && outside(e)) lightbox.close(); });
    }

    if (yacht) {
      const seasonSel = $('#yd-season');
      const daysSel = $('#yd-days');
      const wcCb = $('#yd-wc');
      const discCbs = $$('[data-yd-discount]');
      const outPrice = $('#yd-total');
      const outRows = $('#yd-rows');
      const reserveBtn = $('#yd-reserve-link');

      const updateDetailCalc = () => {
        const sIdx = Number(seasonSel?.value ?? 5);
        const days = Number(daysSel?.value ?? 7);
        let discPct = 0;
        discCbs.forEach(cb => { if (cb.checked) discPct += Number(cb.dataset.ydDiscount || 0); });
        const q = calcCharterQuote(yacht, sIdx, days, discPct, Boolean(wcCb?.checked));

        if (outPrice) outPrice.textContent = formatPLN(q.total);
        if (outRows) {
          outRows.innerHTML = `
            <li><span>Czarter bazowy (${days} × ${q.baseDay} zł)</span><strong>${formatPLN(q.rawCharter)}</strong></li>
            ${q.surchargePct ? `<li><span>Dopłata krótki czarter (+${q.surchargePct}%)</span><strong>+${formatPLN(q.rawCharter * q.surchargePct / 100)}</strong></li>` : ''}
            ${q.discPct ? `<li><span>Twój rabat (−${q.discPct}%)</span><strong>−${formatPLN(q.discountAmount)}</strong></li>` : ''}
            <li><span>Sprzątanie obowiązkowe</span><strong>${formatPLN(q.cleaning)}</strong></li>
            ${yacht.id === 'antila-30' ? `<li><span>WC elektryczne stacjonarne</span><strong>w cenie</strong></li>` : (q.wcFee ? `<li><span>Toaleta chemiczna</span><strong>${formatPLN(q.wcFee)}</strong></li>` : '')}
            <li><span>Zadatek 30% przy rezerwacji</span><strong>${formatPLN(q.deposit30)}</strong></li>
            <li><span>Płatne przy odbiorze</span><strong>${formatPLN(q.atPickup)}</strong></li>
            <li><span>Kaucja zwrotna</span><strong>${formatPLN(yacht.deposit)}</strong></li>
          `;
        }
        if (reserveBtn) {
          const p = new URLSearchParams({
            jacht: yacht.id, termin: String(sIdx), dni: String(days),
            rabat: String(q.discPct), wycena: String(q.total)
          });
          reserveBtn.href = `../kontakt.html?${p.toString()}`;
        }
      };

      seasonSel?.addEventListener('change', updateDetailCalc);
      daysSel?.addEventListener('change', () => {
        const l14 = $('[data-yd-id="long14"]');
        if (l14 && Number(daysSel.value) >= 14) l14.checked = true;
        updateDetailCalc();
      });
      wcCb?.addEventListener('change', updateDetailCalc);
      discCbs.forEach(cb => cb.addEventListener('change', () => {
        if (cb.dataset.ydId === 'long14' && cb.checked && daysSel && Number(daysSel.value) < 14) {
          daysSel.value = '14';
        }
        updateDetailCalc();
      }));
      updateDetailCalc();
    }
  }

  /* ── 9. Cennik 2026 + pełny kalkulator (cennik.html) ── */
  const cennikRoot = $('#cennik-app');
  if (cennikRoot && DATA) {
    const cState = {
      yachtId: DATA.yachts[0].id,
      seasonIdx: 5,
      days: 7,
      chemToilet: false,
      discounts: new Set()
    };

    const ySel = $('#calc-yacht');
    const sSel = $('#calc-season');
    const dSel = $('#calc-days');
    const wcCb = $('#calc-wc');
    const discWrap = $('#calc-discounts');
    const discBadge = $('#calc-discount-badge');
    const summaryEl = $('#calc-summary');
    const tHead = $('#price-table-head');
    const tBody = $('#price-table-body');

    if (ySel) ySel.innerHTML = DATA.yachts.map(y => `<option value="${y.id}">${y.name} (${y.berthsLabel} koi)</option>`).join('');
    if (sSel) {
      sSel.innerHTML = DATA.seasons2026.map((s, i) => `<option value="${i}">${s.full}</option>`).join('');
      sSel.value = '5';
    }
    if (discWrap) {
      discWrap.innerHTML = DATA.discounts.map(d => `
        <label class="discount-check">
          <input type="checkbox" data-discount="${d.id}">
          <span><strong>${d.label} (−${d.percent}%)</strong><small>${d.detail}</small></span>
        </label>
      `).join('');
    }

    const getDisc = () => {
      let sum = 0;
      DATA.discounts.forEach(d => { if (cState.discounts.has(d.id)) sum += d.percent; });
      return Math.min(15, sum);
    };

    const renderTable = () => {
      if (!tHead || !tBody) return;
      tHead.innerHTML = `<tr><th>Jacht (sezon 2026 · zł/doba)</th>${DATA.seasons2026.map((s, i) => `<th class="${i === cState.seasonIdx ? 'is-col-active' : ''}">${s.label}</th>`).join('')}</tr>`;
      tBody.innerHTML = DATA.yachts.map(y => `
        <tr>
          <td><a href="./jacht/${y.id}.html">${y.name} <span style="font-weight:500;color:var(--ink-muted);font-size:12px">(${y.berthsLabel} koi)</span></a></td>
          ${y.prices.map((p, i) => `<td class="${i === cState.seasonIdx ? 'is-col-active' : ''}">${p} zł</td>`).join('')}
        </tr>
      `).join('');
    };

    const renderCalc = () => {
      const y = DATA.yachts.find(item => item.id === cState.yachtId) || DATA.yachts[0];
      const season = DATA.seasons2026[cState.seasonIdx];
      const disc = getDisc();
      if (discBadge) discBadge.textContent = `Aktywny rabat: ${disc}% (maks. 15%)`;
      const q = calcCharterQuote(y, cState.seasonIdx, cState.days, disc, cState.chemToilet);
      const params = new URLSearchParams({
        jacht: y.id, termin: String(cState.seasonIdx), dni: String(cState.days),
        rabat: String(q.discPct), wycena: String(q.total)
      });

      if (summaryEl) {
        summaryEl.innerHTML = `
          <div style="display:flex;justify-content:space-between;align-items:center;gap:10px">
            <span class="calc-summary__label"><svg viewBox="0 0 100 100" aria-hidden="true"><use href="#icon-helm"/></svg>Wycena · ${y.name}</span>
            <span style="font-size:12px;font-weight:700;color:var(--ink-muted)">Sezon 2026</span>
          </div>
          <div class="calc-summary__total tabular">${formatPLN(q.total)}</div>
          <div style="font-size:13.5px;color:var(--ink-secondary)">${season.full} · ${cState.days} dób (${q.baseDay} zł/doba)</div>
          <ul class="calc-rows">
            <li><span>Czarter bazowy (${cState.days} × ${q.baseDay} zł)</span><strong>${formatPLN(q.rawCharter)}</strong></li>
            ${q.surchargePct ? `<li><span>Dopłata za krótki czarter (+${q.surchargePct}%)</span><strong>+${formatPLN(q.rawCharter * q.surchargePct / 100)}</strong></li>` : ''}
            ${q.discPct ? `<li><span>Rabaty łączne (−${q.discPct}%)</span><strong>−${formatPLN(q.discountAmount)}</strong></li>` : ''}
            <li><span>Sprzątanie obowiązkowe</span><strong>${formatPLN(q.cleaning)}</strong></li>
            ${y.id === 'antila-30' ? `<li><span>WC elektryczne stacjonarne</span><strong>w cenie</strong></li>` : (q.wcFee ? `<li><span>Toaleta chemiczna</span><strong>${formatPLN(q.wcFee)}</strong></li>` : '')}
            <li><span>Zadatek 30% (przy rezerwacji)</span><strong>${formatPLN(q.deposit30)}</strong></li>
            <li><span>Płatne przy odbiorze w porcie</span><strong>${formatPLN(q.atPickup)}</strong></li>
            <li><span>Kaucja zwrotna</span><strong>${formatPLN(y.deposit)}</strong></li>
          </ul>
          <a class="btn btn--primary" style="width:100%" href="./kontakt.html?${params.toString()}">Przenieś wycenę do rezerwacji</a>
        `;
      }
    };

    ySel?.addEventListener('change', () => { cState.yachtId = ySel.value; renderCalc(); });
    sSel?.addEventListener('change', () => { cState.seasonIdx = Number(sSel.value); renderTable(); renderCalc(); });
    dSel?.addEventListener('change', () => {
      cState.days = Number(dSel.value);
      if (cState.days >= 14) {
        cState.discounts.add('long14');
        const cb = discWrap?.querySelector('[data-discount="long14"]');
        if (cb) cb.checked = true;
      }
      renderCalc();
    });
    wcCb?.addEventListener('change', () => { cState.chemToilet = wcCb.checked; renderCalc(); });
    discWrap?.addEventListener('change', (e) => {
      const inp = e.target;
      if (!(inp instanceof HTMLInputElement)) return;
      const id = inp.dataset.discount;
      if (inp.checked) cState.discounts.add(id);
      else cState.discounts.delete(id);
      if (id === 'long14' && inp.checked && cState.days < 14) {
        cState.days = 14;
        if (dSel) dSel.value = '14';
      }
      renderCalc();
    });

    renderTable();
    renderCalc();
  }

  /* ── 10. Planer tras (port-i-trasy.html) ── */
  const routeTabsEl = $('#route-tabs');
  const routePanelEl = $('#route-panel');
  if (routeTabsEl && routePanelEl && DATA) {
    let activeRoute = DATA.routes[0].id;
    const renderRoutes = () => {
      routeTabsEl.innerHTML = DATA.routes.map(r => `
        <button type="button" class="route-chip" data-route="${r.id}" aria-pressed="${r.id === activeRoute}">${r.title}</button>
      `).join('');
      const cur = DATA.routes.find(r => r.id === activeRoute) || DATA.routes[0];
      routePanelEl.innerHTML = `
        <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:flex-start;gap:12px">
          <div>
            <h3 style="margin:0;font-size:22px;font-weight:700">${cur.title}</h3>
            <p style="margin:6px 0 0;color:var(--ink-secondary);max-width:66ch">${cur.summary}</p>
          </div>
          <span class="tag" style="font-size:12.5px;padding:6px 12px">${cur.duration} · ${cur.distance}</span>
        </div>
        <div class="route-stops">
          ${cur.stops.map(s => `
            <div class="stop-card">
              <span class="stop-card__day">${s.day}</span>
              <h3>${s.place}</h3>
              <p>${s.tip}</p>
            </div>
          `).join('')}
        </div>
      `;
    };
    routeTabsEl.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-route]');
      if (!btn) return;
      activeRoute = btn.dataset.route;
      renderRoutes();
    });
    renderRoutes();
  }

  /* ── 11. Formularz rezerwacji z pełnym pre-fill URL (kontakt.html) ── */
  const bookingForm = $('#booking-form');
  const formFeedback = $('#form-feedback');
  if (bookingForm && DATA) {
    const yachtSel = $('#form-yacht');
    const fromEl = $('#form-from');
    const toEl = $('#form-to');
    const msgEl = $('#form-message');

    if (yachtSel) {
      yachtSel.innerHTML = `<option value="">— Wybierz jacht z floty —</option>` +
        DATA.yachts.map(y => `<option value="${y.id}">${y.name} (${y.berthsLabel} koi · od ${Math.min(...y.prices)} zł/doba)</option>`).join('');
    }

    const q = new URLSearchParams(window.location.search);
    const qYacht = q.get('jacht');
    const qOd = q.get('od');
    const qDo = q.get('do');
    const qTermin = q.get('termin');
    const qDni = q.get('dni');
    const qRabat = q.get('rabat');
    const qWycena = q.get('wycena');

    if (qYacht && yachtSel) {
      const found = DATA.yachts.find(y => y.id === qYacht || y.name === qYacht);
      if (found) yachtSel.value = found.id;
    }
    if (qOd && fromEl) fromEl.value = qOd;
    if (qDo && toEl) toEl.value = qDo;

    if ((qOd || qTermin || qDni || qWycena) && msgEl) {
      const parts = [];
      if (qOd && qDo) parts.push(`Termin: ${qOd} – ${qDo}`);
      else if (qTermin !== null && DATA.seasons2026[Number(qTermin)]) parts.push(`Okres: ${DATA.seasons2026[Number(qTermin)].full}`);
      if (qDni) parts.push(`Długość: ${qDni} dób`);
      if (qRabat && Number(qRabat) > 0) parts.push(`Rabat: −${qRabat}%`);
      if (qWycena) parts.push(`Wycena z kalkulatora: ${formatPLN(Number(qWycena))}`);
      if (parts.length) msgEl.value = `Proszę o potwierdzenie dostępności.\n${parts.join(' · ')}.`;
    }

    bookingForm.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!bookingForm.reportValidity()) return;

      const name = $('#form-name').value.trim();
      const phone = $('#form-phone').value.trim();
      const email = $('#form-email').value.trim();
      const yObj = DATA.yachts.find(y => y.id === yachtSel?.value);
      const yachtName = yObj ? yObj.name : 'Do ustalenia';
      const from = fromEl?.value || 'do ustalenia';
      const to = toEl?.value || 'do ustalenia';
      const msg = msgEl.value.trim();

      const subject = encodeURIComponent(`Zapytanie o czarter: ${yachtName} (${from} – ${to})`);
      const body = encodeURIComponent(
        `Dzień dobry,\n\nProszę o sprawdzenie dostępności jachtu:\n- Jacht: ${yachtName}\n- Termin: ${from} – ${to}\n- Imię i nazwisko: ${name}\n- Telefon: ${phone}\n- E-mail: ${email}\n\nWiadomość:\n${msg || 'Brak dodatkowych uwag.'}\n`
      );
      const mailtoHref = `mailto:${DATA.company.email}?subject=${subject}&body=${body}`;

      if (formFeedback) {
        formFeedback.innerHTML = `
          <strong>Zapytanie o rezerwację gotowe do wysłania:</strong><br>
          Jacht: <strong>${yachtName}</strong> · Termin: <strong>${from} – ${to}</strong> · Kontakt: ${name} (${phone}).
          <div style="margin-top:12px;display:flex;flex-wrap:wrap;gap:10px">
            <a class="btn btn--navy btn--sm" href="${mailtoHref}">Wyślij e-mail do biuro@lik-czarter.pl</a>
            <a class="btn btn--outline btn--sm" href="tel:${DATA.company.phoneRaw}">Zadzwoń: ${DATA.company.phone}</a>
          </div>
        `;
        formFeedback.classList.add('is-visible');
      }
    });
  }
})();
