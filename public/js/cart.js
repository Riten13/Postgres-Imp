function updatePrice(select) {
    let card = select.closest('.card');
    let unitPrice = parseFloat(card.querySelector('.unit-price').textContent.replace('$', ''));
    let quantity = parseInt(select.value);
    let totalPrice = unitPrice * quantity;
    card.querySelector('.cart-price').textContent = `$${totalPrice}`;
}

document.addEventListener("DOMContentLoaded", function () {
    // Handle Image Click -> Submit Form
    document.querySelectorAll(".product-image").forEach(img => {
        img.addEventListener("click", function () {
            this.closest("form").submit();
        });
    });

    // Handle Add to Cart Click -> Prevent Default Action
    document.querySelectorAll(".add-to-cart").forEach(button => {
        button.addEventListener("click", function (event) {
            event.preventDefault(); // Prevent form submission
            let productId = this.getAttribute("data-id");
            console.log("Product added to cart:", productId);
            // Perform Add to Cart AJAX request here if needed
        });
    });
});

function updatePrice(selectElement) {
    let quantity = parseInt(selectElement.value);
    let unitPrice = parseFloat(selectElement.closest('.card-body').querySelector('.unit-price').innerText);
    let totalPriceElement = selectElement.closest('.card-body').querySelector('.cart-price');

    // Update individual item's total price
    totalPriceElement.innerText = (unitPrice * quantity).toFixed(2);

    // Recalculate the total cart price
    updateTotalCartPrice();
}

function totalItem(number) {
    document.getElementById('number-item').innerHTML = number;
}

function updateTotalCartPrice() {
    let total = 0;
    document.querySelectorAll('.cart-price').forEach(item => {
        total += parseFloat(item.innerText);
    });
    document.getElementById('total-cart-price').innerText = total.toFixed(2);
}

// Initialize total price on page load
document.addEventListener("DOMContentLoaded", updateTotalCartPrice);

function getCookie(name) {
    let match = document.cookie.match(new RegExp("(^| )" + name + "=([^;]+)"));
    return match ? decodeURIComponent(match[2]) : "";
}

function setCookie(name, value, days) {
    let expires = "";
    if (days) {
        let date = new Date();
        date.setTime(date.getTime() + days * 24 * 60 * 60 * 1000);
        expires = "; expires=" + date.toUTCString();
    }
    document.cookie = name + "=" + encodeURIComponent(value) + "; path=/" + expires;
}

function addToCart(productId) {
    let cart = getCookie("cart");
    let cartItems = cart ? cart.split(",") : [];

    if (!cartItems.includes(productId)) {
        cartItems.push(productId);
    }

    setCookie("cart", cartItems.join(","), 7);
    // window.location.href = "/checkout";
    // alert("Product added to cart!");

}
function addToCartAndCheckout(productId) {
    let cart = getCookie("cart");
    let cartItems = cart ? cart.split(",") : [];

    if (!cartItems.includes(productId)) {
        cartItems.push(productId);
        setCookie("cart", cartItems.join(","), 7);
    }

    window.location.href = "/checkout";
}

document.querySelectorAll(".add-to-cart").forEach(button => {
    button.addEventListener("click", function () {
        let productId = this.getAttribute("data-id");
        addToCart(productId);
    });
});

async function loadCart() {
    let response = await fetch("/cart-items");
    let cartItems = await response.json();

    let cartContainer = document.getElementById("cart-items");
    let emptyMessage = document.getElementById("empty-cart-message");
    cartContainer.innerHTML = "";

    if (cartItems.length === 0) {
        emptyMessage.style.display = "block";
    } else {
        emptyMessage.style.display = "none";
    }
    // console.log(item)
    cartItems.forEach((item) => {
        cartContainer.innerHTML += ` <div class="card mb-3">
                    <div class="row g-0">
                        <div class="col-md-6 img-container">
                            <img src="data:image/jpeg;base64,${item.image}" class="special" alt="${item.name}">
                        </div>
                        <div class="col-md-6">
                            <div class="card-body">
                                <div>
                                    <h5 class="card-title">${item.name}</h5>
                                    <p class="card-text">
                                    <p class="card-title">
                                        <del>$${(((item.price) * 2)).toFixed(2)}</del>
                                        <span class="unit-price">${item.price}</span>
                                    </p>
                                </div>
                                <div class="dropdown">
                                    <div class="row">
                                        <div class="col-md-6">
                                            <select class="form-select w-100"
                                                aria-label="Default select example"
                                                onchange="updatePrice(this)">
                                                <option value="1">1</option>
                                                <option value="2">2</option>
                                                <option value="3">3</option>
                                                <option value="4">4</option>
                                            </select>
                                        </div>
                                        <div class="col-md-6">
                                            <button class="delete-btn btn btn-danger" onclick="removeFromCart('${item.id}')"><i
                                                class="fa-solid fa-trash-can"></i></button>
                                        </div>
                                    </div>
                                </div>
                                <p>Total Price: ₹<span class="cart-price">${item.price}</span></p>
                            </div>
                        </div>
                    </div>
                </div> `;
    });
    updateTotalCartPrice();
    totalItem(cartItems.length);
    document.getElementById("cart-container").style.display = "block";
}

function removeFromCart(productId) {
    let cart = getCookie("cart");
    let cartItems = cart ? cart.split(",") : [];

    cartItems = cartItems.filter(id => id !== productId);
    setCookie("cart", cartItems.join(","), 7);

    loadCart();
}

document.getElementById("cart-btn").addEventListener("click", loadCart);