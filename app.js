// OM TRADER CORE LOGIC

// Default Product Data (to initialize database if empty)
const DEFAULT_PRODUCTS = [
  {
    id: "prod-1",
    name: "24K Gold Radiant Face Cream",
    price: 899,
    category: "Skincare",
    description: "Infused with pure 24k gold flakes, premium saffron extract, and vitamins to give you a luminous, glowing complexion.",
    image: "https://images.unsplash.com/photo-1608248597481-496100c80836?w=600&auto=format&fit=crop"
  },
  {
    id: "prod-2",
    name: "Royal Sandalwood Gentle Face Wash",
    price: 450,
    category: "Skincare",
    description: "Traditional Ayurvedic cleanser packed with pure sandalwood extracts and honey for deep cleansing without dryness.",
    image: "https://images.unsplash.com/photo-1556228720-195a672e8a03?w=600&auto=format&fit=crop"
  },
  {
    id: "prod-3",
    name: "Organic Aloe Vera Soothing Gel",
    price: 299,
    category: "Skincare",
    description: "Multi-purpose gel made with 100% organic aloe leaf juice. Cools, hydrates, and heals sunburnt or dry skin instantly.",
    image: "https://images.unsplash.com/photo-1601049676099-e7ed07d825b0?w=600&auto=format&fit=crop"
  },
  {
    id: "prod-4",
    name: "Kashmiri Saffron Glow Serum",
    price: 1200,
    category: "Skincare",
    description: "A fast-absorbing, ultra-concentrated face serum designed to reduce hyperpigmentation and reveal natural radiance.",
    image: "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=600&auto=format&fit=crop"
  },
  {
    id: "prod-5",
    name: "Premium Ayurvedic Rose Water Toner",
    price: 199,
    category: "Essentials",
    description: "Pure steam-distilled Kannauj rose water that balances skin pH, tightens pores, and refreshes tired skin instantly.",
    image: "https://images.unsplash.com/photo-1598440947619-2c35fc9aa908?w=600&auto=format&fit=crop"
  }
];

// STATE VARIABLES
let products = [];
let cart = [];
let orders = [];
let activeCategory = "all";

// INITIALIZATION
document.addEventListener("DOMContentLoaded", () => {
  initDatabase();
  initRouter();
  initCart();
  initAdminView();
  setupEventListeners();
  renderProducts();
});

// localstorage persistence
function initDatabase() {
  const localProducts = localStorage.getItem("om_trader_products");
  if (!localProducts) {
    localStorage.setItem("om_trader_products", JSON.stringify(DEFAULT_PRODUCTS));
    products = [...DEFAULT_PRODUCTS];
  } else {
    products = JSON.parse(localProducts);
  }

  const localOrders = localStorage.getItem("om_trader_orders");
  if (!localOrders) {
    localStorage.setItem("om_trader_orders", JSON.stringify([]));
    orders = [];
  } else {
    orders = JSON.parse(localOrders);
  }
}

// SINGLE PAGE ROUTING
function initRouter() {
  const navigate = () => {
    const hash = window.location.hash || "#shop";
    
    // Hide all views
    document.querySelectorAll(".app-view").forEach(view => {
      view.classList.add("hidden");
    });
    document.querySelectorAll(".nav-item").forEach(item => {
      item.classList.remove("active");
    });

    if (hash === "#shop" || hash.startsWith("#catalog")) {
      document.getElementById("storefront-view").classList.remove("hidden");
      document.getElementById("nav-shop").classList.add("active");
    } else if (hash === "#contact") {
      document.getElementById("contact-view").classList.remove("hidden");
      document.getElementById("nav-contact").classList.add("active");
    } else if (hash === "#admin") {
      document.getElementById("admin-view").classList.remove("hidden");
      document.getElementById("nav-admin").classList.add("active");
      renderAdminProducts();
      renderAdminOrders();
    }
    
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  window.addEventListener("hashchange", navigate);
  navigate(); // Trigger initial route
}

// SETUP LISTENERS
function setupEventListeners() {
  // Category Filters
  document.querySelectorAll(".filter-btn").forEach(btn => {
    btn.addEventListener("click", (e) => {
      document.querySelectorAll(".filter-btn").forEach(b => b.classList.remove("active"));
      e.target.classList.add("active");
      activeCategory = e.target.getAttribute("data-category");
      renderProducts();
    });
  });

  // Cart Drawer triggers
  const cartOverlay = document.getElementById("cart-drawer-overlay");
  const cartDrawer = document.getElementById("cart-drawer-container");
  
  document.getElementById("open-cart-btn").addEventListener("click", () => {
    cartOverlay.classList.add("active");
    cartDrawer.classList.add("active");
  });

  document.getElementById("close-cart-btn").addEventListener("click", () => {
    cartOverlay.classList.remove("active");
    cartDrawer.classList.remove("active");
  });

  cartOverlay.addEventListener("click", () => {
    cartOverlay.classList.remove("active");
    cartDrawer.classList.remove("active");
  });

  // Add Product Image File reader (Base64 conversion)
  const fileInput = document.getElementById("prod-image-file");
  const customBtn = document.getElementById("custom-upload-btn");
  const fileNameDisplay = document.getElementById("uploaded-file-name");
  const base64Input = document.getElementById("prod-image-base64");
  const previewContainer = document.getElementById("preview-img-container");
  const previewImg = document.getElementById("product-image-preview");

  customBtn.addEventListener("click", () => fileInput.click());

  fileInput.addEventListener("change", (e) => {
    const file = e.target.files[0];
    if (file) {
      fileNameDisplay.textContent = file.name;
      
      const reader = new FileReader();
      reader.onload = (event) => {
        const base64String = event.target.result;
        base64Input.value = base64String;
        previewImg.src = base64String;
        previewContainer.classList.remove("hidden");
      };
      reader.readAsDataURL(file);
    }
  });

  // Add Product Form Submit
  document.getElementById("add-product-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const name = document.getElementById("prod-name").value.trim();
    const price = parseInt(document.getElementById("prod-price").value);
    const category = document.getElementById("prod-category").value;
    const description = document.getElementById("prod-desc").value.trim();
    const image = base64Input.value;

    if (!name || !price || !category || !description || !image) {
      alert("Please enter all fields and upload a product image.");
      return;
    }

    const newProduct = {
      id: "prod-" + Date.now(),
      name,
      price,
      category,
      description,
      image
    };

    products.push(newProduct);
    localStorage.setItem("om_trader_products", JSON.stringify(products));
    
    // Reset form
    document.getElementById("add-product-form").reset();
    base64Input.value = "";
    fileNameDisplay.textContent = "No file chosen";
    previewContainer.classList.add("hidden");
    
    // Close modal
    document.getElementById("product-form-modal").classList.add("hidden");
    
    // Re-render
    renderProducts();
    renderAdminProducts();
    alert("New premium product added to catalog successfully!");
  });

  // Modal buttons (Close buttons)
  document.getElementById("open-add-product-btn").addEventListener("click", () => {
    document.getElementById("product-form-modal").classList.remove("hidden");
  });

  document.getElementById("close-product-form-btn").addEventListener("click", () => {
    document.getElementById("product-form-modal").classList.add("hidden");
  });

  document.getElementById("close-checkout-btn").addEventListener("click", () => {
    document.getElementById("checkout-modal").classList.add("hidden");
  });

  // Checkout trigger
  document.getElementById("checkout-btn").addEventListener("click", () => {
    // Open checkout modal
    cartOverlay.classList.remove("active");
    cartDrawer.classList.remove("active");
    
    // Render order summary inside modal
    renderCheckoutSummary();
    document.getElementById("checkout-modal").classList.remove("hidden");
  });

  // Checkout Order Submit
  document.getElementById("checkout-form").addEventListener("submit", (e) => {
    e.preventDefault();
    
    const customerName = document.getElementById("cust-name").value.trim();
    const customerPhone = document.getElementById("cust-phone").value.trim();
    const customerEmail = document.getElementById("cust-email").value.trim();
    const customerAddress = document.getElementById("cust-address").value.trim();

    if (!customerName || !customerPhone || !customerEmail || !customerAddress) {
      alert("Please fill in all checkout fields.");
      return;
    }

    // Process Order
    const orderId = "OM-" + Math.floor(100000 + Math.random() * 900000);
    const orderTotal = calculateCartTotal();
    
    const newOrder = {
      id: orderId,
      date: new Date().toLocaleDateString("en-IN", {
        year: "numeric",
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit"
      }),
      customer: {
        name: customerName,
        phone: customerPhone,
        email: customerEmail,
        address: customerAddress
      },
      items: [...cart],
      total: orderTotal,
      status: "Pending"
    };

    orders.unshift(newOrder);
    localStorage.setItem("om_trader_orders", JSON.stringify(orders));

    // Reset Cart
    cart = [];
    saveCart();
    updateCartUI();

    // Close Checkout Modal
    document.getElementById("checkout-modal").classList.add("hidden");

    // Open Success Screen
    document.getElementById("success-order-id").textContent = `#${orderId}`;
    document.getElementById("order-success-modal").classList.remove("hidden");
    
    // Launch Confetti Celebration
    startConfetti();
  });

  // Continue shopping success button
  document.getElementById("continue-shopping-btn").addEventListener("click", () => {
    document.getElementById("order-success-modal").classList.add("hidden");
    stopConfetti();
    window.location.hash = "#shop";
  });
}

// RENDER PRODUCTS
function renderProducts() {
  const container = document.getElementById("product-list-container");
  container.innerHTML = "";

  const filtered = activeCategory === "all" 
    ? products 
    : products.filter(p => p.category === activeCategory);

  if (filtered.length === 0) {
    container.innerHTML = `
      <div class="empty-catalog-msg" style="grid-column: 1/-1; text-align: center; padding: 40px; color: var(--text-secondary);">
        <i class="fa-solid fa-face-frown" style="font-size: 2.5rem; margin-bottom: 10px; color: var(--accent-gold);"></i>
        <p>No products found in this category.</p>
      </div>
    `;
    return;
  }

  filtered.forEach(product => {
    const card = document.createElement("div");
    card.className = "product-card";
    card.innerHTML = `
      <div class="product-img-box">
        <img src="${product.image}" alt="${product.name}" class="product-img" loading="lazy" />
        <span class="product-tag">${product.category}</span>
      </div>
      <div class="product-info">
        <h3 class="product-title">${product.name}</h3>
        <p class="product-desc">${product.description}</p>
        <div class="product-price-row">
          <span class="product-price">₹${product.price}</span>
          <button class="add-cart-btn" data-id="${product.id}" title="Add to Cart">
            <i class="fa-solid fa-cart-plus"></i>
          </button>
        </div>
      </div>
    `;

    // Hook add-to-cart listener
    card.querySelector(".add-cart-btn").addEventListener("click", (e) => {
      e.stopPropagation();
      addToCart(product.id);
    });

    container.appendChild(card);
  });
}

// CART STATE LOGIC
function initCart() {
  const localCart = localStorage.getItem("om_trader_cart");
  if (localCart) {
    cart = JSON.parse(localCart);
  }
  updateCartUI();
}

function saveCart() {
  localStorage.setItem("om_trader_cart", JSON.stringify(cart));
}

function addToCart(productId) {
  const product = products.find(p => p.id === productId);
  if (!product) return;

  const existingItem = cart.find(item => item.product.id === productId);
  if (existingItem) {
    existingItem.quantity += 1;
  } else {
    cart.push({ product, quantity: 1 });
  }

  saveCart();
  updateCartUI();
  
  // Slide cart open automatically on item add (Premium micro-interaction)
  document.getElementById("cart-drawer-overlay").classList.add("active");
  document.getElementById("cart-drawer-container").classList.add("active");
}

function updateCartUI() {
  const cartList = document.getElementById("cart-items-list");
  cartList.innerHTML = "";

  let totalCount = 0;
  cart.forEach(item => {
    totalCount += item.quantity;
    
    const cartItemDiv = document.createElement("div");
    cartItemDiv.className = "cart-item";
    cartItemDiv.innerHTML = `
      <img src="${item.product.image}" alt="${item.product.name}" class="cart-item-img" />
      <div class="cart-item-details">
        <h4 class="cart-item-title">${item.product.name}</h4>
        <p class="cart-item-price">₹${item.product.price}</p>
        <div class="cart-item-controls">
          <div class="qty-control">
            <button class="qty-btn btn-minus" data-id="${item.product.id}"><i class="fa-solid fa-minus"></i></button>
            <span class="qty-val">${item.quantity}</span>
            <button class="qty-btn btn-plus" data-id="${item.product.id}"><i class="fa-solid fa-plus"></i></button>
          </div>
          <button class="remove-item-btn" data-id="${item.product.id}" title="Remove Item"><i class="fa-solid fa-trash-can"></i></button>
        </div>
      </div>
    `;

    // Qty adjustments
    cartItemDiv.querySelector(".btn-minus").addEventListener("click", () => adjustQty(item.product.id, -1));
    cartItemDiv.querySelector(".btn-plus").addEventListener("click", () => adjustQty(item.product.id, 1));
    cartItemDiv.querySelector(".remove-item-btn").addEventListener("click", () => removeFromCart(item.product.id));

    cartList.appendChild(cartItemDiv);
  });

  // Update badge count
  document.getElementById("cart-count").textContent = totalCount;

  // Update total value
  const totalVal = calculateCartTotal();
  document.getElementById("cart-total-price").textContent = `₹${totalVal}`;

  // Enable/disable checkout button
  const checkoutBtn = document.getElementById("checkout-btn");
  if (cart.length > 0) {
    checkoutBtn.removeAttribute("disabled");
  } else {
    checkoutBtn.setAttribute("disabled", "true");
    cartList.innerHTML = `
      <div class="empty-cart-msg">
        <i class="fa-solid fa-basket-shopping"></i>
        <p>Your shopping bag is empty.</p>
        <p style="font-size: 0.8rem; margin-top: 5px;">Discover our exclusive premium products.</p>
      </div>
    `;
  }
}

function adjustQty(productId, amount) {
  const item = cart.find(item => item.product.id === productId);
  if (!item) return;

  item.quantity += amount;
  if (item.quantity <= 0) {
    removeFromCart(productId);
  } else {
    saveCart();
    updateCartUI();
  }
}

function removeFromCart(productId) {
  cart = cart.filter(item => item.product.id !== productId);
  saveCart();
  updateCartUI();
}

function calculateCartTotal() {
  return cart.reduce((sum, item) => sum + (item.product.price * item.quantity), 0);
}

function renderCheckoutSummary() {
  const summaryBox = document.getElementById("checkout-summary-items");
  summaryBox.innerHTML = "";

  cart.forEach(item => {
    const row = document.createElement("div");
    row.className = "checkout-sum-item";
    row.innerHTML = `
      <span>${item.product.name} (x${item.quantity})</span>
      <span>₹${item.product.price * item.quantity}</span>
    `;
    summaryBox.appendChild(row);
  });

  const totalVal = calculateCartTotal();
  document.getElementById("checkout-total-val").textContent = `₹${totalVal}`;
}


// ADMIN PANEL LOGIC
function initAdminView() {
  const btnProducts = document.getElementById("btn-admin-products");
  const btnOrders = document.getElementById("btn-admin-orders");
  const tabProducts = document.getElementById("admin-products-tab");
  const tabOrders = document.getElementById("admin-orders-tab");

  btnProducts.addEventListener("click", () => {
    btnProducts.classList.add("active");
    btnOrders.classList.remove("active");
    tabProducts.classList.remove("hidden");
    tabOrders.classList.add("hidden");
    renderAdminProducts();
  });

  btnOrders.addEventListener("click", () => {
    btnOrders.classList.add("active");
    btnProducts.classList.remove("active");
    tabOrders.classList.remove("hidden");
    tabProducts.classList.add("hidden");
    renderAdminOrders();
  });
}

function renderAdminProducts() {
  const tbody = document.getElementById("inventory-tbody");
  tbody.innerHTML = "";

  if (products.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="5" style="text-align: center; color: var(--text-secondary); padding: 30px;">
          Your inventory is empty. Click "Add New Product" to populate items.
        </td>
      </tr>
    `;
    return;
  }

  products.forEach(product => {
    const row = document.createElement("tr");
    row.innerHTML = `
      <td><img src="${product.image}" alt="${product.name}" class="table-img" /></td>
      <td>
        <div class="table-prod-name">${product.name}</div>
        <div class="table-prod-desc">${product.description}</div>
      </td>
      <td><span class="product-tag">${product.category}</span></td>
      <td><strong>₹${product.price}</strong></td>
      <td>
        <button class="delete-prod-btn" data-id="${product.id}" title="Delete Product">
          <i class="fa-solid fa-trash-can"></i> Delete
        </button>
      </td>
    `;

    row.querySelector(".delete-prod-btn").addEventListener("click", () => {
      if (confirm(`Are you sure you want to delete ${product.name} from the catalog?`)) {
        deleteProduct(product.id);
      }
    });

    tbody.appendChild(row);
  });
}

function deleteProduct(productId) {
  products = products.filter(p => p.id !== productId);
  localStorage.setItem("om_trader_products", JSON.stringify(products));
  
  // Clean cart of this item
  cart = cart.filter(item => item.product.id !== productId);
  saveCart();
  
  // Re-render views
  renderProducts();
  renderAdminProducts();
  updateCartUI();
}

function renderAdminOrders() {
  const ordersContainer = document.getElementById("admin-orders-container");
  ordersContainer.innerHTML = "";

  document.getElementById("total-orders-count").textContent = `${orders.length} Order(s)`;

  if (orders.length === 0) {
    ordersContainer.innerHTML = `
      <div style="text-align: center; color: var(--text-secondary); padding: 40px;">
        <i class="fa-solid fa-receipt" style="font-size: 2.5rem; margin-bottom: 10px; color: var(--border-color);"></i>
        <p>No orders registered yet. Share storefront link with customers!</p>
      </div>
    `;
    return;
  }

  orders.forEach(order => {
    const card = document.createElement("div");
    card.className = "order-card";
    
    let itemsHTML = "";
    order.items.forEach(item => {
      itemsHTML += `<li><span>${item.product.name} (x${item.quantity})</span><span>₹${item.product.price * item.quantity}</span></li>`;
    });

    const statusClass = order.status === "Pending" ? "status-pending" : (order.status === "Delivered" ? "status-delivered" : "status-cancelled");

    card.innerHTML = `
      <div class="order-card-header">
        <div>
          <span class="order-ref">#${order.id}</span>
          <span class="order-date">(${order.date})</span>
        </div>
        <span class="order-status ${statusClass}">${order.status}</span>
      </div>
      <div class="order-card-body">
        <div class="order-items-details">
          <h5>Ordered Items</h5>
          <ul class="order-items-list">
            ${itemsHTML}
            <li class="order-card-total"><span>Order Total:</span><span>₹${order.total}</span></li>
          </ul>
        </div>
        <div class="order-shipping-details">
          <h5>Delivery Details</h5>
          <p><strong>Name:</strong> ${order.customer.name}</p>
          <p><strong>Phone:</strong> ${order.customer.phone}</p>
          <p><strong>Email:</strong> ${order.customer.email}</p>
          <p><strong>Address:</strong> ${order.customer.address}</p>
        </div>
      </div>
      <div class="order-actions-row">
        ${order.status === "Pending" ? `
          <button class="admin-action-btn btn-deliver" data-id="${order.id}"><i class="fa-solid fa-circle-check"></i> Mark Delivered</button>
          <button class="admin-action-btn btn-cancel" data-id="${order.id}"><i class="fa-solid fa-ban"></i> Cancel Order</button>
        ` : ''}
        <button class="admin-action-btn btn-delete-order" data-id="${order.id}"><i class="fa-solid fa-trash"></i> Delete Log</button>
      </div>
    `;

    // Status action bindings
    if (order.status === "Pending") {
      card.querySelector(".btn-deliver").addEventListener("click", () => updateOrderStatus(order.id, "Delivered"));
      card.querySelector(".btn-cancel").addEventListener("click", () => updateOrderStatus(order.id, "Cancelled"));
    }
    card.querySelector(".btn-delete-order").addEventListener("click", () => deleteOrderLog(order.id));

    ordersContainer.appendChild(card);
  });
}

function updateOrderStatus(orderId, newStatus) {
  const order = orders.find(o => o.id === orderId);
  if (order) {
    order.status = newStatus;
    localStorage.setItem("om_trader_orders", JSON.stringify(orders));
    renderAdminOrders();
  }
}

function deleteOrderLog(orderId) {
  if (confirm("Are you sure you want to permanently delete this order log?")) {
    orders = orders.filter(o => o.id !== orderId);
    localStorage.setItem("om_trader_orders", JSON.stringify(orders));
    renderAdminOrders();
  }
}


// CONFETTI CELEBRATION EFFECT (Pure Canvas)
let canvas, ctx;
let particles = [];
const particleCount = 100;
let animationId = null;

function startConfetti() {
  canvas = document.getElementById("confetti-canvas");
  canvas.classList.remove("hidden");
  ctx = canvas.getContext("2d");
  
  // Set dimensions
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  
  particles = [];
  const colors = ["#D4AF37", "#F3CE5A", "#ffffff", "#8A6F27", "#1D1D1F"];
  
  for (let i = 0; i < particleCount; i++) {
    particles.push({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height - canvas.height,
      r: Math.random() * 6 + 4,
      d: Math.random() * canvas.height,
      color: colors[Math.floor(Math.random() * colors.length)],
      tilt: Math.random() * 10 - 5,
      tiltAngleIncremental: Math.random() * 0.07 + 0.02,
      tiltAngle: 0
    });
  }
  
  window.addEventListener("resize", resizeConfettiCanvas);
  
  drawConfetti();
}

function resizeConfettiCanvas() {
  if (canvas) {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
}

function drawConfetti() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  
  let finished = true;
  
  particles.forEach(p => {
    p.tiltAngle += p.tiltAngleIncremental;
    p.y += (Math.cos(p.d) + 3 + p.r / 2) / 2;
    p.x += Math.sin(p.tiltAngle);
    p.tilt = Math.sin(p.tiltAngle - p.r / 2) * 15;
    
    if (p.y <= canvas.height) {
      finished = false;
    }
    
    ctx.beginPath();
    ctx.lineWidth = p.r;
    ctx.strokeStyle = p.color;
    ctx.moveTo(p.x + p.tilt + p.r / 2, p.y);
    ctx.lineTo(p.x + p.tilt, p.y + p.tilt + p.r / 2);
    ctx.stroke();
  });
  
  // Loop or restart out-of-screen particles
  particles.forEach(p => {
    if (p.y > canvas.height) {
      p.x = Math.random() * canvas.width;
      p.y = -20;
      p.tilt = Math.random() * 10 - 5;
    }
  });

  animationId = requestAnimationFrame(drawConfetti);
}

function stopConfetti() {
  if (animationId) {
    cancelAnimationFrame(animationId);
    animationId = null;
  }
  window.removeEventListener("resize", resizeConfettiCanvas);
  
  if (canvas) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    canvas.classList.add("hidden");
  }
}
