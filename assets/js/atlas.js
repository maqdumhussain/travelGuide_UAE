(() => {
  const MONTHS = [
    { value: 'jan', label: 'January' },
    { value: 'feb', label: 'February' },
    { value: 'mar', label: 'March' },
    { value: 'apr', label: 'April' },
    { value: 'may', label: 'May' },
    { value: 'jun', label: 'June' },
    { value: 'jul', label: 'July' },
    { value: 'aug', label: 'August' },
    { value: 'sep', label: 'September' },
    { value: 'oct', label: 'October' },
    { value: 'nov', label: 'November' },
    { value: 'dec', label: 'December' },
  ];

  const THEME_MAP = {
    Beach: 'Coast & Islands',
    'Island Park': 'Coast & Islands',
    'Island Reserve': 'Coast & Islands',
    Waterpark: 'Theme Parks & Indoor Fun',
    'Seasonal Park': 'Theme Parks & Indoor Fun',
    'Seasonal Garden': 'Theme Parks & Indoor Fun',
    'Theme Park (Indoor)': 'Theme Parks & Indoor Fun',
    'Theme Parks Cluster': 'Theme Parks & Indoor Fun',
    'Snow/Indoor': 'Theme Parks & Indoor Fun',
    Camping: 'Desert & Wilderness',
    Glamping: 'Desert & Wilderness',
    'Desert/Heritage': 'Desert & Wilderness',
    'Outdoor Hub': 'Desert & Wilderness',
    Astronomy: 'Desert & Wilderness',
    Hiking: 'Mountains & Adventure',
    Mountain: 'Mountains & Adventure',
    'Mountain Adventure': 'Mountains & Adventure',
    'Sky View': 'Iconic Views',
    'Iconic/Observation': 'Iconic Views',
    Landmark: 'Iconic Views',
    'Religious Landmark': 'Culture & History',
    Heritage: 'Culture & History',
    Museum: 'Culture & History',
    Palace: 'Culture & History',
    'Transport/Heritage': 'Culture & History',
    'Art Installation': 'Culture & History',
    'Nature/Indoor': 'Nature & Wildlife',
    Mangrove: 'Nature & Wildlife',
    Wetland: 'Nature & Wildlife',
    'Wildlife Park': 'Nature & Wildlife',
    Zoo: 'Nature & Wildlife',
    Lake: 'Nature & Wildlife',
    'Lake/Oasis': 'Nature & Wildlife',
    Park: 'Parks & Gardens',
    Parks: 'Parks & Gardens',
    Planetarium: 'Parks & Gardens',
  };

  const COST_LABELS = {
    free: 'Free',
    budget: 'Budget (≤120 AED)',
    mid: 'Mid-range (121–400 AED)',
    premium: 'Premium (401–1000 AED)',
    luxury: 'Luxury (1000+ AED)',
    info: 'Check source',
  };

  const state = {
    emirate: 'all',
    theme: 'all',
    budget: 'all',
    month: 'all',
    search: '',
  };

  const chipStores = {
    emirate: [],
    theme: [],
    budget: [],
  };

  const refs = {
    monthSelect: document.querySelector('[data-control="month"]'),
    searchInput: document.querySelector('[data-control="search"]'),
    resetButton: document.querySelector('[data-reset]'),
    resultsCount: document.querySelector('[data-results-count]'),
    resultsInfo: document.querySelector('[data-active-filters]'),
    list: document.querySelector('[data-place-list]'),
    totalCount: document.querySelector('[data-total-places]'),
  };

  const rawPlaces = Array.isArray(window.UAE_PLACES) ? window.UAE_PLACES : [];
  const places = rawPlaces.map(enrichPlace).sort(sortPlaces);

  function init() {
    if (!refs.list) return;
    populateMonthSelect();
    buildChips();
    updateTotals();
    attachEvents();
    render();
  }

  function populateMonthSelect() {
    if (!refs.monthSelect) return;
    MONTHS.forEach((month) => {
      const option = document.createElement('option');
      option.value = month.value;
      option.textContent = month.label;
      refs.monthSelect.appendChild(option);
    });
  }

  function buildChips() {
    createChips('emirate', getUnique(places.map((p) => p.emirate)), 'Emirate');
    createChips('theme', getUnique(places.map((p) => p.theme)), 'Theme');
    createChips('budget', Object.keys(COST_LABELS), 'Budget');
    updateChipState();
  }

  function attachEvents() {
    refs.monthSelect?.addEventListener('change', (event) => {
      state.month = event.target.value;
      render();
    });

    refs.searchInput?.addEventListener('input', (event) => {
      state.search = event.target.value.trim().toLowerCase();
      render();
    });

    refs.resetButton?.addEventListener('click', () => {
      state.emirate = 'all';
      state.theme = 'all';
      state.budget = 'all';
      state.month = 'all';
      state.search = '';
      if (refs.searchInput) refs.searchInput.value = '';
      if (refs.monthSelect) refs.monthSelect.value = 'all';
      updateChipState();
      render();
    });
  }

  function render() {
    const filtered = places.filter(matchesFilters);
    renderList(filtered);
    updateSummary(filtered);
  }

  function updateTotals() {
    if (refs.totalCount) {
      refs.totalCount.textContent = places.length.toString();
    }
  }

  function getUnique(items) {
    return Array.from(new Set(items)).sort((a, b) => a.localeCompare(b, 'en'));
  }

  function createChips(type, values, label) {
    const container = document.querySelector(`[data-chip-row="${type}"]`);
    if (!container) return;
    container.innerHTML = '';
    chipStores[type] = [];

    const allLabel = label === 'Budget' ? 'All budgets' : `All ${label.toLowerCase()}s`;
    const allChip = createChip('all', allLabel);
    allChip.addEventListener('click', () => {
      state[type] = 'all';
      updateChipState();
      render();
    });
    container.appendChild(allChip);
    chipStores[type].push(allChip);

    values.forEach((value) => {
      let chipLabel = value;
      if (type === 'budget') {
        chipLabel = COST_LABELS[value] || value;
      }
      const chip = createChip(value, chipLabel);
      chip.addEventListener('click', () => {
        state[type] = value;
        updateChipState();
        render();
      });
      container.appendChild(chip);
      chipStores[type].push(chip);
    });
  }

  function createChip(value, label) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'chip';
    button.dataset.value = value;
    button.setAttribute('aria-pressed', 'false');
    button.textContent = label;
    return button;
  }

  function updateChipState() {
    Object.entries(chipStores).forEach(([type, chips]) => {
      chips.forEach((chip) => {
        const isActive = chip.dataset.value === state[type];
        chip.classList.toggle('is-active', isActive);
        chip.setAttribute('aria-pressed', isActive ? 'true' : 'false');
      });
    });
  }

  function matchesFilters(place) {
    const matchEmirate = state.emirate === 'all' || place.emirate === state.emirate;
    const matchTheme = state.theme === 'all' || place.theme === state.theme;
    const matchBudget = state.budget === 'all' || place.costTier === state.budget;
    const matchMonth = state.month === 'all' || place.months.includes(state.month);
    const matchSearch = !state.search || place.searchIndex.includes(state.search);
    return matchEmirate && matchTheme && matchBudget && matchMonth && matchSearch;
  }

  function renderList(items) {
    if (!refs.list) return;
    refs.list.innerHTML = '';

    if (!items.length) {
      const empty = document.createElement('article');
      empty.className = 'place-card';
      empty.innerHTML = `
        <h3>No matches yet</h3>
        <p>Adjust your filters or reset to explore the full atlas. Try selecting a different month or budget band.</p>
      `;
      refs.list.appendChild(empty);
      return;
    }

    items.forEach((place) => {
      const card = document.createElement('article');
      card.className = 'place-card';
      card.dataset.emirate = place.emirate;
      card.dataset.theme = place.theme;
      card.dataset.cost = place.costTier;

      const costClass = place.costTier ? ` cost-${place.costTier}` : '';
      const mapLink = `<a class="map-link" href="${place.mapsUrl}" target="_blank" rel="noopener">Open map ↗</a>`;
      const tags = place.tags.length
        ? `<div class="tag-chips">${place.tags
            .map((tag) => `<span class="tag-chip">${tag}</span>`)
            .join('')}</div>`
        : '';
      const sourceBadge = place.sourceUrl
        ? `<a href="${place.sourceUrl}" class="badge" target="_blank" rel="noopener">Source ↗</a>`
        : place.source
        ? `<span class="badge">${place.source}</span>`
        : '';

      card.innerHTML = `
        <div class="pill-row">
          <span class="pill emirate">${place.emirate}</span>
          ${place.area ? `<span class="pill">${place.area}</span>` : ''}
          <span class="pill">${place.theme}</span>
          <span class="pill${costClass}">${COST_LABELS[place.costTier] || 'Check source'}</span>
        </div>
        <h3>${place.name}</h3>
        <p>${place.notes || 'See linked source for highlights and watch-outs.'}</p>
        ${tags}
        <dl>
          <div>
            <dt>Location</dt>
            <dd>${place.location} · ${mapLink}</dd>
          </div>
          <div>
            <dt>Approx price</dt>
            <dd>${place.pricing || 'Check operator'}</dd>
          </div>
          <div>
            <dt>Best time</dt>
            <dd>${place.bestTime || 'See notes'}</dd>
          </div>
          <div>
            <dt>Best months</dt>
            <dd>${place.bestMonths || 'Year-round'}</dd>
          </div>
          <div>
            <dt>Category</dt>
            <dd>${place.category}</dd>
          </div>
        </dl>
        <div class="card-actions">
          ${place.source ? `<span class="source-name">${place.source}</span>` : '<span></span>'}
          ${sourceBadge}
        </div>
      `;

      refs.list.appendChild(card);
    });
  }

  function updateSummary(items) {
    const count = items.length;
    if (refs.resultsCount) {
      refs.resultsCount.textContent = `Showing ${count} experience${count === 1 ? '' : 's'}`;
    }

    if (refs.resultsInfo) {
      const active = [];
      if (state.emirate !== 'all') active.push(`Emirate: ${state.emirate}`);
      if (state.theme !== 'all') active.push(`Theme: ${state.theme}`);
      if (state.budget !== 'all') active.push(`Budget: ${COST_LABELS[state.budget] || state.budget}`);
      if (state.month !== 'all') {
        const month = MONTHS.find((m) => m.value === state.month);
        active.push(`Month: ${month ? month.label : state.month}`);
      }
      if (state.search) active.push(`Search: “${state.search}”`);
      refs.resultsInfo.textContent = active.length ? active.join(' · ') : 'No active filters';
    }
  }

  function enrichPlace(place) {
    const theme = THEME_MAP[place.category] || 'Other Highlights';
    const costTier = inferCostTier(place.pricing);
    const months = parseMonths(place.bestMonths);
    const area = place.area || deriveArea(place.emirate, place.name);
    const location = area ? `${area}, ${place.emirate}` : place.emirate;
    const mapsUrl = buildMapsUrl(place.name, location);
    const tags = deriveTags(place, theme, costTier);
    const searchIndex = [
      place.name,
      place.emirate,
      area,
      place.category,
      theme,
      place.pricing,
      place.bestMonths,
      place.bestTime,
      place.notes,
      tags.join(' '),
    ]
      .join(' ')
      .toLowerCase();

    return {
      ...place,
      area,
      theme,
      costTier,
      months,
      location,
      mapsUrl,
      tags,
      searchIndex,
    };
  }

  function deriveArea(emirate, name) {
    if (!name) return '';
    const match = name.match(/\(([^)]+)\)/);
    if (match) return match[1].trim();
    if (name.includes(emirate)) {
      return name.replace(emirate, '').replace(/[-,]/g, '').trim();
    }
    return '';
  }

  function buildMapsUrl(name, location) {
    const query = `${name} ${location}`.trim();
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
  }

  function deriveTags(place, theme, costTier) {
    const tags = new Set();
    tags.add(theme);
    tags.add(place.category);

    if (costTier === 'free') tags.add('Free-to-enter');
    if (costTier === 'budget') tags.add('Budget-friendly');
    if (costTier === 'premium' || costTier === 'luxury') tags.add('Premium pick');

    const note = (place.notes || '').toLowerCase();
    const pricing = (place.pricing || '').toLowerCase();

    if (note.includes('family') || note.includes('kids')) tags.add('Family friendly');
    if (note.includes('romantic') || note.includes('couple')) tags.add('Couples');
    if (note.includes('sunset')) tags.add('Sunset spot');
    if (note.includes('sunrise')) tags.add('Sunrise activity');
    if (note.includes('kayak') || note.includes('paddle') || note.includes('boat')) tags.add('On the water');
    if (note.includes('hike') || note.includes('trail')) tags.add('Hiking');
    if (note.includes('museum') || place.category === 'Museum') tags.add('Culture');
    if (note.includes('spa') || note.includes('wellness')) tags.add('Wellness');
    if (note.includes('wildlife') || place.category === 'Wildlife Park') tags.add('Wildlife');
    if (note.includes('adventure') || theme === 'Mountains & Adventure') tags.add('Adventure');
    if (note.includes('shopping')) tags.add('Shopping');
    if (pricing.includes('free')) tags.add('Free-to-enter');

    return Array.from(tags);
  }

  function inferCostTier(pricing = '') {
    if (!pricing) return 'info';
    const value = pricing.toLowerCase();
    if (value.includes('free') || value.includes('complimentary') || value.includes('no fee')) {
      return 'free';
    }

    const matches = [...pricing.matchAll(/\d+(?:\.\d+)?/g)].map((match) => parseFloat(match[0]));
    if (!matches.length) {
      return 'info';
    }

    const min = Math.min(...matches);
    const max = Math.max(...matches);
    const average = (min + max) / 2;

    if (average <= 120) return 'budget';
    if (average <= 400) return 'mid';
    if (average <= 1000) return 'premium';
    return 'luxury';
  }

  function parseMonths(input = '') {
    const all = MONTHS.map((m) => m.value);
    if (!input) return all;
    const value = input.toLowerCase();
    if (value.includes('year')) return all;

    const monthMatches = input.match(/[A-Za-z]{3}/g);
    if (!monthMatches) {
      return all;
    }

    const ranges = [];
    const tokens = input.split(/[,/&]+/);
    tokens.forEach((token) => {
      const months = token.match(/[A-Za-z]{3}/g);
      if (!months || !months.length) return;
      if (token.includes('–') || token.includes('-')) {
        const first = normaliseMonth(months[0]);
        const last = normaliseMonth(months[months.length - 1]);
        ranges.push(...expandRange(first, last));
      } else {
        ranges.push(...months.map((m) => normaliseMonth(m)));
      }
    });

    const cleaned = ranges.filter(Boolean);
    return cleaned.length ? Array.from(new Set(cleaned)) : all;
  }

  function normaliseMonth(token = '') {
    const lower = token.slice(0, 3).toLowerCase();
    const match = MONTHS.find((month) => month.value.startsWith(lower));
    return match ? match.value : null;
  }

  function expandRange(first, last) {
    if (!first || !last) return [];
    const order = MONTHS.map((m) => m.value);
    const start = order.indexOf(first);
    const end = order.indexOf(last);
    if (start === -1 || end === -1) return [];

    const result = [];
    let index = start;
    while (true) {
      result.push(order[index]);
      if (index === end) break;
      index = (index + 1) % order.length;
      if (index === start) break;
    }
    return result;
  }

  function sortPlaces(a, b) {
    return (
      a.emirate.localeCompare(b.emirate, 'en') ||
      a.theme.localeCompare(b.theme, 'en') ||
      a.name.localeCompare(b.name, 'en')
    );
  }

  if (!rawPlaces.length && refs.list) {
    refs.list.innerHTML = `
      <article class="place-card">
        <h3>Atlas data missing</h3>
        <p>The dataset failed to load. Ensure <code>assets/data/uae-places.js</code> is accessible and refresh the page.</p>
      </article>
    `;
  } else {
    init();
  }
})();
