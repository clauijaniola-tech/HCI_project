/* ── HELPERS ── */
function $(id) { return document.getElementById(id); }


const toastEl   = $("toast");
const authError = $("authError");


let toastTimer;
function showToast(msg) {
  clearTimeout(toastTimer);
  toastEl.textContent = msg;
  toastEl.classList.add("show");
  toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2800);
}


function showError(msg) {
  authError.textContent = msg;
  authError.style.display = "block";
}
function clearError() {
  authError.textContent = "";
  authError.style.display = "none";
}


/* ── TAB SWITCHING ── */
function showTab(tab) {
  $("formSignIn").style.display = tab === "in" ? "flex" : "none";
  $("formSignUp").style.display = tab === "up" ? "flex" : "none";
  $("tabSignIn").classList.toggle("active", tab === "in");
  $("tabSignUp").classList.toggle("active", tab === "up");
  clearError();
}


$("tabSignIn").addEventListener("click", () => showTab("in"));
$("tabSignUp").addEventListener("click", () => showTab("up"));
$("goSignUp").addEventListener("click",  e => { e.preventDefault(); showTab("up"); });
$("goSignIn").addEventListener("click",  e => { e.preventDefault(); showTab("in"); });


/* ── SIGN UP ── */
$("doSignUp").addEventListener("click", () => {
  clearError();
  const name     = $("signUpName").value.trim();
  const email    = $("signUpEmail").value.trim();
  const phone    = $("signUpPhone").value.trim();
  const password = $("signUpPassword").value;
  const confirm  = $("signUpConfirm").value;


  if (!name)                        { showError("Please enter your full name."); return; }
  if (!email || !email.includes("@")){ showError("Please enter a valid email."); return; }
  if (!phone)                       { showError("Please enter your phone number."); return; }
  if (password.length < 6)          { showError("Password must be at least 6 characters."); return; }
  if (password !== confirm)         { showError("Passwords do not match."); return; }


  // Check if email already registered
  const existing = JSON.parse(localStorage.getItem("foodaro_users") || "[]");
  if (existing.find(u => u.email === email)) {
    showError("An account with this email already exists."); return;
  }


  // Save new user
  existing.push({ name, email, phone, password });
  localStorage.setItem("foodaro_users", JSON.stringify(existing));


  showToast("Account created! Please sign in.");
  setTimeout(() => showTab("in"), 1200);
});


/* ── SIGN IN ── */
$("doSignIn").addEventListener("click", () => {
  clearError();
  const email    = $("signInEmail").value.trim();
  const password = $("signInPassword").value;


  if (!email)    { showError("Please enter your email."); return; }
  if (!password) { showError("Please enter your password."); return; }


  const users = JSON.parse(localStorage.getItem("foodaro_users") || "[]");
  const user  = users.find(u => u.email === email && u.password === password);


  if (!user) { showError("Incorrect email or password."); return; }


  // Save logged-in session
  localStorage.setItem("foodaro_session", JSON.stringify({
    name:  user.name,
    email: user.email,
    phone: user.phone
  }));


  // Restore or create this user's profile
  const profileKey = "foodaro_profile_" + email;
  const profile    = JSON.parse(localStorage.getItem(profileKey)) || {
    name:        user.name,
    email:       user.email,
    phone:       user.phone,
    avatarColor: "#e63946",
    totalOrders: 0,
    totalSpent:  0
  };
  localStorage.setItem("foodaro_profile", JSON.stringify(profile));


  // Restore this user's order history
  const ordersKey = "foodaro_orders_" + email;
  const orders    = JSON.parse(localStorage.getItem(ordersKey)) || [];
  localStorage.setItem("foodaro_orders", JSON.stringify(orders));


  window.location.href = "home.html";
});


/* ── GUARD: redirect to home if already logged in ── */
if (localStorage.getItem("foodaro_session")) {
  window.location.href = "home.html";
}



