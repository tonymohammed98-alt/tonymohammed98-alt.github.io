// MT Bokra live content: loads the shop's saved content from Supabase and updates the page.
(async () => {
  const slug = window.SHOP_SLUG;
  if (!slug) return;
  if (!window.MTB) await new Promise(r => { const s = document.createElement("script"); s.src = "/_live/config.js"; s.onload = r; s.onerror = r; document.head.appendChild(s); });
  const C = window.MTB; if (!C || C.url.startsWith("SUPABASE")) return;
  let d;
  try {
    const r = await fetch(`${C.url}/rest/v1/shops?slug=eq.${encodeURIComponent(slug)}&select=data`, { headers: { apikey: C.key, Authorization: "Bearer " + C.key } });
    d = (await r.json())[0]?.data;
  } catch (e) { return; }
  if (!d) return;
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const AR = s => String(s).replace(/\d/g, x => "٠١٢٣٤٥٦٧٨٩"[x]);
  const intl = p => { p = String(p || "").replace(/\D/g, ""); return p.startsWith("20") ? p : "20" + p.replace(/^0/, ""); };
  if (d.name) { $$("h1.disp, .brand b").forEach(e => e.textContent = d.name); document.title = d.name; }
  if (d.tagline && $("#tagline")) $("#tagline").textContent = d.tagline;
  if (d.addr && $("#addrTxt")) $("#addrTxt").textContent = d.addr;
  if (d.phone) {
    const p = String(d.phone).replace(/\D/g, "");
    if ($("#phoneTxt")) $("#phoneTxt").textContent = `${p.slice(0, 3)} ${p.slice(3, 7)} ${p.slice(7)}`;
    $$('a[href^="tel:"]').forEach(a => a.href = "tel:+" + intl(p));
  }
  const wa = intl(d.whatsapp || d.phone);
  if (d.whatsapp || d.phone) $$('a[href*="wa.me/"]').forEach(a => a.href = a.href.replace(/wa\.me\/\d+/, "wa.me/" + wa));
  if (Array.isArray(d.hours) && d.hours.length) {
    const hs = $$(".card p.hrs"); const anchor = hs[0]?.previousElementSibling || $("#addrTxt")?.parentElement;
    hs.forEach(e => e.remove());
    let after = anchor;
    d.hours.forEach(([a, b]) => { const p = document.createElement("p"); p.className = "hrs"; p.innerHTML = `<b>${esc(a)}</b><span>${esc(b)}</span>`; after.after(p); after = p; });
  }
  const photos = (d.photos || []).filter(Boolean);
  if (photos.length) {
    const hero = $(".hero > img"); if (hero) hero.src = photos[0];
    const g = $("#gal"); if (g) g.innerHTML = photos.map(u => `<img src="${esc(u)}" alt="" loading="lazy">`).join("");
    const pics = $(".about .pics"); if (pics) pics.innerHTML = photos.slice(1, 3).concat(photos.length < 2 ? [photos[0]] : []).map(u => `<img src="${esc(u)}" alt="" loading="lazy" class="rv in">`).join("");
    const shop = $(".shop img"); if (shop) shop.src = photos[photos.length > 1 ? photos.length - 1 : 0];
  }
  if (d.menu && Object.keys(d.menu).length) {
    const old = $("#tabs"), tabs = old.cloneNode(false); old.replaceWith(tabs);
    const list = $("#menuList");
    const price = p => (p === "" || p == null) ? "اسأل على واتساب" : (/^\d+$/.test(String(p)) ? AR(p) + " ج" : p);
    const show = k => {
      tabs.querySelectorAll(".tab").forEach(t => t.classList.toggle("on", t.dataset.k === k));
      list.innerHTML = (d.menu[k] || []).map(([n, ds, p]) => `<a class="item" target="_blank" href="https://wa.me/${wa}?text=${encodeURIComponent("عايز: " + n)}"><div><h3>${esc(n)}</h3>${ds ? `<small>${esc(ds)}</small>` : ""}</div><span class="price">${esc(price(p))}</span></a>`).join("");
    };
    tabs.innerHTML = Object.keys(d.menu).map(k => `<button class="tab" data-k="${esc(k)}">${esc(k)}</button>`).join("");
    tabs.addEventListener("click", e => { const b = e.target.closest(".tab"); if (b) show(b.dataset.k); });
    show(Object.keys(d.menu)[0]);
  }
  if (d.demo === false) { const r = $(".ribbon"); if (r) r.remove(); const c = $("#custom"); if (c) c.closest("section").remove(); }
})();
