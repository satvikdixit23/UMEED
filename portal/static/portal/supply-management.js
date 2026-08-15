
const API_URL = '/api/supplies/';

var supplies = [];
var categoryFilter = 'all';
var statusFilter = 'all';
var search = '';
var editingId = null;

// ──────────────────────────────────────────────
// Helpers
// ──────────────────────────────────────────────
function qs(sel) { return document.querySelector(sel); }
function qsa(sel) { return Array.from(document.querySelectorAll(sel)); }

function deriveStatus(qty, minStock) {
  if (qty === 0) return 'critical';
  if (qty < minStock) return 'low';
  return 'available';
}

function todayStr() {
  var d = new Date();
  return d.getFullYear() + '-' +
    String(d.getMonth() + 1).padStart(2, '0') + '-' +
    String(d.getDate()).padStart(2, '0');
}

function fmt(n) {
  return Number(n).toLocaleString();
}

// Category display metadata
var CATEGORY_META = {
  food: { label: 'Food', cls: '' },
  water: { label: 'Water', cls: '' },
  medical: { label: 'Medical', cls: '' },
  shelter: { label: 'Shelter', cls: '' },
  equipment: { label: 'Equipment', cls: '' }
};

// Status display metadata
var STATUS_META = {
  available: { label: 'Available', cls: '' },
  low: { label: 'Low Stock', cls: '' },
  critical: { label: 'Critical', cls: '' },
  unavailable: { label: 'Unavailable', cls: '' }
};

function getDerived() {
  // Apply filters and search
  var filtered = supplies.filter(function (item) {
    var matchesCategory =
      categoryFilter === 'all' ||
      item.category === categoryFilter;

    var derivedStatus = deriveStatus(item.quantity, item.minStock);

    var matchesStatus =
      statusFilter === 'all' ||
      item.status === statusFilter ||
      derivedStatus === statusFilter;

    var searchText = search.toLowerCase();

    var matchesSearch =
      !searchText ||
      item.name.toLowerCase().includes(searchText) ||
      item.category.toLowerCase().includes(searchText) ||
      item.location.toLowerCase().includes(searchText);

    return matchesCategory && matchesStatus && matchesSearch;
  });

  // Low-stock and critical items
  var lowStock = supplies.filter(function (item) {
    return item.quantity > 0 && item.quantity < item.minStock;
  });

  var critical = supplies.filter(function (item) {
    return item.quantity === 0;
  });

  // Unique warehouse/location names
  var warehouses = [];
  supplies.forEach(function (item) {
    if (item.location && warehouses.indexOf(item.location) === -1) {
      warehouses.push(item.location);
    }
  });

  // Total units
  var totalItems = supplies.reduce(function (total, item) {
    return total + Number(item.quantity || 0);
  }, 0);

  // Allocation data by category
  var allocMap = {};

  supplies.forEach(function (item) {
    var category = item.category || 'other';

    if (!allocMap[category]) {
      allocMap[category] = {
        count: 0,
        total: 0,
        available: 0,
        allocated: 0
      };
    }

    var data = allocMap[category];

    data.count += 1;
    data.total += Number(item.quantity || 0);

    if (item.status === 'available') {
      data.available += Number(item.quantity || 0);
    } else {
      data.allocated += Number(item.quantity || 0);
    }
  });

  return {
    totalItems: totalItems,
    lowStock: lowStock,
    critical: critical,
    warehouses: warehouses,
    filtered: filtered,
    allocMap: allocMap
  };
}

// ──────────────────────────────────────────────
// Derived data
// ──────────────────────────────────────────────
async function loadSupplies() {
  try {
    const response = await fetch(API_URL);

    if (!response.ok) {
      throw new Error('API error: ' + response.status);
    }

    const data = await response.json();

    supplies = data.map(function (item) {
      return {
        id: item.id,
        name: item.name,
        category: item.category,
        quantity: item.quantity,
        minStock: item.min_stock,
        unit: item.unit,
        status: item.status,
        location: item.location,
        lastUpdated: item.last_updated
      };
    });

    render();

  } catch (error) {
    console.error('Could not load supplies:', error);
    alert('Could not connect to the Django API. Make sure the Django server is running.');
  }
}
// ──────────────────────────────────────────────
// Render
// ──────────────────────────────────────────────
function renderSummary(data) {
  var html =
    '<div class="supply-summary__card">' +
    '<div class="supply-summary__icon" style="background:var(--teal-050);color:var(--teal-deep)">' +
    '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7l8-4 8 4v8l-8 4-8-4z" /><path d="M12 11v8" /><path d="M4 7l8 4 8-4" /></svg>' +
    '</div>' +
    '<div>' +
    '<strong class="supply-summary__num">' + fmt(data.totalItems) + '</strong>' +
    '<span class="supply-summary__label">Total Items in Stock</span>' +
    '</div>' +
    '</div>' +
    '<div class="supply-summary__card">' +
    '<div class="supply-summary__icon" style="background:#fff1e0;color:var(--gold)">' +
    '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4c-2.2 0-4 1.9-4 4.3V13H6.5a1 1 0 0 0-.7 1.7L7 16h10l1.2-1.3a1 1 0 0 0-.7-1.7H16V8.3C16 5.9 14.2 4 12 4Z" /><path d="M10 19a2 2 0 0 0 4 0" /><path d="M12 2.5v1.2" /></svg>' +
    '</div>' +
    '<div>' +
    '<strong class="supply-summary__num">' + data.lowStock.length + '</strong>' +
    '<span class="supply-summary__label">Low-Stock Items</span>' +
    '</div>' +
    '</div>' +
    '<div class="supply-summary__card">' +
    '<div class="supply-summary__icon" style="background:#fbe6df;color:var(--rust)">' +
    '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4c-2.2 0-4 1.9-4 4.3V13H6.5a1 1 0 0 0-.7 1.7L7 16h10l1.2-1.3a1 1 0 0 0-.7-1.7H16V8.3C16 5.9 14.2 4 12 4Z" /><path d="M10 19a2 2 0 0 0 4 0" /><path d="M12 2.5v1.2" /></svg>' +
    '</div>' +
    '<div>' +
    '<strong class="supply-summary__num" style="color:var(--rust)">' + data.critical.length + '</strong>' +
    '<span class="supply-summary__label">Critical / Empty Items</span>' +
    '</div>' +
    '</div>' +
    '<div class="supply-summary__card">' +
    '<div class="supply-summary__icon" style="background:#e9f0f7;color:var(--ink-soft)">' +
    '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3c3.6 0 6 2.3 6 5.6 0 3.7-3.7 8.3-6 12.4C9.7 16.9 6 12.3 6 8.6 6 5.3 8.4 3 12 3Z" /><circle cx="12" cy="8.4" r="2.1" /></svg>' +
    '</div>' +
    '<div>' +
    '<strong class="supply-summary__num">' + data.warehouses.length + '</strong>' +
    '<span class="supply-summary__label">Warehouses Active</span>' +
    '</div>' +
    '</div>';
  qs('#supplySummary').innerHTML = html;
}

function renderTable(items) {
  var tbody = qs('#supplyTableBody');
  if (items.length === 0) {
    tbody.innerHTML = '<tr><td colspan="8" class="supply-table__empty">No supplies match the current filters.</td></tr>';
    return;
  }

  var html = '';
  items.forEach(function (item) {
    var cat = CATEGORY_META[item.category] || { label: item.category, cls: '' };
    var st = STATUS_META[item.status] || { label: item.status, cls: '' };
    var rowCls = '';
    if (item.quantity === 0 || item.status === 'critical') rowCls = 'supply-row--critical';
    else if (item.status === 'low') rowCls = 'supply-row--low';

    html += '<tr class="' + rowCls + '">' +
      '<td class="supply-table__name">' + item.name + '</td>' +
      '<td><span class="supply-cat ' + cat.cls + '">' + cat.label + '</span></td>' +
      '<td class="supply-table__qty"><strong>' + fmt(item.quantity) + '</strong><span class="supply-table__unit"> ' + item.unit + '</span></td>' +
      '<td class="supply-table__qty"><span class="supply-table__unit">' + fmt(item.minStock) + ' ' + item.unit + '</span></td>' +
      '<td><span class="supply-status ' + st.cls + '">' + st.label + '</span></td>' +
      '<td class="supply-table__loc">' + item.location + '</td>' +
      '<td class="supply-table__date">' + item.lastUpdated + '</td>' +
      '<td>' +
      '<button class="supply-edit-btn" data-id="' + item.id + '" title="Edit item">✏️</button>' +
      '<button class="supply-delete-btn" data-id="' + item.id + '" title="Delete item">🗑️</button>' +
      '</td>' +
      '</tr>';
  });
  tbody.innerHTML = html;

  // Attach edit handlers
  qsa('.supply-delete-btn').forEach(function (btn) {
  btn.addEventListener('click', async function () {
    var id = Number(btn.getAttribute('data-id'));

    var item = supplies.find(function (supply) {
      return supply.id === id;
    });

    if (!item) return;

    var confirmed = confirm(
      'Are you sure you want to delete "' + item.name + '"?'
    );

    if (!confirmed) return;

    try {
      var response = await fetch(API_URL + id + '/', {
        method: 'DELETE'
      });

      if (!response.ok) {
        throw new Error('Delete failed: ' + response.status);
      }

      // Reload from Django database
      await loadSupplies();

    } catch (error) {
      console.error('Could not delete supply:', error);
      alert('Could not delete the supply.');
    }
  });
});
}

function renderAllocation(allocMap) {
  var grid = qs('#allocationGrid');
  var keys = Object.keys(allocMap);
  if (keys.length === 0) {
    grid.innerHTML = '';
    return;
  }

  var html = '';
  keys.forEach(function (cat) {
    var data = allocMap[cat];
    var meta = CATEGORY_META[cat] || { label: cat, cls: '' };
    var availPct = data.total > 0 ? Math.round((data.available / data.total) * 100) : 0;
    var allocPct = data.total > 0 ? Math.round((data.allocated / data.total) * 100) : 0;

    html += '<div class="supply-alloc-card">' +
      '<div class="supply-alloc-card__top">' +
      '<span class="supply-cat ' + meta.cls + '">' + meta.label + '</span>' +
      '<span class="supply-alloc-card__count">' + data.count + ' items</span>' +
      '</div>' +
      '<div class="supply-alloc-card__bars">' +
      '<div class="supply-alloc-bar">' +
      '<span class="supply-alloc-bar__label">Available</span>' +
      '<div class="supply-alloc-bar__track"><div class="supply-alloc-bar__fill supply-alloc-bar__fill--avail" style="width:' + availPct + '%"></div></div>' +
      '<span class="supply-alloc-bar__val">' + fmt(data.available) + '</span>' +
      '</div>' +
      '<div class="supply-alloc-bar">' +
      '<span class="supply-alloc-bar__label">Deployed</span>' +
      '<div class="supply-alloc-bar__track"><div class="supply-alloc-bar__fill supply-alloc-bar__fill--deploy" style="width:' + allocPct + '%"></div></div>' +
      '<span class="supply-alloc-bar__val">' + fmt(data.allocated) + '</span>' +
      '</div>' +
      '</div>' +
      '<div class="supply-alloc-card__total">Total: <strong>' + fmt(data.total) + '</strong> units</div>' +
      '</div>';
  });
  grid.innerHTML = html;
}

function render() {
  var data = getDerived();
  renderSummary(data);
  renderTable(data.filtered);
  renderAllocation(data.allocMap);
}

// ──────────────────────────────────────────────
// Modal
// ──────────────────────────────────────────────
function openModal(title, submitLabel) {
  qs('#modalTitle').textContent = title;
  qs('#modalSubmitBtn').textContent = submitLabel;
  qs('#supplyModal').classList.remove('hidden');
}

function closeModal() {
  qs('#supplyModal').classList.add('hidden');
  editingId = null;
}

function openEdit(id) {
  var item = supplies.filter(function (s) { return s.id === id; })[0];
  if (!item) return;
  editingId = id;
  qs('#formName').value = item.name;
  qs('#formCategory').value = item.category;
  qs('#formUnit').value = item.unit;
  qs('#formQuantity').value = item.quantity;
  qs('#formMinStock').value = item.minStock;
  qs('#formLocation').value = item.location;
  openModal('Update Supply', 'Update Item');
}

function resetForm() {
  qs('#supplyForm').reset();
  qs('#formCategory').value = 'food';
  editingId = null;
}

// ──────────────────────────────────────────────
// Event listeners
// ──────────────────────────────────────────────
// Filters
qs('#categoryFilter').addEventListener('change', function () {
  categoryFilter = this.value;
  render();
});

qs('#statusFilter').addEventListener('change', function () {
  statusFilter = this.value;
  render();
});

// Search with debounce
var searchTimeout = null;
qs('#searchInput').addEventListener('input', function () {
  if (searchTimeout) clearTimeout(searchTimeout);
  searchTimeout = setTimeout(function () {
    search = qs('#searchInput').value;
    render();
  }, 150);
});

// Add button
qs('#addSupplyBtn').addEventListener('click', function () {
  resetForm();
  openModal('Add New Supply', 'Add Item');
});

// Modal close
qs('#modalCloseBtn').addEventListener('click', closeModal);
qs('#modalCancelBtn').addEventListener('click', closeModal);
qs('#supplyModal').addEventListener('click', function (e) {
  if (e.target === this) closeModal();
});

// Form submit
qs('#supplyForm').addEventListener('submit', async function (e) {
  e.preventDefault();

  var name = qs('#formName').value.trim();
  var category = qs('#formCategory').value;
  var unit = qs('#formUnit').value.trim();
  var quantity = Number(qs('#formQuantity').value);
  var minStock = Number(qs('#formMinStock').value);
  var location = qs('#formLocation').value.trim();

  var status = deriveStatus(quantity, minStock);

  var supplyData = {
    name: name,
    category: category,
    unit: unit,
    quantity: quantity,
    min_stock: minStock,
    status: status,
    location: location
  };

  try {
    var response;

    if (editingId) {
      // UPDATE existing item in Django
      response = await fetch(API_URL + editingId + '/', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(supplyData)
      });
    } else {
      // CREATE new item in Django
      response = await fetch(API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(supplyData)
      });
    }

    if (!response.ok) {
      var errorText = await response.text();
      console.error('API error:', errorText);
      throw new Error('Request failed: ' + response.status);
    }

    closeModal();
    resetForm();

    // Reload data from database
    await loadSupplies();

  } catch (error) {
    console.error('Save failed:', error);
    alert('Could not save the supply. Check that the Django server is running.');
  }
});

// ──────────────────────────────────────────────
// Navbar (supply page)
// ──────────────────────────────────────────────
var navbar = qs('.nav');
window.addEventListener('scroll', function () {
  if (window.scrollY > 12) {
    navbar.classList.add('nav--scrolled');
  } else {
    navbar.classList.remove('nav--scrolled');
  }
});

var burgerBtn = qs('#burgerBtn');
var drawer = qs('#drawer');
var scrim = qs('#scrim');

function toggleDrawer(open) {
  if (open === undefined) open = !drawer.classList.contains('nav__drawer--open');
  if (open) {
    drawer.classList.add('nav__drawer--open');
    scrim.classList.add('nav__scrim--on');
    burgerBtn.setAttribute('aria-expanded', 'true');
    burgerBtn.setAttribute('aria-label', 'Close menu');
    burgerBtn.innerHTML =
      '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg>';
    document.body.style.overflow = 'hidden';
  } else {
    drawer.classList.remove('nav__drawer--open');
    scrim.classList.remove('nav__scrim--on');
    burgerBtn.setAttribute('aria-expanded', 'false');
    burgerBtn.setAttribute('aria-label', 'Open menu');
    burgerBtn.innerHTML =
      '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16" /></svg>';
    document.body.style.overflow = '';
  }
}

if (burgerBtn) {
  burgerBtn.addEventListener('click', function () { toggleDrawer(); });
}
if (scrim) {
  scrim.addEventListener('click', function () { toggleDrawer(false); });
}
qsa('#drawer a').forEach(function (a) {
  a.addEventListener('click', function () { toggleDrawer(false); });
});

// ──────────────────────────────────────────────
// Init
// ──────────────────────────────────────────────
loadSupplies();
