/* ==========================================================================
   Maison Sillage — Browser Storage & Shared Store Utilities
   Stores only non-sensitive demo state: cart items, favourites, sample orders.
   ========================================================================== */

window.MaisonStore = (function () {
  const CART_KEY = "maison_sillage_cart";
  const FAVS_KEY = "maison_sillage_favourites";
  const ORDERS_KEY = "maison_sillage_orders";
  const SEEDED_KEY = "maison_sillage_demo_seeded";

  function readJson(key, fallback) {
    try {
      const raw = window.localStorage.getItem(key);
      if (!raw) return fallback;
      return JSON.parse(raw);
    } catch (err) {
      return fallback;
    }
  }

  function writeJson(key, value) {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch (err) {
      // Ignore quota/storage errors
    }
  }

  function ensureDemoSeed() {
    try {
      if (window.localStorage.getItem(SEEDED_KEY) === "1") {
        return;
      }
      // Pre-populate non-sensitive demo favourites and 1 sample order for dashboard clarity
      if (!window.localStorage.getItem(FAVS_KEY)) {
        writeJson(FAVS_KEY, ["santal-cendre", "iris-poudre"]);
      }
      if (!window.localStorage.getItem(ORDERS_KEY)) {
        writeJson(ORDERS_KEY, [
          {
            orderNumber: "MS-2026-1018",
            date: "14 October 2026",
            status: "Sample Order Delivered",
            items: [
              { id: "ambre-fumee", name: "Ambre Fumée", size: "50 ml", price: 210, quantity: 1 },
              { id: "neroli-matin", name: "Néroli Matin", size: "100 ml", price: 185, quantity: 1 }
            ],
            total: 395
          }
        ]);
      }
      window.localStorage.setItem(SEEDED_KEY, "1");
    } catch (err) {
      // Ignore storage errors
    }
  }

  function formatEuro(amount) {
    const num = Number(amount) || 0;
    return "€" + num.toLocaleString("en-IE", { minimumFractionDigits: 0, maximumFractionDigits: 0 });
  }

  function getPerfumeById(id) {
    const list = window.MAISON_SILLAGE_PERFUMES || [];
    return list.find(function (item) {
      return item.id === id;
    }) || null;
  }

  // Cart operations
  function getCart() {
    const raw = readJson(CART_KEY, []);
    if (!Array.isArray(raw)) return [];
    return raw.filter(function (entry) {
      return entry && entry.id && Number(entry.quantity) > 0 && getPerfumeById(entry.id);
    });
  }

  function saveCart(cart) {
    writeJson(CART_KEY, cart);
    syncHeader();
  }

  function addToCart(perfumeId, quantity) {
    const qty = Math.max(1, parseInt(quantity, 10) || 1);
    const perfume = getPerfumeById(perfumeId);
    if (!perfume) return false;

    const cart = getCart();
    const existing = cart.find(function (item) {
      return item.id === perfumeId;
    });

    if (existing) {
      existing.quantity += qty;
    } else {
      cart.push({ id: perfumeId, quantity: qty });
    }

    saveCart(cart);
    showToast("Added " + perfume.name + " to your bag.");
    return true;
  }

  function updateCartQuantity(perfumeId, nextQty) {
    const qty = parseInt(nextQty, 10);
    let cart = getCart();
    if (!qty || qty <= 0) {
      cart = cart.filter(function (item) {
        return item.id !== perfumeId;
      });
    } else {
      cart = cart.map(function (item) {
        if (item.id === perfumeId) {
          return { id: item.id, quantity: Math.min(20, qty) };
        }
        return item;
      });
    }
    saveCart(cart);
  }

  function removeFromCart(perfumeId) {
    const cart = getCart().filter(function (item) {
      return item.id !== perfumeId;
    });
    saveCart(cart);
  }

  function clearCart() {
    saveCart([]);
  }

  function getCartCount() {
    return getCart().reduce(function (sum, item) {
      return sum + item.quantity;
    }, 0);
  }

  function getCartTotal() {
    return getCart().reduce(function (sum, item) {
      const p = getPerfumeById(item.id);
      return sum + (p ? p.price * item.quantity : 0);
    }, 0);
  }

  // Favourites operations
  function getFavourites() {
    ensureDemoSeed();
    const favs = readJson(FAVS_KEY, []);
    if (!Array.isArray(favs)) return [];
    return favs.filter(function (id) {
      return Boolean(getPerfumeById(id));
    });
  }

  function isFavourite(perfumeId) {
    return getFavourites().indexOf(perfumeId) !== -1;
  }

  function toggleFavourite(perfumeId) {
    const perfume = getPerfumeById(perfumeId);
    if (!perfume) return false;
    const favs = getFavourites();
    const idx = favs.indexOf(perfumeId);
    let added = false;

    if (idx === -1) {
      favs.push(perfumeId);
      added = true;
      showToast("Saved " + perfume.name + " to demo favourites.");
    } else {
      favs.splice(idx, 1);
      showToast("Removed " + perfume.name + " from saved perfumes.");
    }
    writeJson(FAVS_KEY, favs);
    return added;
  }

  // Sample Orders operations
  function getSampleOrders() {
    ensureDemoSeed();
    const orders = readJson(ORDERS_KEY, []);
    return Array.isArray(orders) ? orders : [];
  }

  function createDemoOrder() {
    const cart = getCart();
    if (cart.length === 0) return null;

    const lineItems = cart.map(function (entry) {
      const p = getPerfumeById(entry.id);
      return {
        id: p.id,
        name: p.name,
        size: p.size,
        price: p.price,
        quantity: entry.quantity
      };
    });

    const total = lineItems.reduce(function (sum, item) {
      return sum + item.price * item.quantity;
    }, 0);

    const randomDigits = Math.floor(1000 + Math.random() * 9000);
    const today = new Date().toLocaleDateString("en-GB", {
      day: "numeric",
      month: "long",
      year: "numeric"
    });

    const order = {
      orderNumber: "MS-2026-" + randomDigits,
      date: today,
      status: "Demo Confirmation Created",
      items: lineItems,
      total: total
    };

    const existing = getSampleOrders();
    existing.unshift(order);
    writeJson(ORDERS_KEY, existing);
    clearCart();
    return order;
  }

  // Header & Toast UI helpers
  function syncHeader() {
    const count = getCartCount();
    const bagBadges = document.querySelectorAll("[data-bag-count]");
    bagBadges.forEach(function (el) {
      el.textContent = "Bag (" + count + ")";
    });

    const signedIn = window.MaisonAuth && window.MaisonAuth.isSignedIn();
    const authLinks = document.querySelectorAll("[data-auth-link]");
    authLinks.forEach(function (el) {
      if (signedIn) {
        el.textContent = "Sign Out";
        el.setAttribute("href", "#signout");
        el.setAttribute("data-action", "signout");
      } else {
        el.textContent = "Sign In";
        el.setAttribute("href", "signin.html");
        el.removeAttribute("data-action");
      }
    });
  }

  let toastTimer = null;
  function showToast(message) {
    let region = document.getElementById("toast-region");
    if (!region) {
      region = document.createElement("div");
      region.id = "toast-region";
      region.className = "toast-region";
      region.setAttribute("aria-live", "polite");
      document.body.appendChild(region);
    }

    region.innerHTML = "";
    const msgEl = document.createElement("div");
    msgEl.className = "toast-message";
    msgEl.textContent = message;
    region.appendChild(msgEl);

    window.requestAnimationFrame(function () {
      msgEl.classList.add("is-visible");
    });

    if (toastTimer) {
      window.clearTimeout(toastTimer);
    }
    toastTimer = window.setTimeout(function () {
      msgEl.classList.remove("is-visible");
    }, 2600);
  }

  return {
    formatEuro: formatEuro,
    getPerfumeById: getPerfumeById,
    getCart: getCart,
    addToCart: addToCart,
    updateCartQuantity: updateCartQuantity,
    removeFromCart: removeFromCart,
    clearCart: clearCart,
    getCartCount: getCartCount,
    getCartTotal: getCartTotal,
    getFavourites: getFavourites,
    isFavourite: isFavourite,
    toggleFavourite: toggleFavourite,
    getSampleOrders: getSampleOrders,
    createDemoOrder: createDemoOrder,
    syncHeader: syncHeader,
    showToast: showToast
  };
})();
