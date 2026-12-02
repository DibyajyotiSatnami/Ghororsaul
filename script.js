(() => {
  const WHATSAPP = "916900139450";

  // Price list (November 2026) — null = not available (MOQ 5 kg)
  const PRICES = {
    "Kunkuni Joha":   { 2: 378, 5: 930, 10: 1830, 25: 4475 },
    "Khorika Joha":   { 2: 358, 5: 880, 10: 1730, 25: 4225 },
    "Aijung":         { 2: null, 5: 445, 10: 870, 25: 2100 },
    "Parboiled Rice": { 2: null, 5: 595, 10: 1170, 25: 2875 },
  };
  const inr = (n) => "₹" + n.toLocaleString("en-IN");

  // Nav: scrolled state + mobile menu
  const nav = document.querySelector(".nav");
  const onScroll = () => nav.classList.toggle("is-scrolled", window.scrollY > 30);
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  const toggle = document.getElementById("navToggle");
  const links = document.getElementById("navLinks");
  toggle.addEventListener("click", () => {
    const open = links.classList.toggle("is-open");
    toggle.setAttribute("aria-expanded", open);
  });
  links.querySelectorAll("a").forEach((a) =>
    a.addEventListener("click", () => {
      links.classList.remove("is-open");
      toggle.setAttribute("aria-expanded", "false");
    })
  );

  // Reveal on scroll
  const io = new IntersectionObserver(
    (entries) => entries.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add("is-visible"); io.unobserve(e.target); }
    }),
    { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
  );
  document.querySelectorAll(".reveal").forEach((el, i) => {
    el.style.transitionDelay = (i % 4) * 90 + "ms";
    io.observe(el);
  });

  // Order builder -> WhatsApp
  const variety = document.getElementById("orderVariety");
  const size = document.getElementById("orderSize");
  const qty = document.getElementById("orderQty");
  const total = document.getElementById("orderTotal");

  const fillSizes = () => {
    const p = PRICES[variety.value];
    const prev = size.value;
    size.innerHTML = Object.entries(p)
      .filter(([, v]) => v)
      .map(([kg, v]) => `<option value="${kg}">${kg} kg — ${inr(v)}</option>`)
      .join("");
    if ([...size.options].some((o) => o.value === prev)) size.value = prev;
    update();
  };
  const clampQty = () => {
    let q = parseInt(qty.value, 10);
    if (!Number.isFinite(q) || q < 1) q = 1;
    if (q > 50) q = 50;
    qty.value = q;
    return q;
  };
  const update = () => {
    total.textContent = inr(PRICES[variety.value][size.value] * clampQty());
  };

  variety.addEventListener("change", fillSizes);
  size.addEventListener("change", update);
  qty.addEventListener("change", update);
  document.getElementById("qtyMinus").addEventListener("click", () => { qty.value = Math.max(1, clampQty() - 1); update(); });
  document.getElementById("qtyPlus").addEventListener("click", () => { qty.value = Math.min(50, clampQty() + 1); update(); });

  document.getElementById("orderForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const q = clampQty();
    const price = PRICES[variety.value][size.value];
    const msg =
      `Hello Ghoror Saul! 🌾 I would like to order:\n\n` +
      `• ${variety.value} — ${size.value} kg × ${q}\n` +
      `Estimated total: ${inr(price * q)}\n\n` +
      `Please share payment and delivery details. Thank you!`;
    window.open(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(msg)}`, "_blank", "noopener");
  });

  // Pre-select variety when clicking a card's "See prices"
  document.querySelectorAll(".card").forEach((card) => {
    card.querySelector(".card__link").addEventListener("click", () => {
      variety.value = card.dataset.variety;
      fillSizes();
    });
  });

  fillSizes();

  // Briefly show the floating WhatsApp label as an invitation
  const wa = document.querySelector(".wa-float");
  setTimeout(() => wa.classList.add("show-label"), 2500);
  setTimeout(() => wa.classList.remove("show-label"), 7500);

  document.getElementById("year").textContent = new Date().getFullYear();
})();
