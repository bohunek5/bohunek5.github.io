/* ==========================================================================
   LIK CZARTER — Logika wielostronowa (Strona główna, Flota, 9 stron jachtów,
   Cennik 2026 + Kalkulator, Port i Trasy, FAQ, Kontakt z pre-fill z URL)
   Zero zależności, natywny <dialog closedby="any">, WCAG 2.2.2 Pause.
   ========================================================================== */
(() => {
  'use strict';

  const DATA = window.LIK_DATA;
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const formatPLN = (n) => `${Math.round(n).toLocaleString('pl-PL')} zł`;

  /* ── 1. Mobilne menu nawigacji (wszystkie 16 stron) ── */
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

  /* ── 2. Animacja 4 kroków żeglarskich (index.html, WCAG 2.2.2 Pause) ── */
  const journeySteps = $$('#journey-steps .journey-step');
  const journeyPauseBtn = $('#journey-pause');
  if (journeySteps.length) {
    let idx = 0;
    let paused = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const renderStep = (active) => {
      journeySteps.forEach((el, i) => {
        el.classList.toggle('is-active', i === active);
        el.classList.toggle('is-done', i < active);
      });
    };
    renderStep(0);
    if (journeyPauseBtn && paused) journeyPauseBtn.textContent = 'Wznów kroki';
    const timer = setInterval(() => {
      if (paused) return;
      idx = (idx + 1) % journeySteps.length;
      renderStep(idx);
    }, 2800);
    journeyPauseBtn?.addEventListener('click', () => {
      paused = !paused;
      journeyPauseBtn.textContent = paused ? 'Wznów kroki' : 'Pauza kroków';
    });
    journeySteps.forEach((step, i) => {
      step.addEventListener('click', () => { idx = i; renderStep(i); });
    });
    window.addEventListener('pagehide', () => clearInterval(timer));
  }

  /* ── 3. Wspólna logika kalkulacji ceny 2026 (używana na cennik.html i jacht/*.html) ── */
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

  /* ── 4. Wyszukiwarka na stronie głównej (index.html -> przekierowanie do flota.html) ── */
  const homeFinder = $('#home-finder-form');
  if (homeFinder && DATA) {
    let minCrew = 2;
    const seasonSel = $('#finder-season');
    const catSel = $('#finder-category');
    const crewVal = $('#crew-val');

    if (seasonSel) {
      seasonSel.innerHTML = `<option value="any">Dowolny termin 2026 (ceny „od”)</option>` +
        DATA.seasons2026.map((s, i) => `<option value="${i}">${s.full}</option>`).join('');
    }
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
      if (seasonSel && seasonSel.value !== 'any') params.set('termin', seasonSel.value);
      if (minCrew > 2) params.set('osoby', String(minCrew));
      if (catSel && catSel.value !== 'all') params.set('kat', catSel.value);
      const q = params.toString();
      window.location.href = `./flota.html${q ? `?${q}` : ''}`;
    });
  }

  /* ── 5. Strona pełnej floty (flota.html) z filtrami URL i sortowaniem ── */
  const fleetPageGrid = $('#fleet-page-grid');
  if (fleetPageGrid && DATA) {
    const urlParams = new URLSearchParams(window.location.search);
    const fState = {
      seasonIdx: urlParams.has('termin') ? Number(urlParams.get('termin')) : null,
      minCrew: Math.min(10, Math.max(2, Number(urlParams.get('osoby')) || 2)),
      category: urlParams.get('kat') || 'all',
      sort: urlParams.get('sort') || 'default'
    };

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
          <div class="card-white" style="grid-column:1/-1;text-align:center">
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
          ? `<img class="yacht-card__img-alt" src="${y.images[1]}" width="640" height="400" loading="lazy" alt="${y.name} — wnętrze i pokład">`
          : '';
        const reserveHref = `./kontakt.html?jacht=${encodeURIComponent(y.id)}${fState.seasonIdx !== null ? `&termin=${fState.seasonIdx}` : ''}`;

        return `
          <article class="yacht-card">
            <a class="yacht-card__media" href="./jacht/${y.id}.html" aria-label="Zobacz szczegóły jachtu ${y.name}">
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
                  <span class="yacht-card__price">${prefix}${formatPLN(price)} <small>/ doba</small></span>
                  <span style="font-size:12px;color:var(--ink-muted)">Kaucja ${formatPLN(y.deposit)}</span>
                </div>
                <div class="yacht-card__actions">
                  <a class="btn btn--outline btn--sm" href="./jacht/${y.id}.html">Karta jachtu</a>
                  <a class="btn btn--primary btn--sm" href="${reserveHref}">Rezerwuj</a>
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

  /* ── 6. Podstrona pojedynczego jachtu (jacht/*.html): galeria + lightbox + mini-kalkulator ── */
  const yachtDetailRoot = $('[data-yacht-page]');
  if (yachtDetailRoot && DATA) {
    const yachtId = yachtDetailRoot.dataset.yachtPage;
    const yacht = DATA.yachts.find(y => y.id === yachtId);

    // Galeria + Lightbox <dialog>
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

    // Mini-kalkulator dla tego konkretnego jachtu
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
            jacht: yacht.id,
            termin: String(sIdx),
            dni: String(days),
            rabat: String(q.discPct),
            wycena: String(q.total)
          });
          reserveBtn.href = `../kontakt.html?${p.toString()}`;
        }
      };

      seasonSel?.addEventListener('change', updateDetailCalc);
      daysSel?.addEventListener('change', () => {
        const d = Number(daysSel.value);
        const l14 = $('[data-yd-id="long14"]');
        if (l14 && d >= 14) l14.checked = true;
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

  /* ── 7. Strona Cennik 2026 + pełny kalkulator (cennik.html) ── */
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
          <td><a class="js-open-yacht" href="./jacht/${y.id}.html">${y.name} <span style="font-weight:500;color:var(--ink-muted);font-size:12px">(${y.berthsLabel} koi)</span></a></td>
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
          <div class="calc-summary__top">
            <span class="calc-summary__label">
              <svg viewBox="0 0 100 100" aria-hidden="true"><use href="#icon-helm"/></svg>
              Wycena · ${y.name}
            </span>
            <span style="font-size:12px;font-weight:700;color:var(--ink-muted)">Sezon 2026</span>
          </div>
          <div class="calc-summary__total">${formatPLN(q.total)}</div>
          <div class="calc-summary__sub">${season.full} · ${cState.days} dób (${q.baseDay} zł/doba)</div>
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

  /* ── 8. Planer tras (port-i-trasy.html) ── */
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
            <h3 style="margin:0;font-family:var(--font-serif);font-size:24px;font-weight:500;color:var(--navy)">${cur.title}</h3>
            <p style="margin:8px 0 0;color:var(--ink-secondary);max-width:66ch">${cur.summary}</p>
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

  /* ── 9. Formularz rezerwacji z odczytem parametrów URL (kontakt.html) ── */
  const bookingForm = $('#booking-form');
  const formFeedback = $('#form-feedback');
  if (bookingForm && DATA) {
    const yachtSel = $('#form-yacht');
    const msgEl = $('#form-message');
    if (yachtSel) {
      yachtSel.innerHTML = `<option value="">— Wybierz jacht z floty —</option>` +
        DATA.yachts.map(y => `<option value="${y.id}">${y.name} (${y.berthsLabel} koi · od ${Math.min(...y.prices)} zł/doba)</option>`).join('');
    }

    const q = new URLSearchParams(window.location.search);
    const qYacht = q.get('jacht');
    const qTermin = q.get('termin');
    const qDni = q.get('dni');
    const qRabat = q.get('rabat');
    const qWycena = q.get('wycena');

    if (qYacht && yachtSel) {
      const found = DATA.yachts.find(y => y.id === qYacht || y.name === qYacht);
      if (found) yachtSel.value = found.id;
    }
    if ((qTermin || qDni || qWycena) && msgEl) {
      const parts = [];
      if (qTermin !== null && DATA.seasons2026[Number(qTermin)]) {
        parts.push(`Okres: ${DATA.seasons2026[Number(qTermin)].full}`);
      }
      if (qDni) parts.push(`Długość: ${qDni} dób`);
      if (qRabat && Number(qRabat) > 0) parts.push(`Zaznaczony rabat: −${qRabat}%`);
      if (qWycena) parts.push(`Wstępna wycena z kalkulatora: ${formatPLN(Number(qWycena))}`);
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
      const from = $('#form-from').value || 'do ustalenia';
      const to = $('#form-to').value || 'do ustalenia';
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
