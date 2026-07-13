import { db, collection, getDocs } from './data.js';

let products = [];
let cart = JSON.parse(localStorage.getItem('cart')) || [];

// Cart Count Update
function updateCartCount() {
    const countEl = document.getElementById('cart-count');
    if(countEl) countEl.innerText = cart.length;
}

// Toast Popup
function showToast(message) {
    const toast = document.getElementById("toast");
    if(!toast) return;
    toast.innerText = message;
    toast.classList.add("show");
    setTimeout(() => { toast.classList.remove("show"); }, 3000);
}

// Render UI Cards
function renderProducts(items) {
    const productList = document.getElementById("product-list");
    if(!productList) return; // If on other pages, ignore
    
    productList.innerHTML = "";
    if(items.length === 0) {
        productList.innerHTML = "<p style='grid-column: 1/-1; text-align:center;'>No products found!</p>";
        return;
    }

    items.forEach((data) => {
        // onclick calls global window function to open modal
        productList.innerHTML += `
            <div class="card" onclick="openProduct('${data.id}')">
                <img src="${data.image}" alt="${data.name}">
                <h3>${data.name}</h3>
                <p>₹${data.price}</p>
            </div>
        `;
    });
}

// Fetch from Firebase
async function loadProducts() {
    const querySnapshot = await getDocs(collection(db, "products"));
    products = [];
    querySnapshot.forEach((doc) => {
        let data = doc.data();
        data.id = doc.id;
        products.push(data);
    });
    renderProducts(products);
    updateCartCount();
}

// ---------------------------------------------------------
// FIX: Open Modal Logic (Attached to window for inline access)
// ---------------------------------------------------------
window.openProduct = (id) => {
    const product = products.find(p => p.id === id);
    if(!product) return;
    
    // Assign values to Modal fields
    const modalImg = document.getElementById('modal-img');
    const modalTitle = document.getElementById('modal-title');
    const modalDesc = document.getElementById('modal-desc');
    const modalPrice = document.getElementById('modal-price');
    const modalOverlay = document.getElementById('product-modal');
    
    if(modalImg && modalTitle && modalDesc && modalPrice && modalOverlay) {
        modalImg.src = product.image;
        modalTitle.innerText = product.name;
        modalDesc.innerText = product.description;
        modalPrice.innerText = `₹${product.price}`;
        
        // Show Modal
        modalOverlay.classList.add('active');
    }

    // Modal Add to Cart Button
    const addCartBtn = document.getElementById('modal-add-cart');
    if(addCartBtn) {
        addCartBtn.onclick = () => {
            cart.push(product);
            localStorage.setItem('cart', JSON.stringify(cart));
            updateCartCount();
            showToast(`${product.name} added to cart!`);
        };
    }

    // Modal Buy Now Button
    const buyNowBtn = document.getElementById('modal-buy-now');
    if(buyNowBtn) {
        buyNowBtn.onclick = () => {
            let msg = `*New Order from Nowfal EFX*%0A%0A*Product:* ${product.name}%0A*Price:* ₹${product.price}%0A%0A_Please confirm my order._`;
            window.open(`https://wa.me/919787693261?text=${msg}`, '_blank');
        };
    }
};

// Close Modal Logic
const closeModalBtn = document.getElementById('close-modal');
if(closeModalBtn) {
    closeModalBtn.onclick = () => {
        document.getElementById('product-modal').classList.remove('active');
    };
}

// ---------------------------------------------------------
// NEW: Slide-in Cart UI & WhatsApp Checkout Logic
// ---------------------------------------------------------
const cartOverlay = document.getElementById('cart-overlay');
const cartBtn = document.getElementById('cart-btn');
const closeCart = document.getElementById('close-cart');
const cartItemsContainer = document.getElementById('cart-items-container');
const cartTotalEl = document.getElementById('cart-total');
const checkoutBtn = document.getElementById('checkout-btn');

function renderCartUI() {
    if(!cartItemsContainer) return;
    cartItemsContainer.innerHTML = '';
    let total = 0;

    if(cart.length === 0) {
        cartItemsContainer.innerHTML = `
            <div style="text-align:center; padding-top:40px; color:#888;">
                <p style="font-size: 40px; margin-bottom: 10px;">🛒</p>
                <p>Your cart is empty.</p>
            </div>`;
        if(cartTotalEl) cartTotalEl.innerText = '0';
        return;
    }

    cart.forEach((item, index) => {
        total += Number(item.price);
        cartItemsContainer.innerHTML += `
            <div class="cart-item">
                <img src="${item.image}" alt="Product">
                <div class="cart-item-details">
                    <div class="cart-item-title">${item.name}</div>
                    <div class="cart-item-price">₹${item.price}</div>
                    <button class="remove-item" onclick="removeFromCart(${index})">Remove</button>
                </div>
            </div>
        `;
    });
    if(cartTotalEl) cartTotalEl.innerText = total;
}

window.removeFromCart = (index) => {
    cart.splice(index, 1);
    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartCount();
    renderCartUI();
};

if(cartBtn) {
    cartBtn.onclick = (e) => {
        e.preventDefault();
        renderCartUI();
        if(cartOverlay) cartOverlay.classList.add('active');
    };
}

if(closeCart) {
    closeCart.onclick = () => {
        if(cartOverlay) cartOverlay.classList.remove('active');
    };
}

if(cartOverlay) {
    cartOverlay.addEventListener('click', (e) => {
        if(e.target === cartOverlay) cartOverlay.classList.remove('active');
    });
}

if(checkoutBtn) {
    checkoutBtn.onclick = () => {
        if(cart.length === 0) {
            showToast("Your cart is empty!");
            return;
        }
        
        let total = 0;
        let msg = `*New Order from Nowfal EFX*%0A%0A`;
        
        cart.forEach((item, index) => {
            msg += `*${index + 1}.* ${item.name} - ₹${item.price}%0A`;
            total += Number(item.price);
        });
        
        msg += `%0A*Total Amount: ₹${total}*%0A%0A_Please confirm my order._`;
        window.open(`https://wa.me/919787693261?text=${msg}`, '_blank');
    };
}

// ---------------------------------------------------------
// Search Logic
// ---------------------------------------------------------
const searchInput = document.getElementById('search-input');
if(searchInput) {
    searchInput.addEventListener('input', (e) => {
        const term = e.target.value.toLowerCase();
        const filtered = products.filter(p => 
            p.name.toLowerCase().includes(term) || 
            (p.description && p.description.toLowerCase().includes(term))
        );
        renderProducts(filtered);
    });
}

// Initialize System
loadProducts();