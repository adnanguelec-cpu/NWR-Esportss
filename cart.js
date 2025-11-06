// Simple cart: stored in localStorage as [{ id, name, priceId, unitAmount, quantity }]
// Replace STRIPE Price IDs with your own.
const STRIPE_PRICES = {
  hoodie: 'price_XXXXXXXXXXXX', // <- paste your Price ID here
  // add more products as needed
};

function getCart() {
  try { return JSON.parse(localStorage.getItem('nwr-cart') || '[]'); }
  catch { return []; }
}
function setCart(items) {
  localStorage.setItem('nwr-cart', JSON.stringify(items));
}

function currency(cents) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format((cents || 0) / 100);
}

function renderCart() {
  const items = getCart();
  const list = document.getElementById('cartItems');
  const totalEl = document.getElementById('cartTotal');
  const btn = document.getElementById('checkoutBtn');

  if (!items.length) {
    list.innerHTML = '<p style="color:#a8b3d6">Your cart is empty.</p>';
    totalEl.textContent = '';
    btn.disabled = true;
    btn.style.opacity = 0.6;
    return;
  }

  btn.disabled = false; btn.style.opacity = 1;

  list.innerHTML = items.map((it, idx) => `
    <div style="display:flex; justify-content:space-between; align-items:center; gap:12px; padding:10px 0; border-bottom:1px solid rgba(255,255,255,0.06);">
      <div>
        <div style="font-weight:700;color:#eaf0ff">${it.name || it.id}</div>
        <div style="color:#a8b3d6">${currency(it.unitAmount)} · Qty: ${it.quantity || 1}</div>
      </div>
      <div style="display:flex; gap:8px;">
        <button data-idx="${idx}" data-act="dec" class="btn-small">-</button>
        <button data-idx="${idx}" data-act="inc" class="btn-small">+</button>
        <button data-idx="${idx}" data-act="del" class="btn-small" title="Remove">✕</button>
      </div>
    </div>
  `).join('');

  const total = items.reduce((sum, it) => sum + (it.unitAmount * (it.quantity || 1)), 0);
  totalEl.textContent = `Total: ${currency(total)}`;
}
document.addEventListener('click', (e) => {
  const btn = e.target.closest('button.btn-small');
  if (!btn) return;
  const idx = +btn.getAttribute('data-idx');
  const act = btn.getAttribute('data-act');
  const items = getCart();
  if (!items[idx]) return;
  if (act === 'inc') items[idx].quantity = (items[idx].quantity || 1) + 1;
  if (act === 'dec') items[idx].quantity = Math.max(1, (items[idx].quantity || 1) - 1);
  if (act === 'del') items.splice(idx, 1);
  setCart(items);
  renderCart();
});

document.getElementById('checkoutBtn')?.addEventListener('click', async () => {
  const errorEl = document.getElementById('cartError');
  errorEl.style.display = 'none';

  const items = getCart();
  if (!items.length) return;

  // Build Stripe line_items using saved priceId or mapping
  const lineItems = items.map(it => {
    const price = it.priceId || STRIPE_PRICES[it.id];
    return { price, quantity: it.quantity || 1 };
  });

  if (lineItems.some(i => !i.price)) {
    errorEl.textContent = 'Missing Stripe Price IDs. Please configure STRIPE_PRICES or item.priceId.';
    errorEl.style.display = 'block';
    return;
  }

  try {
    const resp = await fetch('/api/create-checkout-session', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ items: lineItems })
    });
    const data = await resp.json();
    if (!resp.ok) throw new Error(data.error || 'Checkout failed');
    window.location.href = data.url;
  } catch (err) {
    errorEl.textContent = err.message || 'Unable to start checkout.';
    errorEl.style.display = 'block';
  }
});

document.addEventListener('DOMContentLoaded', renderCart);
