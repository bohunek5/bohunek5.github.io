/* ==========================================================================
   LIK CZARTER — Logika interaktywna (Flota, Kalkulator 2026, Trasy, Dialog, SEO)
   Zero zewnętrznych bibliotek, natywny <dialog>, color-scheme sync.
   ========================================================================== */
(() => {
  'use strict';

  const DATA = window.LIK_DATA;
  if (!DATA) return;

  const state = {
    seasonIdx: 5,       // domyślnie szczyt sezonu 11.07–22.08 (lub "all" dla najniższej ceny)
    useSeasonPrice: false,
    minCrew: 2,
    category: 'all',    // all | under7 | mid | over82 | heating | cabins3
    featuredId: DATA.yachts[0].id,
    discounts: new Set(),
    calcYachtId: DATA.yachts[0].id,
    calcSeasonIdx: 5,
    calcDays: 7,
    calcChemToilet: false,
    routeId: DATA.routes[0].id
  };

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  const formatPLN = (num) => `${Math.round(num).toLocaleString('pl-PL')} zł`;

  /* ── 1. Przełącznik trybu Jasny / Ciemny (Modern Web Guidance color-scheme) ── */
  const themeBtn = $('#theme-toggle');
  const metaScheme = $('meta[name="color-scheme"]');

  function getRenderedTheme() {
    const stored = document.documentElement.getAttribute('data-theme');
    if (stored === 'light' || stored === 'dark') return stored;
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }

  function applyTheme(theme, persist = false) {
    document.documentElement.setAttribute('data-theme', theme);
    if (metaScheme) metaScheme.content = theme;
    if (themeBtn) {
      themeBtn.textContent = theme === 'dark' ? 'Tryb jasny' : 'Tryb ciemny';
      themeBtn.setAttribute('aria-label', theme === 'dark' ? 'Przełącz na tryb jasny' : 'Przełącz na tryb ciemny');
    }
    if (persist) {
      try { localStorage.setItem('lik-color-scheme', theme); } catch { /* ignore */ }
    }
  }

  applyTheme(getRenderedTheme(), false);
  if (themeBtn) {
    themeBtn.addEventListener('click', () => {
      applyTheme(getRenderedTheme() === 'dark' ? 'light' : 'dark', true);
    });
  }

  /* ── 2. Mobilne menu nawigacji ── */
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
  }

  /* ── 3. Wyróżniona prezentacja floty (duże zdjęcie + miniatury) ── */
  function renderFeatured() {
    const featuredList = DATA.yachts.filter(y => y.featured);
    const current = DATA.yachts.find(y => y.id === state.featuredId) || featuredList[0];
    const minPrice = Math.min(...current.prices);

    const stage = $('#featured-stage');
    if (stage) {
      stage.innerHTML = `
        <img src="${current.images[0]}" width="1000" height="563" alt="${current.name} — czarter jachtu Mazury LIK Czarter">
        <div class="featured-stage__overlay">
          <div>
            <h3 class="featured-stage__title">${current.name} (${current.year})</h3>
            <div class="featured-stage__meta">${current.length} · ${current.berthsLabel} koi · żagle ${current.sailArea} · od ${formatPLN(minPrice)} / doba</div>
          </div>
          <button type="button" class="btn btn--primary btn--sm js-open-yacht" data-yacht="${current.id}">Zobacz jacht</button>
        </div>
      `;
    }

    const thumbs = $('#featured-thumbs');
    if (thumbs) {
      thumbs.innerHTML = featuredList.map(y => `
        <button type="button" class="thumb-btn" data-feature="${y.id}" aria-current="${y.id === current.id ? 'true' : 'false'}">
          <img src="${y.images[0]}" width="240" height="150" loading="lazy" alt="${y.name}">
          <span class="thumb-btn__label">${y.name}</span>
          <span class="thumb-btn__price">od ${Math.min(...y.prices)} zł/doba</span>
        </button>
      `).join('');
    }
  }

  /* ── 4. Siatka wszystkich 9 jachtów z żywym filtrowaniem i ceną sezonu ── */
  function getActiveDiscountPercent() {
    let total = 0;
    DATA.discounts.forEach(d => {
      if (state.discounts.has(d.id)) total += d.percent;
    });
    return Math.min(15, total);
  }

  function matchesFilter(y) {
    if (y.maxCrew < state.minCrew) return false;
    if (state.category === 'under7') return y.category === 'under7';
    if (state.category === 'mid') return y.category === 'mid';
    if (state.category === 'over82') return y.category === 'over82';
    if (state.category === 'heating') return y.heating;
    if (state.category === 'cabins3') return y.cabins >= 3;
    return true;
  }

  function renderFleet() {
    const grid = $('#fleet-grid');
    const status = $('#fleet-status');
    if (!grid) return;

    const matched = DATA.yachts.filter(matchesFilter);
    const season = DATA.seasons2026[state.seasonIdx];
    const disc = getActiveDiscountPercent();

    if (status) {
      const seasonInfo = state.useSeasonPrice
        ? ` · ceny dla terminu ${season.label}${disc ? ` (po rabacie -${disc}%)` : ''}`
        : disc ? ` · wybrane rabaty: -${disc}%` : ' · ceny katalogowe sezonu 2026';
      status.textContent = `Pokazano ${matched.length} z ${DATA.yachts.length} jachtów (załoga min. ${state.minCrew} os.)${seasonInfo}.`;
    }

    if (!matched.length) {
      grid.innerHTML = `
        <div class="panel-card" style="grid-column:1/-1;text-align:center">
          <p style="margin:0 0 12px"><strong>Brak jachtu dla tego zestawu filtrów.</strong></p>
          <button type="button" class="btn btn--outline btn--sm" id="reset-fleet-filters">Pokaż całą flotę (9 jachtów)</button>
        </div>`;
      const resetBtn = $('#reset-fleet-filters');
      if (resetBtn) {
        resetBtn.addEventListener('click', () => {
          state.minCrew = 2;
          state.category = 'all';
          state.useSeasonPrice = false;
          syncFinderUI();
          renderFleet();
        });
      }
      return;
    }

    grid.innerHTML = matched.map(y => {
      const baseDay = state.useSeasonPrice ? y.prices[state.seasonIdx] : Math.min(...y.prices);
      const finalDay = Math.round(baseDay * (1 - disc / 100));
      const pricePrefix = state.useSeasonPrice ? '' : 'od ';
      const tags = [
        y.heating ? 'Ogrzewanie Webasto' : null,
        y.thruster ? 'Ster strumieniowy' : null,
        y.cabins >= 3 ? '3 zamykane kabiny' : null,
        y.deposit === 500 ? 'Niska kaucja 500 zł' : null
      ].filter(Boolean);

      return `
        <article class="yacht-card">
          <div class="yacht-card__media">
            <img src="${y.images[0]}" width="640" height="400" loading="lazy" alt="${y.name} — czarter jachtu Mazury Piękna Góra">
            <span class="yacht-card__badge">${y.badge}</span>
            <span class="yacht-card__price-tag">${pricePrefix}${formatPLN(finalDay)} / doba</span>
          </div>
          <div class="yacht-card__body">
            <div class="yacht-card__head">
              <h3 class="yacht-card__title">${y.name}</h3>
              <span class="yacht-card__year">${y.categoryLabel}</span>
            </div>
            <div class="yacht-specs">
              <div><span>Długość</span><strong>${y.length.split(' ')[0]} m</strong></div>
              <div><span>Koje</span><strong>${y.berthsLabel}</strong></div>
              <div><span>Żagle</span><strong>${y.sailArea}</strong></div>
            </div>
            <p class="yacht-card__desc">${y.shortDesc}</p>
            ${tags.length ? `<div class="yacht-tags">${tags.map(t => `<span class="tag">${t}</span>`).join('')}</div>` : ''}
            <div class="yacht-card__actions">
              <button type="button" class="btn btn--outline btn--sm js-open-yacht" data-yacht="${y.id}">Szczegóły</button>
              <button type="button" class="btn btn--primary btn--sm js-pick-yacht" data-yacht="${y.id}">Rezerwuj</button>
            </div>
          </div>
        </article>
      `;
    }).join('');
  }

  /* ── 5. Pasek wyszukiwarki w Hero + filtry ── */
  const finderSeason = $('#finder-season');
  const finderCat = $('#finder-category');
  const crewVal = $('#crew-val');

  function syncFinderUI() {
    if (finderSeason) finderSeason.value = state.useSeasonPrice ? String(state.seasonIdx) : 'any';
    if (finderCat) finderCat.value = state.category;
    if (crewVal) crewVal.textContent = `${state.minCrew} os.`;
    $$('.filter-chips .chip').forEach(btn => {
      btn.setAttribute('aria-pressed', String(btn.dataset.filter === state.category));
    });
  }

  if (finderSeason) {
    finderSeason.innerHTML = `<option value="any">Dowolny termin 2026 (ceny „od”)</option>` +
      DATA.seasons2026.map((s, idx) => `<option value="${idx}">${s.full}</option>`).join('');
  }

  $('#crew-minus')?.addEventListener('click', () => {
    state.minCrew = Math.max(2, state.minCrew - 1);
    syncFinderUI();
    renderFleet();
  });

  $('#crew-plus')?.addEventListener('click', () => {
    state.minCrew = Math.min(10, state.minCrew + 1);
    syncFinderUI();
    renderFleet();
  });

  $('#finder-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const sVal = finderSeason.value;
    if (sVal === 'any') {
      state.useSeasonPrice = false;
    } else {
      state.useSeasonPrice = true;
      state.seasonIdx = Number(sVal);
      state.calcSeasonIdx = Number(sVal);
      const calcSeasonEl = $('#calc-season');
      if (calcSeasonEl) calcSeasonEl.value = String(state.calcSeasonIdx);
      renderPriceTable();
      renderCalculator();
    }
    state.category = finderCat.value;
    syncFinderUI();
    renderFleet();
    $('#flota')?.scrollIntoView({ behavior: 'smooth' });
  });

  $$('.filter-chips .chip').forEach(btn => {
    btn.addEventListener('click', () => {
      state.category = btn.dataset.filter;
      syncFinderUI();
      renderFleet();
    });
  });

  /* ── 6. Interaktywny licznik rabatów do 15% ── */
  function renderDiscounts() {
    const wrap = $('#discount-list');
    const totalEl = $('#discount-total');
    if (wrap && !wrap.children.length) {
      wrap.innerHTML = DATA.discounts.map(d => `
        <label class="discount-check">
          <input type="checkbox" data-discount="${d.id}">
          <span>
            <strong>${d.label} (−${d.percent}%)</strong>
            <small>${d.detail}</small>
          </span>
        </label>
      `).join('');

      wrap.addEventListener('change', (e) => {
        const input = e.target;
        if (!(input instanceof HTMLInputElement)) return;
        const id = input.dataset.discount;
        if (input.checked) state.discounts.add(id);
        else state.discounts.delete(id);
        if (id === 'long14' && input.checked && state.calcDays < 14) {
          state.calcDays = 14;
          const daysEl = $('#calc-days');
          if (daysEl) daysEl.value = '14';
        }
        updateDiscountUI();
      });
    }
    if (totalEl) totalEl.textContent = `${getActiveDiscountPercent()}%`;
  }

  function updateDiscountUI() {
    const totalEl = $('#discount-total');
    if (totalEl) totalEl.textContent = `${getActiveDiscountPercent()}%`;
    renderFleet();
    renderCalculator();
  }

  /* ── 7. Cennik 2026 + Kalkulator Kosztu Czarteru ── */
  function populateCalcSelects() {
    const ySel = $('#calc-yacht');
    const sSel = $('#calc-season');
    const formYacht = $('#form-yacht');
    if (ySel) {
      ySel.innerHTML = DATA.yachts.map(y => `<option value="${y.id}">${y.name} (${y.berthsLabel} koi)</option>`).join('');
      ySel.value = state.calcYachtId;
      ySel.addEventListener('change', () => {
        state.calcYachtId = ySel.value;
        renderCalculator();
      });
    }
    if (sSel) {
      sSel.innerHTML = DATA.seasons2026.map((s, idx) => `<option value="${idx}">${s.full}</option>`).join('');
      sSel.value = String(state.calcSeasonIdx);
      sSel.addEventListener('change', () => {
        state.calcSeasonIdx = Number(sSel.value);
        renderPriceTable();
        renderCalculator();
      });
    }
    if (formYacht) {
      formYacht.innerHTML = `<option value="">— Wybierz jacht z floty —</option>` +
        DATA.yachts.map(y => `<option value="${y.name}">${y.name} (${y.length}, ${y.berthsLabel} koi)</option>`).join('');
    }

    const dSel = $('#calc-days');
    if (dSel) {
      dSel.addEventListener('change', () => {
        state.calcDays = Number(dSel.value);
        // Automatycznie synchronizuj rabat 14+ dni
        const longCheck = $(`input[data-discount="long14"]`);
        if (state.calcDays >= 14) {
          state.discounts.add('long14');
          if (longCheck) longCheck.checked = true;
        } else {
          state.discounts.delete('long14');
          if (longCheck) longCheck.checked = false;
        }
        updateDiscountUI();
      });
    }

    const wcCheck = $('#calc-wc');
    if (wcCheck) {
      wcCheck.addEventListener('change', () => {
        state.calcChemToilet = wcCheck.checked;
        renderCalculator();
      });
    }
  }

  function computeCharterQuote() {
    const yacht = DATA.yachts.find(y => y.id === state.calcYachtId) || DATA.yachts[0];
    const season = DATA.seasons2026[state.calcSeasonIdx];
    const dayRate = yacht.prices[state.calcSeasonIdx];
    const days = state.calcDays;

    // Dopłaty za czarter krótszy niż 7 dni (zweryfikowane z FAQ lik-czarter.pl)
    const shortSurchargePct = days === 4 ? 20 : days === 3 ? 30 : days === 2 ? 40 : 0;
    const baseSubtotal = dayRate * days;
    const surcharge = Math.round(baseSubtotal * (shortSurchargePct / 100));

    // Rabaty (stały klient wymaga min. 7 dni)
    let discPct = 0;
    if (state.discounts.has('early')) discPct += 5;
    if (state.discounts.has('long14') && days >= 14) discPct += 5;
    if (state.discounts.has('loyal') && days >= 7) discPct += 5;
    discPct = Math.min(15, discPct);

    const discountAmount = Math.round((baseSubtotal + surcharge) * (discPct / 100));
    const charterNet = baseSubtotal + surcharge - discountAmount;
    const cleaning = DATA.company.cleaningFee;
    const wcFee = state.calcChemToilet && yacht.id !== 'antila-30' ? DATA.company.chemToiletFee : 0;
    const total = charterNet + cleaning + wcFee;
    const deposit30 = Math.round(charterNet * 0.30);
    const onPickup = total - deposit30;

    return { yacht, season, dayRate, days, shortSurchargePct, surcharge, discPct, discountAmount, charterNet, cleaning, wcFee, total, deposit30, onPickup };
  }

  function renderCalculator() {
    const box = $('#calc-summary');
    if (!box) return;
    const q = computeCharterQuote();
    const wcRow = q.wcFee
      ? `<li><span>Toaleta chemiczna (opcja)</span><strong>${formatPLN(q.wcFee)}</strong></li>`
      : q.yacht.id === 'antila-30'
        ? `<li><span>WC stacjonarne elektryczne</span><strong>w cenie</strong></li>`
        : '';

    box.innerHTML = `
      <svg class="calc-summary__watermark" aria-hidden="true"><use href="#icon-helm"/></svg>
      <span class="calc-summary__label">Dziennik wyceny · ${q.yacht.name}</span>
      <div class="calc-summary__total">${formatPLN(q.total)}</div>
      <div style="font-size:13px;color:var(--ink-secondary)">${q.season.full} · ${q.days} dób (${formatPLN(q.dayRate)}/doba)</div>
      <ul class="calc-rows">
        <li><span>Czarter bazowy (${q.days} × ${formatPLN(q.dayRate)})</span><strong>${formatPLN(q.dayRate * q.days)}</strong></li>
        ${q.surcharge ? `<li><span>Dopłata czarter krótki (+${q.shortSurchargePct}%)</span><strong>+${formatPLN(q.surcharge)}</strong></li>` : ''}
        ${q.discPct ? `<li><span>Rabat łączny (−${q.discPct}%)</span><strong style="color:#0f766e">−${formatPLN(q.discountAmount)}</strong></li>` : ''}
        <li><span>Sprzątanie obowiązkowe</span><strong>${formatPLN(q.cleaning)}</strong></li>
        ${wcRow}
        <li><span>Zadatek 30% (przy rezerwacji)</span><strong>${formatPLN(q.deposit30)}</strong></li>
        <li><span>Płatne przy odbiorze w porcie</span><strong>${formatPLN(q.onPickup)}</strong></li>
        <li><span>Kaucja zwrotna</span><strong>${formatPLN(q.yacht.deposit)}</strong></li>
      </ul>
      <button type="button" class="btn btn--primary" id="btn-apply-quote">Przenieś wycenę do formularza</button>
    `;

    $('#btn-apply-quote')?.addEventListener('click', () => {
      fillBookingForm(q.yacht.name, `${q.season.label} (${q.days} dób)`, `Wycena z kalkulatora: ${q.yacht.name}, termin ${q.season.full}, ${q.days} dób${q.discPct ? `, rabaty -${q.discPct}%` : ''}, szacowana kwota ${formatPLN(q.total)}.`);
    });
  }

  function renderPriceTable() {
    const head = $('#price-table-head');
    const body = $('#price-table-body');
    if (!head || !body) return;

    head.innerHTML = `<tr><th>Jacht (sezon 2026 · zł/doba)</th>${DATA.seasons2026.map((s, idx) =>
      `<th class="${idx === state.calcSeasonIdx ? 'is-col-active' : ''}">${s.label}</th>`
    ).join('')}</tr>`;

    body.innerHTML = DATA.yachts.map(y => `
      <tr>
        <td>
          <button type="button" class="js-open-yacht" data-yacht="${y.id}" style="background:none;border:0;padding:0;font-weight:800;color:var(--navy);cursor:pointer;text-align:left">
            ${y.name} <span style="font-weight:500;font-size:12px;color:var(--ink-muted)">(${y.berthsLabel} koi)</span>
          </button>
        </td>
        ${y.prices.map((p, idx) => `<td class="${idx === state.calcSeasonIdx ? 'is-col-active' : ''}">${p} zł</td>`).join('')}
      </tr>
    `).join('');
  }

  /* ── 8. Planer tras z Yacht Port Piękna Góra ── */
  function renderRoutes() {
    const tabs = $('#route-tabs');
    const panel = $('#route-panel');
    if (!tabs || !panel) return;

    tabs.innerHTML = DATA.routes.map(r => `
      <button type="button" class="chip" data-route="${r.id}" aria-pressed="${r.id === state.routeId ? 'true' : 'false'}">${r.title}</button>
    `).join('');

    const current = DATA.routes.find(r => r.id === state.routeId) || DATA.routes[0];
    panel.innerHTML = `
      <div style="display:flex;flex-wrap:wrap;justify-content:space-between;gap:12px;align-items:baseline">
        <div>
          <h3 style="margin:0;font-size:20px;color:var(--navy)">${current.title}</h3>
          <p style="margin:6px 0 0;color:var(--ink-secondary);max-width:68ch">${current.summary}</p>
        </div>
        <span class="tag" style="font-size:12px;padding:6px 12px">${current.duration} · ${current.distance}</span>
      </div>
      <div class="route-stops">
        ${current.stops.map(s => `
          <div class="stop-card">
            <span class="stop-card__day">${s.day}</span>
            <h3>${s.place}</h3>
            <p>${s.tip}</p>
          </div>
        `).join('')}
      </div>
    `;
  }

  $('#route-tabs')?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-route]');
    if (!btn) return;
    state.routeId = btn.dataset.route;
    renderRoutes();
  });

  /* ── 9. FAQ akordeony (<details>) ── */
  function renderFAQ() {
    const list = $('#faq-list');
    if (!list) return;
    list.innerHTML = DATA.faq.map((item, idx) => `
      <details class="faq-item"${idx === 0 ? ' open' : ''}>
        <summary>${item.q}</summary>
        <div class="faq-item__body">${item.a}</div>
      </details>
    `).join('');
  }

  /* ── 10. Natywny <dialog closedby="any"> ze szczegółami jachtu ── */
  const yachtDialog = $('#yacht-dialog');
  const dialogTitle = $('#yacht-dialog-title');
  const dialogBody = $('#yacht-dialog-body');

  function openYachtModal(yachtId) {
    const y = DATA.yachts.find(item => item.id === yachtId);
    if (!y || !yachtDialog) return;

    dialogTitle.textContent = `${y.name} (${y.year}) — ${y.categoryLabel}`;
    const thumbsHtml = y.images.length > 1
      ? `<div class="dialog-gallery__thumbs">${y.images.map((src, i) => `
          <button type="button" class="${i === 0 ? 'is-active' : ''}" data-gallery-src="${src}" aria-label="Zdjęcie ${i + 1} jachtu ${y.name}">
            <img src="${src}" width="160" height="100" alt="${y.name} widok ${i + 1}">
          </button>`).join('')}</div>`
      : '';

    dialogBody.innerHTML = `
      <div class="dialog-gallery">
        <div class="dialog-gallery__main">
          <img id="dialog-main-img" src="${y.images[0]}" width="800" height="450" alt="${y.name} — LIK Czarter Mazury">
        </div>
        ${thumbsHtml}
      </div>
      <p style="margin:0;color:var(--ink-secondary);max-width:72ch">${y.fullDesc}</p>
      <div class="dialog-specs-grid">
        <div class="dialog-spec"><span>Długość</span><strong>${y.length}</strong></div>
        <div class="dialog-spec"><span>Szerokość</span><strong>${y.width}</strong></div>
        <div class="dialog-spec"><span>Zanurzenie</span><strong>${y.draft}</strong></div>
        <div class="dialog-spec"><span>Wys. kabiny</span><strong>${y.cabinHeight}</strong></div>
        <div class="dialog-spec"><span>Koje / załoga</span><strong>${y.berthsLabel} (maks. ${y.maxCrew})</strong></div>
        <div class="dialog-spec"><span>Żagle</span><strong>${y.sailArea}</strong></div>
        <div class="dialog-spec"><span>Silnik</span><strong>${y.engine}</strong></div>
        <div class="dialog-spec"><span>Kaucja zwrotna</span><strong>${formatPLN(y.deposit)}</strong></div>
      </div>
      <div>
        <h2 style="margin:0 0 10px;font-size:16px;color:var(--navy)">Wyposażenie pokładowe i hotelowe</h2>
        <ul class="equip-list">${y.equipment.map(e => `<li>${e}</li>`).join('')}</ul>
      </div>
      <div>
        <h2 style="margin:0 0 10px;font-size:16px;color:var(--navy)">Ceny za dobę w sezonie 2026 (zmiany załóg w soboty)</h2>
        <div class="table-scroll">
          <table class="price-table" style="min-width:620px">
            <thead><tr>${DATA.seasons2026.map(s => `<th>${s.label}</th>`).join('')}</tr></thead>
            <tbody><tr>${y.prices.map(p => `<td style="position:static;text-align:center">${p} zł</td>`).join('')}</tr></tbody>
          </table>
        </div>
      </div>
      <div style="display:flex;flex-wrap:wrap;justify-content:flex-end;gap:10px;padding-top:4px">
        <form method="dialog"><button type="submit" class="btn btn--outline">Zamknij</button></form>
        <button type="button" class="btn btn--primary" id="dialog-reserve-btn">Zarezerwuj ${y.name}</button>
      </div>
    `;

    $$('[data-gallery-src]', dialogBody).forEach(btn => {
      btn.addEventListener('click', () => {
        const mainImg = $('#dialog-main-img', dialogBody);
        if (mainImg) mainImg.src = btn.dataset.gallerySrc;
        $$('[data-gallery-src]', dialogBody).forEach(b => b.classList.toggle('is-active', b === btn));
      });
    });

    $('#dialog-reserve-btn', dialogBody)?.addEventListener('click', () => {
      yachtDialog.close();
      state.calcYachtId = y.id;
      const calcYachtSel = $('#calc-yacht');
      if (calcYachtSel) calcYachtSel.value = y.id;
      renderCalculator();
      fillBookingForm(y.name, '', `Proszę o potwierdzenie dostępności jachtu ${y.name}.`);
    });

    yachtDialog.showModal();
  }

  // Fallback kliknięcia w tło dla przeglądarek bez closedby (Modern Web Guidance)
  if (yachtDialog && !('closedBy' in HTMLDialogElement.prototype)) {
    const outside = (e) => {
      const r = yachtDialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    let pressedOutside = false;
    yachtDialog.addEventListener('pointerdown', (e) => { pressedOutside = outside(e); });
    yachtDialog.addEventListener('pointerup', (e) => { if (pressedOutside && outside(e)) yachtDialog.close(); });
  }

  /* ── 11. Formularz rezerwacji / zapytania ── */
  function fillBookingForm(yachtName, termHint, noteText) {
    const fy = $('#form-yacht');
    const fm = $('#form-message');
    if (fy && yachtName) fy.value = yachtName;
    if (fm && noteText) fm.value = noteText;
    $('#kontakt')?.scrollIntoView({ behavior: 'smooth' });
    setTimeout(() => { $('#form-name')?.focus(); }, 350);
  }

  const bookingForm = $('#booking-form');
  const formFeedback = $('#form-feedback');
  if (bookingForm && formFeedback) {
    bookingForm.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!bookingForm.reportValidity()) return;

      const name = $('#form-name').value.trim();
      const email = $('#form-email').value.trim();
      const phone = $('#form-phone').value.trim();
      const yacht = $('#form-yacht').value || 'Do ustalenia';
      const from = $('#form-from').value || 'do ustalenia';
      const to = $('#form-to').value || 'do ustalenia';
      const msg = $('#form-message').value.trim();

      const subject = encodeURIComponent(`Zapytanie o czarter: ${yacht} (${from} – ${to})`);
      const body = encodeURIComponent(
        `Dzień dobry,\n\nProszę o sprawdzenie dostępności jachtu:\n- Jacht: ${yacht}\n- Termin: ${from} – ${to}\n- Imię i nazwisko: ${name}\n- Telefon: ${phone}\n- E-mail: ${email}\n\nWiadomość:\n${msg || 'Brak dodatkowych uwag.'}\n`
      );
      const mailtoHref = `mailto:${DATA.company.email}?subject=${subject}&body=${body}`;

      formFeedback.innerHTML = `
        <strong>Zapytanie o rezerwację gotowe do wysłania:</strong><br>
        Jacht: <strong>${yacht}</strong> · Termin: <strong>${from} – ${to}</strong> · Kontakt: ${name} (${phone}).<br>
        <div style="margin-top:10px;display:flex;flex-wrap:wrap;gap:10px">
          <a class="btn btn--navy btn--sm" href="${mailtoHref}">Wyślij przez program pocztowy</a>
          <a class="btn btn--outline btn--sm" href="tel:${DATA.company.phoneRaw}">Zadzwoń: ${DATA.company.phone}</a>
        </div>
      `;
      formFeedback.classList.add('is-visible');
    });
  }

  /* ── 12. Globalne delegowanie kliknięć (miniatury, szczegóły, rezerwacja) ── */
  document.addEventListener('click', (e) => {
    const featureBtn = e.target.closest('[data-feature]');
    if (featureBtn) {
      state.featuredId = featureBtn.dataset.feature;
      renderFeatured();
      return;
    }

    const openBtn = e.target.closest('.js-open-yacht');
    if (openBtn) {
      openYachtModal(openBtn.dataset.yacht);
      return;
    }

    const pickBtn = e.target.closest('.js-pick-yacht');
    if (pickBtn) {
      const y = DATA.yachts.find(item => item.id === pickBtn.dataset.yacht);
      if (y) {
        state.calcYachtId = y.id;
        const calcSel = $('#calc-yacht');
        if (calcSel) calcSel.value = y.id;
        renderCalculator();
        fillBookingForm(y.name, '', `Proszę o informację o dostępności jachtu ${y.name}.`);
      }
    }
  });

  /* ── 13. Animacja 4 kroków rejsu (wibe Dziki Harsz + WCAG 2.2.2 Pauza) ── */
  const journeySteps = $$('#journey-steps .journey-step');
  const journeyPauseBtn = $('#journey-pause');
  let journeyIndex = 0;
  let journeyPaused = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let journeyTimer = null;

  function renderJourneyStep() {
    journeySteps.forEach((el, idx) => {
      el.classList.toggle('is-active', idx === journeyIndex);
      el.classList.toggle('is-done', idx < journeyIndex);
    });
  }

  function startJourneyLoop() {
    clearInterval(journeyTimer);
    if (journeyPaused || !journeySteps.length) return;
    journeyTimer = setInterval(() => {
      if (document.hidden) return;
      journeyIndex = (journeyIndex + 1) % journeySteps.length;
      renderJourneyStep();
    }, 2800);
  }

  journeySteps.forEach((el, idx) => {
    el.addEventListener('click', () => {
      journeyIndex = idx;
      renderJourneyStep();
      startJourneyLoop();
    });
  });

  if (journeyPauseBtn) {
    if (journeyPaused) journeyPauseBtn.textContent = 'Wznów kroki';
    journeyPauseBtn.addEventListener('click', () => {
      journeyPaused = !journeyPaused;
      journeyPauseBtn.textContent = journeyPaused ? 'Wznów kroki' : 'Pauza kroków';
      if (journeyPaused) clearInterval(journeyTimer);
      else startJourneyLoop();
    });
  }

  /* ── Inicjalizacja wszystkich widoków ── */
  renderDiscounts();
  populateCalcSelects();
  syncFinderUI();
  renderFeatured();
  renderFleet();
  renderPriceTable();
  renderCalculator();
  renderRoutes();
  renderFAQ();
  renderJourneyStep();
  startJourneyLoop();
})();
