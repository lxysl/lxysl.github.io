/* ==========================================================================
   TWMI-Bench — site behaviour
   ========================================================================== */

(function () {
  'use strict';

  /* ------------------------------------------------------------ helpers -- */

  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.prototype.slice.call((root || document).querySelectorAll(sel));

  /* ------------------------------------------------- reveal on scroll ---- */

  const revealables = $$('.reveal');
  if ('IntersectionObserver' in window && revealables.length) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('is-in');
            io.unobserve(e.target);
          }
        });
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.05 }
    );
    revealables.forEach((el) => io.observe(el));
  } else {
    revealables.forEach((el) => el.classList.add('is-in'));
  }

  /* -------------------------------------------------- animated bar chart -- */

  const bars = $$('.chart__bar[data-value]');
  const paint = (bar) => {
    const v = parseFloat(bar.getAttribute('data-value'));
    const max = parseFloat(bar.getAttribute('data-max') || '100');
    bar.style.width = Math.max(0, Math.min(100, (v / max) * 100)) + '%';
  };
  if (bars.length) {
    if ('IntersectionObserver' in window) {
      const bio = new IntersectionObserver(
        (entries) => {
          entries.forEach((e) => {
            if (e.isIntersecting) {
              paint(e.target);
              bio.unobserve(e.target);
            }
          });
        },
        { threshold: 0.25 }
      );
      bars.forEach((b) => bio.observe(b));
    } else {
      bars.forEach(paint);
    }
  }

  /* -------------------------------------------------------- count-up ------ */

  const counters = $$('[data-count]');
  const runCount = (el) => {
    const target = parseFloat(el.getAttribute('data-count'));
    const dec = parseInt(el.getAttribute('data-decimals') || '0', 10);
    const dur = 900;
    const t0 = performance.now();
    const step = (t) => {
      const p = Math.min(1, (t - t0) / dur);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = (target * eased).toFixed(dec).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  if (counters.length) {
    if ('IntersectionObserver' in window) {
      const cio = new IntersectionObserver(
        (entries) => {
          entries.forEach((e) => {
            if (e.isIntersecting) {
              runCount(e.target);
              cio.unobserve(e.target);
            }
          });
        },
        { threshold: 0.4 }
      );
      counters.forEach((c) => cio.observe(c));
    } else {
      counters.forEach(runCount);
    }
  }

  /* -------------------------------------------------------------- tabs ---- */

  $$('[data-tabs]').forEach((group) => {
    const tabs = $$('[role="tab"]', group);
    const panels = $$('[role="tabpanel"]', group);
    const select = (id) => {
      tabs.forEach((t) => t.setAttribute('aria-selected', String(t.dataset.tab === id)));
      panels.forEach((p) => {
        p.hidden = p.dataset.panel !== id;
      });
      const ev = new CustomEvent('twmi:tab', { detail: { id }, bubbles: true });
      group.dispatchEvent(ev);
    };
    tabs.forEach((t) => {
      t.addEventListener('click', () => select(t.dataset.tab));
      t.addEventListener('keydown', (ev) => {
        if (ev.key !== 'ArrowRight' && ev.key !== 'ArrowLeft') return;
        ev.preventDefault();
        const i = tabs.indexOf(t);
        const next = ev.key === 'ArrowRight' ? (i + 1) % tabs.length : (i - 1 + tabs.length) % tabs.length;
        tabs[next].focus();
        select(tabs[next].dataset.tab);
      });
    });
    if (tabs.length) select(tabs[0].dataset.tab);
  });

  /* --------------------------------------------------------------- radar -- */

  (function radar() {
    const host = $('[data-radar]');
    if (!host) return;
    const svg = $('#radar-svg', host);
    const legend = $('#radar-legend', host);
    const tabsGroup = $('[data-tabs]');
    if (!svg || !legend || !tabsGroup) return;

    // Geometry in the SVG's own user space. The box is wider than it is tall so
    // the axis labels on both sides fit inside it instead of spilling over the
    // card padding.
    const VW = 100;
    const VH = 82;
    const CX = 50;
    const CY = 41;
    const R = 27;
    const RINGS = 4;
    const SVG_NS = 'http://www.w3.org/2000/svg';

    const el = (name, attrs) => {
      const node = document.createElementNS(SVG_NS, name);
      Object.keys(attrs).forEach((k) => node.setAttribute(k, attrs[k]));
      return node;
    };

    // Long axis names are broken over two lines so they stay clear of the grid.
    const wrap = (label) => {
      if (label.length <= 11) return [label];
      const words = label.split(' ');
      if (words.length < 2) return [label];
      const mid = Math.ceil(words.length / 2);
      return [words.slice(0, mid).join(' '), words.slice(mid).join(' ')];
    };

    // Read one protocol's table into { models: [{name, group, values: []}], axes: [] }.
    const readPanel = (id) => {
      const panel = $('[data-panel="' + id + '"]', tabsGroup);
      const table = panel && $('table.data', panel);
      if (!table) return null;

      const axes = $$('thead th', table)
        .slice(1, -1)
        .map((th) => th.textContent.trim());

      const models = [];
      let group = '';
      $$('tbody tr', table).forEach((tr) => {
        if (tr.classList.contains('group')) {
          group = $('td', tr).textContent.trim();
          return;
        }
        const cells = $$('td', tr);
        const name = cells[0].textContent.trim();
        const values = cells
          .slice(1, cells.length - 1)
          .map((td) => Number(td.getAttribute('data-sort')));
        models.push({ name, group, values });
      });

      return { axes, models };
    };

    // Colour follows the model, so a given model keeps its line colour across tabs.
    const PALETTE = [
      '#1d4ed8', '#0d8b7f', '#b45309', '#9333ea', '#be123c',
      '#0369a1', '#4d7c0f', '#c2410c', '#0f766e', '#6b21a8'
    ];
    const colourOf = new Map();
    const colourFor = (name) => {
      if (!colourOf.has(name)) colourOf.set(name, PALETTE[colourOf.size % PALETTE.length]);
      return colourOf.get(name);
    };

    // Pinned models stay emphasised; hovering a row or a legend entry isolates
    // one model for as long as the pointer rests there.
    const pinned = new Set(['GPT-5.4 Thinking', 'Qwen3.6-Plus', 'DeepEyesV2']);
    let hovered = null;

    const grid = el('g', {});

    const buildGrid = (axes) => {
      while (grid.firstChild) grid.removeChild(grid.firstChild);

      for (let r = 1; r <= RINGS; r += 1) {
        const rr = (R * r) / RINGS;
        const pts = axes.map((_, i) => {
          const a = (Math.PI * 2 * i) / axes.length - Math.PI / 2;
          return `${(CX + rr * Math.cos(a)).toFixed(2)},${(CY + rr * Math.sin(a)).toFixed(2)}`;
        });
        grid.appendChild(el('polygon', {
          points: pts.join(' '),
          fill: r === RINGS ? 'rgba(29,78,216,.03)' : 'none',
          stroke: 'rgba(15,23,42,.12)',
          'stroke-width': '.3'
        }));
      }

      axes.forEach((label, i) => {
        const a = (Math.PI * 2 * i) / axes.length - Math.PI / 2;
        grid.appendChild(el('line', {
          x1: CX, y1: CY,
          x2: (CX + R * Math.cos(a)).toFixed(2),
          y2: (CY + R * Math.sin(a)).toFixed(2),
          stroke: 'rgba(15,23,42,.1)',
          'stroke-width': '.3'
        }));

        // Axis label, anchored away from the centre so text never overlaps lines.
        const lx = CX + (R + 3.4) * Math.cos(a);
        const ly = CY + (R + 3.4) * Math.sin(a);
        const cos = Math.cos(a);
        const anchor = Math.abs(cos) < 0.25 ? 'middle' : cos > 0 ? 'start' : 'end';
        const lines = wrap(label);
        const text = el('text', {
          'text-anchor': anchor,
          'dominant-baseline': 'middle',
          'font-size': '2.35',
          'font-weight': '600',
          fill: '#64748b'
        });
        lines.forEach((ln, k) => {
          const ts = el('tspan', {
            x: lx.toFixed(2),
            y: (ly - (lines.length - 1) * 1.3 + k * 2.6).toFixed(2)
          });
          ts.textContent = ln;
          text.appendChild(ts);
        });
        grid.appendChild(text);
      });

      // Scale rings are labelled along the top axis.
      [50, 100].forEach((v) => {
        const t = el('text', {
          x: (CX + 0.8).toFixed(2),
          y: (CY - (R * v) / 100 - 0.6).toFixed(2),
          'font-size': '1.9',
          fill: '#a8b3c4'
        });
        t.textContent = v;
        grid.appendChild(t);
      });
    };

    const applyState = () => {
      // Hover wins over the pinned set; with neither, every line is drawn plainly.
      const focus = hovered ? new Set([hovered]) : (pinned.size ? pinned : null);

      $$('path[data-model]', svg).forEach((p) => {
        const on = !focus || focus.has(p.dataset.model);
        p.style.strokeOpacity = on ? '1' : '.1';
        p.style.fillOpacity = on && focus ? '.13' : '.015';
        p.style.strokeWidth = on && focus ? '.8' : '.45';
      });
      $$('circle[data-model]', svg).forEach((c) => {
        c.style.opacity = focus && focus.has(c.dataset.model) ? '1' : '0';
      });
      $$('.radar__legend-item', legend).forEach((li) => {
        const name = li.dataset.model;
        li.classList.toggle('is-on', pinned.has(name));
        li.classList.toggle('is-dim', Boolean(focus) && !focus.has(name));
        li.setAttribute('aria-pressed', String(pinned.has(name)));
      });
      // Table rows follow the pointer only, so the default view stays readable.
      $$('table.data tbody tr', tabsGroup).forEach((tr) => {
        tr.classList.toggle('is-dim', Boolean(hovered) && tr.dataset.model !== hovered);
      });
    };

    const setHover = (name) => {
      hovered = name;
      applyState();
    };

    const render = (id) => {
      const data = readPanel(id);
      if (!data) return;

      buildGrid(data.axes);
      if (!svg.contains(grid)) svg.appendChild(grid);

      $$('path[data-model], circle[data-model]', svg).forEach((n) => n.remove());

      data.models.forEach((m) => {
        const colour = colourFor(m.name);
        const pts = m.values.map((v, i) => {
          const a = (Math.PI * 2 * i) / data.axes.length - Math.PI / 2;
          const rr = (R * Math.max(0, Math.min(100, v))) / 100;
          return [CX + rr * Math.cos(a), CY + rr * Math.sin(a)];
        });

        svg.appendChild(el('path', {
          d: 'M' + pts.map((p) => `${p[0].toFixed(2)},${p[1].toFixed(2)}`).join('L') + 'Z',
          fill: colour,
          stroke: colour,
          'stroke-linejoin': 'round',
          'data-model': m.name,
          style: 'transition:stroke-opacity .18s,fill-opacity .18s,stroke-width .18s'
        }));

        pts.forEach((p) => {
          svg.appendChild(el('circle', {
            cx: p[0].toFixed(2), cy: p[1].toFixed(2), r: '.7',
            fill: colour, 'data-model': m.name, style: 'opacity:0;transition:opacity .18s'
          }));
        });
      });

      legend.innerHTML =
        '<div class="radar__legend-hint">Click to pin</div>' +
        data.models
          .map(
            (m) => `<button type="button" class="radar__legend-item" aria-pressed="false"
              data-model="${m.name.replace(/"/g, '&quot;')}" style="--sw:${colourFor(m.name)}">
              <i style="color:${colourFor(m.name)}"></i><span>${m.name}</span>
            </button>`
          )
          .join('');

      $$('.radar__legend-item', legend).forEach((btn) => {
        const name = btn.dataset.model;
        btn.addEventListener('click', () => {
          if (pinned.has(name)) pinned.delete(name);
          else pinned.add(name);
          applyState();
        });
        btn.addEventListener('mouseenter', () => setHover(name));
        btn.addEventListener('focus', () => setHover(name));
        btn.addEventListener('mouseleave', () => setHover(null));
        btn.addEventListener('blur', () => setHover(null));
      });

      // Hovering a leaderboard row traces the matching line.
      $$('table.data tbody tr', tabsGroup).forEach((tr) => {
        const name = $('.sysname', tr) ? $('.sysname', tr).textContent.trim() : '';
        tr.dataset.model = name;
        tr.addEventListener('mouseenter', () => setHover(name));
        tr.addEventListener('mouseleave', () => setHover(null));
      });

      svg.setAttribute('viewBox', `0 0 ${VW} ${VH}`);
      applyState();
    };

    tabsGroup.addEventListener('twmi:tab', (ev) => render(ev.detail.id));
    render('direct');
  })();

  /* ------------------------------------------------- tool tag disclosures - */

  // A collapsed card clamps its tag list and fades the overflow out, so the
  // reader can see there is more without the card taking over the section.
  $$('[data-toolfold]').forEach((fold) => {
    const body = $('.toolfold__body', fold);
    const btn = $('.toolfold__toggle', fold);
    if (!body || !btn) return;
    btn.addEventListener('click', () => {
      const open = fold.classList.toggle('is-open');
      btn.setAttribute('aria-expanded', String(open));
      if (open) body.style.setProperty('--toolfold-h', body.scrollHeight + 'px');
    });
  });

  /* ------------------------------------------------- sortable data tables - */

  $$('table.data[data-sortable]').forEach((table) => {
    const head = $$('thead th', table);
    let active = -1;
    let dir = -1;

    const cellValue = (row, idx) => {
      const cell = row.children[idx];
      if (!cell) return '';
      const raw = cell.getAttribute('data-sort');
      return raw !== null ? raw : cell.textContent.trim();
    };

    const bodyRows = () => $$('tbody tr', table).filter((r) => !r.classList.contains('group'));

    head.forEach((th, idx) => {
      if (th.hasAttribute('data-nosort')) return;
      th.style.cursor = 'pointer';
      th.title = 'Click to sort';
      th.addEventListener('click', () => {
        if (active === idx) dir = -dir;
        else { active = idx; dir = -1; }
        head.forEach((h) => h.removeAttribute('data-dir'));
        th.setAttribute('data-dir', dir === 1 ? 'asc' : 'desc');

        // Sort each contiguous block of data rows separately so the
        // "system group" separator rows keep their position.
        const tbody = $('tbody', table);
        const kids = Array.prototype.slice.call(tbody.children);
        const blocks = [];
        let cur = null;
        kids.forEach((tr) => {
          if (tr.classList.contains('group')) {
            cur = null;
          } else {
            if (!cur) { cur = []; blocks.push(cur); }
            cur.push(tr);
          }
        });
        blocks.forEach((block) => {
          block.sort((a, b) => {
            const va = cellValue(a, idx);
            const vb = cellValue(b, idx);
            const na = parseFloat(va);
            const nb = parseFloat(vb);
            const numeric = !isNaN(na) && !isNaN(nb) && va !== '' && vb !== '';
            let cmp;
            if (numeric) cmp = na - nb;
            else cmp = va.localeCompare(vb, undefined, { sensitivity: 'base' });
            return cmp * dir;
          });
          block.forEach((tr) => tbody.appendChild(tr));
        });
      });
    });
  });

  /* --------------------------------------------------------- lightbox ----- */

  const lb = document.createElement('div');
  lb.className = 'lightbox';
  lb.setAttribute('data-open', 'false');
  lb.innerHTML = '<img alt="">';
  document.body.appendChild(lb);
  const lbImg = $('img', lb);

  const openLb = (src, alt) => {
    lbImg.src = src;
    lbImg.alt = alt || '';
    lb.setAttribute('data-open', 'true');
    document.body.style.overflow = 'hidden';
  };
  const closeLb = () => {
    lb.setAttribute('data-open', 'false');
    lbImg.removeAttribute('src');
    document.body.style.overflow = '';
  };

  document.addEventListener('click', (ev) => {
    const target = ev.target;
    if (!(target instanceof HTMLImageElement)) return;
    if (target.dataset.zoom === undefined) return;
    ev.preventDefault();
    openLb(target.currentSrc || target.src, target.alt);
  });
  lb.addEventListener('click', closeLb);
  document.addEventListener('keydown', (ev) => {
    if (ev.key === 'Escape') closeLb();
  });

  /* ------------------------------------------------------ table filters --- */

  $$('[data-filter-group]').forEach((group) => {
    const targetSel = group.getAttribute('data-filter-group');
    const table = $(targetSel);
    if (!table) return;
    const buttons = $$('[data-filter]', group);
    buttons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const want = btn.getAttribute('data-filter');
        buttons.forEach((b) => b.setAttribute('aria-selected', String(b === btn)));
        $$('tbody tr', table).forEach((tr) => {
          if (tr.classList.contains('group')) {
            tr.hidden = want !== 'all';
          } else {
            tr.hidden = want !== 'all' && tr.getAttribute('data-group') !== want;
          }
        });
      });
    });
  });
})();
