    // 1. PRODUCTS DATA
    let PRODUCTS = [];

        // 2. STATE MANAGEMENT
        let currentView = 'home';
        let cart = JSON.parse(localStorage.getItem('matcharap_cart') || '[]');
        let wishlist = JSON.parse(localStorage.getItem('matcharap_wishlist') || '[]');
        let activeCategory = 'all';
        let appliedDiscount = 0;
        let ME = null;      // logged-in user from the database session (null = guest)
        let CSRF = '';      // token the server requires on every POST
        const GMAIL = /^[a-z0-9._%+-]+@gmail\.com$/i;

        // 3. INITIALIZATION
        async function api(url, data) {
            const res = await fetch(url, data
                ? { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-CSRF': CSRF }, body: JSON.stringify(data) }
                : { cache: 'no-store' });
            const body = await res.json().catch(() => ({}));
            if (!res.ok) { const err = new Error(body.error || res.status); err.status = res.status; throw err; }
            return body;
        }

        // Shows "Log in" for guests, or a link to the right dashboard for customers/admins
        async function loadAccount() {
            try { ({ user: ME, csrf: CSRF } = await api('api/me.php')); } catch { ME = null; }
            const label = !ME ? 'Log in' : ME.role === 'admin' ? 'Admin Dashboard' : 'My Dashboard';
            const href = !ME ? 'login.php' : ME.role === 'admin' ? 'admin/index.php' : 'customer/index.php';
            ['account-btn', 'account-btn-mobile'].forEach(id => { const a = document.getElementById(id); if (a) a.href = href; });
            const l = document.getElementById('account-label'); if (l) l.textContent = label;
            const m = document.getElementById('account-btn-mobile'); if (m) m.textContent = ME ? label : 'Log in / Sign up';
        }

        // Real-time menu: re-checks the database every 10 seconds and redraws only if something changed
        let menuSnapshot = '';
        async function refreshMenu() {
            try {
                const fresh = await api('api/products.php');
                const snap = JSON.stringify(fresh);
                if (snap === menuSnapshot) return;
                const first = menuSnapshot === '';
                menuSnapshot = snap;
                PRODUCTS = fresh;
                if (!first) {
                    renderHomeFeatured();
                    renderCatalog();
                    if (currentView === 'cart') renderCartView();
                }
            } catch { /* keep the current menu if the network hiccups */ }
        }

        window.addEventListener('DOMContentLoaded', async () => {
            loadAccount();
            await refreshMenu();
            if (!PRODUCTS.length) { showToast('Could not load the menu. Please refresh.', 'fa-triangle-exclamation'); return; }
            setInterval(refreshMenu, 10000);
            // Drop removed items and refresh old prices saved in the browser
            cart = cart.filter(i => PRODUCTS.some(p => p.id === i.productId));
            cart.forEach(i => { const p = PRODUCTS.find(x => x.id === i.productId); i.price = p.price; i.image = p.image; });
            wishlist = wishlist.filter(id => PRODUCTS.some(p => p.id === id));
            const top = Math.max(600, Math.ceil(Math.max(0, ...PRODUCTS.map(p => p.price)) / 20) * 20);
            const range = document.getElementById('price-range');
            range.max = range.value = range.defaultValue = top;
            document.getElementById('price-range-val').innerText = `₱${top}`;
            updateCartBadge();
            updateWishlistBadge();
            renderHomeFeatured();
            renderCatalog();
        });

        // 4. NAVIGATION & VIEWS
        function navigateTo(viewId) {
            currentView = viewId;
            document.querySelectorAll('.page-view').forEach(view => view.classList.add('hidden'));
            const target = document.getElementById(`view-${viewId}`);
            if (target) {
                target.classList.remove('hidden');
                window.scrollTo({ top: 0, behavior: 'smooth' });
            }

            // Update Nav Highlights
            document.querySelectorAll('.nav-btn').forEach(btn => {
                btn.classList.remove('text-matcha-600', 'font-semibold');
                btn.classList.add('text-coffee-500');
            });
            const activeNav = document.getElementById(`nav-${viewId}`);
            if (activeNav) {
                activeNav.classList.remove('text-coffee-500');
                activeNav.classList.add('text-matcha-600', 'font-semibold');
            }

            if (viewId === 'cart') renderCartView();
        }

        function toggleMobileMenu() {
            const menu = document.getElementById('mobile-menu');
            menu.classList.toggle('hidden');
        }

        // 5. TOAST NOTIFICATIONS
        function showToast(message, icon = 'fa-circle-check') {
            const container = document.getElementById('toast-container');
            const toast = document.createElement('div');
            toast.className = 'bg-coffee-700 text-cream text-xs font-semibold px-4 py-3 rounded-xl shadow-xl flex items-center gap-2.5 pointer-events-auto animate-fade-in border border-coffee-500';
            toast.innerHTML = `<i class="fa-solid ${icon} text-matcha-300 text-sm"></i> <span>${message}</span>`;
            container.appendChild(toast);
            setTimeout(() => {
                toast.classList.add('opacity-0', 'transition-opacity', 'duration-300');
                setTimeout(() => toast.remove(), 300);
            }, 2500);
        }

        // 6. RENDER FUNCTIONS
        function renderProductCard(p) {
            const isWishlisted = wishlist.includes(p.id);
            return `
                <div class="bg-white rounded-2xl border border-matcha-100 overflow-hidden shadow-sm hover:shadow-md transition duration-300 flex flex-col group">
                    <div class="relative h-48 bg-cream overflow-hidden">
                        <img src="${p.image}" alt="${p.title}" class="w-full h-full object-cover group-hover:scale-105 transition duration-500">
                        <button onclick="toggleWishlist('${p.id}')" class="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/80 backdrop-blur-sm flex items-center justify-center text-xs ${isWishlisted ? 'text-red-500' : 'text-coffee-400'} hover:scale-110 transition">
                            <i class="${isWishlisted ? 'fa-solid' : 'fa-regular'} fa-heart"></i>
                        </button>
                        <button onclick="openQuickView('${p.id}')" class="absolute bottom-3 left-1/2 -translate-x-1/2 px-3 py-1.5 bg-coffee-700/90 text-white rounded-full text-[11px] font-semibold opacity-0 group-hover:opacity-100 transition duration-300 backdrop-blur-sm">
                            Quick View
                        </button>
                    </div>
                    <div class="p-5 flex flex-col flex-grow justify-between space-y-3">
                        <div>
                            <div class="flex items-center justify-between text-[11px] text-coffee-400 mb-1">
                                <span>${p.category}</span>
                                <span class="text-amber-500 font-semibold flex items-center gap-1">
                                    <i class="fa-solid fa-star"></i> ${p.rating}
                                </span>
                            </div>
                            <h3 onclick="openProductDetail('${p.id}')" class="font-serif font-bold text-coffee-600 hover:text-matcha-600 transition cursor-pointer text-sm line-clamp-1">${p.title}</h3>
                            <p class="text-xs text-coffee-400 line-clamp-2 mt-1">${p.description}</p>
                        </div>
                        <div class="flex items-center justify-between pt-2 border-t border-coffee-50">
                            <span class="font-bold text-matcha-600 text-sm">₱${p.price.toFixed(2)}</span>
                            <button onclick="quickAddToCart('${p.id}')" class="px-3.5 py-1.5 bg-matcha-600 hover:bg-matcha-700 text-white rounded-lg text-xs font-semibold transition flex items-center gap-1.5">
                                <i class="fa-solid fa-plus text-[10px]"></i> Add
                            </button>
                        </div>
                    </div>
                </div>
            `;
        }

        function renderHomeFeatured() {
            const grid = document.getElementById('home-featured-grid');
            if (grid) {
                grid.innerHTML = PRODUCTS.slice(0, 4).map(renderProductCard).join('');
            }
        }

        function renderCatalog() {
            const grid = document.getElementById('catalog-products-grid');
            if (!grid) return;

            let filtered = PRODUCTS.filter(p => {
                const matchesCat = activeCategory === 'all' || p.category === activeCategory;
                const searchVal = document.getElementById('catalog-search')?.value.toLowerCase() || '';
                const matchesSearch = p.title.toLowerCase().includes(searchVal) || p.description.toLowerCase().includes(searchVal);
                const maxPrice = parseFloat(document.getElementById('price-range')?.value || 600);
                const matchesPrice = p.price <= maxPrice;
                return matchesCat && matchesSearch && matchesPrice;
            });

            // Sorting
            const sortVal = document.getElementById('catalog-sort')?.value || 'popular';
            if (sortVal === 'price-low') filtered.sort((a,b) => a.price - b.price);
            if (sortVal === 'price-high') filtered.sort((a,b) => b.price - a.price);
            if (sortVal === 'rating') filtered.sort((a,b) => b.rating - a.rating);

            const emptyMsg = document.getElementById('no-products-msg');
            if (filtered.length === 0) {
                grid.innerHTML = '';
                emptyMsg?.classList.remove('hidden');
            } else {
                emptyMsg?.classList.add('hidden');
                grid.innerHTML = filtered.map(renderProductCard).join('');
            }
        }

        function setCategoryFilter(cat) {
            activeCategory = cat;
            document.querySelectorAll('.cat-btn').forEach(btn => {
                if (btn.dataset.cat === cat) {
                    btn.className = 'cat-btn active px-4 py-2 rounded-full text-xs font-semibold transition whitespace-nowrap bg-matcha-600 text-white';
                } else {
                    btn.className = 'cat-btn px-4 py-2 rounded-full text-xs font-semibold transition whitespace-nowrap bg-cream text-coffee-600 border border-coffee-100 hover:bg-matcha-50';
                }
            });
            renderCatalog();
        }

        function applyCatalogFilters() {
            const val = document.getElementById('price-range').value;
            document.getElementById('price-range-val').innerText = `₱${val}`;
            renderCatalog();
        }

        function resetFilters() {
            activeCategory = 'all';
            document.getElementById('catalog-search').value = '';
            const range = document.getElementById('price-range');
            range.value = range.max;
            document.getElementById('price-range-val').innerText = `₱${range.max}`;
            setCategoryFilter('all');
        }

        // 7. PRODUCT DETAIL VIEW
        function openProductDetail(productId) {
            const p = PRODUCTS.find(item => item.id === productId);
            if (!p) return;

            const container = document.getElementById('product-detail-container');
            const isDrink = p.category.includes('Drink') || p.category.includes('Fusion');

            container.innerHTML = `
                <div class="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
                    <div class="rounded-2xl overflow-hidden bg-cream border border-coffee-50 h-80 sm:h-96">
                        <img src="${p.image}" alt="${p.title}" class="w-full h-full object-cover">
                    </div>
                    <div class="space-y-5">
                        <div>
                            <span class="text-matcha-600 text-xs font-semibold tracking-wider uppercase">${p.category}</span>
                            <h1 class="font-serif text-2xl sm:text-3xl font-bold text-coffee-600 mt-1">${p.title}</h1>
                            <div class="flex items-center gap-2 mt-2 text-xs">
                                <span class="text-amber-500 font-bold"><i class="fa-solid fa-star"></i> ${p.rating}</span>
                                <span class="text-coffee-300">(${p.reviewsCount} customer reviews)</span>
                            </div>
                        </div>

                        <p class="text-sm text-coffee-400 leading-relaxed">${p.description}</p>
                        
                        <div class="p-3.5 bg-cream rounded-xl text-xs text-coffee-500 space-y-1">
                            <span class="font-bold block text-coffee-600">Key Ingredients:</span>
                            <p>${p.ingredients}</p>
                        </div>

                        ${isDrink ? `
                            <!-- Beverage Customizations -->
                            <div class="space-y-3 pt-2">
                                <div>
                                    <label class="block text-xs font-bold text-coffee-600 mb-1">Serving Size</label>
                                    <div class="flex gap-2">
                                        <button onclick="selectOption(this, 'size-opt')" class="size-opt active px-3 py-1.5 border border-matcha-600 bg-matcha-50 text-matcha-700 rounded-lg text-xs font-semibold">Regular (12oz)</button>
                                        <button onclick="selectOption(this, 'size-opt')" class="size-opt px-3 py-1.5 border border-coffee-100 bg-cream text-coffee-600 rounded-lg text-xs">Large (16oz +₱30)</button>
                                    </div>
                                </div>
                                <div>
                                    <label class="block text-xs font-bold text-coffee-600 mb-1">Sweetness Level</label>
                                    <div class="flex gap-2">
                                        <button onclick="selectOption(this, 'sweet-opt')" class="sweet-opt px-3 py-1.5 border border-coffee-100 bg-cream text-coffee-600 rounded-lg text-xs">0%</button>
                                        <button onclick="selectOption(this, 'sweet-opt')" class="sweet-opt active px-3 py-1.5 border border-matcha-600 bg-matcha-50 text-matcha-700 rounded-lg text-xs font-semibold">50% Standard</button>
                                        <button onclick="selectOption(this, 'sweet-opt')" class="sweet-opt px-3 py-1.5 border border-coffee-100 bg-cream text-coffee-600 rounded-lg text-xs">100% Extra</button>
                                    </div>
                                </div>
                                <div>
                                    <label class="block text-xs font-bold text-coffee-600 mb-1">Milk Choice</label>
                                    <select id="p-detail-milk" class="bg-cream border border-coffee-100 rounded-lg px-3 py-2 text-xs text-coffee-600 w-full focus:outline-none">
                                        <option>Fresh Dairy Milk</option>
                                        <option>Oat Milk (+₱25)</option>
                                        <option>Almond Milk (+₱25)</option>
                                    </select>
                                </div>
                            </div>
                        ` : ''}

                        <div class="flex items-center gap-4 pt-4 border-t border-coffee-50">
                            <div class="flex items-center border border-coffee-100 rounded-xl bg-cream">
                                <button onclick="adjustDetailQty(-1)" class="px-3 py-2 text-coffee-600 hover:text-matcha-600 font-bold">-</button>
                                <span id="detail-qty" class="px-3 py-2 text-xs font-bold text-coffee-600">1</span>
                                <button onclick="adjustDetailQty(1)" class="px-3 py-2 text-coffee-600 hover:text-matcha-600 font-bold">+</button>
                            </div>
                            <button onclick="addDetailToCart('${p.id}')" class="flex-grow py-3 bg-matcha-600 hover:bg-matcha-700 text-white font-bold rounded-xl text-xs shadow-md transition">
                                Add to Cart • ₱${p.price.toFixed(2)}
                            </button>
                        </div>
                    </div>
                </div>
            `;

            navigateTo('product-detail');
        }

        function selectOption(btn, groupClass) {
            document.querySelectorAll(`.${groupClass}`).forEach(b => {
                b.className = `${groupClass} px-3 py-1.5 border border-coffee-100 bg-cream text-coffee-600 rounded-lg text-xs`;
            });
            btn.className = `${groupClass} active px-3 py-1.5 border border-matcha-600 bg-matcha-50 text-matcha-700 rounded-lg text-xs font-semibold`;
        }

        function adjustDetailQty(delta) {
            const el = document.getElementById('detail-qty');
            let q = parseInt(el.innerText) + delta;
            if (q < 1) q = 1;
            el.innerText = q;
        }

        function addDetailToCart(productId) {
            const p = PRODUCTS.find(item => item.id === productId);
            if (!p) return;

            const qty = parseInt(document.getElementById('detail-qty').innerText);
            const size = document.querySelector('.size-opt.active')?.innerText || 'Standard';
            const sweetness = document.querySelector('.sweet-opt.active')?.innerText || 'Standard';
            const milk = document.getElementById('p-detail-milk')?.value || 'Standard';

            const cartItem = {
                cartId: `${p.id}-${Date.now()}`,
                productId: p.id,
                title: p.title,
                price: p.price,
                image: p.image,
                quantity: qty,
                options: { size, sweetness, milk }
            };

            cart.push(cartItem);
            saveCart();
            showToast(`Added ${qty}x ${p.title} to basket!`);
        }

        // 8. QUICK VIEW MODAL
        function openQuickView(productId) {
            const p = PRODUCTS.find(item => item.id === productId);
            if (!p) return;

            const content = document.getElementById('quick-view-content');
            content.innerHTML = `
                <div class="h-60 rounded-2xl overflow-hidden bg-cream">
                    <img src="${p.image}" alt="${p.title}" class="w-full h-full object-cover">
                </div>
                <div class="space-y-3">
                    <span class="text-matcha-600 text-[10px] font-bold uppercase">${p.category}</span>
                    <h3 class="font-serif text-xl font-bold text-coffee-600">${p.title}</h3>
                    <p class="text-xs text-coffee-400 line-clamp-3">${p.description}</p>
                    <div class="text-base font-bold text-matcha-600">₱${p.price.toFixed(2)}</div>
                    <button onclick="quickAddToCart('${p.id}'); closeQuickViewModal();" class="w-full py-2.5 bg-matcha-600 hover:bg-matcha-700 text-white font-bold rounded-xl text-xs transition">
                        Add to Basket
                    </button>
                </div>
            `;
            document.getElementById('quick-view-modal').classList.remove('hidden');
        }

        function closeQuickViewModal() {
            document.getElementById('quick-view-modal').classList.add('hidden');
        }

        // 9. CART LOGIC
        function quickAddToCart(productId) {
            const p = PRODUCTS.find(item => item.id === productId);
            if (!p) return;

            const existing = cart.find(i => i.productId === productId && !i.options);
            if (existing) {
                existing.quantity += 1;
            } else {
                cart.push({
                    cartId: `${p.id}-${Date.now()}`,
                    productId: p.id,
                    title: p.title,
                    price: p.price,
                    image: p.image,
                    quantity: 1,
                    options: null
                });
            }

            saveCart();
            showToast(`Added ${p.title} to basket`);
        }

        function saveCart() {
            localStorage.setItem('matcharap_cart', JSON.stringify(cart));
            updateCartBadge();
        }

        function updateCartBadge() {
            const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
            const badge = document.getElementById('cart-count-badge');
            if (badge) {
                badge.innerText = totalItems;
                if (totalItems > 0) {
                    badge.classList.remove('scale-0');
                    badge.classList.add('scale-100');
                } else {
                    badge.classList.remove('scale-100');
                    badge.classList.add('scale-0');
                }
            }
        }

        function renderCartView() {
            const container = document.getElementById('cart-items-container');
            const emptyState = document.getElementById('cart-empty-state');
            const mainLayout = document.getElementById('cart-main-layout');

            if (cart.length === 0) {
                emptyState.classList.remove('hidden');
                mainLayout.classList.add('hidden');
                return;
            }

            emptyState.classList.add('hidden');
            mainLayout.classList.remove('hidden');

            container.innerHTML = cart.map(item => `
                <div class="bg-white p-4 rounded-2xl border border-matcha-100 flex items-center justify-between gap-4 shadow-sm">
                    <div class="flex items-center gap-3">
                        <img src="${item.image}" alt="${item.title}" class="w-16 h-16 rounded-xl object-cover bg-cream">
                        <div>
                            <h4 class="font-serif font-bold text-coffee-600 text-sm">${item.title}</h4>
                            <p class="text-xs text-matcha-600 font-semibold mt-0.5">₱${item.price.toFixed(2)}</p>
                            ${item.options ? `
                                <span class="text-[10px] text-coffee-400 block mt-1">${item.options.size} • ${item.options.sweetness} • ${item.options.milk}</span>
                            ` : ''}
                        </div>
                    </div>
                    <div class="flex items-center gap-3">
                        <div class="flex items-center border border-coffee-100 rounded-lg bg-cream">
                            <button onclick="updateCartQty('${item.cartId}', -1)" class="px-2 py-1 text-coffee-600 font-bold text-xs">-</button>
                            <span class="px-2 py-1 text-xs font-bold text-coffee-600">${item.quantity}</span>
                            <button onclick="updateCartQty('${item.cartId}', 1)" class="px-2 py-1 text-coffee-600 font-bold text-xs">+</button>
                        </div>
                        <button onclick="removeFromCart('${item.cartId}')" class="text-coffee-300 hover:text-red-500 text-sm transition">
                            <i class="fa-regular fa-trash-can"></i>
                        </button>
                    </div>
                </div>
            `).join('');

            calculateCartTotals();
        }

        function updateCartQty(cartId, delta) {
            const item = cart.find(i => i.cartId === cartId);
            if (!item) return;
            item.quantity += delta;
            if (item.quantity <= 0) {
                cart = cart.filter(i => i.cartId !== cartId);
            }
            saveCart();
            renderCartView();
        }

        function removeFromCart(cartId) {
            cart = cart.filter(i => i.cartId !== cartId);
            saveCart();
            renderCartView();
            showToast('Item removed from basket');
        }

        function calculateCartTotals() {
            const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
            const shipping = subtotal > 0 ? 60 : 0;
            const discount = subtotal * appliedDiscount;
            const total = Math.max(0, subtotal + shipping - discount);

            document.getElementById('cart-subtotal').innerText = `₱${subtotal.toFixed(2)}`;
            document.getElementById('cart-shipping').innerText = `₱${shipping.toFixed(2)}`;
            document.getElementById('cart-total').innerText = `₱${total.toFixed(2)}`;

            const discRow = document.getElementById('cart-discount-row');
            if (appliedDiscount > 0) {
                discRow.classList.remove('hidden');
                document.getElementById('cart-discount').innerText = `-₱${discount.toFixed(2)}`;
            } else {
                discRow.classList.add('hidden');
            }

            document.getElementById('modal-checkout-total').innerText = `₱${total.toFixed(2)}`;
        }

        function applyPromoCode() {
            const input = document.getElementById('promo-input').value.trim().toUpperCase();
            const msg = document.getElementById('promo-msg');

            if (input === 'MATCHA10') {
                appliedDiscount = 0.10;
                msg.className = 'text-[11px] text-matcha-600 font-semibold block';
                msg.innerText = '10% discount applied!';
                showToast('Promo code MATCHA10 applied!');
            } else {
                appliedDiscount = 0;
                msg.className = 'text-[11px] text-red-500 block';
                msg.innerText = 'Invalid promo code.';
            }
            calculateCartTotals();
        }

        // 10. WISHLIST TOGGLE
        function toggleWishlist(productId) {
            if (wishlist.includes(productId)) {
                wishlist = wishlist.filter(id => id !== productId);
                showToast('Removed from wishlist', 'fa-heart-crack');
            } else {
                wishlist.push(productId);
                showToast('Added to wishlist!', 'fa-heart');
            }
            localStorage.setItem('matcharap_wishlist', JSON.stringify(wishlist));
            updateWishlistBadge();
            renderCatalog();
            renderHomeFeatured();
        }

        function updateWishlistBadge() {
            const badge = document.getElementById('wishlist-badge');
            if (badge) {
                badge.innerText = wishlist.length;
                if (wishlist.length > 0) {
                    badge.classList.remove('scale-0');
                    badge.classList.add('scale-100');
                } else {
                    badge.classList.remove('scale-100');
                    badge.classList.add('scale-0');
                }
            }
        }

        function filterWishlist() {
            if (wishlist.length === 0) {
                showToast('Your wishlist is empty!', 'fa-heart');
                return;
            }
            navigateTo('products');
            const grid = document.getElementById('catalog-products-grid');
            const wishlistedProds = PRODUCTS.filter(p => wishlist.includes(p.id));
            grid.innerHTML = wishlistedProds.map(renderProductCard).join('');
        }

        // 11. CHECKOUT & ORDER CONFIRMATION
        async function openCheckoutModal() {
            if (cart.length === 0) return;
            await loadAccount();
            if (!ME) {
                showToast('Please log in or create an account to place your order.', 'fa-user');
                setTimeout(() => location.href = 'login.php', 1200);
                return;
            }
            if (ME.role !== 'customer') { showToast('Admin accounts cannot place orders.', 'fa-triangle-exclamation'); return; }
            const nameField = document.getElementById('chk-name');
            if (nameField && !nameField.value) nameField.value = ME.name;
            document.getElementById('checkout-modal').classList.remove('hidden');
        }

        function closeCheckoutModal() {
            document.getElementById('checkout-modal').classList.add('hidden');
        }

        async function processOrder(e) {
            e.preventDefault();
            const name = document.getElementById('chk-name').value;
            const phone = document.getElementById('chk-phone').value;
            const payment = document.getElementById('chk-payment').value;
            const address = document.getElementById('chk-address').value;
            
            const button = e.target.querySelector('[type=submit]');
            button.disabled = true;
            let order;
            try {
                order = await api('api/orders.php', { name, phone, payment, address, items: cart,
                    promo: appliedDiscount ? 'MATCHA10' : '' });
            } catch (err) {
                showToast(err.status === 401 ? 'Please log in first.' : (err.message.length > 3 ? err.message : 'Order not sent. Check your details and try again.'), 'fa-triangle-exclamation');
                return;
            } finally { button.disabled = false; }
            closeCheckoutModal();
            e.target.reset();

            const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
            const receipt = document.getElementById('receipt-details');
            receipt.innerHTML = `
                <p><strong>Order #${order.id}</strong></p>
                <p><strong>Customer:</strong> ${esc(name)}</p>
                <p><strong>Contact:</strong> ${esc(phone)}</p>
                <p><strong>Payment:</strong> ${payment}</p>
                <p><strong>Delivery Address:</strong> ${esc(address)}</p>
                <p class="pt-2 border-t border-coffee-100"><strong>Items Ordered (${cart.length}):</strong></p>
                <ul class="list-disc pl-4 space-y-0.5">
                    ${cart.map(i => `<li>${i.quantity}x ${i.title}</li>`).join('')}
                </ul>
                <p class="pt-2 font-bold text-matcha-600 border-t border-coffee-100">Total: ₱${order.total.toFixed(2)}</p>
                <p class="pt-2"><a href="customer/index.php" class="text-matcha-600 font-semibold underline">Track this order live in My Dashboard</a></p>
            `;

            // Reset Cart
            cart = [];
            appliedDiscount = 0;
            saveCart();
            renderCartView();

            document.getElementById('receipt-modal').classList.remove('hidden');
        }

        function closeReceiptModal() {
            document.getElementById('receipt-modal').classList.add('hidden');
            navigateTo('home');
        }

        async function sendForm(form, url, data, done) {
            if (data.email !== undefined && !GMAIL.test(data.email.trim())) {
                showToast('Only @gmail.com email addresses are allowed.', 'fa-triangle-exclamation');
                return;
            }
            if (!CSRF) await loadAccount();
            try { await api(url, data); showToast(done); form.reset(); }
            catch (err) { showToast(err.message.length > 3 ? err.message : 'Not sent. Please try again.', 'fa-triangle-exclamation'); }
        }

        function handleContactSubmit(e) {
            e.preventDefault();
            const [name, email, subject, body] = [...e.target.querySelectorAll('input, textarea')].map(el => el.value);
            sendForm(e.target, 'api/contact.php', { name, email, subject, body }, 'Thank you! Message sent successfully.');
        }

        function handleNewsletter(e) {
            e.preventDefault();
            sendForm(e.target, 'api/subscribe.php', { email: e.target.querySelector('input').value }, 'Subscribed to MATCHARAP updates!');
        }
    
