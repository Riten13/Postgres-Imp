// document.addEventListener("DOMContentLoaded", async () => {
//     try {
//       const response = await fetch("/cart-items");
//       const cart = await response.json();

//       const cartItemsList = document.getElementById("cart-items");
//       const cartCount = document.getElementById("cart-count");

//       cartItemsList.innerHTML = "";
//       cartCount.textContent = cart.length;


//       cart.forEach(item => {
//         const listItem = document.createElement("li");
//         listItem.innerHTML = `
//         <li class="list-group-item d-flex justify-content-between bg-light">
//               <div class="text-muted">
//                 <h6 class="my-0">${item.name}</h6>
//               </div>
//               <span class="text-danger totalprice">₹${item.price}</span>
//         </li>
//               `;
//         cartItemsList.appendChild(listItem);
//       });
//       updateTotalCartPrice();
//     } catch (error) {
//       console.error("Error fetching cart items:", error);
//     }
//   });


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
function addToCartAndCheckout(productId) {
    let cart = getCookie("cart");
    let cartItems = cart ? cart.split(",") : [];

    if (!cartItems.includes(productId)) {
        cartItems.push(productId);
        setCookie("cart", cartItems.join(","), 7);
    }

    window.location.href = "/checkout";
}


function updatePrice(selectElement) {
    let quantity = parseInt(selectElement.value);
    let unitPrice = parseFloat(selectElement.closest('.card-body').querySelector('.unit-price').innerText);
    let totalPriceElement = selectElement.closest('.card-body').querySelector('.cart-price');
    // let tot = document.getElementById('mytot')

    // Update individual item's total price
    totalPriceElement.innerText = (unitPrice * quantity).toFixed(2);

    // Recalculate the total cart price
    updateTotalCartPrice();
    simPrice(selectElement)
}
function simPrice(selectElement){
    const qnt = document.querySelectorAll("#unname")
    let total =0
    for(let i=0;i< qnt.length;i++){
        const base = document.getElementById(`abz${i}`)
        let value = document.getElementById(`${i}`).value
        let unit = document.getElementsByClassName("unit-price")[i].innerHTML
        total =(parseInt(value) * unit).toFixed(2)
        base.innerText = total;
    }
    totaled();
}

async function loadCart() {
    try {
        const response = await fetch("/cart-items");
        const cart = await response.json();
        let i = 0;

        const cartItemsList = document.getElementById("cart-items");
        const cartCount = document.getElementById("cart-count");

        cartItemsList.innerHTML = "";
        cartCount.textContent = cart.length;


        cart.forEach(item => {
            const listItem = document.createElement("li");
            listItem.innerHTML = `
            <form action="/product-specific" method="post" class="product-form" onclick="this.submit()">
        <input type="hidden" name="productId" value="${item.id}">
            <div class="card mb-3 pro-sec text-white">
        <div class="row g-0">
            <div class="col-md-6 img-container">
                <img src="data:image/jpeg;base64,${item.image}" class="special" alt="${item.name}">
            </div>
            <div class="col-md-6">
                <div class="card-body">
                    <div>
                        <h5 class="card-title" id="unname">${item.name}</h5>
                        <p class="card-text">
                        <p class="card-title">
                            <del>$${(((item.price) * 2)).toFixed(2)}</del>
                            <span class="unit-price" >${item.price}</span>
                        </p>
                    </div>
                    <div class="dropdown" onclick="event.stopPropagation()">
                        <div class="row">
                            <div class="col-md-6">
                                <select class="form-select w-100" aria-label="Default select example"
                                    onchange="updatePrice(this)" id="${i}">
                                    <option value="1">1</option>
                                    <option value="2">2</option>
                                    <option value="3">3</option>
                                    <option value="4">4</option>
                                </select>
                            </div>
                            <div class="col-md-6">
                                <button type="button" class="delete-btn btn btn-danger"
                                    onclick="event.stopPropagation(); removeFromCart('${item.id}')"><i
                                        class="fa-solid fa-trash-can"></i></button>
                            </div>
                        </div>
                    </div>
                    <p>Total Price: ₹<span class="cart-price" id="unprice">${item.price}</span></p>
                </div>
            </div>
        </div>
    </div>
</form>

        `;
            cartItemsList.appendChild(listItem);
            i++;
        });
        updateProductLists();
        updateTotalCartPrice();
        totaled();
    } catch (error) {
        console.error("Error fetching cart items:", error);
    }
};

function removeFromCart(productId) {
    let cart = getCookie("cart");
    let cartItems = cart ? cart.split(",") : [];
    
    cartItems = cartItems.filter(id => id !== productId);
    setCookie("cart", cartItems.join(","), 7);
    
    loadCart();
}

function updateTotalCartPrice() {
    let total = 0;
    document.querySelectorAll('.cart-price').forEach(item => {
        total += parseFloat(item.innerText.replace(/[^\d.]/g, ''));
        // console.log(total)
    });
    document.getElementById('finaltot').innerText = total.toFixed(2);
    document.getElementById('totalAmount').value = document.getElementById('finaltot').innerText;

}

function totaled() {
    let total = 0;
    const productPrices = document.querySelectorAll("#unprice");
    // productPrices.forEach(item => {
        //     total += parseFloat(item.innerText);
        //     // console.log(total)
        // });
    for(let i=0;i< productPrices.length;i++){
        let prod = document.getElementsByClassName("abc")[i].innerHTML
        total += parseFloat(prod);
    }
    document.getElementById('mytot').innerText = total.toFixed(2);
}

function updateProductLists() {
    const productNames = document.querySelectorAll("#unname");
    const productPrices = document.querySelectorAll("#unprice");

    let prowh = document.getElementById("prowh");
    prowh.innerHTML ="";
    let proi = document.getElementById("proi");
    proi.innerHTML ="";
    productNames.forEach(name => {
        const listItem = document.createElement("li");
        // listItem.classList.add("abc");
        listItem.innerHTML = `${name.innerHTML}`;
        prowh.appendChild(listItem);
    });
    let i =0;
    productPrices.forEach(name => {
        const listItem = document.createElement("li");
        listItem.classList.add("abc");
        listItem.id = `abz${i}`;
        i++;
        listItem.innerHTML = `${name.innerHTML}`;
        proi.appendChild(listItem);
    });
}


document.addEventListener("DOMContentLoaded", loadCart)

// document.addEventListener("DOMContentLoaded", dispPro)

// document.addEventListener("DOMContentLoaded",updateTotalCartPrice);