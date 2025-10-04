function showNotification(message){
  const notification = document.createElement("div");
  notification.classList.add("notification");
  notification.textContent = message;
  document.body.appendChild(notification);
  notification.style.display = "block";
  setTimeout(() => { notification.remove() }, 3000);
}

// Select forms
const sellFormContainer = document.getElementById("sell");
const ordersContainer = document.getElementById("orders");
const accountContainer = document.getElementById("account");
const loginContainer = document.getElementById("login");

// Hide all forms initially
function hideAllForms() {
  sellFormContainer.style.display = "none";
  ordersContainer.style.display = "none";
  accountContainer.style.display = "none";
  loginContainer.style.display = "none";
}
hideAllForms();

// Navbar buttons
document.querySelector(".navbar ul").addEventListener("click", (e) => {
  if(e.target.tagName === "A"){
    e.preventDefault();
    hideAllForms();
    const id = e.target.getAttribute("href").substring(1);
    if(id === "sell") sellFormContainer.style.display = "block";
    if(id === "orders") ordersContainer.style.display = "block";
    if(id === "account") accountContainer.style.display = "block";
    if(id === "login") loginContainer.style.display = "block";
  }
});

// Local Storage for products and orders
let products = JSON.parse(localStorage.getItem("products") || "[]");
let orders = JSON.parse(localStorage.getItem("orders") || "[]");
let currentUser = JSON.parse(localStorage.getItem("user") || "null");

const productsContainer = document.querySelector(".products");
const ordersList = document.getElementById("ordersList");
const accountInfo = document.getElementById("accountInfo");

// Render products
function renderProducts(filterCategory = "all", searchTerm = ""){
  productsContainer.innerHTML = "";
  products.forEach((prod, index) => {
    const matchesCategory = filterCategory === "all" || prod.category === filterCategory;
    const matchesSearch = prod.name.toLowerCase().includes(searchTerm.toLowerCase());
    if(matchesCategory && matchesSearch){
      const card = document.createElement("div");
      card.classList.add("product-card");
      card.dataset.cat = prod.category;
      card.innerHTML = `
        <img src="${prod.image}" alt="${prod.name}">
        <div class="product-info">
          <h3>${prod.name}</h3>
          <p>Price: ₹${prod.price}</p>
          <p>Discount Price: ₹${prod.discount}</p>
          <p>Category: ${prod.category}</p>
          <p>Location: ${prod.location}</p>
          <p>Caption: ${prod.caption || ""}</p>
          <button class="buy-btn">Buy</button>
          <button class="delete-btn">Delete</button>
        </div>
      `;
      productsContainer.appendChild(card);

      // Buy button
      card.querySelector(".buy-btn").addEventListener("click", () => {
        if(!currentUser) return showNotification("⚠️ Please login first!");
        orders.push({...prod, buyer: currentUser.username});
        localStorage.setItem("orders", JSON.stringify(orders));
        renderOrders();
        showNotification("✅ Order placed successfully!");
      });

      // Delete button
      card.querySelector(".delete-btn").addEventListener("click", () => {
        products.splice(index,1);
        localStorage.setItem("products", JSON.stringify(products));
        renderProducts(currentCategory, searchTerm);
        showNotification("🗑️ Product deleted!");
      });
    }
  });
}

// Render Orders
function renderOrders(){
  ordersList.innerHTML = "";
  if(orders.length === 0) { 
    ordersList.innerHTML = "<p>No orders yet.</p>"; 
    return; 
  }
  orders.forEach((o,index) => {
    ordersList.innerHTML += `
      <div class="product-card" style="max-width:300px;margin-bottom:10px;" data-index="${index}">
        <img src="${o.image}" alt="${o.name}">
        <div class="product-info">
          <h3>${o.name}</h3>
          <p>Price: ₹${o.price}</p>
          <p>Discount Price: ₹${o.discount}</p>
          <p>Category: ${o.category}</p>
          <p>Location: ${o.location}</p>
          <p>Caption: ${o.caption || ""}</p>
          <p>Buyer: ${o.buyer}</p>
          <button class="remove-order-btn">Remove Order</button>
        </div>
      </div>
    `;
  });

  // Remove order button
  document.querySelectorAll(".remove-order-btn").forEach((btn)=>{
    btn.addEventListener("click",(e)=>{
      const idx = e.target.closest(".product-card").dataset.index;
      orders.splice(idx,1);
      localStorage.setItem("orders", JSON.stringify(orders));
      renderOrders();
      showNotification("🗑️ Order removed!");
    });
  });
}

// Sell form submit
const productForm = document.getElementById("productForm");
productForm?.addEventListener("submit", (e) => {
  e.preventDefault();
  let name = document.getElementById("productName").value;
  let price = document.getElementById("productPrice").value;
  let discount = document.getElementById("discountPrice").value;
  let category = document.getElementById("productCategory").value;
  let location = document.getElementById("productLocation").value;
  let caption = document.getElementById("productCaption")?.value || "";
  let image = document.getElementById("productImage").files[0];

  const reader = new FileReader();
  reader.onload = function(){
    const prod = { name, price, discount, category, location, caption, image: reader.result };
    products.push(prod);
    localStorage.setItem("products", JSON.stringify(products));
    renderProducts(currentCategory, currentSearchTerm);
    showNotification("✅ Product posted successfully!");
    productForm.reset();
  };
  if(image) reader.readAsDataURL(image);
});

// Search functionality
const searchInput = document.getElementById("searchInput");
let currentSearchTerm = "";
searchInput?.addEventListener("input", function(){
  currentSearchTerm = searchInput.value;
  renderProducts(currentCategory, currentSearchTerm);
});

// Category filter functionality
let currentCategory = "all";
document.querySelectorAll(".cat-btn").forEach(btn=>{
  btn.addEventListener("click", () => {
    currentCategory = btn.dataset.cat;
    renderProducts(currentCategory, currentSearchTerm);
  });
});

// User login/signup logic
const signupForm = document.getElementById("signupForm");
const loginForm = document.getElementById("loginForm");
const resetForm = document.getElementById("resetForm");

signupForm?.addEventListener("submit", e=>{
  e.preventDefault();
  let username = document.getElementById("username").value;
  let phone = document.getElementById("phone").value;
  let address = document.getElementById("address").value;
  let password = document.getElementById("password").value;
  let profilePic = document.getElementById("profilePic").files[0];
  let reader = new FileReader();
  reader.onload = function(){
    currentUser = { username, phone, address, password, profilePic: reader.result };
    localStorage.setItem("user", JSON.stringify(currentUser));
    accountInfo.innerHTML = `
      <img src="${reader.result}" style="width:80px;height:80px;border-radius:50%;">
      <br><strong>${username}</strong>
      <br>📞 ${phone}
      <br>📍 ${address}
    `;
    showNotification("✅ Account created!");
  };
  if(profilePic) reader.readAsDataURL(profilePic);
});

loginForm?.addEventListener("submit", e=>{
  e.preventDefault();
  let username = document.getElementById("loginUsername").value;
  let phone = document.getElementById("loginPhone").value;
  let password = document.getElementById("loginPassword").value;
  let storedUser = JSON.parse(localStorage.getItem("user"));
  if(storedUser && storedUser.username === username && storedUser.phone === phone && storedUser.password === password){
    currentUser = storedUser;
    accountInfo.innerHTML = `
      <img src="${storedUser.profilePic}" style="width:80px;height:80px;border-radius:50%;">
      <br><strong>${storedUser.username}</strong>
      <br>📞 ${storedUser.phone}
      <br>📍 ${storedUser.address}
    `;
    showNotification("✅ Logged in!");
  } else showNotification("❌ Invalid login!");
});

// Reset password
resetForm?.addEventListener("submit", e=>{
  e.preventDefault();
  let username = document.getElementById("resetUsername").value;
  let phone = document.getElementById("resetPhone").value;
  let newPass = document.getElementById("newPassword").value;
  let storedUser = JSON.parse(localStorage.getItem("user"));
  if(storedUser && storedUser.username === username && storedUser.phone === phone){
    storedUser.password = newPass;
    localStorage.setItem("user", JSON.stringify(storedUser));
    showNotification("🔑 Password reset!");
  } else showNotification("❌ User not found!");
});

// Edit / Delete / Logout
document.getElementById("editProfileBtn")?.addEventListener("click", ()=>{
  if(!currentUser) return showNotification("⚠️ Login first!");
  document.getElementById("username").value = currentUser.username;
  document.getElementById("phone").value = currentUser.phone;
  document.getElementById("address").value = currentUser.address;
  document.getElementById("password").value = currentUser.password;
  showNotification("✏️ Edit in signup form & resubmit.");
});

document.getElementById("deleteAccountBtn")?.addEventListener("click", ()=>{
  localStorage.removeItem("user");
  currentUser = null;
  accountInfo.innerHTML = "<p>No account created yet.</p>";
  showNotification("🗑️ Account deleted!");
});

document.getElementById("logoutBtn")?.addEventListener("click", ()=>{
  currentUser = null;
  showNotification("🚪 Logged out!");
});

// Initial render
renderProducts(currentCategory, currentSearchTerm);
renderOrders();

// ✅ Restore account info if user already logged in
if(currentUser){
  accountInfo.innerHTML = `
    <img src="${currentUser.profilePic}" style="width:80px;height:80px;border-radius:50%;">
    <br><strong>${currentUser.username}</strong>
    <br>📞 ${currentUser.phone}
    <br>📍 ${currentUser.address}
  `;
}
