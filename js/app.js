/* ==========================================================================
   Maison Sillage — Page Controllers & Interactive UI
   ========================================================================== */

(function () {
  "use strict";

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function renderFallbackMarkup(perfume) {
    return (
      '<div class="img-fallback">' +
      '<span class="section-kicker" style="margin-bottom:0.25rem;">Maison Sillage</span>' +
      '<span class="img-fallback-title">' + escapeHtml(perfume.name) + "</span>" +
      '<span style="font-size:0.8rem;margin-top:0.25rem;">' + escapeHtml(perfume.family) + " · " + escapeHtml(perfume.size) + "</span>" +
      "</div>"
    );
  }

  function renderProductCard(perfume) {
    const isFav = window.MaisonStore.isFavourite(perfume.id);
    const detailUrl = "product.html?id=" + encodeURIComponent(perfume.id);

    return (
      '<article class="product-card" data-perfume-id="' + escapeHtml(perfume.id) + '">' +
        '<a class="product-thumb-wrap" href="' + detailUrl + '" aria-label="View ' + escapeHtml(perfume.name) + '">' +
          '<img src="' + escapeHtml(perfume.image) + '" alt="' + escapeHtml(perfume.alt || perfume.name) + '" loading="lazy" data-fallback-name="' + escapeHtml(perfume.name) + '">' +
        "</a>" +
        '<div class="product-card-body">' +
          '<div class="product-card-meta">' + escapeHtml(perfume.family) + " · " + escapeHtml(perfume.size) + "</div>" +
          '<h3 class="product-card-title"><a href="' + detailUrl + '">' + escapeHtml(perfume.name) + "</a></h3>" +
          '<p class="product-card-desc">' + escapeHtml(perfume.description) + "</p>" +
          '<div class="product-card-footer">' +
            '<span class="product-price tabular-nums">' + window.MaisonStore.formatEuro(perfume.price) + "</span>" +
            '<div class="product-card-actions">' +
              '<button type="button" class="btn btn-quiet btn-sm" data-toggle-fav="' + escapeHtml(perfume.id) + '" aria-pressed="' + (isFav ? "true" : "false") + '">' +
                (isFav ? "Saved" : "Save") +
              "</button>" +
              '<button type="button" class="btn btn-primary btn-sm" data-add-cart="' + escapeHtml(perfume.id) + '">' +
                "Add to Bag" +
              "</button>" +
            "</div>" +
          "</div>" +
        "</div>" +
      "</article>"
    );
  }

  function attachImageFallbacks(container) {
    const imgs = (container || document).querySelectorAll("img[data-fallback-name]");
    imgs.forEach(function (img) {
      img.addEventListener("error", function () {
        const id = img.closest("[data-perfume-id]") && img.closest("[data-perfume-id]").getAttribute("data-perfume-id");
        const perfume = (id && window.MaisonStore.getPerfumeById(id)) || {
          name: img.getAttribute("data-fallback-name") || "Maison Sillage",
          family: "Fragrance",
          size: "50 ml"
        };
        const parent = img.parentElement;
        if (parent) {
          parent.innerHTML = renderFallbackMarkup(perfume);
        }
      }, { once: true });
    });
  }

  function initGlobalHeader() {
    window.MaisonStore.syncHeader();

    // Sign-out click delegation across desktop & mobile links
    document.addEventListener("click", function (event) {
      const signOutTarget = event.target.closest('[data-action="signout"]');
      if (signOutTarget) {
        event.preventDefault();
        window.MaisonAuth.signOut();
        return;
      }

      const addCartBtn = event.target.closest("[data-add-cart]");
      if (addCartBtn) {
        const id = addCartBtn.getAttribute("data-add-cart");
        window.MaisonStore.addToCart(id, 1);
        return;
      }

      const favBtn = event.target.closest("[data-toggle-fav]");
      if (favBtn) {
        const id = favBtn.getAttribute("data-toggle-fav");
        const nowFav = window.MaisonStore.toggleFavourite(id);
        favBtn.setAttribute("aria-pressed", nowFav ? "true" : "false");
        favBtn.textContent = nowFav ? "Saved" : "Save";
        if (document.body.getAttribute("data-page") === "dashboard") {
          renderDashboardSaved();
        }
      }
    });

    // Mobile drawer toggle
    const menuToggle = document.getElementById("mobile-menu-toggle");
    const mobileDrawer = document.getElementById("mobile-drawer");
    if (menuToggle && mobileDrawer) {
      menuToggle.addEventListener("click", function () {
        const isOpen = mobileDrawer.classList.toggle("is-open");
        menuToggle.setAttribute("aria-expanded", isOpen ? "true" : "false");
      });
    }
  }

  /* ------------------------------------------------------------------------
     1. Homepage Controller
     ------------------------------------------------------------------------ */
  function initHomePage() {
    const grid = document.getElementById("featured-grid");
    if (!grid) return;

    const featured = (window.MAISON_SILLAGE_PERFUMES || []).filter(function (p) {
      return p.featured;
    }).slice(0, 4);

    grid.innerHTML = featured.map(renderProductCard).join("");
    attachImageFallbacks(grid);
  }

  /* ------------------------------------------------------------------------
     2. Shop Page Controller (Search, Family Filter, Price Sort)
     ------------------------------------------------------------------------ */
  function initShopPage() {
    const grid = document.getElementById("shop-grid");
    const searchInput = document.getElementById("shop-search");
    const sortSelect = document.getElementById("shop-sort");
    const filterContainer = document.getElementById("family-filters");
    const resultsCount = document.getElementById("results-count");
    if (!grid || !searchInput || !sortSelect || !filterContainer) return;

    const families = window.FRAGRANCE_FAMILIES || ["All"];
    const params = new URLSearchParams(window.location.search);
    const initialFamily = params.get("family");

    const state = {
      query: params.get("q") || "",
      family: families.indexOf(initialFamily) !== -1 ? initialFamily : "All",
      sort: "featured"
    };

    searchInput.value = state.query;

    function renderFilterButtons() {
      filterContainer.innerHTML = families.map(function (family) {
        const active = state.family === family ? "true" : "false";
        return (
          '<button type="button" class="filter-tab" data-family="' + escapeHtml(family) + '" aria-pressed="' + active + '">' +
          escapeHtml(family) +
          "</button>"
        );
      }).join("");
    }

    function applyFiltersAndRender() {
      const all = (window.MAISON_SILLAGE_PERFUMES || []).slice();
      const q = state.query.trim().toLowerCase();

      let filtered = all.filter(function (p) {
        const matchesFamily = state.family === "All" || p.family === state.family;
        if (!matchesFamily) return false;
        if (!q) return true;

        const haystack = [
          p.name,
          p.family,
          p.description,
          p.topNotes.join(" "),
          p.heartNotes.join(" "),
          p.baseNotes.join(" ")
        ].join(" ").toLowerCase();

        return haystack.indexOf(q) !== -1;
      });

      if (state.sort === "price-asc") {
        filtered.sort(function (a, b) { return a.price - b.price; });
      } else if (state.sort === "price-desc") {
        filtered.sort(function (a, b) { return b.price - a.price; });
      } else if (state.sort === "name-asc") {
        filtered.sort(function (a, b) { return a.name.localeCompare(b.name); });
      }

      if (resultsCount) {
        resultsCount.textContent = filtered.length + (filtered.length === 1 ? " fragrance" : " fragrances") + " shown";
      }

      if (filtered.length === 0) {
        grid.innerHTML =
          '<div class="empty-state" style="grid-column:1 / -1;">' +
            "<h3>No fragrances match your selection</h3>" +
            "<p>Try clearing your search term or switching back to all fragrance families.</p>" +
            '<button type="button" class="btn btn-secondary" id="reset-shop-filters">Reset Filters</button>' +
          "</div>";
        const resetBtn = document.getElementById("reset-shop-filters");
        if (resetBtn) {
          resetBtn.addEventListener("click", function () {
            state.query = "";
            state.family = "All";
            state.sort = "featured";
            searchInput.value = "";
            sortSelect.value = "featured";
            renderFilterButtons();
            applyFiltersAndRender();
          });
        }
        return;
      }

      grid.innerHTML = filtered.map(renderProductCard).join("");
      attachImageFallbacks(grid);
    }

    filterContainer.addEventListener("click", function (event) {
      const btn = event.target.closest("[data-family]");
      if (!btn) return;
      state.family = btn.getAttribute("data-family");
      renderFilterButtons();
      applyFiltersAndRender();
    });

    searchInput.addEventListener("input", function () {
      state.query = searchInput.value;
      applyFiltersAndRender();
    });

    sortSelect.addEventListener("change", function () {
      state.sort = sortSelect.value;
      applyFiltersAndRender();
    });

    renderFilterButtons();
    applyFiltersAndRender();
  }

  /* ------------------------------------------------------------------------
     3. Product Detail Page Controller
     ------------------------------------------------------------------------ */
  function initProductPage() {
    const mount = document.getElementById("product-detail-mount");
    const relatedGrid = document.getElementById("related-grid");
    if (!mount) return;

    const params = new URLSearchParams(window.location.search);
    const requestedId = params.get("id");
    const all = window.MAISON_SILLAGE_PERFUMES || [];
    const perfume = window.MaisonStore.getPerfumeById(requestedId) || all[0];

    if (!perfume) {
      mount.innerHTML = '<div class="empty-state"><h3>Fragrance not found</h3><p><a class="btn btn-primary" href="shop.html">Return to Shop</a></p></div>';
      return;
    }

    document.title = perfume.name + " — Maison Sillage";
    const breadcrumbName = document.getElementById("breadcrumb-name");
    if (breadcrumbName) {
      breadcrumbName.textContent = perfume.name;
    }

    let quantity = 1;
    const isFav = window.MaisonStore.isFavourite(perfume.id);

    mount.innerHTML =
      '<div class="pdp-grid" data-perfume-id="' + escapeHtml(perfume.id) + '">' +
        '<div class="pdp-gallery">' +
          '<img src="' + escapeHtml(perfume.image) + '" alt="' + escapeHtml(perfume.alt || perfume.name) + '" data-fallback-name="' + escapeHtml(perfume.name) + '">' +
        "</div>" +
        '<div class="pdp-info">' +
          '<span class="section-kicker">' + escapeHtml(perfume.family) + " · " + escapeHtml(perfume.concentration) + "</span>" +
          "<h1>" + escapeHtml(perfume.name) + "</h1>" +
          '<div class="pdp-price-row">' +
            '<span class="pdp-price tabular-nums">' + window.MaisonStore.formatEuro(perfume.price) + "</span>" +
            '<span class="meta-line"><span>' + escapeHtml(perfume.size) + '</span><span class="meta-sep" aria-hidden="true">·</span><span>Hand-poured in small batches</span></span>' +
          "</div>" +
          '<p class="pdp-description">' + escapeHtml(perfume.description) + "</p>" +
          '<div class="purchase-controls">' +
            '<div class="qty-stepper" aria-label="Quantity">' +
              '<button type="button" class="qty-btn" id="pdp-qty-dec" aria-label="Decrease quantity">−</button>' +
              '<span class="qty-value tabular-nums" id="pdp-qty-val">1</span>' +
              '<button type="button" class="qty-btn" id="pdp-qty-inc" aria-label="Increase quantity">+</button>' +
            "</div>" +
            '<button type="button" class="btn btn-primary" id="pdp-add-btn">Add to Bag — ' + window.MaisonStore.formatEuro(perfume.price) + "</button>" +
            '<button type="button" class="btn btn-secondary" data-toggle-fav="' + escapeHtml(perfume.id) + '" aria-pressed="' + (isFav ? "true" : "false") + '">' +
              (isFav ? "Saved" : "Save") +
            "</button>" +
          "</div>" +
          '<div class="olfactory-pyramid">' +
            "<h2>Olfactory Pyramid</h2>" +
            '<div class="notes-table">' +
              '<div class="note-row"><span class="note-tier">Top Notes</span><span class="note-list">' + escapeHtml(perfume.topNotes.join(", ")) + "</span></div>" +
              '<div class="note-row"><span class="note-tier">Heart Notes</span><span class="note-list">' + escapeHtml(perfume.heartNotes.join(", ")) + "</span></div>" +
              '<div class="note-row"><span class="note-tier">Base Notes</span><span class="note-list">' + escapeHtml(perfume.baseNotes.join(", ")) + "</span></div>" +
            "</div>" +
          "</div>" +
        "</div>" +
      "</div>";

    attachImageFallbacks(mount);

    const qtyVal = document.getElementById("pdp-qty-val");
    const addBtn = document.getElementById("pdp-add-btn");
    const decBtn = document.getElementById("pdp-qty-dec");
    const incBtn = document.getElementById("pdp-qty-inc");

    function updateQtyDisplay() {
      qtyVal.textContent = String(quantity);
      addBtn.textContent = "Add to Bag — " + window.MaisonStore.formatEuro(perfume.price * quantity);
    }

    decBtn.addEventListener("click", function () {
      if (quantity > 1) {
        quantity -= 1;
        updateQtyDisplay();
      }
    });

    incBtn.addEventListener("click", function () {
      if (quantity < 10) {
        quantity += 1;
        updateQtyDisplay();
      }
    });

    addBtn.addEventListener("click", function () {
      window.MaisonStore.addToCart(perfume.id, quantity);
    });

    if (relatedGrid) {
      const related = all.filter(function (item) {
        return item.id !== perfume.id;
      }).sort(function (a, b) {
        const aSame = a.family === perfume.family ? 0 : 1;
        const bSame = b.family === perfume.family ? 0 : 1;
        return aSame - bSame;
      }).slice(0, 3);

      relatedGrid.innerHTML = related.map(renderProductCard).join("");
      attachImageFallbacks(relatedGrid);
    }
  }

  /* ------------------------------------------------------------------------
     4. Cart & Demo Checkout Page Controller
     ------------------------------------------------------------------------ */
  function initCartPage() {
    const mount = document.getElementById("cart-mount");
    if (!mount) return;

    function renderCart(completedOrder) {
      if (completedOrder) {
        const itemsHtml = completedOrder.items.map(function (item) {
          return (
            '<div class="order-line-item">' +
              "<span>" + escapeHtml(item.name) + " (" + escapeHtml(item.size) + ") × " + item.quantity + "</span>" +
              '<span class="tabular-nums">' + window.MaisonStore.formatEuro(item.price * item.quantity) + "</span>" +
            "</div>"
          );
        }).join("");

        mount.innerHTML =
          '<div class="confirmation-card">' +
            '<span class="status-label">Demo Checkout · Sample Order Confirmed</span>' +
            '<h2 style="margin-bottom:0.5rem;">Order ' + escapeHtml(completedOrder.orderNumber) + "</h2>" +
            '<p style="margin-bottom:1.5rem;">Your sample order confirmation has been recorded in browser storage for this demo session. No payment details or personal information were collected.</p>' +
            '<div class="order-lines" style="padding:1rem 0;border-top:1px solid var(--border-hairline);border-bottom:1px solid var(--border-hairline);margin-bottom:1.25rem;">' +
              itemsHtml +
            "</div>" +
            '<div class="summary-total" style="border-top:0;padding-top:0;margin-top:0;margin-bottom:1.75rem;">' +
              "<span>Sample Total</span>" +
              '<span class="tabular-nums">' + window.MaisonStore.formatEuro(completedOrder.total) + "</span>" +
            "</div>" +
            '<div style="display:flex;flex-wrap:wrap;gap:0.75rem;">' +
              '<a href="dashboard.html" class="btn btn-primary">View in My Dashboard</a>' +
              '<a href="shop.html" class="btn btn-secondary">Continue Browsing</a>' +
            "</div>" +
          "</div>";
        return;
      }

      const cart = window.MaisonStore.getCart();
      if (cart.length === 0) {
        mount.innerHTML =
          '<div class="empty-state">' +
            "<h3>Your shopping bag is currently empty</h3>" +
            "<p>Explore our twelve small-batch fragrances to add a bottle to your bag.</p>" +
            '<a href="shop.html" class="btn btn-primary">Browse All 12 Fragrances</a>' +
          "</div>";
        return;
      }

      const rowsHtml = cart.map(function (entry) {
        const p = window.MaisonStore.getPerfumeById(entry.id);
        const lineTotal = p.price * entry.quantity;
        const detailUrl = "product.html?id=" + encodeURIComponent(p.id);
        return (
          '<div class="cart-row" data-perfume-id="' + escapeHtml(p.id) + '">' +
            '<a href="' + detailUrl + '" class="cart-thumb">' +
              '<img src="' + escapeHtml(p.image) + '" alt="' + escapeHtml(p.name) + '" data-fallback-name="' + escapeHtml(p.name) + '">' +
            "</a>" +
            "<div>" +
              '<h3 class="cart-item-title"><a href="' + detailUrl + '">' + escapeHtml(p.name) + "</a></h3>" +
              '<div class="meta-line"><span>' + escapeHtml(p.family) + '</span><span class="meta-sep" aria-hidden="true">·</span><span>' + escapeHtml(p.size) + '</span><span class="meta-sep" aria-hidden="true">·</span><span class="tabular-nums">' + window.MaisonStore.formatEuro(p.price) + " each</span></div>" +
            "</div>" +
            '<div class="cart-item-controls">' +
              '<div class="qty-stepper">' +
                '<button type="button" class="qty-btn" data-cart-dec="' + escapeHtml(p.id) + '" aria-label="Decrease quantity of ' + escapeHtml(p.name) + '">−</button>' +
                '<span class="qty-value tabular-nums">' + entry.quantity + "</span>" +
                '<button type="button" class="qty-btn" data-cart-inc="' + escapeHtml(p.id) + '" aria-label="Increase quantity of ' + escapeHtml(p.name) + '">+</button>' +
              "</div>" +
              '<div style="display:flex;align-items:center;gap:0.75rem;">' +
                '<strong class="tabular-nums">' + window.MaisonStore.formatEuro(lineTotal) + "</strong>" +
                '<button type="button" class="btn btn-quiet btn-sm" data-cart-remove="' + escapeHtml(p.id) + '">Remove</button>' +
              "</div>" +
            "</div>" +
          "</div>"
        );
      }).join("");

      const subtotal = window.MaisonStore.getCartTotal();
      const shippingLabel = "Complimentary (Demo)";

      mount.innerHTML =
        '<div class="cart-layout">' +
          '<section aria-label="Bag items">' +
            '<div class="cart-items-list">' + rowsHtml + "</div>" +
          "</section>" +
          '<aside class="summary-panel" aria-label="Order summary">' +
            "<h2>Order Summary</h2>" +
            '<div class="summary-line"><span>Subtotal</span><span class="tabular-nums">' + window.MaisonStore.formatEuro(subtotal) + "</span></div>" +
            '<div class="summary-line"><span>Atelier Courier</span><span>' + shippingLabel + "</span></div>" +
            '<div class="summary-total"><span>Total</span><span class="tabular-nums">' + window.MaisonStore.formatEuro(subtotal) + "</span></div>" +
            '<div class="demo-notice">' +
              "<strong>Demo Checkout:</strong> Selecting Place Demo Order creates a sample confirmation in your browser only. No payment card, billing address, or personal details are requested or stored." +
            "</div>" +
            '<div style="display:grid;gap:0.75rem;margin-top:1.35rem;">' +
              '<button type="button" class="btn btn-bronze" id="place-demo-order">Place Demo Order</button>' +
              '<a href="shop.html" class="btn btn-secondary">Continue Shopping</a>' +
            "</div>" +
          "</aside>" +
        "</div>";

      attachImageFallbacks(mount);

      mount.querySelectorAll("[data-cart-dec]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          const id = btn.getAttribute("data-cart-dec");
          const current = window.MaisonStore.getCart().find(function (i) { return i.id === id; });
          if (current) {
            window.MaisonStore.updateCartQuantity(id, current.quantity - 1);
            renderCart(null);
          }
        });
      });

      mount.querySelectorAll("[data-cart-inc]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          const id = btn.getAttribute("data-cart-inc");
          const current = window.MaisonStore.getCart().find(function (i) { return i.id === id; });
          if (current) {
            window.MaisonStore.updateCartQuantity(id, current.quantity + 1);
            renderCart(null);
          }
        });
      });

      mount.querySelectorAll("[data-cart-remove]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          const id = btn.getAttribute("data-cart-remove");
          window.MaisonStore.removeFromCart(id);
          renderCart(null);
        });
      });

      const checkoutBtn = document.getElementById("place-demo-order");
      if (checkoutBtn) {
        checkoutBtn.addEventListener("click", function () {
          const order = window.MaisonStore.createDemoOrder();
          if (order) {
            renderCart(order);
          }
        });
      }
    }

    renderCart(null);
  }

  /* ------------------------------------------------------------------------
     5. Sign-In Page Controller (Demo Account)
     ------------------------------------------------------------------------ */
  function initSignInPage() {
    const form = document.getElementById("demo-signin-form");
    const usernameInput = document.getElementById("demo-username");
    const passwordInput = document.getElementById("demo-password");
    const errorBox = document.getElementById("signin-error");
    const fillBtn = document.getElementById("fill-demo-credentials");
    const credUserEl = document.getElementById("public-demo-user");
    const credPassEl = document.getElementById("public-demo-pass");

    if (!form || !usernameInput || !passwordInput) return;

    const creds = window.MaisonAuth.getDemoCredentials();
    if (credUserEl) credUserEl.textContent = creds.username;
    if (credPassEl) credPassEl.textContent = creds.password;

    if (window.MaisonAuth.isSignedIn()) {
      window.location.href = "dashboard.html";
      return;
    }

    if (fillBtn) {
      fillBtn.addEventListener("click", function () {
        usernameInput.value = creds.username;
        passwordInput.value = creds.password;
        if (errorBox) {
          errorBox.hidden = true;
        }
      });
    }

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      const result = window.MaisonAuth.signIn(usernameInput.value, passwordInput.value);
      if (result.ok) {
        window.location.href = "dashboard.html";
      } else if (errorBox) {
        errorBox.textContent = result.error;
        errorBox.hidden = false;
      }
    });
  }

  /* ------------------------------------------------------------------------
     6. Dashboard Page Controller (Demo Profile, Saved Perfumes, Sample Orders)
     ------------------------------------------------------------------------ */
  function renderDashboardSaved() {
    const savedGrid = document.getElementById("dashboard-saved-grid");
    if (!savedGrid) return;

    const favIds = window.MaisonStore.getFavourites();
    if (favIds.length === 0) {
      savedGrid.innerHTML =
        '<div class="empty-state" style="grid-column:1 / -1;">' +
          "<h3>No saved fragrances yet</h3>" +
          "<p>Select Save on any bottle in the shop to keep a shortlist here.</p>" +
          '<a href="shop.html" class="btn btn-secondary">Browse Catalogue</a>' +
        "</div>";
      return;
    }

    const perfumes = favIds
      .map(function (id) { return window.MaisonStore.getPerfumeById(id); })
      .filter(Boolean);

    savedGrid.innerHTML = perfumes.map(renderProductCard).join("");
    attachImageFallbacks(savedGrid);
  }

  function initDashboardPage() {
    const signedOutView = document.getElementById("dashboard-signed-out");
    const signedInView = document.getElementById("dashboard-signed-in");
    if (!signedOutView || !signedInView) return;

    const profile = window.MaisonAuth.getDemoProfile();
    if (!profile) {
      signedOutView.hidden = false;
      signedInView.hidden = true;
      return;
    }

    signedOutView.hidden = true;
    signedInView.hidden = false;

    const nameEl = document.getElementById("profile-name");
    const handleEl = document.getElementById("profile-handle");
    const sinceEl = document.getElementById("profile-since");
    const familiesEl = document.getElementById("profile-families");
    const atelierEl = document.getElementById("profile-atelier");

    if (nameEl) nameEl.textContent = profile.fullName;
    if (handleEl) handleEl.textContent = profile.handle;
    if (sinceEl) sinceEl.textContent = profile.memberSince;
    if (familiesEl) familiesEl.textContent = profile.preferredFamilies;
    if (atelierEl) atelierEl.textContent = profile.homeAtelier;

    const signOutBtn = document.getElementById("dashboard-signout-btn");
    if (signOutBtn) {
      signOutBtn.addEventListener("click", function () {
        window.MaisonAuth.signOut();
      });
    }

    renderDashboardSaved();

    const ordersList = document.getElementById("dashboard-orders-list");
    if (ordersList) {
      const orders = window.MaisonStore.getSampleOrders();
      if (orders.length === 0) {
        ordersList.innerHTML =
          '<div class="empty-state">' +
            "<h3>No sample orders yet</h3>" +
            "<p>Place a demo order from the bag page to see a sample receipt appear here.</p>" +
            '<a href="shop.html" class="btn btn-secondary">Explore Shop</a>' +
          "</div>";
      } else {
        ordersList.innerHTML = orders.map(function (order) {
          const itemsMarkup = order.items.map(function (item) {
            return (
              '<div class="order-line-item">' +
                "<span>" + escapeHtml(item.name) + " (" + escapeHtml(item.size) + ") × " + item.quantity + "</span>" +
                '<span class="tabular-nums">' + window.MaisonStore.formatEuro(item.price * item.quantity) + "</span>" +
              "</div>"
            );
          }).join("");

          return (
            '<article class="order-card">' +
              '<div class="order-card-head">' +
                "<div>" +
                  '<strong style="display:block;">' + escapeHtml(order.orderNumber) + "</strong>" +
                  '<span class="meta-line"><span>' + escapeHtml(order.date) + '</span><span class="meta-sep" aria-hidden="true">·</span><span>' + escapeHtml(order.status) + "</span></span>" +
                "</div>" +
                '<strong class="tabular-nums">' + window.MaisonStore.formatEuro(order.total) + "</strong>" +
              "</div>" +
              '<div class="order-lines">' + itemsMarkup + "</div>" +
            "</article>"
          );
        }).join("");
      }
    }
  }

  /* ------------------------------------------------------------------------
     Bootstrap
     ------------------------------------------------------------------------ */
  document.addEventListener("DOMContentLoaded", function () {
    initGlobalHeader();

    const page = document.body.getAttribute("data-page");
    if (page === "home") initHomePage();
    else if (page === "shop") initShopPage();
    else if (page === "product") initProductPage();
    else if (page === "cart") initCartPage();
    else if (page === "signin") initSignInPage();
    else if (page === "dashboard") initDashboardPage();
  });
})();
