// The deal finder: list with live search, filters and sorting, plus one
// page per deal on hash routes. The list state can also come from the hash
// (#/?category=Audio&sort=price), so a filtered view is a shareable link.
//
//   #/                  the deal list
//   #/?category=Audio   the list, pre-filtered
//   #/deal/<id>         one deal
//
// window.__shotReady is false while a page renders and true once it is on
// screen, so a screenshot script knows when to capture.

import { CHECKED_LABEL, deals } from './data.js';
import { cards, dealPage, listPage, missing, pct } from './views.js';

const app = document.getElementById('app');
const countEl = document.getElementById('count');

const categories = [...new Set(deals.map((d) => d.category))].sort();
const stores = [...new Set(deals.map((d) => d.store))].sort();

function readHash() {
  const hash = location.hash.replace(/^#/, '');
  const [path, query] = hash.split('?');
  const params = new URLSearchParams(query || '');
  return {
    path: path || '/',
    q: params.get('q') || '',
    category: params.get('category') || '',
    store: params.get('store') || '',
    mind: params.get('mind') || '',
    sort: params.get('sort') || 'discount',
  };
}

function applyFilters(state) {
  const q = state.q.trim().toLowerCase();
  let shown = deals.filter((d) => {
    if (state.category && d.category !== state.category) return false;
    if (state.store && d.store !== state.store) return false;
    if (state.mind && pct(d) < Number(state.mind)) return false;
    if (q && `${d.title} ${d.store} ${d.category}`.toLowerCase().indexOf(q) === -1) return false;
    return true;
  });
  const by = {
    discount: (a, b) => pct(b) - pct(a) || a.price - b.price,
    price: (a, b) => a.price - b.price,
    saving: (a, b) => b.was - b.price - (a.was - a.price),
  };
  shown = [...shown].sort(by[state.sort] || by.discount);
  return shown;
}

function writeHash(state) {
  const params = new URLSearchParams();
  if (state.q) params.set('q', state.q);
  if (state.category) params.set('category', state.category);
  if (state.store) params.set('store', state.store);
  if (state.mind) params.set('mind', state.mind);
  if (state.sort && state.sort !== 'discount') params.set('sort', state.sort);
  const next = '#/' + (params.toString() ? '?' + params.toString() : '');
  if (location.hash !== next) history.replaceState(null, '', next);
}

function renderList(state) {
  const shown = applyFilters(state);
  app.innerHTML = listPage(state, shown, deals.length, categories, stores);
  countEl.textContent = `${shown.length} of ${deals.length} deals · ${CHECKED_LABEL}`;
  const form = document.getElementById('filters');
  const sync = () => {
    state.q = form.querySelector('#q').value;
    state.category = form.querySelector('#category').value;
    state.store = form.querySelector('#store').value;
    state.mind = form.querySelector('#mind').value;
    state.sort = form.querySelector('#sort').value;
    writeHash(state);
    const fresh = applyFilters(state);
    app.querySelector('.grid, .empty')?.remove();
    const stats = app.querySelector('.stats');
    if (stats) stats.innerHTML = `<strong>${fresh.length}</strong> of <strong>${deals.length}</strong> deals shown · <strong>12</strong> stores · prices in USD`;
    app.querySelector('.filters').insertAdjacentHTML('afterend', cards(fresh));
    countEl.textContent = `${fresh.length} of ${deals.length} deals · ${CHECKED_LABEL}`;
  };
  form.addEventListener('input', sync);
  form.addEventListener('submit', (e) => e.preventDefault());
  form.querySelector('#clear').addEventListener('click', () => {
    state.q = '';
    state.category = '';
    state.store = '';
    state.mind = '';
    state.sort = 'discount';
    writeHash(state);
    renderList(state);
  });
}

function render() {
  window.__shotReady = false;
  const state = readHash();
  const match = state.path.match(/^\/deal\/([^/?]+)/);
  if (match) {
    const found = deals.find((d) => d.id === decodeURIComponent(match[1]));
    document.title = `${found ? found.title : 'Not found'} | Deal Beacon`;
    app.innerHTML = found ? dealPage(found) : missing();
    countEl.textContent = found ? `${CHECKED_LABEL} · ${found.source}` : CHECKED_LABEL;
  } else {
    document.title = 'Deal Beacon — Black Friday deal finder';
    renderList(state);
  }
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

window.addEventListener('hashchange', render);
render();
