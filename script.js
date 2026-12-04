/* ── GUARD: redirect to auth if not logged in ── */
if (!localStorage.getItem("foodaro_session")) {
  window.location.href = "auth.html";
}


function $(id) {
  const el = document.getElementById(id);
  if (!el) console.warn("Missing element:", id);
  return el;
}


/* ELEMENTS */
const overlay        = $("overlay");
const cartSidebar    = $("cartSidebar");
const profileSidebar = $("profileSidebar");
const cartItemsEl    = $("cart-items");
const cartEmptyEl    = $("cartEmpty");
const cartFooterEl   = $("cartFooter");
const cartCountEl    = $("cart-count");
const cartItemCount  = $("cart-item-count");
const subtotalEl     = $("subtotal-price");
const totalEl        = $("total-price");
const profileView    = $("profileView");
const profileEdit    = $("profileEdit");
const profileOrders  = $("profileOrders");
const profileAvatar  = $("profileAvatar");
const displayName    = $("displayName");
const displayEmail   = $("displayEmail");
const displayPhone   = $("displayPhone");
const statOrders     = $("statOrders");
const statSpent      = $("statSpent");
const editAvatar     = $("editAvatar");
const editName       = $("editName");
const editEmail      = $("editEmail");
const editPhone      = $("editPhone");
const checkoutModal  = $("checkoutModal");
const successModal   = $("successModal");
const toastEl        = $("toast");
const searchInput    = $("searchInput");
const clearBtn       = $("clearSearch");
const emptyState     = $("emptyState");


/* STATE */
let cart         = [];
let orderHistory = JSON.parse(localStorage.getItem("foodaro_orders")) || [];


const session = JSON.parse(localStorage.getItem("foodaro_session"));


const defaultProfile = {
  name:        session ? session.name  : "Guest",
  email:       session ? session.email : "",
  phone:       session ? session.phone : "",
  avatarColor: "#e63946",
  totalOrders: 0,
  totalSpent:  0
};


let savedProfile = JSON.parse(localStorage.getItem("foodaro_profile")) || {};
let userProfile  = { ...defaultProfile, ...savedProfile };
if (!userProfile.name)        userProfile.name        = defaultProfile.name;
if (!userProfile.email)       userProfile.email       = defaultProfile.email;
if (!userProfile.phone)       userProfile.phone       = defaultProfile.phone;
if (!userProfile.totalOrders) userProfile.totalOrders = 0;
if (!userProfile.totalSpent)  userProfile.totalSpent  = 0;


/* OVERLAY */
function showOverlay() { overlay.classList.add("show"); }
function hideOverlay() { overlay.classList.remove("show"); }


/* SIDEBARS */
function openCart() {
  profileSidebar.classList.remove("show");
  cartSidebar.classList.add("show");
  showOverlay();
  document.body.style.overflow = "hidden";
}
function closeCart() {
  cartSidebar.classList.remove("show");
  hideOverlay();
  document.body.style.overflow = "";
}
function openProfile() {
  cartSidebar.classList.remove("show");
  showSection("view");
  renderProfileView();
  profileSidebar.classList.add("show");
  showOverlay();
  document.body.style.overflow = "hidden";
}
function closeProfile() {
  profileSidebar.classList.remove("show");
  hideOverlay();
  document.body.style.overflow = "";
}


$("openCart").addEventListener("click",     e => { e.preventDefault(); openCart(); });
$("closeCart").addEventListener("click",    () => closeCart());
$("openProfile").addEventListener("click",  e => { e.preventDefault(); openProfile(); });
$("closeProfile").addEventListener("click", () => closeProfile());
overlay.addEventListener("click", () => { closeCart(); closeProfile(); closeModals(); });


/* PROFILE SECTIONS */
function showSection(name) {
  profileView.style.display   = name === "view"   ? "block" : "none";
  profileEdit.style.display   = name === "edit"   ? "block" : "none";
  profileOrders.style.display = name === "orders" ? "block" : "none";
}


function renderProfileView() {
  const saved = JSON.parse(localStorage.getItem("foodaro_profile"));
  if (saved) userProfile = { ...defaultProfile, ...saved };
  displayName.textContent        = userProfile.name;
  displayEmail.textContent       = userProfile.email;
  displayPhone.textContent       = userProfile.phone;
  profileAvatar.style.background = "#e63946";
  statOrders.textContent         = userProfile.totalOrders;
  statSpent.textContent          = "₱" + (userProfile.totalSpent || 0).toFixed(2);
  const initials                 = userProfile.name.split(" ").map(w => w[0]).join("").slice(0,2).toUpperCase();
  profileAvatar.textContent      = initials;
}


$("editProfileBtn").addEventListener("click", () => {
  editName.value              = userProfile.name;
  editEmail.value             = userProfile.email;
  editPhone.value             = userProfile.phone;
  editAvatar.textContent      = profileAvatar.textContent;
  editAvatar.style.background = "#e63946";
  showSection("edit");
});


$("saveProfileBtn").addEventListener("click", () => {
  const n = editName.value.trim();
  const e = editEmail.value.trim();
  const p = editPhone.value.trim();
  if (!n)                     { showToast("Name cannot be empty"); return; }
  if (!e || !e.includes("@")) { showToast("Enter a valid email");  return; }
  userProfile.name  = n;
  userProfile.email = e;
  userProfile.phone = p;
  // Save to both generic and per-user keys
  localStorage.setItem("foodaro_profile", JSON.stringify(userProfile));
  if (session) localStorage.setItem("foodaro_profile_" + session.email, JSON.stringify(userProfile));
  renderProfileView();
  showSection("view");
  showToast("Profile updated!");
});


$("cancelEditBtn").addEventListener("click", () => showSection("view"));


$("viewOrdersBtn").addEventListener("click", () => {
  orderHistory = JSON.parse(localStorage.getItem("foodaro_orders")) || [];
  const list   = $("orderHistoryList");
  list.innerHTML = orderHistory.length
    ? orderHistory.map(o => `
        <div class="order-card">
          <p class="order-date">${o.date}</p>
          <p class="order-items">${o.items}</p>
          <p class="order-total">Total: ₱${o.total}</p>
        </div>`).join("")
    : `<p class="no-orders">No orders yet. Start ordering!</p>`;
  showSection("orders");
});


$("backFromOrders").addEventListener("click", () => showSection("view"));


/* LOG OUT */
$("logoutBtn").addEventListener("click", () => {
  // Save this user's data under their own key before clearing session
  if (session) {
    localStorage.setItem("foodaro_profile_" + session.email, localStorage.getItem("foodaro_profile"));
    localStorage.setItem("foodaro_orders_"  + session.email, localStorage.getItem("foodaro_orders"));
  }
  // Clear session and shared keys
  localStorage.removeItem("foodaro_session");
  localStorage.removeItem("foodaro_profile");
  localStorage.removeItem("foodaro_orders");
  // Redirect to auth page
  window.location.href = "auth.html";
});


/* CART */
document.querySelectorAll(".add-cart").forEach(btn => {
  btn.addEventListener("click", () => {
    const card     = btn.closest(".food-card");
    const name     = card.querySelector("h3").textContent;
    const price    = parseFloat(card.querySelector(".price").textContent.replace("₱",""));
    const img      = card.querySelector("img").src;
    const existing = cart.find(i => i.name === name);
    if (existing) { existing.qty++; } else { cart.push({ name, price, img, qty: 1 }); }
    renderCart();
    showToast(name + " added to cart!");
    btn.textContent = "Added";
    btn.classList.add("added");
    setTimeout(() => { btn.textContent = "Add to Cart"; btn.classList.remove("added"); }, 1200);
  });
});


function renderCart() {
  cartItemsEl.innerHTML = "";
  const empty = cart.length === 0;
  cartEmptyEl.style.display  = empty ? "flex"  : "none";
  cartFooterEl.style.display = empty ? "none"  : "block";
  if (empty) {
    cartCountEl.textContent   = "0";
    cartItemCount.textContent = "0 items";
    return;
  }
  let subtotal = 0;
  cart.forEach((item, i) => {
    subtotal += item.price * item.qty;
    const row = document.createElement("div");
    row.className = "cart-item";
    row.innerHTML = `
      <img src="${item.img}" alt="${item.name}">
      <div class="cart-info">
        <h4>${item.name}</h4>
        <span class="item-price">₱${(item.price * item.qty).toFixed(2)}</span>
        <div class="qty">
          <button onclick="changeQty(${i},-1)">−</button>
          <span class="qty-num">${item.qty}</span>
          <button onclick="changeQty(${i},+1)">+</button>
        </div>
      </div>
      <button class="remove-btn" onclick="removeItem(${i})">✕</button>`;
    cartItemsEl.appendChild(row);
  });
  const totalQty            = cart.reduce((a,i) => a + i.qty, 0);
  subtotalEl.textContent    = subtotal.toFixed(2);
  totalEl.textContent       = subtotal.toFixed(2);
  cartCountEl.textContent   = totalQty;
  cartItemCount.textContent = `${totalQty} item${totalQty !== 1 ? "s" : ""}`;
}


function changeQty(i, delta) {
  cart[i].qty += delta;
  if (cart[i].qty <= 0) cart.splice(i, 1);
  renderCart();
}
function removeItem(i) {
  const name = cart[i].name;
  cart.splice(i, 1);
  renderCart();
  showToast(name + " removed");
}


/* CATEGORY FILTER */
document.querySelectorAll(".filter-btn").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".filter-btn").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    const cat = btn.dataset.category;
    document.querySelectorAll(".food-card").forEach(card => {
      card.style.display = (cat === "All" || card.dataset.category === cat) ? "" : "none";
    });
  });
});


/* SEARCH */
searchInput.addEventListener("input", () => {
  const q = searchInput.value.trim().toLowerCase();
  clearBtn.classList.toggle("visible", q.length > 0);
  let count = 0;
  document.querySelectorAll(".food-card").forEach(card => {
    const match = card.querySelector("h3").textContent.toLowerCase().includes(q);
    card.style.display = match ? "" : "none";
    if (match) count++;
  });
  emptyState.style.display = count === 0 ? "block" : "none";
});


clearBtn.addEventListener("click", () => {
  searchInput.value = "";
  clearBtn.classList.remove("visible");
  document.querySelectorAll(".food-card").forEach(c => c.style.display = "");
  emptyState.style.display = "none";
  searchInput.focus();
});


$("navSearch").addEventListener("click", e => {
  e.preventDefault();
  searchInput.scrollIntoView({ behavior:"smooth", block:"center" });
  setTimeout(() => {
    searchInput.focus();
    searchInput.classList.add("search-highlight");
    setTimeout(() => searchInput.classList.remove("search-highlight"), 900);
  }, 350);
});


/* CHECKOUT */
$("checkoutBtn").addEventListener("click", () => {
  if (!cart.length) { showToast("Your cart is empty!"); return; }
  closeCart();
  checkoutModal.classList.add("show");
  showOverlay();
});


$("confirmCheckout").addEventListener("click", () => {
  const total      = parseFloat(cart.reduce((a,i) => a + i.price * i.qty, 0).toFixed(2));
  const totalItems = cart.reduce((a,i) => a + i.qty, 0);
  const names      = cart.map(i => i.name).join(", ");
  const now        = new Date().toLocaleDateString("en-PH",{month:"short",day:"numeric",year:"numeric"});
  orderHistory.unshift({ date: now, items: names, total: total.toFixed(2) });
  localStorage.setItem("foodaro_orders", JSON.stringify(orderHistory));
  if (session) localStorage.setItem("foodaro_orders_" + session.email, JSON.stringify(orderHistory));
  userProfile.totalOrders = (userProfile.totalOrders || 0) + totalItems;
  userProfile.totalSpent  = parseFloat(((userProfile.totalSpent || 0) + total).toFixed(2));
  localStorage.setItem("foodaro_profile", JSON.stringify(userProfile));
  if (session) localStorage.setItem("foodaro_profile_" + session.email, JSON.stringify(userProfile));
  cart = [];
  renderCart();
  checkoutModal.classList.remove("show");
  successModal.classList.add("show");
});


$("cancelCheckout").addEventListener("click", () => { checkoutModal.classList.remove("show"); hideOverlay(); });
$("closeSuccess").addEventListener("click",   () => { successModal.classList.remove("show"); hideOverlay(); showToast("Enjoy your meal!"); });


function closeModals() {
  checkoutModal.classList.remove("show");
  successModal.classList.remove("show");
}


/* TOAST */
let toastTimer;
function showToast(msg) {
  clearTimeout(toastTimer);
  toastEl.textContent = msg;
  toastEl.classList.add("show");
  toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2800);
}


/* INIT */
renderCart();
renderProfileView();
showSection("view");



