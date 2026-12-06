
const productList = document.querySelector("#productList");
const search = document.querySelector("#search");
const category = document.querySelector("#category");
const sort = document.querySelector("#sort");

const cartPanel = document.querySelector("#cartPanel");
const cartItems = document.querySelector("#cartItems");
const cartCount = document.querySelector("#cartCount");
const total = document.querySelector("#total");
const overlay = document.querySelector("#overlay");

let cart = [];

try {
    const saved = JSON.parse(localStorage.getItem("cart"));

    if (Array.isArray(saved)) {
        cart = saved.filter(item =>
            products.some(p => p.id === item.id) &&
            Number.isInteger(item.quantity) &&
            item.quantity > 0
        );
    }
} catch {
    cart = [];
}

function renderProducts() {
    const keyword = search.value.trim().toLowerCase();

    let result = products.filter(product => {
        const matchName = product.name.toLowerCase().includes(keyword);

        const matchCategory =
            category.value === "all" ||
            product.category === category.value;

        return matchName && matchCategory;
    });

    if (sort.value === "low") {
        result.sort((a, b) => a.price - b.price);
    }

    if (sort.value === "high") {
        result.sort((a, b) => b.price - a.price);
    }

    productList.innerHTML = result.map(product => `
        <article class="product-card">
            <img src="${product.image}" alt="${product.name}">
            <div class="product-info">
                <span class="category">${product.category}</span>
                <h3>${product.name}</h3>
                <p class="price">NT$ ${product.price.toLocaleString()}</p>
                <button class="add-button" data-id="${product.id}">
                    加入購物車
                </button>
            </div>
        </article>
    `).join("");

    if (result.length === 0) {
        productList.innerHTML =
            '<p class="empty">找不到符合條件的商品</p>';
    }
}

function addToCart(id) {
    const item = cart.find(item => item.id === id);

    if (item) {
        item.quantity++;
    } else {
        cart.push({
            id: id,
            quantity: 1
        });
    }

    updateCart();
}

function changeQuantity(id, amount) {
    const item = cart.find(item => item.id === id);

    if (!item) return;

    item.quantity += amount;

    if (item.quantity <= 0) {
        cart = cart.filter(item => item.id !== id);
    }

    updateCart();
}

function removeItem(id) {
    cart = cart.filter(item => item.id !== id);
    updateCart();
}

function updateCart() {
    localStorage.setItem("cart", JSON.stringify(cart));

    let count = 0;
    let totalPrice = 0;

    cartItems.innerHTML = cart.map(item => {
        const product = products.find(p => p.id === item.id);

        count += item.quantity;
        totalPrice += product.price * item.quantity;

        return `
            <div class="cart-item">
                <img src="${product.image}" alt="${product.name}">
                <div>
                    <h4>${product.name}</h4>
                    <p>NT$ ${product.price.toLocaleString()}</p>

                    <div class="quantity">
                        <button data-action="minus" data-id="${item.id}">−</button>
                        <span>${item.quantity}</span>
                        <button data-action="plus" data-id="${item.id}">+</button>
                    </div>

                    <button class="remove"
                        data-action="remove"
                        data-id="${item.id}">
                        移除商品
                    </button>
                </div>
            </div>
        `;
    }).join("");

    cartCount.textContent = count;
    total.textContent = totalPrice.toLocaleString();

    if (cart.length === 0) {
        cartItems.innerHTML =
            '<p class="empty">購物車目前沒有商品</p>';
    }
}

function openCart() {
    cartPanel.classList.add("active");
    overlay.classList.add("active");
}

function closeCart() {
    cartPanel.classList.remove("active");
    overlay.classList.remove("active");
}

productList.addEventListener("click", event => {
    const button = event.target.closest(".add-button");

    if (!button) return;

    addToCart(Number(button.dataset.id));

    button.textContent = "已加入購物車";

    setTimeout(() => {
        button.textContent = "加入購物車";
    }, 800);
});

cartItems.addEventListener("click", event => {
    const button = event.target.closest("button");

    if (!button) return;

    const id = Number(button.dataset.id);
    const action = button.dataset.action;

    if (action === "plus") {
        changeQuantity(id, 1);
    }

    if (action === "minus") {
        changeQuantity(id, -1);
    }

    if (action === "remove") {
        removeItem(id);
    }
});

search.addEventListener("input", renderProducts);
category.addEventListener("change", renderProducts);
sort.addEventListener("change", renderProducts);

document.querySelector("#cartButton")
    .addEventListener("click", openCart);

document.querySelector("#closeCart")
    .addEventListener("click", closeCart);

overlay.addEventListener("click", closeCart);

document.addEventListener("keydown", event => {
    if (event.key === "Escape") {
        closeCart();
    }
});

document.querySelector("#checkout")
    .addEventListener("click", () => {
        if (cart.length === 0) {
            alert("請先加入商品");
            return;
        }

        if (confirm("確認送出訂單？此功能僅為模擬結帳。")) {
            cart = [];
            updateCart();
            closeCart();
            alert("訂單已送出！");
        }
    });

renderProducts();
updateCart();
