// HTML for the deal finder pages. Every value from the data is escaped
// before it reaches the page, and every price shown is computed from the
// deal's own sale and usual prices, so the discount always matches.

const escape = (s) =>
  String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

export const usd = (n) =>
  '$' + Number(n).toLocaleString('en-US', { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 });

export const pct = (d) => Math.round((1 - d.price / d.was) * 100);

const SIGNAL = {
  'new-low': { label: 'New low', cls: 'sig-new', title: 'Lowest price seen this year' },
  strong: { label: 'Strong deal', cls: 'sig-strong', title: 'A deep cut with clear evidence' },
  routine: { label: 'Routine sale', cls: 'sig-routine', title: 'A small cut — honest about it' },
};

export function signalChip(d) {
  const s = SIGNAL[d.signal] || SIGNAL.routine;
  return `<span class="signal ${s.cls}" title="${escape(s.title)}">${escape(s.label)}</span>`;
}

export function priceLine(d) {
  const per = d.per ? `<span class="per">/${escape(d.per)}</span>` : '';
  return `<span class="price">${usd(d.price)}${per}</span> <s class="was">${usd(d.was)}${per}</s> <span class="off">−${pct(d)}%</span>`;
}

function card(d) {
  return `<article class="card">
  <h3><a href="#/deal/${encodeURIComponent(d.id)}">${escape(d.title)}</a></h3>
  <p class="meta"><span class="store">${escape(d.store)}</span> · ${escape(d.category)}</p>
  <p class="prices">${priceLine(d)}</p>
  <p>${signalChip(d)}</p>
  <p class="evidence">${escape(d.evidence)}</p>
  <p class="cta"><a class="btn" href="${escape(d.url)}" target="_blank" rel="noopener">See it at ${escape(d.store)} ↗</a></p>
  <p class="checked">Checked 27 Nov 2026 · ${escape(d.source)}</p>
</article>`;
}

export function cards(list) {
  if (list.length === 0)
    return '<p class="empty">No deals match those filters. Loosen the search or clear a filter.</p>';
  return `<div class="grid">${list.map(card).join('')}</div>`;
}

export function filters(state, categories, stores) {
  const opt = (list, current, allLabel) =>
    `<option value="">${escape(allLabel)}</option>` +
    list.map((v) => `<option value="${escape(v)}"${v === current ? ' selected' : ''}>${escape(v)}</option>`).join('');
  return `<form class="filters" id="filters">
  <label>Search <input type="search" id="q" value="${escape(state.q)}" placeholder="Try “headphones” or “TV”" autocomplete="off"></label>
  <label>Category <select id="category">${opt(categories, state.category, 'All categories')}</select></label>
  <label>Store <select id="store">${opt(stores, state.store, 'All stores')}</select></label>
  <label>Min. discount <select id="mind">
    ${['', '20', '30', '40', '50'].map((v) => `<option value="${v}"${String(state.mind) === v ? ' selected' : ''}>${v === '' ? 'Any discount' : v + '% off or more'}</option>`).join('')}
  </select></label>
  <label>Sort by <select id="sort">
    <option value="discount"${state.sort === 'discount' ? ' selected' : ''}>Biggest discount</option>
    <option value="price"${state.sort === 'price' ? ' selected' : ''}>Lowest price</option>
    <option value="saving"${state.sort === 'saving' ? ' selected' : ''}>Biggest saving ($)</option>
  </select></label>
  <button type="button" id="clear" class="clear">Clear filters</button>
</form>`;
}

export function listPage(state, shown, total, categories, stores) {
  return `<section class="hero">
  <h1>Real Black Friday deals, checked today.</h1>
  <p class="lede">Every price below was read on <strong>27 November 2026</strong> from the store or deals roundup named on its card — no stale prices, no made-up discounts. Each card says whether the price is really a deal, and why.</p>
  <p class="stats"><strong>${shown.length}</strong> of <strong>${total}</strong> deals shown · <strong>12</strong> stores · prices in USD</p>
</section>
${filters(state, categories, stores)}
${cards(shown)}
<p class="note">Prices move fast on Black Friday — always confirm the price at the store before you buy. “Usual price” is the list price the source quoted when the deal was checked.</p>`;
}

export function dealPage(d) {
  return `<p class="back"><a href="#/">&larr; All deals</a></p>
<article class="detail">
  <h1>${escape(d.title)}</h1>
  <p class="meta"><span class="store">${escape(d.store)}</span> · ${escape(d.category)}</p>
  <p class="prices big">${priceLine(d)}</p>
  <p>You save <strong>${usd(d.was - d.price)}${d.per ? ' per ' + escape(d.per) : ''}</strong> — ${pct(d)}% off the usual ${usd(d.was)}.</p>
  <p>${signalChip(d)} <span class="evidence">${escape(d.evidence)}</span></p>
  <dl>
    <dt>Store</dt><dd>${escape(d.store)}</dd>
    <dt>Price checked</dt><dd>27 November 2026, about 18:00 WIB (11:00 UTC)</dd>
    <dt>Read in</dt><dd>${escape(d.source)}</dd>
  </dl>
  <p><a class="btn big" href="${escape(d.url)}" target="_blank" rel="noopener">See it at ${escape(d.store)} ↗</a></p>
  <p class="note">Prices move fast on Black Friday — confirm the price at the store before you buy.</p>
</article>`;
}

export function missing() {
  return `<h1>Deal not found</h1><p>There is no deal at this address. <a href="#/">See all deals</a>.</p>`;
}
