// ===== OGOHIY SUPERMARKET script.js v15.0 =====
"use strict";

// ==================== DOT PARTICLE CANVAS (Login animatsiya) ====================
function initDotParticle() {
    const canvas = document.getElementById('particleCanvas');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    const BG_COLOR = 'rgba(46,125,50,0)';
    const PARTICLE_COLOR = '255,255,255';
    const particles = [];
    let time = 0;
    let animId = null;
    let dpr = window.devicePixelRatio || 1;

    function resize() {
        dpr = window.devicePixelRatio || 1;
        const w = window.innerWidth;
        const h = window.innerHeight;
        canvas.width = w * dpr;
        canvas.height = h * dpr;
        canvas.style.width = w + 'px';
        canvas.style.height = h + 'px';
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.scale(dpr, dpr);
    }

    function spawnBurst(x, y) {
        const n = 20 + Math.random() * 15;
        for (let i = 0; i < n; i++) {
            const angle = (Math.PI * 2 * i) / n + (Math.random() - 0.5) * 0.5;
            const speed = 1.5 + Math.random() * 3.5;
            particles.push({
                x: x + (Math.random() - 0.5) * 8,
                y: y + (Math.random() - 0.5) * 8,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                life: 0,
                maxLife: 2500 + Math.random() * 2500,
                size: 1 + Math.random() * 2.5,
                angle: angle
            });
        }
        for (let i = 0; i < 6; i++) {
            const angle = Math.random() * Math.PI * 2;
            const speed = 0.4 + Math.random() * 1.2;
            particles.push({
                x: x,
                y: y,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                life: 0,
                maxLife: 4000 + Math.random() * 2000,
                size: 2 + Math.random() * 2,
                angle: angle
            });
        }
    }

    function spawnAmbient() {
        const w = canvas.clientWidth;
        const h = canvas.clientHeight;
        for (let i = 0; i < 3; i++) {
            const x = Math.random() * w;
            const y = Math.random() * h;
            const angle = Math.random() * Math.PI * 2;
            const speed = 0.2 + Math.random() * 0.6;
            particles.push({
                x: x,
                y: y,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                life: 0,
                maxLife: 5000 + Math.random() * 4000,
                size: 0.5 + Math.random() * 1.5,
                angle: angle
            });
        }
    }

    function animate() {
        time += 0.016; // taxminan 60fps uchun
        const w = canvas.clientWidth;
        const h = canvas.clientHeight;

        ctx.clearRect(0, 0, w, h);

        if (Math.random() < 0.15 && particles.length < 300) {
            spawnAmbient();
        }

        for (let i = particles.length - 1; i >= 0; i--) {
            const p = particles[i];
            p.life += 16;
            p.x += p.vx;
            p.y += p.vy;
            p.vy += 0.015;
            p.vx *= 0.996;
            p.vy *= 0.996;
            p.x += Math.sin(time + p.angle) * 0.25;
            p.y += Math.cos(time + p.angle * 0.7) * 0.18;

            const prog = p.life / p.maxLife;
            const alpha = Math.max(0, (1 - prog) * 0.75);
            const size = p.size * (1 - prog * 0.3);

            if (alpha > 0.01) {
                ctx.fillStyle = `rgba(${PARTICLE_COLOR},${alpha})`;
                ctx.beginPath();
                ctx.arc(p.x, p.y, size, 0, Math.PI * 2);
                ctx.fill();
            }

            if (p.life >= p.maxLife || p.x < -50 || p.x > w + 50 || p.y < -50 || p.y > h + 50) {
                particles.splice(i, 1);
            }
        }

        animId = requestAnimationFrame(animate);
    }

    // Mouse eventlari
    canvas.addEventListener('mousemove', (e) => {
        const rect = canvas.getBoundingClientRect();
        const scaleX = canvas.width / rect.width;
        const scaleY = canvas.height / rect.height;
        // Hech narsa qilmaymiz, faqat tracking uchun
    });

    canvas.addEventListener('mousedown', (e) => {
        const rect = canvas.getBoundingClientRect();
        const x = (e.clientX - rect.left) * (canvas.clientWidth / rect.width);
        const y = (e.clientY - rect.top) * (canvas.clientHeight / rect.height);
        spawnBurst(x, y);
    });

    // Touch support
    canvas.addEventListener('touchstart', (e) => {
        e.preventDefault();
        const rect = canvas.getBoundingClientRect();
        const touch = e.touches[0];
        const x = (touch.clientX - rect.left) * (canvas.clientWidth / rect.width);
        const y = (touch.clientY - rect.top) * (canvas.clientHeight / rect.height);
        spawnBurst(x, y);
    }, { passive: false });

    window.addEventListener('resize', () => {
        resize();
    });

    resize();
    setTimeout(() => {
        spawnBurst(canvas.clientWidth / 2, canvas.clientHeight / 2);
    }, 300);
    animate();

    return () => {
        if (animId) cancelAnimationFrame(animId);
    };
}

// ==================== DATABASE ====================
const DB = {
    products: [],
    discounts: [],
    news: [],
    orders: [],
    users: [],
    categories: [
        { id: 'all', name: 'Barcha mahsulotlar', icon: 'fa-border-all' },
        { id: 'mevalar', name: 'Mevalar', icon: 'fa-apple-alt' },
        { id: 'sabzavotlar', name: 'Sabzavotlar', icon: 'fa-carrot' },
        { id: 'ichimliklar', name: 'Ichimliklar', icon: 'fa-glass-cheers' },
        { id: 'gazaklar', name: 'Shirinliklar', icon: 'fa-cookie' },
        { id: 'sut', name: 'Sut mahsulotlari', icon: 'fa-cheese' },
        { id: 'muzqaymoq', name: 'Muzqaymoq', icon: 'fa-ice-cream' },
        { id: "go'sht", name: "Go'sht", icon: 'fa-drumstick-bite' },
        { id: 'non', name: 'Non', icon: 'fa-bread-slice' },
        { id: 'muzlatilgan', name: 'Muzlatilgan', icon: 'fa-snowflake' },
        { id: 'uyni', name: "Uy-ro'zg'or", icon: 'fa-home' }
    ],
    icons: [
        'fa-apple-alt', 'fa-carrot', 'fa-glass-cheers', 'fa-cookie', 'fa-cheese',
        'fa-drumstick-bite', 'fa-bread-slice', 'fa-snowflake', 'fa-home', 'fa-box',
        'fa-coffee', 'fa-wine-bottle', 'fa-candy-cane', 'fa-ice-cream', 'fa-pizza-slice',
        'fa-hamburger', 'fa-fish', 'fa-egg', 'fa-seedling', 'fa-leaf', 'fa-pepper-hot',
        'fa-lemon', 'fa-bacon', 'fa-blender', 'fa-utensils'
    ]
};

const DEF_PRODUCTS = [
    { id: '1', name: 'Olma (Qizil)', price: 15000, disc: 12000, cat: 'mevalar', desc: 'Yangi qizil olma', stock: 100, rating: 4.5, icon: 'fa-apple-alt', isNew: false, isSale: true },
    { id: '2', name: 'Banan', price: 22000, disc: null, cat: 'mevalar', desc: 'Ekvador bananlari', stock: 80, rating: 4.8, icon: 'fa-apple-alt', isNew: true, isSale: false },
    { id: '3', name: 'Uzum (Qora)', price: 28000, disc: 25000, cat: 'mevalar', desc: "Qora urug'siz uzum", stock: 60, rating: 4.3, icon: 'fa-apple-alt', isNew: false, isSale: true },
    { id: '4', name: 'Pomidor', price: 12000, disc: null, cat: 'sabzavotlar', desc: 'Issiqxona pomidorlari', stock: 120, rating: 4.0, icon: 'fa-carrot', isNew: false, isSale: false },
    { id: '5', name: 'Bodring', price: 9000, disc: 8000, cat: 'sabzavotlar', desc: 'Yangi bodring', stock: 90, rating: 4.2, icon: 'fa-carrot', isNew: false, isSale: true },
    { id: '6', name: 'Coca-Cola 1L', price: 13000, disc: 11000, cat: 'ichimliklar', desc: 'Gazli ichimlik', stock: 200, rating: 4.7, icon: 'fa-glass-cheers', isNew: false, isSale: true },
    { id: '7', name: 'Pepsi 1L', price: 12000, disc: null, cat: 'ichimliklar', desc: 'Gazli ichimlik', stock: 180, rating: 4.6, icon: 'fa-glass-cheers', isNew: false, isSale: false },
    { id: '8', name: 'Kartoshka chipsi', price: 18000, disc: null, cat: 'gazaklar', desc: 'Lays chipsi', stock: 120, rating: 4.9, icon: 'fa-cookie', isNew: false, isSale: false },
    { id: '9', name: 'Sut 3.2%', price: 11000, disc: null, cat: 'sut', desc: 'Yangi sut, 1L', stock: 80, rating: 4.8, icon: 'fa-cheese', isNew: true, isSale: false },
    { id: '10', name: 'Muzqaymoq', price: 8000, disc: 7000, cat: 'muzqaymoq', desc: 'Vanilli muzqaymoq', stock: 150, rating: 4.9, icon: 'fa-ice-cream', isNew: false, isSale: true }
];
const DEF_DISCOUNTS = [
    { id: '1', name: 'Hafta aksiyasi', pct: 30, desc: 'Barcha mevalarga 30% chegirma', end: '2026-12-31', color: '#e53935' },
    { id: '2', name: "Yangi a'zolar uchun", pct: 15, desc: 'Birinchi buyurtmaga 15% chegirma', end: '2026-12-31', color: '#ff6f00' }
];
const DEF_NEWS = [
    { id: '1', title: 'Ramazon oyi uchun maxsus aksiyalar!', content: 'Ramazon oyi davomida barcha mahsulotlarga 15% gacha chegirmalar...', cat: 'Aksiya', date: '2026-04-15' },
    { id: '2', title: 'Yangi filialimiz ochildi!', content: 'Yunusobod tumanida yangi supermarketimiz ochildi.', cat: 'Yangilik', date: '2026-04-10' },
    { id: '3', title: 'Mevalarni qanday saqlash kerak?', content: 'Mevalarni uzoq muddat saqlash sirlari...', cat: 'Maslahat', date: '2026-04-05' }
];

// ==================== STATE ====================
let CU = null;
let curPage = 'home';
let curCat = 'all';
let curTab = 'all';
let curSort = 'default';
let prodPage = 1;
const PER_PAGE = 8;
let heroIdx = 0;
let heroTimer = null;
let confirmCb = null;

// ==================== STORAGE ====================
function loadDB() {
    try {
        const p = localStorage.getItem('og_products');
        DB.products = p ? JSON.parse(p) : DEF_PRODUCTS.map(x => ({ ...x }));
        const d = localStorage.getItem('og_discounts');
        DB.discounts = d ? JSON.parse(d) : DEF_DISCOUNTS.map(x => ({ ...x }));
        const n = localStorage.getItem('og_news');
        DB.news = n ? JSON.parse(n) : DEF_NEWS.map(x => ({ ...x }));
        const o = localStorage.getItem('og_orders');
        DB.orders = o ? JSON.parse(o) : [];
        const u = localStorage.getItem('og_users');
        DB.users = u ? JSON.parse(u) : [];
    } catch (e) {
        DB.products = DEF_PRODUCTS.map(x => ({ ...x }));
        DB.discounts = DEF_DISCOUNTS.map(x => ({ ...x }));
        DB.news = DEF_NEWS.map(x => ({ ...x }));
        DB.orders = [];
        DB.users = [];
    }
}

function saveDB() {
    try {
        localStorage.setItem('og_products', JSON.stringify(DB.products));
        localStorage.setItem('og_discounts', JSON.stringify(DB.discounts));
        localStorage.setItem('og_news', JSON.stringify(DB.news));
        localStorage.setItem('og_orders', JSON.stringify(DB.orders));
        localStorage.setItem('og_users', JSON.stringify(DB.users));
        if (CU) localStorage.setItem('og_session', JSON.stringify(CU));
    } catch (e) { console.error('Save error', e); }
}

function saveUser() {
    if (!CU || CU.isAdmin) return;
    const i = DB.users.findIndex(u => u.username === CU.username);
    if (i !== -1) DB.users[i] = { ...CU };
    saveDB();
}

// ==================== HELPERS ====================
function fmt(n) {
    if (!n && n !== 0) return "0 so'm";
    return Number(n).toLocaleString('uz-UZ') + " so'm";
}
function catName(id) { return (DB.categories.find(c => c.id === id) || { name: id }).name; }
function catIcon(id) { return (DB.categories.find(c => c.id === id) || { icon: 'fa-box' }).icon; }
function prodPrice(p) { return p.disc || p.price; }

function toast(msg, type = 'success') {
    const box = document.getElementById('toastBox');
    if (!box) return;
    const t = document.createElement('div');
    t.className = `toast ${type}`;
    const ic = type === 'error' ? 'exclamation-circle' : type === 'info' ? 'info-circle' : 'check-circle';
    t.innerHTML = `<i class="fas fa-${ic}"></i> ${msg}`;
    box.appendChild(t);
    setTimeout(() => {
        t.style.opacity = '0';
        t.style.transition = '.3s';
        setTimeout(() => t.remove(), 300);
    }, 3000);
}

function confirm$(opts) {
    const { title = 'Tasdiqlash', msg = 'Davom etishni xohlaysizmi?', type = 'warning', okTxt = 'Ha', onOk } = opts;
    const ov = document.getElementById('confirmOverlay');
    const ic = document.getElementById('confirmIcon');
    const iconEl = ic.querySelector('i');
    document.getElementById('confirmTitle').textContent = title;
    document.getElementById('confirmMsg').textContent = msg;
    ic.className = 'confirm-icon';
    if (type === 'danger') { ic.classList.add('danger'); iconEl.className = 'fas fa-exclamation-triangle'; }
    else if (type === 'ok') { ic.classList.add('success'); iconEl.className = 'fas fa-check-circle'; }
    else { iconEl.className = 'fas fa-question-circle'; }
    const yes = document.getElementById('confirmYes');
    yes.className = type === 'danger' ? 'confirm-yes danger' : 'confirm-yes';
    yes.textContent = okTxt;
    confirmCb = onOk;
    ov.classList.add('open');
}

function el(id) { return document.getElementById(id); }

// ==================== LOGIN ====================
// Canvas loginscreen ga qo'shish
function setupLoginCanvas() {
    const screen = document.getElementById('loginScreen');
    if (!screen) return;
    // Canvas yaratish
    let canvas = document.createElement('canvas');
    canvas.id = 'particleCanvas';
    canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;z-index:0;pointer-events:auto;';
    screen.style.position = 'absolute';
    screen.insertBefore(canvas, screen.firstChild);
    // Login card ustida bo'lishi uchun z-index
    const card = screen.querySelector('.login-card');
    if (card) card.style.zIndex = '2';
    const circles = screen.querySelector('.login-bg-circles');
    if (circles) circles.style.zIndex = '1';
    initDotParticle();
}

function initLogin() {
    setupLoginCanvas();

    const saved = localStorage.getItem('og_session');
    if (saved) {
        try {
            CU = JSON.parse(saved);
            if (!CU.isAdmin) {
                const found = DB.users.find(u => u.username === CU.username);
                if (found) CU = found;
            }
            el('loginScreen').style.display = 'none';
            startApp();
            return;
        } catch (e) { }
    }
    el('loginScreen').style.display = 'flex';
}

el('loginBtn').addEventListener('click', doLogin);
el('loginPass').addEventListener('keydown', e => { if (e.key === 'Enter') doLogin(); });
el('loginUser').addEventListener('keydown', e => { if (e.key === 'Enter') el('loginPass').focus(); });

function doLogin() {
    const user = (el('loginUser').value || '').trim();
    const pass = (el('loginPass').value || '').trim();
    const errEl = el('loginErr');
    errEl.textContent = '';

    if (!user || !pass) { errEl.textContent = 'Login va parolni kiriting!'; return; }

    // Admin
    if (user === 'admin' && pass === 'admin123') {
        CU = { username: 'admin', displayName: 'Administrator', isAdmin: true, cart: [], wishlist: [], orders: [] };
        localStorage.setItem('og_session', JSON.stringify(CU));
        el('loginScreen').style.display = 'none';
        startApp();
        return;
    }

    // Foydalanuvchi
    const found = DB.users.find(u => u.username.toLowerCase() === user.toLowerCase());
    if (found) {
        if (found.password !== pass) { errEl.textContent = "Parol noto'g'ri!"; return; }
        CU = found;
    } else {
        CU = {
            username: user,
            displayName: user.charAt(0).toUpperCase() + user.slice(1),
            password: pass,
            isAdmin: false,
            cart: [],
            wishlist: [],
            orders: [],
            joined: new Date().toISOString().split('T')[0]
        };
        DB.users.push(CU);
        saveDB();
        toast(`🎉 Xush kelibsiz, ${CU.displayName}!`);
    }
    localStorage.setItem('og_session', JSON.stringify(CU));
    el('loginScreen').style.display = 'none';
    startApp();
}

function doLogout() {
    confirm$({
        title: 'Chiqish', msg: `${CU.displayName}, tizimdan chiqmoqchimisiz?`,
        type: 'warning', okTxt: 'Ha, chiqish',
        onOk: () => {
            saveUser();
            localStorage.removeItem('og_session');
            CU = null;
            location.reload();
        }
    });
}

// ==================== APP START ====================
function startApp() {
    if (!CU) return;
    if (CU.isAdmin) startAdmin();
    else startUser();
}

// ==================== USER APP ====================
function startUser() {
    el('userApp').style.display = 'block';
    el('adminApp').style.display = 'none';

    el('headerUsername').textContent = CU.displayName;

    // Events
    el('logoutBtn').onclick = doLogout;
    el('profileBtn').onclick = openProfile;
    el('cartBtn').onclick = openCart;
    el('wishBtn').onclick = openWish;
    el('logoBtn').onclick = () => switchPage('home');

    el('burgerBtn').onclick = openSidebar;
    el('closeSidebar').onclick = closeSidebar;
    el('mobOverlay').onclick = closeSidebar;

    el('closeCart').onclick = closeCart;
    el('cartOverlay').onclick = closeCart;
    el('closeWish').onclick = closeWish;
    el('wishOverlay').onclick = closeWish;

    el('clearCartBtn').onclick = clearCart;
    el('clearWishBtn').onclick = clearWish;
    el('checkoutBtn').onclick = checkout;

    el('closeProfile').onclick = closeProfile;
    el('profileOverlay').onclick = closeProfile;

    el('sortSelect').addEventListener('change', e => {
        curSort = e.target.value;
        prodPage = 1;
        renderAllGrid();
    });

    el('loadMoreBtn').onclick = () => { prodPage++; renderHomeGrid(true); };

    // Confirm
    el('confirmNo').onclick = () => el('confirmOverlay').classList.remove('open');
    el('confirmYes').onclick = () => {
        el('confirmOverlay').classList.remove('open');
        if (confirmCb) { confirmCb(); confirmCb = null; }
    };

    // Nav
    document.querySelectorAll('.nav-item').forEach(btn => {
        btn.addEventListener('click', () => switchPage(btn.dataset.page));
    });

    // Tabs
    document.querySelectorAll('.tab').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.tab').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            curTab = btn.dataset.tab;
            prodPage = 1;
            renderHomeGrid();
        });
    });

    // Profile tabs
    document.querySelectorAll('.ptab').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.ptab').forEach(b => b.classList.remove('active'));
            document.querySelectorAll('.ptab-panel').forEach(p => p.classList.remove('active'));
            btn.classList.add('active');
            el(btn.dataset.tab).classList.add('active');
            if (btn.dataset.tab === 'pcart') renderProfileCart();
            if (btn.dataset.tab === 'pwish') renderProfileWish();
            if (btn.dataset.tab === 'porders') renderProfileOrders();
        });
    });

    // Render
    renderMobCats();
    renderCats();
    renderHomeGrid();
    renderNews();
    updateCartBadge();
    updateWishBadge();
    initHero();
    if (!localStorage.getItem('og_welcomed')) {
        localStorage.setItem('og_welcomed', '1');
        setTimeout(() => toast(`👋 Xush kelibsiz, ${CU.displayName}!`, 'info'), 400);
    }
}

// ==================== PAGES ====================
function switchPage(page) {
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    el(page + 'Page').classList.add('active');
    document.querySelectorAll('.nav-item').forEach(b => {
        b.classList.toggle('active', b.dataset.page === page);
    });
    curPage = page;
    if (page === 'products') { prodPage = 1; renderAllGrid(); }
    if (page === 'discounts') renderDiscounts();
    window.scrollTo({ top: 0, behavior: 'smooth' });
    closeSidebar();
}

// ==================== HERO ====================
function initHero() {
    const slides = document.querySelectorAll('.hero-slide');
    const dotsEl = el('heroDots');
    if (!slides.length || !dotsEl) return;

    dotsEl.innerHTML = '';
    slides.forEach((_, i) => {
        const d = document.createElement('span');
        d.className = 'hdot' + (i === 0 ? ' active' : '');
        d.onclick = () => showSlide(i);
        dotsEl.appendChild(d);
    });

    function showSlide(i) {
        slides.forEach(s => s.classList.remove('active'));
        dotsEl.querySelectorAll('.hdot').forEach(d => d.classList.remove('active'));
        slides[i].classList.add('active');
        dotsEl.querySelectorAll('.hdot')[i].classList.add('active');
        heroIdx = i;
    }

    el('heroPrev').onclick = () => showSlide((heroIdx - 1 + slides.length) % slides.length);
    el('heroNext').onclick = () => showSlide((heroIdx + 1) % slides.length);

    clearInterval(heroTimer);
    heroTimer = setInterval(() => {
        if (document.visibilityState === 'visible') showSlide((heroIdx + 1) % slides.length);
    }, 5000);
}

// ==================== KATEGORIYALAR ====================
function renderCats() {
    const grid = el('catsGrid');
    if (!grid) return;
    const cats = DB.categories.filter(c => c.id !== 'all').slice(0, 5);
    grid.innerHTML = cats.map(c => {
        const cnt = DB.products.filter(p => p.cat === c.id).length;
        return `<div class="cat-card" data-cat="${c.id}">
      <i class="fas ${c.icon}"></i>
      <h4>${c.name}</h4>
      <span>${cnt} ta mahsulot</span>
    </div>`;
    }).join('');
    grid.querySelectorAll('.cat-card').forEach(card => {
        card.onclick = () => { curCat = card.dataset.cat; switchPage('products'); };
    });
}

function renderMobCats() {
    const list = el('mobCatList');
    if (!list) return;
    list.innerHTML = DB.categories.filter(c => c.id !== 'all').map(c => `
    <li class="mob-cat-item" data-cat="${c.id}">
      <i class="fas ${c.icon}"></i> ${c.name}
    </li>`).join('');
    list.querySelectorAll('.mob-cat-item').forEach(li => {
        li.onclick = () => { curCat = li.dataset.cat; switchPage('products'); closeSidebar(); };
    });
}

function openSidebar() { el('mobSidebar').classList.add('open'); el('mobOverlay').classList.add('open'); }
function closeSidebar() { el('mobSidebar').classList.remove('open'); el('mobOverlay').classList.remove('open'); }

// ==================== FILTER ====================
function filterProds() {
    let list = [...DB.products];
    if (curCat !== 'all') list = list.filter(p => p.cat === curCat);
    if (curTab === 'new') list = list.filter(p => p.isNew);
    if (curTab === 'popular') list = list.filter(p => (p.rating || 0) >= 4.5);
    if (curTab === 'sale') list = list.filter(p => p.isSale);
    switch (curSort) {
        case 'price-asc': list.sort((a, b) => prodPrice(a) - prodPrice(b)); break;
        case 'price-desc': list.sort((a, b) => prodPrice(b) - prodPrice(a)); break;
        case 'name-asc': list.sort((a, b) => a.name.localeCompare(b.name)); break;
        case 'name-desc': list.sort((a, b) => b.name.localeCompare(a.name)); break;
    }
    return list;
}

// ==================== PRODUCT CARD ====================
function prodCard(p) {
    const price = prodPrice(p);
    const wishSet = new Set((CU.wishlist || []).map(w => w.id));
    const inWish = wishSet.has(p.id);
    return `<div class="prod-card" data-id="${p.id}">
    <button class="prod-wish-btn ${inWish ? 'active' : ''}" data-id="${p.id}">
      <i class="fas fa-heart"></i>
    </button>
    ${p.isNew ? '<span class="prod-badge new">Yangi</span>' : ''}
    ${p.isSale && !p.isNew ? '<span class="prod-badge sale">Chegirma</span>' : ''}
    <div class="prod-img"><i class="fas ${p.icon || catIcon(p.cat)}"></i></div>
    <div class="prod-info">
      <div class="prod-cat">${catName(p.cat)}</div>
      <div class="prod-name">${p.name}</div>
      <div class="prod-price">
        <span class="prod-price-cur">${fmt(price)}</span>
        ${p.disc ? `<span class="prod-price-old">${fmt(p.price)}</span>` : ''}
      </div>
      <button class="add-cart-btn" data-id="${p.id}">
        <i class="fas fa-shopping-cart"></i> Savatga
      </button>
    </div>
  </div>`;
}

function bindProdCards(el) {
    el.querySelectorAll('.add-cart-btn').forEach(btn => {
        btn.onclick = e => { e.stopPropagation(); addToCart(btn.dataset.id); };
    });
    el.querySelectorAll('.prod-wish-btn').forEach(btn => {
        btn.onclick = e => { e.stopPropagation(); toggleWish(btn.dataset.id); };
    });
}

// ==================== GRIDS ====================
function renderHomeGrid() {
    const grid = el('homeGrid');
    const empty = el('homeEmpty');
    const more = el('loadMoreBtn');
    if (!grid) return;

    const all = filterProds();
    const page = all.slice(0, prodPage * PER_PAGE);

    if (!page.length) {
        grid.innerHTML = ''; empty.style.display = 'block'; more.style.display = 'none'; return;
    }
    empty.style.display = 'none';
    grid.innerHTML = page.map(p => prodCard(p)).join('');
    more.style.display = page.length < all.length ? 'inline-flex' : 'none';
    bindProdCards(grid);
}

function renderAllGrid() {
    const grid = el('allGrid');
    const empty = el('allEmpty');
    const badge = el('prodCount');
    if (!grid) return;

    const list = filterProds();
    if (badge) badge.textContent = `${list.length} ta mahsulot`;
    if (!list.length) { grid.innerHTML = ''; empty.style.display = 'block'; return; }
    empty.style.display = 'none';
    grid.innerHTML = list.map(p => prodCard(p)).join('');
    bindProdCards(grid);
}

function renderNews() {
    const grid = el('newsGrid');
    if (!grid) return;
    grid.innerHTML = DB.news.map(n => `
    <div class="news-card">
      <div class="news-img"><i class="fas fa-newspaper"></i><span class="news-date">${n.date}</span></div>
      <div class="news-body">
        <span class="news-cat">${n.cat}</span>
        <h4>${n.title}</h4>
        <p>${n.content}</p>
        <a class="news-more" href="#">Batafsil <i class="fas fa-arrow-right"></i></a>
      </div>
    </div>`).join('') || '<p style="color:var(--g500);text-align:center;padding:40px;">Yangiliklar yo\'q</p>';
}

function renderDiscounts() {
    const grid = el('discountsGrid');
    if (!grid) return;
    grid.innerHTML = DB.discounts.map(d => `
    <div class="disc-card" style="background:linear-gradient(135deg,${d.color},${d.color}cc)">
      <i class="fas fa-percent disc-icon"></i>
      <h3>${d.pct}%</h3><h4>${d.name}</h4>
      <p>${d.desc}</p>
      <span class="disc-date"><i class="fas fa-calendar"></i> ${d.end}</span>
    </div>`).join('') || '<p style="color:var(--g500);text-align:center;padding:40px;">Chegirmalar yo\'q</p>';
}

// ==================== SAVATCHA ====================
function addToCart(id) {
    const p = DB.products.find(x => x.id === id);
    if (!p) return;
    if (!CU.cart) CU.cart = [];
    const ex = CU.cart.find(i => i.id === id);
    if (ex) ex.qty = (ex.qty || 1) + 1;
    else CU.cart.push({ id: p.id, name: p.name, price: p.price, disc: p.disc, icon: p.icon, cat: p.cat, qty: 1 });
    saveUser();
    updateCartBadge();
    renderCartPanel();
    toast(`✅ ${p.name} savatga qo'shildi`);
}

function removeFromCart(id) {
    CU.cart = (CU.cart || []).filter(i => i.id !== id);
    saveUser(); updateCartBadge(); renderCartPanel(); renderProfileCart();
}

function changeQty(id, delta) {
    const item = (CU.cart || []).find(i => i.id === id);
    if (!item) return;
    item.qty = (item.qty || 1) + delta;
    if (item.qty <= 0) CU.cart = CU.cart.filter(i => i.id !== id);
    saveUser(); updateCartBadge(); renderCartPanel(); renderProfileCart();
}

function clearCart() {
    if (!(CU.cart || []).length) { toast("Savatcha bo'sh", 'info'); return; }
    confirm$({
        title: 'Savatchani tozalash', msg: "Barcha mahsulotlarni o'chirishni xohlaysizmi?",
        type: 'danger', okTxt: 'Ha, tozalash',
        onOk: () => { CU.cart = []; saveUser(); updateCartBadge(); renderCartPanel(); toast('Savatcha tozalandi'); }
    });
}

function checkout() {
    if (!(CU.cart || []).length) { toast("Savatcha bo'sh", 'info'); return; }
    confirm$({
        title: 'Buyurtma berish', msg: 'Buyurtmani rasmiylashtirmoqchimisiz?',
        type: 'ok', okTxt: 'Ha, buyurtma berish',
        onOk: () => {
            const total = (CU.cart || []).reduce((s, i) => s + (i.disc || i.price) * (i.qty || 1), 0);
            const order = {
                id: Date.now().toString(),
                userId: CU.username,
                userName: CU.displayName,
                items: [...CU.cart],
                total,
                date: new Date().toISOString(),
                status: 'pending'
            };
            if (!CU.orders) CU.orders = [];
            CU.orders.push(order);
            DB.orders.push(order);
            // DB.users da ham yangilash
            const ui = DB.users.findIndex(u => u.username === CU.username);
            if (ui !== -1) DB.users[ui].orders = CU.orders;
            CU.cart = [];
            saveUser(); saveDB();
            updateCartBadge(); renderCartPanel(); renderProfileOrders();
            toast("✅ Buyurtmangiz qabul qilindi! Tez orada bog'lanamiz.");
            closeCart();
        }
    });
}

function updateCartBadge() {
    const cnt = (CU.cart || []).reduce((s, i) => s + (i.qty || 1), 0);
    const e = el('cartCount');
    if (e) e.textContent = cnt;
}

function renderCartPanel() {
    const body = el('cartBody');
    if (!body) return;
    const cart = CU.cart || [];
    if (!cart.length) {
        body.innerHTML = '<div class="panel-empty"><i class="fas fa-shopping-cart"></i><p>Savatcha bo\'sh</p></div>';
        setCartTotal(0); return;
    }
    let total = 0;
    body.innerHTML = cart.map(item => {
        const p = item.disc || item.price;
        total += p * (item.qty || 1);
        return `<div class="panel-item">
      <div class="panel-item-img"><i class="fas ${item.icon || catIcon(item.cat)}"></i></div>
      <div class="panel-item-info">
        <div class="panel-item-name">${item.name}</div>
        <div class="panel-item-price">${fmt(p)}</div>
        <div class="panel-item-qty-row">
          <button class="qty-btn" data-id="${item.id}" data-d="-1">−</button>
          <span class="qty-val">${item.qty || 1}</span>
          <button class="qty-btn" data-id="${item.id}" data-d="1">+</button>
        </div>
      </div>
      <button class="panel-remove-btn" data-id="${item.id}"><i class="fas fa-trash"></i></button>
    </div>`;
    }).join('');
    setCartTotal(total);
    body.querySelectorAll('.qty-btn').forEach(btn => btn.onclick = () => changeQty(btn.dataset.id, parseInt(btn.dataset.d)));
    body.querySelectorAll('.panel-remove-btn').forEach(btn => btn.onclick = () => removeFromCart(btn.dataset.id));
}

function setCartTotal(n) {
    const e = el('cartTotal');
    if (e) e.textContent = fmt(n);
}

function openCart() { el('cartPanel').classList.add('open'); el('cartOverlay').classList.add('open'); renderCartPanel(); }
function closeCart() { el('cartPanel').classList.remove('open'); el('cartOverlay').classList.remove('open'); }

// ==================== SEVIMLILAR ====================
function toggleWish(id) {
    const p = DB.products.find(x => x.id === id);
    if (!p) return;
    if (!CU.wishlist) CU.wishlist = [];
    const i = CU.wishlist.findIndex(w => w.id === id);
    if (i !== -1) { CU.wishlist.splice(i, 1); toast(`❌ ${p.name} sevimlilardan olib tashlandi`); }
    else { CU.wishlist.push({ id: p.id, name: p.name, price: p.price, disc: p.disc, icon: p.icon, cat: p.cat }); toast(`❤️ ${p.name} sevimlilarga qo'shildi`); }
    saveUser(); updateWishBadge(); renderWishPanel(); renderHomeGrid(); renderAllGrid();
}

function removeFromWish(id) {
    CU.wishlist = (CU.wishlist || []).filter(w => w.id !== id);
    saveUser(); updateWishBadge(); renderWishPanel(); renderHomeGrid(); renderAllGrid(); renderProfileWish();
}

function clearWish() {
    if (!(CU.wishlist || []).length) { toast("Sevimlilar bo'sh", 'info'); return; }
    confirm$({
        title: 'Sevimlilarni tozalash', msg: "Barcha sevimlilarni o'chirishni xohlaysizmi?",
        type: 'danger', okTxt: 'Ha, tozalash',
        onOk: () => { CU.wishlist = []; saveUser(); updateWishBadge(); renderWishPanel(); renderHomeGrid(); renderAllGrid(); toast('Sevimlilar tozalandi'); }
    });
}

function updateWishBadge() {
    const e = el('wishCount');
    if (e) e.textContent = (CU.wishlist || []).length;
}

function renderWishPanel() {
    const body = el('wishBody');
    if (!body) return;
    const wish = CU.wishlist || [];
    if (!wish.length) { body.innerHTML = '<div class="panel-empty"><i class="fas fa-heart"></i><p>Sevimlilar bo\'sh</p></div>'; return; }
    body.innerHTML = wish.map(item => `
    <div class="panel-item">
      <div class="panel-item-img"><i class="fas ${item.icon || catIcon(item.cat)}"></i></div>
      <div class="panel-item-info">
        <div class="panel-item-name">${item.name}</div>
        <div class="panel-item-price">${fmt(item.disc || item.price)}</div>
        <button class="panel-add-btn" data-id="${item.id}"><i class="fas fa-cart-plus"></i> Savatga qo'shish</button>
      </div>
      <button class="panel-remove-btn" data-id="${item.id}"><i class="fas fa-trash"></i></button>
    </div>`).join('');
    body.querySelectorAll('.panel-add-btn').forEach(btn => btn.onclick = () => addToCart(btn.dataset.id));
    body.querySelectorAll('.panel-remove-btn').forEach(btn => btn.onclick = () => removeFromWish(btn.dataset.id));
}

function openWish() { el('wishPanel').classList.add('open'); el('wishOverlay').classList.add('open'); renderWishPanel(); }
function closeWish() { el('wishPanel').classList.remove('open'); el('wishOverlay').classList.remove('open'); }

// ==================== PROFIL ====================
function openProfile() {
    el('profileName').textContent = CU.displayName;
    el('profileLogin').textContent = '@' + CU.username;
    renderProfileCart(); renderProfileWish(); renderProfileOrders();
    el('profileOverlay').classList.add('open');
    el('profileModal').classList.add('open');
}
function closeProfile() {
    el('profileOverlay').classList.remove('open');
    el('profileModal').classList.remove('open');
}

function renderProfileCart() {
    const pnl = el('pcart');
    if (!pnl) return;
    const cart = CU.cart || [];
    if (!cart.length) { pnl.innerHTML = '<div class="ptab-empty"><i class="fas fa-shopping-cart"></i><p>Savatcha bo\'sh</p></div>'; return; }
    pnl.innerHTML = cart.map(item => `
    <div class="ptab-item">
      <div class="ptab-item-img"><i class="fas ${item.icon || catIcon(item.cat)}"></i></div>
      <div class="ptab-item-info">
        <div class="ptab-item-name">${item.name}</div>
        <div class="ptab-item-price">${fmt(item.disc || item.price)}</div>
        <div class="ptab-item-qty">× ${item.qty || 1}</div>
      </div>
    </div>`).join('');
}

function renderProfileWish() {
    const pnl = el('pwish');
    if (!pnl) return;
    const wish = CU.wishlist || [];
    if (!wish.length) { pnl.innerHTML = '<div class="ptab-empty"><i class="fas fa-heart"></i><p>Sevimlilar bo\'sh</p></div>'; return; }
    pnl.innerHTML = wish.map(item => `
    <div class="ptab-item">
      <div class="ptab-item-img"><i class="fas ${item.icon || catIcon(item.cat)}"></i></div>
      <div class="ptab-item-info">
        <div class="ptab-item-name">${item.name}</div>
        <div class="ptab-item-price">${fmt(item.disc || item.price)}</div>
      </div>
    </div>`).join('');
}

function renderProfileOrders() {
    const pnl = el('porders');
    if (!pnl) return;
    const orders = [...(CU.orders || [])].reverse();
    if (!orders.length) { pnl.innerHTML = '<div class="ptab-empty"><i class="fas fa-receipt"></i><p>Buyurtmalar yo\'q</p></div>'; return; }
    pnl.innerHTML = orders.map(o => `
    <div class="ptab-order">
      <div class="ptab-order-head">
        <span class="ptab-order-date"><i class="fas fa-calendar"></i> ${new Date(o.date).toLocaleDateString('uz-UZ')}</span>
        <span class="ptab-order-total">${fmt(o.total)}</span>
      </div>
      <div class="ptab-order-items">
        ${(o.items || []).map(it => `
          <div class="ptab-order-row">
            <span>${it.name} × ${it.qty || 1}</span>
            <span class="ptab-order-row-price">${fmt((it.disc || it.price) * (it.qty || 1))}</span>
          </div>`).join('')}
      </div>
    </div>`).join('');
}

// ==================== ADMIN APP ====================
function startAdmin() {
    el('adminApp').style.display = 'block';
    el('userApp').style.display = 'none';

    el('adminLogoutBtn').onclick = doLogout;

    // Confirm
    el('confirmNo').onclick = () => el('confirmOverlay').classList.remove('open');
    el('confirmYes').onclick = () => {
        el('confirmOverlay').classList.remove('open');
        if (confirmCb) { confirmCb(); confirmCb = null; }
    };

    // Admin nav
    document.querySelectorAll('.adm-nav-btn').forEach(btn => {
        btn.onclick = () => showAdminSection(btn.dataset.section);
    });

    // Admin burger (mobile)
    const burger = el('adminBurger');
    const sidebar = el('adminSidebar');
    const sOverlay = el('adminSidebarOverlay');
    if (burger) {
        burger.onclick = () => {
            sidebar.classList.toggle('mob-open');
            sOverlay.classList.toggle('open');
        };
    }
    if (sOverlay) sOverlay.onclick = () => { sidebar.classList.remove('mob-open'); sOverlay.classList.remove('open'); };

    initAdminProducts();
    initAdminDiscounts();
    initAdminNews();
    initAdminUsers();
    showAdminSection('dashboard');
}

function showAdminSection(id) {
    document.querySelectorAll('.adm-section').forEach(s => s.classList.remove('active'));
    document.querySelectorAll('.adm-nav-btn').forEach(b => b.classList.toggle('active', b.dataset.section === id));
    const sec = el('sec-' + id);
    if (sec) sec.classList.add('active');

    // Sidebar mobil yopish
    el('adminSidebar').classList.remove('mob-open');
    el('adminSidebarOverlay').classList.remove('open');

    if (id === 'dashboard') renderDashboard();
    if (id === 'products') { renderProdTable(); initIconSelector(); }
    if (id === 'discounts') renderAdminDiscounts();
    if (id === 'news') renderAdminNews();
    if (id === 'users') renderAdminUsers();
    if (id === 'orders') renderAdminOrders();
}

// ==================== ADMIN DASHBOARD ====================
function renderDashboard() {
    el('ds-products').textContent = DB.products.length;
    el('ds-users').textContent = DB.users.length;
    el('ds-orders').textContent = DB.orders.length;
    el('ds-discounts').textContent = DB.discounts.length;
    el('ds-news').textContent = DB.news.length;

    // So'nggi buyurtmalar
    const ro = el('recentOrders');
    if (ro) {
        const recent = [...DB.orders].reverse().slice(0, 5);
        ro.innerHTML = recent.length ? recent.map(o => `
      <div class="adm-recent-order">
        <div class="adm-ro-top">
          <div class="adm-ro-user"><i class="fas fa-user"></i>${o.userName || o.userId}</div>
          <div class="adm-ro-total">${fmt(o.total)}</div>
        </div>
        <div class="adm-ro-date">${new Date(o.date).toLocaleString('uz-UZ')}</div>
        <div class="adm-ro-items">${(o.items || []).map(i => `${i.name}×${i.qty || 1}`).join(', ')}</div>
      </div>`).join('')
            : '<div class="no-data"><i class="fas fa-receipt"></i><p>Hali buyurtmalar yo\'q</p></div>';
    }

    // So'nggi foydalanuvchilar
    const ru = el('recentUsers');
    if (ru) {
        const recent = [...DB.users].reverse().slice(0, 5);
        ru.innerHTML = recent.length ? recent.map(u => `
      <div class="adm-recent-user">
        <div class="adm-ru-ava">${u.displayName.charAt(0).toUpperCase()}</div>
        <div class="adm-ru-info">
          <span>${u.displayName}</span>
          <small>@${u.username}</small>
        </div>
        <div class="adm-ru-date">${u.joined || ''}</div>
      </div>`).join('')
            : '<div class="no-data"><i class="fas fa-users"></i><p>Hali foydalanuvchilar yo\'q</p></div>';
    }
}

// ==================== ADMIN PRODUCTS ====================
let editProdId = null;

function initAdminProducts() {
    el('saveProdBtn').onclick = saveProd;
    el('cancelProdBtn').onclick = resetProdForm;
}

function initIconSelector() {
    const isel = el('iconSelector');
    if (!isel || isel.children.length) return;
    isel.innerHTML = DB.icons.map(ic => `
    <div class="icon-opt${ic === (el('aProdIcon').value || 'fa-box') ? ' sel' : ''}" data-ic="${ic}">
      <i class="fas ${ic}"></i>
    </div>`).join('');
    isel.querySelectorAll('.icon-opt').forEach(opt => {
        opt.onclick = () => {
            isel.querySelectorAll('.icon-opt').forEach(o => o.classList.remove('sel'));
            opt.classList.add('sel');
            el('aProdIcon').value = opt.dataset.ic;
        };
    });
}

function renderProdTable() {
    const tbody = el('prodTableBody');
    const count = el('prodTotalCount');
    if (!tbody) return;
    if (count) count.textContent = DB.products.length;

    tbody.innerHTML = DB.products.map(p => `
    <tr>
      <td><i class="fas ${p.icon || catIcon(p.cat)} prod-icon"></i></td>
      <td><strong>${p.name}</strong></td>
      <td>${fmt(p.disc || p.price)}${p.disc ? `<br><small style="color:var(--g400);text-decoration:line-through;">${fmt(p.price)}</small>` : ''}</td>
      <td>${catName(p.cat)}</td>
      <td>
        ${p.isNew ? '<span class="tbl-badge tbl-badge-new">Yangi</span>' : ''}
        ${p.isSale ? '<span class="tbl-badge tbl-badge-sale">Chegirma</span>' : ''}
        ${!p.isNew && !p.isSale ? '<span class="tbl-badge tbl-badge-none">Oddiy</span>' : ''}
      </td>
      <td>
        <div class="tbl-actions">
          <button class="tbl-edit" data-id="${p.id}"><i class="fas fa-edit"></i> Tahrirlash</button>
          <button class="tbl-delete" data-id="${p.id}"><i class="fas fa-trash"></i> O'chirish</button>
        </div>
      </td>
    </tr>`).join('') || `<tr><td colspan="6" style="text-align:center;padding:20px;color:var(--g500);">Mahsulotlar yo'q</td></tr>`;

    tbody.querySelectorAll('.tbl-edit').forEach(btn => btn.onclick = () => editProd(btn.dataset.id));
    tbody.querySelectorAll('.tbl-delete').forEach(btn => btn.onclick = () => deleteProd(btn.dataset.id));
}

function editProd(id) {
    const p = DB.products.find(x => x.id === id);
    if (!p) return;
    editProdId = id;
    el('aProdName').value = p.name;
    el('aProdPrice').value = p.price;
    el('aProdCat').value = p.cat;
    el('aProdDesc').value = p.desc || '';
    el('aProdDiscount').value = p.disc || '';
    el('aProdStock').value = p.stock || 100;
    el('aProdIcon').value = p.icon || 'fa-box';
    el('aProdIsNew').checked = !!p.isNew;
    el('aProdIsSale').checked = !!p.isSale;
    el('prodFormTitle').innerHTML = '<i class="fas fa-edit"></i> Mahsulotni tahrirlash';

    const isel = el('iconSelector');
    if (isel) isel.querySelectorAll('.icon-opt').forEach(o => o.classList.toggle('sel', o.dataset.ic === p.icon));

    el('sec-products').scrollIntoView({ behavior: 'smooth', block: 'start' });
    el('aProdName').focus();
}

function deleteProd(id) {
    const p = DB.products.find(x => x.id === id);
    if (!p) return;
    confirm$({
        title: "Mahsulotni o'chirish", msg: `"${p.name}" ni o'chirishni xohlaysizmi?`,
        type: 'danger', okTxt: "Ha, o'chirish",
        onOk: () => {
            DB.products = DB.products.filter(x => x.id !== id);
            DB.users.forEach(u => {
                u.cart = (u.cart || []).filter(i => i.id !== id);
                u.wishlist = (u.wishlist || []).filter(i => i.id !== id);
            });
            saveDB(); renderProdTable(); renderDashboard();
            toast("Mahsulot o'chirildi");
        }
    });
}

function saveProd() {
    const name = el('aProdName').value.trim();
    const price = parseInt(el('aProdPrice').value);
    const cat = el('aProdCat').value;
    const desc = el('aProdDesc').value.trim();
    const disc = el('aProdDiscount').value ? parseInt(el('aProdDiscount').value) : null;
    const stock = parseInt(el('aProdStock').value) || 100;
    const icon = el('aProdIcon').value || 'fa-box';
    const isNew = el('aProdIsNew').checked;
    const isSale = el('aProdIsSale').checked;

    if (!name || !price) { toast("Nomi va narxini kiriting", 'error'); return; }

    const prod = {
        id: editProdId || Date.now().toString(),
        name, price, disc, cat, desc, stock, icon,
        isNew, isSale: isSale || !!disc,
        rating: 4.5
    };

    if (editProdId) {
        const i = DB.products.findIndex(p => p.id === editProdId);
        if (i !== -1) { prod.rating = DB.products[i].rating || 4.5; DB.products[i] = prod; }
        toast('Mahsulot yangilandi');
    } else {
        DB.products.push(prod);
        toast("Yangi mahsulot qo'shildi");
    }
    saveDB(); renderProdTable(); renderDashboard(); resetProdForm();
}

function resetProdForm() {
    editProdId = null;
    el('aProdName').value = '';
    el('aProdPrice').value = '';
    el('aProdCat').value = 'mevalar';
    el('aProdDesc').value = '';
    el('aProdDiscount').value = '';
    el('aProdStock').value = '100';
    el('aProdIcon').value = 'fa-box';
    el('aProdIsNew').checked = false;
    el('aProdIsSale').checked = false;
    el('prodFormTitle').innerHTML = "<i class='fas fa-plus-circle'></i> Yangi mahsulot qo'shish";
    const isel = el('iconSelector');
    if (isel) isel.querySelectorAll('.icon-opt').forEach(o => o.classList.toggle('sel', o.dataset.ic === 'fa-box'));
}

// ==================== ADMIN DISCOUNTS ====================
let editDiscId = null;

function initAdminDiscounts() {
    el('saveDiscBtn').onclick = saveDisc;
    el('cancelDiscBtn').onclick = resetDiscForm;
}

function renderAdminDiscounts() {
    const list = el('discList');
    if (!list) return;
    list.innerHTML = DB.discounts.map(d => `
    <div class="adm-card" style="border-left:4px solid ${d.color}">
      <h4>${d.name}</h4>
      <p><strong>${d.pct}%</strong> chegirma</p>
      <p>${d.desc}</p>
      <div class="adm-card-date"><i class="fas fa-calendar"></i> ${d.end}</div>
      <div class="adm-card-actions">
        <button class="tbl-edit" data-id="${d.id}"><i class="fas fa-edit"></i> Tahrirlash</button>
        <button class="tbl-delete" data-id="${d.id}"><i class="fas fa-trash"></i> O'chirish</button>
      </div>
    </div>`).join('') || '<p class="no-content"><i class="fas fa-percent"></i><p>Chegirmalar yo\'q</p></p>';

    list.querySelectorAll('.tbl-edit').forEach(btn => btn.onclick = () => editDisc(btn.dataset.id));
    list.querySelectorAll('.tbl-delete').forEach(btn => btn.onclick = () => deleteDisc(btn.dataset.id));
}

function editDisc(id) {
    const d = DB.discounts.find(x => x.id === id);
    if (!d) return;
    editDiscId = id;
    el('aDiscName').value = d.name;
    el('aDiscPercent').value = d.pct;
    el('aDiscDesc').value = d.desc;
    el('aDiscDate').value = d.end;
    el('aDiscColor').value = d.color;
    el('discFormTitle').innerHTML = '<i class="fas fa-edit"></i> Chegirmani tahrirlash';
}

function deleteDisc(id) {
    confirm$({
        title: "Chegirmani o'chirish", msg: "O'chirishni xohlaysizmi?", type: 'danger', okTxt: "Ha",
        onOk: () => { DB.discounts = DB.discounts.filter(d => d.id !== id); saveDB(); renderAdminDiscounts(); renderDashboard(); toast("Chegirma o'chirildi"); }
    });
}

function saveDisc() {
    const name = el('aDiscName').value.trim();
    const pct = parseInt(el('aDiscPercent').value);
    const desc = el('aDiscDesc').value.trim();
    const end = el('aDiscDate').value;
    const color = el('aDiscColor').value;
    if (!name || !pct) { toast("Nomi va foizini kiriting", 'error'); return; }

    const d = { id: editDiscId || Date.now().toString(), name, pct, desc, end, color };
    if (editDiscId) {
        const i = DB.discounts.findIndex(x => x.id === editDiscId);
        if (i !== -1) DB.discounts[i] = d;
        toast('Chegirma yangilandi');
    } else {
        DB.discounts.push(d);
        toast("Chegirma qo'shildi");
    }
    saveDB(); renderAdminDiscounts(); renderDashboard(); resetDiscForm();
}

function resetDiscForm() {
    editDiscId = null;
    el('aDiscName').value = '';
    el('aDiscPercent').value = '';
    el('aDiscDesc').value = '';
    el('aDiscDate').value = '';
    el('aDiscColor').value = '#e53935';
    el('discFormTitle').innerHTML = "<i class='fas fa-plus-circle'></i> Yangi chegirma qo'shish";
}

// ==================== ADMIN NEWS ====================
let editNewsId = null;

function initAdminNews() {
    el('saveNewsBtn').onclick = saveNews;
    el('cancelNewsBtn').onclick = resetNewsForm;
}

function renderAdminNews() {
    const list = el('newsList');
    if (!list) return;
    list.innerHTML = DB.news.map(n => `
    <div class="adm-card">
      <span class="news-cat">${n.cat}</span>
      <h4>${n.title}</h4>
      <p>${n.content}</p>
      <div class="adm-card-date"><i class="fas fa-calendar"></i> ${n.date}</div>
      <div class="adm-card-actions">
        <button class="tbl-edit" data-id="${n.id}"><i class="fas fa-edit"></i> Tahrirlash</button>
        <button class="tbl-delete" data-id="${n.id}"><i class="fas fa-trash"></i> O'chirish</button>
      </div>
    </div>`).join('') || '<p class="no-content"><i class="fas fa-newspaper"></i><p>Yangiliklar yo\'q</p></p>';

    list.querySelectorAll('.tbl-edit').forEach(btn => btn.onclick = () => editNews(btn.dataset.id));
    list.querySelectorAll('.tbl-delete').forEach(btn => btn.onclick = () => deleteNews(btn.dataset.id));
}

function editNews(id) {
    const n = DB.news.find(x => x.id === id);
    if (!n) return;
    editNewsId = id;
    el('aNewsTitle').value = n.title;
    el('aNewsContent').value = n.content;
    el('aNewsCat').value = n.cat;
    el('newsFormTitle').innerHTML = '<i class="fas fa-edit"></i> Yangilikni tahrirlash';
}

function deleteNews(id) {
    confirm$({
        title: "Yangilikni o'chirish", msg: "O'chirishni xohlaysizmi?", type: 'danger', okTxt: "Ha",
        onOk: () => { DB.news = DB.news.filter(n => n.id !== id); saveDB(); renderAdminNews(); renderDashboard(); toast("Yangilik o'chirildi"); }
    });
}

function saveNews() {
    const title = el('aNewsTitle').value.trim();
    const content = el('aNewsContent').value.trim();
    const cat = el('aNewsCat').value;
    if (!title || !content) { toast("Sarlavha va matnni kiriting", 'error'); return; }

    const n = { id: editNewsId || Date.now().toString(), title, content, cat, date: new Date().toISOString().split('T')[0] };
    if (editNewsId) {
        const i = DB.news.findIndex(x => x.id === editNewsId);
        if (i !== -1) { n.date = DB.news[i].date; DB.news[i] = n; }
        toast('Yangilik yangilandi');
    } else {
        DB.news.push(n);
        toast("Yangilik qo'shildi");
    }
    saveDB(); renderAdminNews(); renderDashboard(); resetNewsForm();
}

function resetNewsForm() {
    editNewsId = null;
    el('aNewsTitle').value = '';
    el('aNewsContent').value = '';
    el('aNewsCat').value = 'Aksiya';
    el('newsFormTitle').innerHTML = "<i class='fas fa-plus-circle'></i> Yangi yangilik qo'shish";
}

// ==================== ADMIN USERS ====================
function initAdminUsers() {
    el('closeEditUser').onclick = closeEditUserModal;
    el('cancelUserBtn').onclick = closeEditUserModal;
    el('saveUserBtn').onclick = saveEditedUser;
}

function renderAdminUsers() {
    const grid = el('usersGrid');
    if (!grid) return;
    if (!DB.users.length) {
        grid.innerHTML = `<div class="no-data" style="grid-column:1/-1;padding:60px;text-align:center;">
      <i class="fas fa-users" style="font-size:56px;color:var(--g300);display:block;margin-bottom:14px;"></i>
      <p style="font-size:15px;color:var(--g500);">Hali hech kim ro'yxatdan o'tmagan</p>
    </div>`;
        return;
    }
    grid.innerHTML = DB.users.map(u => {
        const uOrders = DB.orders.filter(o => o.userId === u.username);
        const spent = uOrders.reduce((s, o) => s + o.total, 0);
        return `<div class="user-adm-card">
      <div class="uac-head">
        <div class="uac-ava"><i class="fas fa-user"></i></div>
        <div class="uac-info">
          <h4>${u.displayName} <span class="uac-badge">Foydalanuvchi</span></h4>
          <p>@${u.username}</p>
          ${u.joined ? `<small style="font-size:11px;color:var(--g400);"><i class="fas fa-calendar"></i> ${u.joined}</small>` : ''}
        </div>
      </div>
      <div class="uac-stats">
        <div class="uac-stat"><span>${uOrders.length}</span><label>Buyurtma</label></div>
        <div class="uac-stat"><span>${(u.wishlist || []).length}</span><label>Sevimli</label></div>
        <div class="uac-stat"><span>${Math.round(spent / 1000)}K</span><label>So'm</label></div>
      </div>
      <div class="uac-actions">
        <button class="uac-edit-btn" data-un="${u.username}">
          <i class="fas fa-user-edit"></i> Tahrirlash
        </button>
        <button class="uac-del-btn" data-un="${u.username}">
          <i class="fas fa-user-times"></i> O'chirish
        </button>
      </div>
      ${uOrders.length ? `<div class="uac-orders">
        <h5>So'nggi buyurtmalar</h5>
        ${[...uOrders].reverse().slice(0, 2).map(o => `
          <div class="uac-order-mini">
            <div class="uac-order-row">
              <span class="uac-order-date">${new Date(o.date).toLocaleDateString('uz-UZ')}</span>
              <span class="uac-order-total">${fmt(o.total)}</span>
            </div>
            <div class="uac-order-items">${(o.items || []).map(i => `${i.name}×${i.qty || 1}`).join(', ')}</div>
          </div>`).join('')}
      </div>` : ''}
    </div>`;
    }).join('');

    // Tahrirlash tugmasi
    grid.querySelectorAll('.uac-edit-btn').forEach(btn => btn.onclick = () => openEditUserModal(btn.dataset.un));
    // O'chirish tugmasi
    grid.querySelectorAll('.uac-del-btn').forEach(btn => btn.onclick = () => deleteUser(btn.dataset.un));
}

function openEditUserModal(username) {
    const u = DB.users.find(x => x.username === username);
    if (!u) return;
    el('editUserId').value = username;
    el('editUserName').value = u.displayName;
    el('editUserLogin').value = u.username;
    el('editUserPass').value = '';
    el('editUserModal').style.display = 'flex';
}

function closeEditUserModal() {
    el('editUserModal').style.display = 'none';
}

function saveEditedUser() {
    const username = el('editUserId').value;
    const newName = el('editUserName').value.trim();
    const newPass = el('editUserPass').value.trim();

    if (!newName) { toast("Ismni kiriting", 'error'); return; }

    const i = DB.users.findIndex(u => u.username === username);
    if (i === -1) return;

    DB.users[i].displayName = newName;
    if (newPass) DB.users[i].password = newPass;

    // Joriy sessiyani ham yangilash
    if (CU && CU.username === username) {
        CU.displayName = newName;
        if (newPass) CU.password = newPass;
        localStorage.setItem('og_session', JSON.stringify(CU));
    }

    saveDB();
    closeEditUserModal();
    renderAdminUsers();
    toast("Foydalanuvchi ma'lumotlari yangilandi");
}

function deleteUser(username) {
    const u = DB.users.find(x => x.username === username);
    if (!u) return;
    confirm$({
        title: "Foydalanuvchini o'chirish",
        msg: `"${u.displayName}" (@${u.username}) ni o'chirishni xohlaysizmi? Uning barcha buyurtmalari ham o'chadi.`,
        type: 'danger', okTxt: "Ha, o'chirish",
        onOk: () => {
            DB.users = DB.users.filter(x => x.username !== username);
            DB.orders = DB.orders.filter(o => o.userId !== username);
            saveDB();
            renderAdminUsers();
            renderDashboard();
            toast(`${u.displayName} o'chirildi`);
        }
    });
}

// ==================== ADMIN ORDERS ====================
function renderAdminOrders() {
    const list = el('allOrdersList');
    if (!list) return;
    const orders = [...DB.orders].reverse();
    if (!orders.length) {
        list.innerHTML = `<div class="no-content"><i class="fas fa-receipt"></i><p>Buyurtmalar yo'q</p></div>`;
        return;
    }
    list.innerHTML = orders.map(o => `
    <div class="order-full-card">
      <div class="order-full-top">
        <div>
          <div class="order-full-user"><i class="fas fa-user"></i>${o.userName || o.userId}</div>
          <div class="order-full-meta">${new Date(o.date).toLocaleString('uz-UZ')}</div>
        </div>
        <div class="order-full-total">${fmt(o.total)}</div>
      </div>
      <div class="order-full-items">
        ${(o.items || []).map(i => `
          <div class="order-item-row">
            <span>${i.name} × ${i.qty || 1}</span>
            <span class="order-item-p">${fmt((i.disc || i.price) * (i.qty || 1))}</span>
          </div>`).join('')}
      </div>
    </div>`).join('');
}

// ==================== KEYBOARD SHORTCUTS ====================
document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
        el('confirmOverlay').classList.remove('open');
        closeCart(); closeWish(); closeProfile();
        closeEditUserModal();
    }
});

// ==================== INIT ====================
document.addEventListener('DOMContentLoaded', () => {
    loadDB();
    initLogin();
});