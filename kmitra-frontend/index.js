// ─── STATE ───
const EMOJI_LIST = ['📦','🌾','🌱','🧪','🔧','🐛','⚙️','💧','🌿','🪴','🌻','🥦','🍅','🥕','🌽','🧅','🧄','🚜','⛏️','💊','🪱','🌰','🫘','🌿'];
let currentRole = localStorage.getItem('km_role') || 'buyer';
let currentUser = JSON.parse(localStorage.getItem('kmUser') || 'null');
let cart = JSON.parse(localStorage.getItem('kmCart') || '[]');
let wishlist = JSON.parse(localStorage.getItem('km_wish') || '[]');
let buyerOrders = JSON.parse(localStorage.getItem('km_border') || '[]');
let sellerOrders = JSON.parse(localStorage.getItem('km_sorder') || 'null') || makeDemoOrders();
let currentCat = 'all';
let currentSort = '';
let cartOpen = false;
let chatInited = false;
let chatHistory = [];
let cropB64 = null;
let selectedEmoji = '📦';
let revChart = null, catChart = null;

let PRODUCTS = JSON.parse(localStorage.getItem('km_products') || 'null') || [
  {id:1,name:"Hybrid Wheat Seeds 5kg",desc:"High-yielding, disease-resistant wheat seeds. ICAR certified. Ideal for Rabi season.",price:250,mrp:320,stock:84,maxStock:100,cat:"seeds",platform:"amazon",emoji:"🌾",seller:"AgriSeeds India",sales:47,rating:4.5,reviews:[{author:"Rajan Kumar",date:"Apr 2025",stars:5,text:"Excellent germination rate. 95% sprouted in 5 days."},{author:"Sunita Devi",date:"Mar 2025",stars:4,text:"Good quality, yield was better than last year."}],isNew:false,isHot:true},
  {id:2,name:"Organic Rice Seeds 2kg",desc:"Organic-certified Basmati seeds. Non-GMO, suitable for organic farming.",price:280,mrp:350,stock:31,maxStock:80,cat:"seeds",platform:"flipkart",emoji:"🌾",seller:"Nature Farm Co.",sales:28,rating:4.2,reviews:[{author:"Mohd Aslam",date:"Mar 2025",stars:4,text:"Good quality seeds. Will buy again."}],isNew:true,isHot:false},
  {id:3,name:"Urea Fertilizer 5kg",desc:"Boost nitrogen content in soil for faster crop growth.",price:320,mrp:380,stock:12,maxStock:150,cat:"fertilizers",platform:"indiamart",emoji:"🧪",seller:"FertilePlus",sales:93,rating:4.3,reviews:[{author:"Balveer Singh",date:"Apr 2025",stars:5,text:"Visible improvement in crop color within 2 weeks."}],isNew:false,isHot:true},
  {id:4,name:"Vermicompost 10kg",desc:"100% organic vermicompost from earthworm castings. Improves soil naturally.",price:150,mrp:180,stock:65,maxStock:200,cat:"fertilizers",platform:"kmitra",emoji:"🪱",seller:"GreenEarth Organics",sales:112,rating:4.7,reviews:[{author:"Priya Sharma",date:"Apr 2025",stars:5,text:"Best organic compost I've used. Plants look healthier."}],isNew:false,isHot:false},
  {id:5,name:"Sprayer Pump 5 Litre",desc:"Ergonomic hand pump sprayer for pesticides and foliar nutrition.",price:499,mrp:650,stock:0,maxStock:50,cat:"tools",platform:"flipkart",emoji:"💧",seller:"ToolMart India",sales:36,rating:4.0,reviews:[],isNew:false,isHot:false},
  {id:6,name:"Hand Hoe Set (3-pc)",desc:"Rust-free stainless steel hand hoe set for weeding and soil loosening.",price:199,mrp:250,stock:78,maxStock:100,cat:"tools",platform:"amazon",emoji:"⛏️",seller:"KisanTools",sales:64,rating:4.4,reviews:[{author:"Anita Patel",date:"Mar 2025",stars:5,text:"Sturdy and lightweight. Great for gardens."}],isNew:false,isHot:false},
  {id:7,name:"Glyphosate Herbicide 1L",desc:"Non-selective systemic weed killer for broadleaf weeds and grasses.",price:850,mrp:950,stock:22,maxStock:60,cat:"pesticides",platform:"indiamart",emoji:"🌿",seller:"CropSafe Ltd",sales:41,rating:4.1,reviews:[],isNew:false,isHot:false},
  {id:8,name:"Neem Oil Pesticide 500ml",desc:"Cold-pressed neem oil for organic pest control. Safe for beneficial insects.",price:300,mrp:380,stock:55,maxStock:100,cat:"pesticides",platform:"kmitra",emoji:"🐛",seller:"BioPest Solutions",sales:88,rating:4.6,reviews:[{author:"Rohit Verma",date:"Apr 2025",stars:5,text:"Works great against aphids. 100% organic."}],isNew:true,isHot:false},
  {id:9,name:"Drip Irrigation Kit",desc:"Complete drip system for 0.25 acre. Includes pipe, emitters, filters.",price:1299,mrp:1800,stock:18,maxStock:40,cat:"equipment",platform:"amazon",emoji:"💦",seller:"IrriTech India",sales:19,rating:4.5,reviews:[{author:"Jagdish Kumar",date:"Feb 2025",stars:5,text:"Saving 60% water compared to flood irrigation."}],isNew:false,isHot:true},
  {id:10,name:"Khurpi Weeder Set",desc:"Durable carbon steel khurpi with comfortable grip. 3-piece set.",price:349,mrp:420,stock:41,maxStock:80,cat:"tools",platform:"flipkart",emoji:"🪴",seller:"KisanTools",sales:52,rating:4.3,reviews:[],isNew:false,isHot:false},
  {id:11,name:"NPK 19:19:19 Fertilizer",desc:"Balanced NPK fertilizer for all crops. Fully water-soluble.",price:600,mrp:750,stock:33,maxStock:120,cat:"fertilizers",platform:"kmitra",emoji:"🧪",seller:"NutriCrop",sales:76,rating:4.4,reviews:[],isNew:false,isHot:false},
  {id:12,name:"Paddy Seeds Premium 2kg",desc:"IR-36 paddy. High yielding, blast-resistant. Kharif season.",price:230,mrp:280,stock:9,maxStock:100,cat:"seeds",platform:"indiamart",emoji:"🌾",seller:"AgriSeeds India",sales:33,rating:4.2,reviews:[],isNew:false,isHot:false},
  {id:13,name:"Power Weeder Machine",desc:"4-stroke petrol weeder. 7HP. Reduces labour cost by 70%.",price:28999,mrp:34000,stock:6,maxStock:20,cat:"equipment",platform:"amazon",emoji:"🚜",seller:"AgriMachines Co.",sales:8,rating:4.6,reviews:[],isNew:true,isHot:false},
  {id:14,name:"Bio Pesticide 500ml",desc:"Bacillus thuringiensis bio-pesticide. Safe, eco-friendly.",price:375,mrp:450,stock:47,maxStock:90,cat:"pesticides",platform:"flipkart",emoji:"🐛",seller:"BioPest Solutions",sales:39,rating:4.3,reviews:[],isNew:false,isHot:false},
  {id:15,name:"Organic Vegetable Seeds",desc:"10 varieties: tomato, brinjal, okra etc. Certified organic.",price:180,mrp:220,stock:62,maxStock:150,cat:"seeds",platform:"kmitra",emoji:"🥦",seller:"Nature Farm Co.",sales:91,rating:4.8,reviews:[{author:"Kavita Singh",date:"Apr 2025",stars:5,text:"All 10 varieties germinated well. Very happy!"}],isNew:false,isHot:true},
  {id:16,name:"Mini Power Tiller",desc:"1.5HP electric tiller for kitchen gardens up to 0.1 acre.",price:6500,mrp:8000,stock:14,maxStock:30,cat:"equipment",platform:"indiamart",emoji:"⚙️",seller:"AgriMachines Co.",sales:12,rating:4.2,reviews:[],isNew:true,isHot:false},
];

const MARKET_DATA = [
  {commodity:"Wheat",state:"Punjab",district:"Ludhiana",min:2100,max:2200,modal:2150,trend:"up"},
  {commodity:"Wheat",state:"Haryana",district:"Karnal",min:2050,max:2180,modal:2100,trend:"up"},
  {commodity:"Rice/Paddy",state:"Punjab",district:"Amritsar",min:1940,max:2050,modal:2000,trend:"stable"},
  {commodity:"Rice/Paddy",state:"West Bengal",district:"Howrah",min:1800,max:1950,modal:1875,trend:"down"},
  {commodity:"Onion",state:"Maharashtra",district:"Nashik",min:1200,max:1800,modal:1550,trend:"up"},
  {commodity:"Onion",state:"Uttar Pradesh",district:"Agra",min:1100,max:1650,modal:1400,trend:"up"},
  {commodity:"Potato",state:"Uttar Pradesh",district:"Agra",min:800,max:1000,modal:900,trend:"stable"},
  {commodity:"Tomato",state:"Karnataka",district:"Kolar",min:600,max:1200,modal:950,trend:"up"},
  {commodity:"Maize",state:"Bihar",district:"Katihar",min:1600,max:1750,modal:1680,trend:"stable"},
  {commodity:"Soybean",state:"Madhya Pradesh",district:"Indore",min:4200,max:4600,modal:4400,trend:"up"},
  {commodity:"Cotton",state:"Gujarat",district:"Rajkot",min:5800,max:6200,modal:6000,trend:"up"},
  {commodity:"Mustard",state:"Rajasthan",district:"Alwar",min:5100,max:5400,modal:5250,trend:"stable"},
  {commodity:"Sugarcane",state:"Uttar Pradesh",district:"Meerut",min:3400,max:3600,modal:3500,trend:"stable"},
  {commodity:"Wheat",state:"Madhya Pradesh",district:"Bhopal",min:2000,max:2150,modal:2080,trend:"stable"},
];

const VIDEOS = [
  {id:"9L5bW5h9G7I",title:"Organic Farming Techniques",src:"Ministry of Agriculture",dur:"15 min"},
  {id:"WRnbTYW5f-0",title:"Drip Irrigation Setup Guide",src:"ICAR Tutorial",dur:"22 min"},
  {id:"e1JqGvTu4qI",title:"Soil Testing at Home",src:"Krishi Vigyan",dur:"10 min"},
  {id:"BVZDHsVbYbE",title:"How to Identify Crop Pests",src:"Agritech India",dur:"12 min"},
];

const SCHEMES = [
  {name:"Pradhan Mantri Kisan Samman Nidhi",badge:"PM-KISAN",desc:"₹6,000/year support for small and marginal farmers.",url:"https://pmkisan.gov.in",cta:"Apply Now"},
  {name:"Micro Irrigation Fund Scheme",badge:"Subsidy",desc:"Up to 55% subsidy for drip/sprinkler irrigation.",url:"https://pmksy.gov.in/microirrigation/",cta:"View Details"},
  {name:"Pradhan Mantri Fasal Bima Yojana",badge:"Insurance",desc:"Crop insurance protecting farmers against crop loss.",url:"https://pmfby.gov.in",cta:"Enroll Now"},
  {name:"Kisan Credit Card",badge:"Credit",desc:"Easy credit up to ₹3 lakh at 4% interest.",url:"https://www.nabard.org",cta:"Apply Here"},
];

// ─── NAVIGATION ───
function showSection(id) {
  document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
  document.querySelectorAll('.ni').forEach(n => n.classList.remove('active'));
  document.getElementById('sec-' + id).classList.add('active');
  const nav = document.getElementById('nav-' + id);
  if (nav) nav.classList.add('active');
  if (id === 'shop') applyRoleToShop();
  if (id === 'market') renderMarket();
  if (id === 'learn') renderLearn();
  if (id === 'chat') initChat();
  if (id === 'weather' && document.getElementById('cityInput').value) fetchWeather();
}

// ─── ROLE TOGGLE ───
function switchRole(role) {
  currentRole = role;
  localStorage.setItem('km_role', role);
  document.getElementById('btnBuyer').classList.toggle('active', role === 'buyer');
  document.getElementById('btnSeller').classList.toggle('active', role === 'seller');
  // If already on shop section, update immediately
  if (document.getElementById('sec-shop').classList.contains('active')) {
    applyRoleToShop();
  }
}

function applyRoleToShop() {
  const bv = document.getElementById('buyerView');
  const sv = document.getElementById('sellerView');
  bv.classList.toggle('active', currentRole === 'buyer');
  sv.classList.toggle('active', currentRole === 'seller');
  if (currentRole === 'buyer') {
    renderProducts();
  } else {
    setSellerTab('overview');
    updateSellerStats();
  }
}

// ─── AUTH ───
function openModal(id) { document.getElementById(id).classList.add('open'); }
function closeModal(id) { document.getElementById(id).classList.remove('open'); }

function updateAuthUI() {
  const loginBtn = document.getElementById('loginBtnHdr');
  const logoutBtn = document.getElementById('logoutBtn');
  const greeting = document.getElementById('userGreeting');
  if (currentUser) {
    loginBtn.style.display = 'none';
    logoutBtn.style.display = 'inline-flex';
    greeting.style.display = 'inline';
    greeting.textContent = `Hi, ${currentUser.name.split(' ')[0]}!`;
    document.getElementById('heroGreeting').textContent = `Welcome back, ${currentUser.name}!`;
    const sub = document.getElementById('sellerSubtitle');
    if (sub) sub.textContent = `Hello, ${currentUser.name.split(' ')[0]}! Your store overview`;
    // Auto-sync role pill if user has a role
    if (currentUser.role) switchRole(currentUser.role);
  } else {
    loginBtn.style.display = 'inline-flex';
    logoutBtn.style.display = 'none';
    greeting.style.display = 'none';
  }
}

function loginUser() {
  const email = document.getElementById('loginEmail').value.trim();
  const pwd = document.getElementById('loginPassword').value;
  const role = document.querySelector('input[name="loginRole"]:checked').value;
  if (!email || !pwd) return toast('Please fill all fields', true);
  const users = JSON.parse(localStorage.getItem('kmUsers') || '[]');
  const u = users.find(x => x.email === email && x.password === pwd);
  if (u) {
    currentUser = {name:u.name, email:u.email, role:u.role || role};
    localStorage.setItem('kmUser', JSON.stringify(currentUser));
    updateAuthUI();
    closeModal('loginModal');
    toast(`Welcome back, ${u.name}! 🙏`);
  } else toast('Invalid email or password', true);
}

async function signupUser() {
  const name = document.getElementById('signupName').value.trim();
  const email = document.getElementById('signupEmail').value.trim();
  const pwd = document.getElementById('signupPassword').value;
  const phone = document.getElementById('signupPhone').value.trim();
  const role = document.getElementById('signupRole').value;
  if (!name || !email || !pwd || !phone) return toast('Please fill all fields', true);
  
  try {
    // Send data to backend MySQL database
    const response = await fetch('http://localhost:3000/api/auth/signup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, phone, password: pwd })
    });
    
    const result = await response.json();
    
    if (!response.ok) {
      return toast(result.error || 'Signup failed', true);
    }
    
    // Also save locally for UI
    const users = JSON.parse(localStorage.getItem('kmUsers') || '[]');
    users.push({id: result.id, name, email, password:pwd, phone, role});
    localStorage.setItem('kmUsers', JSON.stringify(users));
    
    currentUser = {id: result.id, name, email, role};
    localStorage.setItem('kmUser', JSON.stringify(currentUser));
    updateAuthUI();
    closeModal('signupModal');
    toast(`Account created! Welcome, ${name} 🌱`);
    
  } catch (error) {
    toast('Server connection failed. Check backend is running.', true);
    console.error('Signup error:', error);
  }
}

function logoutUser() {
  currentUser = null;
  localStorage.removeItem('kmUser');
  currentRole = 'buyer';
  localStorage.setItem('km_role', 'buyer');
  document.getElementById('btnBuyer').classList.add('active');
  document.getElementById('btnSeller').classList.remove('active');
  updateAuthUI();
  toast('Logged out successfully');
}

// ─── BUYER — PRODUCTS ───
function getCatBg(cat) {
  return {seeds:'#d1fae5,#a7f3d0',fertilizers:'#dbeafe,#bfdbfe',tools:'#fef3c7,#fde68a',pesticides:'#fce7f3,#fbcfe8',equipment:'#ede9fe,#ddd6fe'}[cat] || '#f0fdf4,#dcfce7';
}

function renderProducts() {
  let list = currentCat === 'all' ? [...PRODUCTS] : PRODUCTS.filter(p => p.cat === currentCat);
  if (currentSort === 'price-low') list.sort((a,b) => a.price - b.price);
  else if (currentSort === 'price-high') list.sort((a,b) => b.price - a.price);
  else if (currentSort === 'rating') list.sort((a,b) => b.rating - a.rating);
  else if (currentSort === 'stock') list.sort((a,b) => b.stock - a.stock);

  const g = document.getElementById('productsGrid');
  const ct = document.getElementById('prodCount');
  if (ct) ct.textContent = list.length + ' products';

  // Buyer stats
  const savings = PRODUCTS.filter(p => wishlist.includes(p.id)).reduce((s,p) => s + (p.mrp - p.price), 0);
  if (document.getElementById('bOrders')) document.getElementById('bOrders').textContent = buyerOrders.length;
  if (document.getElementById('bWish')) document.getElementById('bWish').textContent = wishlist.length;
  if (document.getElementById('bSaved')) document.getElementById('bSaved').textContent = '₹' + savings.toLocaleString();

  if (!list.length) { g.innerHTML = '<div style="grid-column:1/-1;text-align:center;padding:2rem;color:rgba(255,255,255,0.5);">No products found</div>'; return; }

  g.innerHTML = list.map(p => {
    const pct = p.maxStock > 0 ? Math.round((p.stock/p.maxStock)*100) : 0;
    const sc = p.stock === 0 ? '#ef4444' : p.stock <= 15 ? '#f59e0b' : '#22c55e';
    const sl = p.stock === 0 ? 'Out of Stock' : p.stock <= 15 ? `Only ${p.stock} left!` : `${p.stock} in stock`;
    const disc = p.mrp > p.price ? Math.round(((p.mrp-p.price)/p.mrp)*100) : 0;
    const liked = wishlist.includes(p.id);
    const stars = '★'.repeat(Math.floor(p.rating)) + '☆'.repeat(5-Math.floor(p.rating));
    return `<div class="p-card" onclick="openPD(${p.id})">
      <div class="p-thumb" style="background:linear-gradient(135deg,${getCatBg(p.cat)});">
        <span style="position:relative;z-index:1;">${p.emoji}</span>
        ${p.isHot?'<span class="p-plabel lb-hot">🔥 HOT</span>':''}
        ${p.isNew&&!p.isHot?'<span class="p-plabel lb-new">NEW</span>':''}
        <button class="wish-btn" onclick="event.stopPropagation();toggleWish(${p.id},this)">${liked?'❤️':'🤍'}</button>
        <div class="p-stock-bar"><div class="p-stock-fill" style="width:${pct}%;background:${sc};"></div></div>
      </div>
      <div class="p-plat ${p.platform}">${p.platform==='kmitra'?'K-MITRA':p.platform.toUpperCase()}</div>
      <div class="p-body">
        <div class="p-name">${p.name}</div>
        <div class="p-seller-n">by ${p.seller}</div>
        <div class="p-rating-row"><span class="p-stars">${stars}</span><span class="p-rv">${p.rating}</span><span class="p-rc">(${p.reviews.length})</span></div>
        <div class="p-stock-lbl"><div class="p-dot" style="background:${sc};"></div><span style="color:${sc};">${sl}</span></div>
        <div class="p-price-row">
          <span class="p-price">₹${p.price.toLocaleString()}</span>
          ${p.mrp>p.price?`<span class="p-mrp">₹${p.mrp.toLocaleString()}</span><span class="p-disc">${disc}% off</span>`:''}
        </div>
        <div class="p-actions">
          <button class="btn btn-green btn-sm" style="flex:1;justify-content:center;" onclick="event.stopPropagation();addToCart(${p.id})" ${p.stock===0?'disabled':''}>
            ${p.stock===0?'🚫 Sold Out':'<i class="fas fa-cart-plus"></i> Add'}
          </button>
          <button class="btn btn-sm btn-ghost" onclick="event.stopPropagation();openPD(${p.id})" style="font-size:0.7rem;padding:0.25rem 0.5rem;"><i class="fas fa-eye"></i></button>
        </div>
      </div>
    </div>`;
  }).join('');
}

function filterCat(cat, el) {
  currentCat = cat;
  document.querySelectorAll('.filter-tab').forEach(t => t.classList.remove('active'));
  el.classList.add('active');
  renderProducts();
}

function applySort(val) { currentSort = val; renderProducts(); }

// ─── PRODUCT DETAIL ───
function openPD(id) {
  const p = PRODUCTS.find(x => x.id === id); if (!p) return;
  document.getElementById('pdTitle').textContent = p.name;
  document.getElementById('pdSeller').textContent = `Sold by: ${p.seller} · ${p.platform === 'kmitra' ? 'K-Mitra Direct' : p.platform.charAt(0).toUpperCase()+p.platform.slice(1)}`;
  const pct = p.maxStock>0 ? Math.round((p.stock/p.maxStock)*100) : 0;
  const sc = p.stock===0?'#ef4444':p.stock<=15?'#f59e0b':'#22c55e';
  const disc = p.mrp>p.price ? Math.round(((p.mrp-p.price)/p.mrp)*100) : 0;
  const stars = '★'.repeat(Math.floor(p.rating))+'☆'.repeat(5-Math.floor(p.rating));
  const revs = p.reviews.length ? p.reviews.map(r=>`<div class="rev-item">
    <div style="display:flex;justify-content:space-between;"><span style="font-weight:700;font-size:0.78rem;">${r.author}</span><span style="font-size:0.62rem;color:#aaa;">${r.date}</span></div>
    <div style="color:var(--wheat);font-size:0.68rem;margin:0.1rem 0;">${'★'.repeat(r.stars)}${'☆'.repeat(5-r.stars)}</div>
    <div style="font-size:0.76rem;color:#555;">${r.text}</div></div>`).join('') : '<div style="font-size:0.78rem;color:#aaa;padding:0.4rem 0;">No reviews yet.</div>';
  document.getElementById('pdBody').innerHTML = `
    <div class="pd-showcase">${p.emoji}</div>
    <div style="display:flex;align-items:baseline;gap:0.35rem;margin-bottom:0.35rem;">
      <span style="font-size:1.45rem;font-weight:800;color:var(--soil);">₹${p.price.toLocaleString()}</span>
      ${p.mrp>p.price?`<span style="font-size:0.72rem;color:#aaa;text-decoration:line-through;">₹${p.mrp.toLocaleString()}</span><span style="background:#dcfce7;color:var(--leaf);font-size:0.65rem;font-weight:700;padding:0.05rem 0.3rem;border-radius:4px;">${disc}% OFF</span>`:''}
    </div>
    <div style="display:flex;align-items:center;gap:0.3rem;margin-bottom:0.55rem;">
      <span style="color:var(--wheat);font-size:0.78rem;">${stars}</span>
      <span style="font-weight:700;font-size:0.76rem;">${p.rating}/5</span>
      <span style="color:#aaa;font-size:0.68rem;">(${p.reviews.length} reviews · ${p.sales} sold)</span>
    </div>
    <p style="font-size:0.8rem;color:#555;line-height:1.5;margin-bottom:0.7rem;">${p.desc}</p>
    <div style="margin-bottom:0.7rem;">
      <div style="display:flex;justify-content:space-between;margin-bottom:0.25rem;">
        <span style="font-size:0.72rem;font-weight:700;color:${sc};">${p.stock===0?'❌ Out of Stock':p.stock<=15?`⚠️ Only ${p.stock} units left!`:`✅ ${p.stock} units available`}</span>
        <span style="font-size:0.62rem;color:#aaa;">${pct}% remaining</span>
      </div>
      <div class="pd-sbar"><div class="pd-sfill" style="width:${pct}%;background:${sc};"></div></div>
    </div>
    <div style="display:flex;gap:0.45rem;margin-bottom:0.9rem;">
      <button class="btn btn-green" style="flex:1;" onclick="addToCart(${p.id});document.getElementById('pdOverlay').classList.remove('open')" ${p.stock===0?'disabled':''}>
        <i class="fas fa-cart-plus"></i> ${p.stock===0?'Out of Stock':'Add to Cart'}
      </button>
      <button class="btn btn-wheat" style="flex:1;" onclick="addToCart(${p.id});document.getElementById('pdOverlay').classList.remove('open');setTimeout(()=>{cartOpen=false;toggleCart()},200)" ${p.stock===0?'disabled':''}>
        <i class="fas fa-bolt"></i> Buy Now
      </button>
    </div>
    <div style="font-weight:800;font-size:0.82rem;color:var(--forest);margin-bottom:0.45rem;">Customer Reviews</div>
    ${revs}
    <div style="margin-top:0.65rem;padding:0.55rem;background:#f8fdf9;border-radius:8px;font-size:0.68rem;color:#777;">
      <i class="fas fa-shield-alt" style="color:var(--leaf);margin-right:0.25rem;"></i> Quality Assured · Verified Seller · 7-day Returns
    </div>`;
  document.getElementById('pdOverlay').classList.add('open');
}

// ─── WISHLIST ───
function toggleWish(id, btn) {
  const idx = wishlist.indexOf(id);
  if (idx === -1) { wishlist.push(id); btn.textContent = '❤️'; toast('Added to wishlist ❤️'); }
  else { wishlist.splice(idx, 1); btn.textContent = '🤍'; toast('Removed from wishlist'); }
  localStorage.setItem('km_wish', JSON.stringify(wishlist));
  renderProducts();
}

// ─── CART ───
function toggleCart() {
  cartOpen = !cartOpen;
  document.getElementById('cartPanel').classList.toggle('open', cartOpen);
  if (cartOpen) renderCart();
}

async function addToCart(id) {
  const p = PRODUCTS.find(x => x.id === id);
  if (!p || p.stock === 0) return toast('Product out of stock', true);
  const ex = cart.find(x => x.id === id);
  if (ex) {
    if (ex.qty >= p.stock) return toast(`Only ${p.stock} units available`, true);
    ex.qty++;
  } else cart.push({id, qty:1});
  
  // Also save to database if user is logged in
  if (currentUser) {
    try {
      await fetch('http://localhost:3000/api/cart/add', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          user_id: currentUser.id, 
          product_id: id, 
          quantity: ex ? ex.qty : 1 
        })
      });
    } catch (e) { console.log('Cart sync failed'); }
  }
  
  saveCart();
  toast(`${p.name} added to cart 🛒`);
  renderCart();
}

function changeQty(id, d) {
  const p = PRODUCTS.find(x => x.id === id);
  const item = cart.find(x => x.id === id);
  if (!item) return;
  item.qty = Math.max(0, Math.min(p ? p.stock : 9999, item.qty + d));
  if (item.qty === 0) cart = cart.filter(x => x.id !== id);
  saveCart(); renderCart();
}

function saveCart() {
  localStorage.setItem('kmCart', JSON.stringify(cart));
  const total = cart.reduce((s,i) => s+i.qty, 0);
  const b = document.getElementById('cartBadge');
  b.style.display = total > 0 ? 'flex' : 'none';
  b.textContent = total;
}

function renderCart() {
  const items = document.getElementById('cartItems');
  const foot = document.getElementById('cartFooter');
  if (!cart.length) {
    items.innerHTML = '<div style="text-align:center;padding:2rem;color:#aaa;"><i class="fas fa-shopping-cart" style="font-size:2rem;display:block;margin-bottom:0.5rem;opacity:0.3;"></i>Cart is empty</div>';
    foot.innerHTML = ''; return;
  }
  const sub = cart.reduce((s,i) => { const p = PRODUCTS.find(x=>x.id===i.id); return s+(p?p.price*i.qty:0); }, 0);
  items.innerHTML = cart.map(item => {
    const p = PRODUCTS.find(x=>x.id===item.id); if (!p) return '';
    return `<div style="display:flex;gap:0.6rem;align-items:center;padding:0.6rem 0;border-bottom:1px solid #f0f0f0;">
      <span style="font-size:1.5rem;">${p.emoji}</span>
      <div style="flex:1;">
        <div style="font-size:0.76rem;font-weight:700;">${p.name}</div>
        <div style="font-size:0.62rem;color:#888;">₹${p.price} × ${item.qty}</div>
        <div style="display:flex;align-items:center;gap:0.35rem;margin-top:0.25rem;">
          <button onclick="changeQty(${p.id},-1)" style="width:20px;height:20px;border-radius:50%;border:1.5px solid #ddd;background:#f9f9f9;cursor:pointer;font-weight:800;display:flex;align-items:center;justify-content:center;font-size:0.75rem;">−</button>
          <span style="font-weight:700;font-size:0.8rem;min-width:16px;text-align:center;">${item.qty}</span>
          <button onclick="changeQty(${p.id},1)" style="width:20px;height:20px;border-radius:50%;border:1.5px solid #ddd;background:#f9f9f9;cursor:pointer;font-weight:800;display:flex;align-items:center;justify-content:center;font-size:0.75rem;">+</button>
        </div>
      </div>
      <span style="font-weight:800;color:var(--soil);font-size:0.88rem;">₹${(p.price*item.qty).toLocaleString()}</span>
    </div>`;
  }).join('');
  foot.innerHTML = `
    <div style="display:flex;justify-content:space-between;font-size:0.8rem;color:#888;margin-bottom:0.25rem;"><span>Subtotal</span><span>₹${sub.toLocaleString()}</span></div>
    <div style="display:flex;justify-content:space-between;font-size:0.8rem;color:#888;margin-bottom:0.65rem;"><span>Shipping</span><span style="color:var(--leaf);font-weight:700;">FREE</span></div>
    <div style="display:flex;justify-content:space-between;font-weight:800;font-size:0.95rem;margin-bottom:0.75rem;padding-top:0.45rem;border-top:1px solid #e5e7eb;"><span>Total</span><span>₹${sub.toLocaleString()}</span></div>
    <button class="btn btn-green btn-block" style="padding:0.58rem;" onclick="placeOrder()"><i class="fas fa-lock"></i> Place Order</button>`;
}

async function placeOrder() {
  if (!cart.length) return;
  if (!currentUser) { toast('Please login to checkout', true); return openModal('loginModal'); }
  
  try {
    // Calculate total
    const total = cart.reduce((s,i) => { const p = PRODUCTS.find(x=>x.id===i.id); return s+(p?p.price*i.qty:0); }, 0);
    
    // Send order to backend MySQL database
    const response = await fetch('http://localhost:3000/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ 
        user_id: currentUser.id, 
        total: total
      })
    });
    
    if (!response.ok) throw new Error('Order failed');
    
    // Update local stock
    cart.forEach(item => { const p = PRODUCTS.find(x=>x.id===item.id); if (p) p.stock = Math.max(0, p.stock-item.qty); });
    
    const ord = {id:'ORD-'+Date.now(), items:[...cart], total, date:new Date().toLocaleDateString('en-IN'), status:'pending'};
    buyerOrders.push(ord);
    sellerOrders.push({...ord, buyerName:currentUser.name});
    localStorage.setItem('km_border', JSON.stringify(buyerOrders));
    localStorage.setItem('km_sorder', JSON.stringify(sellerOrders));
    localStorage.setItem('km_products', JSON.stringify(PRODUCTS));
    cart = []; saveCart(); renderCart(); renderProducts();
    cartOpen = false; document.getElementById('cartPanel').classList.remove('open');
    toast('🎉 Order placed successfully! Saved to database.');
    
  } catch (error) {
    toast('Failed to save order. Check backend server.', true);
    console.error('Order error:', error);
  }
}

// ─── SELLER DASHBOARD ───
function setSellerTab(tab) {
  ['overview','products','orders','add'].forEach(t => {
    document.getElementById('sp-'+t).classList.toggle('active', t===tab);
    const b = document.getElementById('st-'+t);
    if (b) b.classList.toggle('active', t===tab);
  });
  if (tab==='overview') { updateSellerStats(); renderSellerCharts(); }
  if (tab==='products') renderSellerTable();
  if (tab==='orders') renderSellerOrders();
  if (tab==='add') initEmojiPicker();
}

function updateSellerStats() {
  const rev = sellerOrders.filter(o=>o.status!=='cancelled').reduce((s,o)=>s+(o.total||0),0);
  const low = PRODUCTS.filter(p=>p.stock>0&&p.stock<=15).length;
  if (document.getElementById('sRevenue')) document.getElementById('sRevenue').textContent = '₹'+rev.toLocaleString();
  if (document.getElementById('sOrders')) document.getElementById('sOrders').textContent = sellerOrders.length;
  if (document.getElementById('sListed')) document.getElementById('sListed').textContent = PRODUCTS.length;
  if (document.getElementById('sLowStock')) document.getElementById('sLowStock').textContent = low;
  const n = document.getElementById('sLowNote');
  if (n) { n.textContent = low===0?'✅ All stock healthy':`${low} need restock`; n.className = 'ac '+(low===0?'up':'dn'); }
}

function renderSellerCharts() {
  const rc = document.getElementById('revChart');
  if (rc) {
    if (revChart) revChart.destroy();
    revChart = new Chart(rc.getContext('2d'), {
      data:{labels:['Nov','Dec','Jan','Feb','Mar','Apr'],datasets:[
        {type:'bar',label:'Revenue (₹)',data:[28400,35100,22800,41200,38600,52300],backgroundColor:'rgba(22,163,74,.7)',borderColor:'#16a34a',borderWidth:2,borderRadius:5,yAxisID:'y'},
        {type:'line',label:'Orders',data:[31,38,25,44,41,58],borderColor:'#fbbf24',backgroundColor:'transparent',borderWidth:2,pointBackgroundColor:'#fbbf24',pointRadius:3,tension:0.4,yAxisID:'y2'}
      ]},
      options:{responsive:true,maintainAspectRatio:false,plugins:{legend:{labels:{font:{family:'Mukta',size:10},boxWidth:10}}},
        scales:{y:{ticks:{font:{family:'Mukta',size:9},callback:v=>'₹'+v.toLocaleString()},grid:{color:'rgba(0,0,0,.05)'}},
          y2:{position:'right',ticks:{font:{family:'Mukta',size:9}},grid:{display:false}},
          x:{ticks:{font:{family:'Mukta',size:9}},grid:{display:false}}}}
    });
  }
  const cc = document.getElementById('catChart');
  if (cc) {
    if (catChart) catChart.destroy();
    const cats=['seeds','fertilizers','tools','pesticides','equipment'];
    catChart = new Chart(cc.getContext('2d'), {
      type:'doughnut',
      data:{labels:['Seeds','Fertilizers','Tools','Pesticides','Equipment'],
        datasets:[{data:cats.map(c=>PRODUCTS.filter(p=>p.cat===c).reduce((s,p)=>s+p.sales,0)),backgroundColor:['#22c55e','#0ea5e9','#f59e0b','#ef4444','#8b5cf6'],borderWidth:2,borderColor:'#fff'}]},
      options:{responsive:true,maintainAspectRatio:false,plugins:{legend:{position:'right',labels:{font:{family:'Mukta',size:10},boxWidth:10,padding:8}}}}
    });
  }
}

function renderSellerTable() {
  const tb = document.getElementById('sellerTbody'); if (!tb) return;
  tb.innerHTML = PRODUCTS.map(p => {
    const pct = p.maxStock>0?Math.round((p.stock/p.maxStock)*100):0;
    const sc = p.stock===0?'sb-out':p.stock<=15?'sb-low':'sb-ok';
    const sl = p.stock===0?'Out of Stock':p.stock<=15?'Low Stock':'In Stock';
    const disc = p.mrp>p.price?Math.round(((p.mrp-p.price)/p.mrp)*100):0;
    return `<tr>
      <td><div style="display:flex;align-items:center;gap:0.45rem;">
        <span style="font-size:1.2rem;">${p.emoji}</span>
        <div><div style="font-weight:700;font-size:0.75rem;">${p.name}</div><div style="font-size:0.6rem;color:#888;">${p.cat} · ${p.platform}</div></div>
      </div></td>
      <td><div style="font-weight:700;color:var(--soil);font-size:0.78rem;">₹${p.price.toLocaleString()}</div>${disc>0?`<div style="font-size:0.58rem;color:var(--leaf);">${disc}% off MRP</div>`:''}</td>
      <td><div class="qty-row">
        <button class="qbtn" onclick="sAdjStock(${p.id},-10)">−10</button>
        <input type="number" value="${p.stock}" min="0" onchange="sSetStock(${p.id},this.value)" style="width:50px;padding:0.22rem 0.35rem;border:1.5px solid #e5e7eb;border-radius:7px;font-family:'Mukta',sans-serif;font-size:0.75rem;outline:none;text-align:center;"/>
        <button class="qbtn" onclick="sAdjStock(${p.id},10)">+10</button>
      </div>
      <div style="margin-top:0.2rem;height:3px;background:#e5e7eb;border-radius:50px;overflow:hidden;width:120px;"><div style="height:100%;width:${pct}%;background:${p.stock===0?'#ef4444':p.stock<=15?'#f59e0b':'#22c55e'};border-radius:50px;"></div></div>
      <div style="font-size:0.58rem;color:#aaa;margin-top:0.1rem;">${p.stock}/${p.maxStock} units</div></td>
      <td><span class="sb ${sc}">${sl}</span></td>
      <td style="font-weight:700;font-size:0.78rem;">${p.sales}</td>
      <td><span style="color:var(--wheat);font-size:0.72rem;">${'★'.repeat(Math.floor(p.rating))}</span><span style="font-size:0.68rem;font-weight:700;"> ${p.rating||'-'}</span></td>
      <td><div style="display:flex;gap:0.2rem;">
        <button style="padding:0.15rem 0.4rem;font-size:0.62rem;border-radius:6px;border:1px solid #d1fae5;background:#f0fdf4;color:var(--forest);cursor:pointer;" onclick="sEditPrice(${p.id})"><i class="fas fa-tag"></i></button>
        <button style="padding:0.15rem 0.4rem;font-size:0.62rem;border-radius:6px;border:none;background:#fee2e2;color:#991b1b;cursor:pointer;" onclick="sRemove(${p.id})"><i class="fas fa-trash"></i></button>
      </div></td>
    </tr>`;
  }).join('');
}

function sAdjStock(id, d) {
  const p = PRODUCTS.find(x=>x.id===id); if (!p) return;
  p.stock = Math.max(0, p.stock+d); p.maxStock = Math.max(p.maxStock, p.stock);
  saveProducts(); renderSellerTable(); toast(`Stock: ${p.stock} units`);
}
function sSetStock(id, val) {
  const p = PRODUCTS.find(x=>x.id===id); if (!p) return;
  const n = Math.max(0, parseInt(val)||0); p.stock=n; p.maxStock=Math.max(p.maxStock,n);
  saveProducts(); toast(`Stock set to ${n} units`);
}
function sEditPrice(id) {
  const p = PRODUCTS.find(x=>x.id===id); if (!p) return;
  const np = prompt(`New price for "${p.name}" (current: ₹${p.price}):`, p.price);
  if (np && !isNaN(np) && parseInt(np)>0) { p.price=parseInt(np); saveProducts(); renderSellerTable(); toast(`Price → ₹${p.price}`); }
}
function sRemove(id) {
  if (!confirm('Remove this product?')) return;
  const i = PRODUCTS.findIndex(x=>x.id===id); if (i!==-1) PRODUCTS.splice(i,1);
  saveProducts(); renderSellerTable(); toast('Product removed');
}
function saveProducts() { localStorage.setItem('km_products', JSON.stringify(PRODUCTS)); updateSellerStats(); }

function renderSellerOrders() {
  const el = document.getElementById('sellerOrdersEl'); if (!el) return;
  if (!sellerOrders.length) { el.innerHTML='<div style="text-align:center;padding:2.5rem;color:rgba(255,255,255,0.5);"><i class="fas fa-box-open" style="font-size:2rem;display:block;margin-bottom:0.5rem;"></i>No orders yet</div>'; return; }
  const sc = {pending:'os-pending',shipped:'os-shipped',delivered:'os-delivered'};
  el.innerHTML = [...sellerOrders].reverse().map(o => {
    const items = (o.items||[]).map(i=>{const p=PRODUCTS.find(x=>x.id===i.id);return p?`${p.emoji} ${p.name} ×${i.qty}`:''}).filter(Boolean).join(', ');
    return `<div class="ord-card"><span style="font-size:1.6rem;">📦</span>
      <div style="flex:1;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:0.2rem;">
          <span style="font-weight:800;font-size:0.8rem;">${o.id}</span>
          <span class="os ${sc[o.status]||'os-pending'}">${(o.status||'pending').toUpperCase()}</span>
        </div>
        <div style="font-size:0.65rem;color:#888;margin-bottom:0.18rem;">${o.date||'Today'} · ${o.buyerName||'Customer'}</div>
        <div style="font-size:0.72rem;color:#555;margin-bottom:0.35rem;">${items}</div>
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <span style="font-weight:800;color:var(--soil);">₹${(o.total||0).toLocaleString()}</span>
          <div style="display:flex;gap:0.25rem;">
            ${o.status==='pending'?`<button class="btn btn-green btn-xs" onclick="sUpdateOrder('${o.id}','shipped')">Ship</button>`:''}
            ${o.status==='shipped'?`<button class="btn btn-xs btn-ghost" onclick="sUpdateOrder('${o.id}','delivered')">Deliver</button>`:''}
          </div>
        </div>
      </div></div>`;
  }).join('');
}
function sUpdateOrder(id, status) {
  const o = sellerOrders.find(x=>x.id===id); if (!o) return;
  o.status=status; localStorage.setItem('km_sorder',JSON.stringify(sellerOrders)); renderSellerOrders(); toast(`Order marked: ${status}`);
}

// Add product form
function initEmojiPicker() {
  const g = document.getElementById('emojiPicker'); if (!g || g.innerHTML) return;
  g.innerHTML = EMOJI_LIST.map(e=>`<button class="eo${e===selectedEmoji?' sel':''}" onclick="pickEmoji('${e}',this)">${e}</button>`).join('');
}
function pickEmoji(e, btn) { selectedEmoji=e; document.querySelectorAll('.eo').forEach(x=>x.classList.remove('sel')); btn.classList.add('sel'); }
function addNewProduct() {
  const name=document.getElementById('np-name').value.trim();
  const desc=document.getElementById('np-desc').value.trim();
  const cat=document.getElementById('np-cat').value;
  const platform=document.getElementById('np-platform').value;
  const price=parseInt(document.getElementById('np-price').value);
  const mrp=parseInt(document.getElementById('np-mrp').value)||price;
  const stock=parseInt(document.getElementById('np-stock').value);
  const unit=document.getElementById('np-unit').value;
  if (!name||!desc||!price||isNaN(stock)) return toast('Please fill all required fields *', true);
  PRODUCTS.unshift({id:Date.now(),name:name+(unit&&unit!=='units'?` (${unit})`:''),desc,cat,platform,price,mrp,stock,maxStock:stock,emoji:selectedEmoji,seller:currentUser?currentUser.name:'My Store',sales:0,rating:0,reviews:[],isNew:true,isHot:false});
  saveProducts();
  ['np-name','np-desc','np-price','np-mrp','np-stock'].forEach(id=>document.getElementById(id).value='');
  document.getElementById('emojiPicker').innerHTML=''; selectedEmoji='📦';
  toast('Product listed on K-Mitra! 🎉');
  setSellerTab('products');
}
function makeDemoOrders() {
  return [
    {id:'ORD-1001',items:[{id:4,qty:2},{id:11,qty:1}],total:900,date:'Apr 18, 2026',status:'delivered',buyerName:'Ramesh Kumar'},
    {id:'ORD-1002',items:[{id:9,qty:1}],total:1299,date:'Apr 19, 2026',status:'shipped',buyerName:'Sunita Devi'},
    {id:'ORD-1003',items:[{id:1,qty:3},{id:6,qty:1}],total:949,date:'Apr 20, 2026',status:'pending',buyerName:'Mohd Aslam'},
    {id:'ORD-1004',items:[{id:15,qty:2}],total:360,date:'Apr 21, 2026',status:'pending',buyerName:'Priya Sharma'},
  ];
}

// ─── WEATHER ───
async function fetchWeather() {
  const city = document.getElementById('cityInput').value.trim() || 'New Delhi';
  const el = document.getElementById('weatherContent');
  el.innerHTML = '<div class="spinner"></div>';
  try {
    const r = await fetch(`https://api.weatherapi.com/v1/forecast.json?key=3fb8ecc8dac8461a8a253613251204&q=${encodeURIComponent(city)}&days=7&aqi=no&alerts=no`);
    if (!r.ok) throw new Error();
    const d = await r.json();
    const cur=d.current, loc=d.location, fc=d.forecast.forecastday;
    const WI={'sunny':'☀️','clear':'🌙','partly cloudy':'⛅','cloudy':'☁️','overcast':'☁️','mist':'🌫️','rain':'🌧️','drizzle':'🌦️','snow':'❄️','thunder':'⛈️','fog':'🌁'};
    const gi = t => Object.entries(WI).find(([k])=>t.toLowerCase().includes(k))?.[1]||'🌤️';
    el.innerHTML = `
      <div class="weather-main">
        <div style="font-size:2.75rem;margin-bottom:0.4rem;">${gi(cur.condition.text)}</div>
        <div style="font-size:0.85rem;opacity:0.85;margin-bottom:0.2rem;">${loc.name}, ${loc.region}</div>
        <div class="weather-temp">${Math.round(cur.temp_c)}°C</div>
        <div class="weather-desc">${cur.condition.text}</div>
        <div class="weather-meta">
          <div><i class="fas fa-thermometer-half"></i>${Math.round(cur.feelslike_c)}°C<div style="font-size:0.6rem;opacity:0.7;">Feels like</div></div>
          <div><i class="fas fa-tint"></i>${cur.humidity}%<div style="font-size:0.6rem;opacity:0.7;">Humidity</div></div>
          <div><i class="fas fa-wind"></i>${Math.round(cur.wind_kph)}<div style="font-size:0.6rem;opacity:0.7;">km/h Wind</div></div>
          <div><i class="fas fa-eye"></i>${cur.vis_km}<div style="font-size:0.6rem;opacity:0.7;">km Visibility</div></div>
        </div>
      </div>
      <div class="section-title" style="font-size:0.9rem;margin-bottom:0.5rem;"><i class="fas fa-calendar-week"></i> 7-Day Forecast</div>
      <div class="forecast-strip">
        ${fc.map((day,i)=>`<div class="forecast-day">
          <div class="fd">${i===0?'Today':new Date(day.date).toLocaleDateString('en-IN',{weekday:'short'})}</div>
          <div class="fi">${gi(day.day.condition.text)}</div>
          <div class="ft">${Math.round(day.day.avgtemp_c)}°</div>
          <div style="font-size:0.58rem;color:var(--sky);">${Math.round(day.day.daily_chance_of_rain)}%💧</div>
        </div>`).join('')}
      </div>
      <div class="section-title" style="font-size:0.88rem;margin-top:0.85rem;"><i class="fas fa-seedling"></i> Farming Advisory</div>
      ${farmAdvisory(cur, fc)}`;
  } catch {
    el.innerHTML = '<div class="card"><div class="card-body" style="text-align:center;padding:1.5rem;color:#dc2626;"><i class="fas fa-exclamation-circle" style="font-size:1.8rem;display:block;margin-bottom:0.5rem;"></i>Unable to fetch weather. Check city name.</div></div>';
  }
}
function farmAdvisory(cur, fc) {
  const a=[];
  if (cur.humidity>75) a.push({t:'⚠️ High Humidity Alert',p:'Risk of fungal diseases. Ensure proper crop spacing. Apply preventive fungicide.'});
  if (fc.some(d=>d.day.daily_chance_of_rain>70)) a.push({t:'🌧️ Rain Expected',p:'Hold off irrigation. Clear field drainage. Avoid spraying before rain.'});
  if (cur.temp_c>35) a.push({t:'🌡️ Heat Stress Warning',p:'Water crops in early morning or evening. Mulching helps retain soil moisture.'});
  if (cur.wind_kph>30) a.push({t:'💨 Strong Winds',p:'Avoid pesticide spraying today. Support tall crops if possible.'});
  if (!a.length) a.push({t:'✅ Good Growing Conditions',p:'Weather is favorable for farming activities today.'});
  return a.map(x=>`<div class="advisory-card"><h4>${x.t}</h4><p>${x.p}</p></div>`).join('');
}

// ─── CROP ANALYZER ───
function handleCropUpload(input) {
  const file=input.files[0]; if (!file) return;
  const reader=new FileReader();
  reader.onload=e=>{cropB64=e.target.result;document.getElementById('cropPreviewImg').src=cropB64;document.getElementById('cropPreviewSection').style.display='block';document.getElementById('analysisResult').style.display='none';showSection('crop');};
  reader.readAsDataURL(file);
}
function handleDrop(e) {
  e.preventDefault(); document.getElementById('uploadZone').classList.remove('dragover');
  const file=e.dataTransfer.files[0]; if (!file||!file.type.startsWith('image/')) return toast('Drop an image file', true);
  const dt=new DataTransfer(); dt.items.add(file); document.getElementById('cropInput').files=dt.files; handleCropUpload(document.getElementById('cropInput'));
}
async function analyzeCrop() {
  if (!cropB64) return toast('Please upload a crop image first', true);
  const rEl=document.getElementById('analysisResult'), bEl=document.getElementById('analysisBody');
  rEl.style.display='block';
  bEl.innerHTML='<div class="spinner"></div><p style="text-align:center;color:#777;font-size:0.82rem;">Analyzing your crop with AI…</p>';
  const b64=cropB64.split(',')[1], mt=cropB64.match(/data:(.*?);/)[1];
  try {
    const resp=await fetch('https://api.anthropic.com/v1/messages',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({model:'claude-sonnet-4-20250514',max_tokens:1000,messages:[{role:'user',content:[{type:'image',source:{type:'base64',media_type:mt,data:b64}},{type:'text',text:`You are an expert agricultural scientist. Analyze this crop image.
Respond ONLY in JSON:
{"cropType":"...","healthStatus":"Healthy|Mild Issues|Severe Issues","diseases":[],"symptoms":[],"treatments":[],"prevention":[],"yieldImpact":"...","confidence":"High|Medium|Low","additionalNotes":"..."}`}]}]})});
    const data=await resp.json(); const text=data.content[0].text;
    let res; try{res=JSON.parse(text.replace(/```json|```/g,'').trim());}catch{res=null;}
    if (res) {
      const sc=res.healthStatus==='Healthy'?'#16a34a':res.healthStatus==='Mild Issues'?'#d97706':'#dc2626';
      const si=res.healthStatus==='Healthy'?'✅':res.healthStatus==='Mild Issues'?'⚠️':'🚨';
      bEl.innerHTML=`<div style="display:flex;align-items:center;gap:0.65rem;margin-bottom:0.85rem;padding:0.65rem;background:${sc}15;border-radius:10px;border:1px solid ${sc}30;">
        <div style="font-size:1.8rem;">${si}</div>
        <div><div style="font-weight:800;font-size:0.95rem;">${res.cropType}</div>
        <div style="font-weight:700;color:${sc};">${res.healthStatus}</div>
        <div style="font-size:0.65rem;color:#888;">Confidence: ${res.confidence}</div></div></div>
        ${res.diseases.length?`<div style="margin-bottom:0.65rem;"><div style="font-weight:700;font-size:0.8rem;color:#991b1b;margin-bottom:0.3rem;">🦠 Diseases Detected</div>${res.diseases.map(d=>`<span style="display:inline-block;padding:0.18rem 0.5rem;background:#fee2e2;color:#991b1b;border-radius:50px;font-size:0.65rem;font-weight:700;margin:0.12rem;">${d}</span>`).join('')}</div>`:''}
        ${res.symptoms.length?`<div style="margin-bottom:0.65rem;"><div style="font-weight:700;font-size:0.8rem;color:#92400e;margin-bottom:0.25rem;">🔍 Symptoms</div><ul style="list-style:none;padding:0;">${res.symptoms.map(s=>`<li style="font-size:0.75rem;padding:0.12rem 0;color:#555;">• ${s}</li>`).join('')}</ul></div>`:''}
        <div style="margin-bottom:0.65rem;"><div style="font-weight:700;font-size:0.8rem;color:#166534;margin-bottom:0.25rem;">💊 Treatments</div>${res.treatments.map((t,i)=>`<div style="display:flex;gap:0.35rem;align-items:flex-start;font-size:0.75rem;padding:0.25rem 0;border-bottom:1px solid #f5f5f5;"><span style="background:var(--leaf);color:#fff;border-radius:50%;width:15px;height:15px;min-width:15px;display:flex;align-items:center;justify-content:center;font-size:0.58rem;font-weight:700;">${i+1}</span>${t}</div>`).join('')}</div>
        <div style="margin-bottom:0.65rem;"><div style="font-weight:700;font-size:0.8rem;color:#1d4ed8;margin-bottom:0.25rem;">🛡️ Prevention</div>${res.prevention.map(p=>`<div style="font-size:0.72rem;padding:0.1rem 0;color:#555;">✓ ${p}</div>`).join('')}</div>
        ${res.yieldImpact?`<div style="padding:0.55rem;background:#fef3c7;border-radius:8px;margin-bottom:0.45rem;"><div style="font-weight:700;font-size:0.75rem;color:#92400e;">📊 Yield Impact</div><div style="font-size:0.72rem;color:#78350f;margin-top:0.12rem;">${res.yieldImpact}</div></div>`:''}
        ${res.additionalNotes?`<div style="font-size:0.7rem;color:#888;font-style:italic;padding:0.4rem;background:#f9fafb;border-radius:7px;">${res.additionalNotes}</div>`:''}`;
    } else bEl.innerHTML=`<div style="font-size:0.8rem;color:#555;white-space:pre-wrap;">${text}</div>`;
  } catch(err) { bEl.innerHTML=`<div style="color:#dc2626;font-size:0.8rem;"><i class="fas fa-exclamation-circle"></i> Analysis failed. Try again.<br/><small>${err.message}</small></div>`; }
}

// ─── MARKET PRICES ───
function renderMarket(data=MARKET_DATA) {
  const tb=document.getElementById('marketTbody'); if (!tb) return;
  tb.innerHTML=data.map(r=>`<tr>
    <td style="font-weight:700;">${r.commodity}</td><td>${r.state}</td><td style="color:#777;">${r.district}</td>
    <td>₹${r.min.toLocaleString()}</td><td>₹${r.max.toLocaleString()}</td><td style="font-weight:700;">₹${r.modal.toLocaleString()}</td>
    <td>${r.trend==='up'?'<span class="price-up">▲ Up</span>':r.trend==='down'?'<span class="price-down">▼ Down</span>':'<span style="color:#888;">→</span>'}</td>
  </tr>`).join('');
}
function filterMarket() {
  const st=document.getElementById('stateFilter').value, co=document.getElementById('commodityFilter').value, q=document.getElementById('marketSearch').value.toLowerCase();
  renderMarket(MARKET_DATA.filter(r=>(!st||r.state===st)&&(!co||r.commodity===co)&&(!q||r.commodity.toLowerCase().includes(q)||r.state.toLowerCase().includes(q)||r.district.toLowerCase().includes(q))));
}

// ─── LEARNING ───
function renderLearn() {
  const vEl=document.getElementById('featuredVideos');
  if (vEl && !vEl.innerHTML) vEl.innerHTML=VIDEOS.map(v=>`<div class="video-card">
    <div class="vid-wrap"><iframe src="https://www.youtube.com/embed/${v.id}" allowfullscreen></iframe></div>
    <div style="padding:0.65rem;"><div style="font-weight:700;font-size:0.84rem;">${v.title}</div><div style="font-size:0.68rem;color:#777;margin-top:0.12rem;">${v.src} · ${v.dur}</div></div>
  </div>`).join('');
  const sEl=document.getElementById('schemesContainer');
  if (sEl && !sEl.innerHTML) sEl.innerHTML=SCHEMES.map(s=>`<div class="scheme-card">
    <span class="scheme-tag">${s.badge}</span>
    <div style="font-weight:700;font-size:0.86rem;margin-bottom:0.25rem;padding-right:4rem;">${s.name}</div>
    <div style="font-size:0.74rem;color:#666;margin-bottom:0.55rem;">${s.desc}</div>
    <a href="${s.url}" target="_blank" class="btn btn-wheat btn-sm">${s.cta} <i class="fas fa-external-link-alt"></i></a>
  </div>`).join('');
}
function searchYT() {
  const q=document.getElementById('ytSearch').value.trim(); if (!q) return toast('Enter a search term', true);
  document.getElementById('ytResults').innerHTML=`<div style="background:rgba(255,255,255,0.1);border-radius:var(--r);padding:0.85rem;color:rgba(255,255,255,0.9);">
    <i class="fas fa-info-circle" style="color:var(--lime);"></i> <strong>Results for "${q}"</strong>
    <p style="font-size:0.75rem;margin-top:0.3rem;opacity:0.8;">Open YouTube search for farming-specific results.</p>
    <div style="display:flex;gap:0.4rem;margin-top:0.55rem;flex-wrap:wrap;">
      <a href="https://www.youtube.com/results?search_query=${encodeURIComponent(q+' farming india')}" target="_blank" class="btn btn-wheat btn-sm"><i class="fab fa-youtube"></i> YouTube</a>
      <a href="https://www.youtube.com/results?search_query=${encodeURIComponent(q+' krishi kheti hindi')}" target="_blank" class="btn btn-outline btn-sm"><i class="fab fa-youtube"></i> हिंदी</a>
    </div>
  </div>`;
}

// ─── CHATBOT ───
function initChat() {
  if (chatInited) return; chatInited=true;
  addBotMsg("Namaste! 🙏 I'm Kisan Mitra, your AI farming assistant. Ask me anything about crops, diseases, government schemes, market prices, or farming techniques!");
}
function addBotMsg(text) {
  const el=document.getElementById('chatMsgs');
  const d=document.createElement('div'); d.className='msg bot'; d.innerHTML=text.replace(/\n/g,'<br/>');
  el.appendChild(d); el.scrollTop=el.scrollHeight;
}
function addUserMsg(text) {
  const el=document.getElementById('chatMsgs');
  const d=document.createElement('div'); d.className='msg user'; d.textContent=text;
  el.appendChild(d); el.scrollTop=el.scrollHeight;
}
function sendQ(q) { document.getElementById('chatInput').value=q; sendChat(); }
async function sendChat() {
  const inp=document.getElementById('chatInput'); const msg=inp.value.trim(); if (!msg) return;
  inp.value=''; addUserMsg(msg); chatHistory.push({role:'user',content:msg});
  const el=document.getElementById('chatMsgs');
  const td=document.createElement('div'); td.className='msg bot'; td.id='typing';
  td.innerHTML='<div class="typing-dots"><span></span><span></span><span></span></div>';
  el.appendChild(td); el.scrollTop=el.scrollHeight;
  try {
    const r=await fetch('https://api.anthropic.com/v1/messages',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({model:'claude-sonnet-4-20250514',max_tokens:1000,system:`You are Kisan Mitra, a friendly AI assistant for Indian farmers. Speak in simple English, mix Hindi farming words naturally (kisan, kheti, fasal, mandi, beej). Help with crop diseases, farming techniques, government schemes (PM-KISAN, PMFBY, Kisan Credit Card), soil health, market prices, organic farming. Keep responses concise and practical. Use bullet points for lists.`,messages:chatHistory})});
    const data=await r.json(); const reply=data.content[0].text;
    document.getElementById('typing')?.remove();
    addBotMsg(reply); chatHistory.push({role:'assistant',content:reply});
  } catch { document.getElementById('typing')?.remove(); addBotMsg('Sorry, connection issue. Please try again. 🙏'); }
}

// ─── TOAST ───
function toast(msg, err=false) {
  const t=document.getElementById('toast'); t.textContent=msg;
  t.className='toast'+(err?' err':''); t.classList.add('show');
  clearTimeout(t._t); t._t=setTimeout(()=>t.classList.remove('show'),2800);
}

// ─── INIT ───
document.addEventListener('DOMContentLoaded', () => {
  // Restore role
  document.getElementById('btnBuyer').classList.toggle('active', currentRole==='buyer');
  document.getElementById('btnSeller').classList.toggle('active', currentRole==='seller');

  updateAuthUI();
  saveCart();
  renderMarket();
  renderLearn();

  // Auto-detect city
  if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(pos => {
      fetch(`https://api.weatherapi.com/v1/current.json?key=3fb8ecc8dac8461a8a253613251204&q=${pos.coords.latitude},${pos.coords.longitude}`)
        .then(r=>r.json()).then(d=>{ const c=document.getElementById('cityInput'); if(c&&!c.value) c.value=d.location.name; }).catch(()=>{});
    }, ()=>{});
  }
});