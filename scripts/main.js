// shopping cart stuff
let cart = [];

document.addEventListener('DOMContentLoaded', function() {
    
    // load saved cart
    loadCart();
    
    // cart modal handlers
    const cartIcon = document.getElementById('cartIcon');
    const cartModal = document.getElementById('cartModal');
    const closeCart = document.getElementById('closeCart');
    const clearCart = document.getElementById('clearCart');
    
    cartIcon.addEventListener('click', function() {
        cartModal.classList.add('active');
        renderCart();
    });
    
    closeCart.addEventListener('click', function() {
        cartModal.classList.remove('active');
    });
    
    clearCart.addEventListener('click', function() {
        if(confirm('Are you sure you want to clear the cart?')) {
            cart = [];
            saveCart();
            renderCart();
        }
    });
    
    cartModal.addEventListener('click', function(e) {
        if(e.target === cartModal) {
            cartModal.classList.remove('active');
        }
    });
    
    // filters
    const categoryCheckboxes = document.querySelectorAll('input[name="category"]');
    categoryCheckboxes.forEach(checkbox => {
        checkbox.addEventListener('change', filterProducts);
    });

    const priceCheckboxes = document.querySelectorAll('input[name="price"]');
    priceCheckboxes.forEach(checkbox => {
        checkbox.addEventListener('change', filterProducts);
    });

    // sorting
    const sortDropdown = document.getElementById('sortDropdown');
    if (sortDropdown) {
        sortDropdown.addEventListener('change', sortProducts);
    }

    // add to cart buttons
    const addToCartButtons = document.querySelectorAll('.add-cart-btn, .add-to-cart-btn');
    addToCartButtons.forEach(button => {
        button.addEventListener('click', addToCart);
    });

    // pagination
    const pageButtons = document.querySelectorAll('.page-btn');
    pageButtons.forEach(button => {
        button.addEventListener('click', function() {
            if(!this.classList.contains('prev-btn') && !this.classList.contains('next-btn')) {
                pageButtons.forEach(btn => btn.classList.remove('active'));
                this.classList.add('active');
                window.scrollTo({ top: 0, behavior: 'smooth' });
            }
        });
    });
    
    // prev/next page buttons
    const prevBtn = document.querySelector('.prev-btn');
    const nextBtn = document.querySelector('.next-btn');
    
    if(prevBtn) {
        prevBtn.addEventListener('click', function() {
            const activePage = document.querySelector('.page-btn.active');
            const prevPage = activePage.previousElementSibling;
            if(prevPage && !prevPage.classList.contains('prev-btn')) {
                pageButtons.forEach(btn => btn.classList.remove('active'));
                prevPage.classList.add('active');
                window.scrollTo({top: 0, behavior: 'smooth'});
            }
        });
    }
    
    if(nextBtn) {
        nextBtn.addEventListener('click', function() {
            const activePage = document.querySelector('.page-btn.active');
            const nextPage = activePage.nextElementSibling;
            if(nextPage && !nextPage.classList.contains('next-btn')) {
                pageButtons.forEach(btn => btn.classList.remove('active'));
                nextPage.classList.add('active');
                window.scrollTo({top: 0, behavior: 'smooth'});
            }
        });
    }
});

// add product to cart
function addToCart(event) {
    const button = event.target;
    const productCard = button.closest('.product-card') || button.closest('.product-detail');
    
    let productName = 'Samurai King Resting';
    let productPrice = '10000.00';
    let productImage = 'assets/image/hero-image.png';
    let productCategory = 'Pets';

    if(productCard && productCard.classList.contains('product-card')) {
        const nameElement = productCard.querySelector('h3');
        const priceElement = productCard.querySelector('.price');
        const imageElement = productCard.querySelector('img');
        const categoryElement = productCard.querySelector('.category-tag');
        
        if(nameElement) productName = nameElement.textContent;
        if(priceElement) productPrice = priceElement.textContent.replace('$', '');
        if(imageElement) productImage = imageElement.src;
        if(categoryElement) productCategory = categoryElement.textContent;
    }

    const product = {
        id: Date.now(),
        name: productName,
        price: parseFloat(productPrice),
        image: productImage,
        category: productCategory
    };
    
    cart.push(product);
    saveCart();
    updateCartCount();
    
    // show feedback
    button.textContent = 'ADDED ✓';
    button.style.backgroundColor = '#4CAF50';
    
    setTimeout(function() {
        button.textContent = 'ADD TO CART';
        button.style.backgroundColor = '#000';
    }, 1000);
}

function renderCart() {
    const cartItemsContainer = document.getElementById('cartItems');
    
    if(cart.length === 0) {
        cartItemsContainer.innerHTML = '<div class="empty-cart">Your cart is empty</div>';
        return;
    }
    
    let cartHTML = '';
    for(let i = 0; i < cart.length; i++) {
        const item = cart[i];
        cartHTML += `
            <div class="cart-item">
                <img src="${item.image}" alt="${item.name}" class="cart-item-image">
                <div class="cart-item-info">
                    <h4>${item.name}</h4>
                    <p class="cart-item-price">$${item.price.toFixed(2)}</p>
                </div>
            </div>
        `;
    }
    
    cartItemsContainer.innerHTML = cartHTML;
}

function updateCartCount() {
    const cartCount = document.getElementById('cartCount');
    cartCount.textContent = cart.length;
}

function saveCart() {
    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartCount();
}

function loadCart() {
    const savedCart = localStorage.getItem('cart');
    if(savedCart) {
        cart = JSON.parse(savedCart);
        updateCartCount();
    }
}

// filter products
function filterProducts() {
    const selectedCategories = [];
    const selectedPrices = [];

    document.querySelectorAll('input[name="category"]:checked').forEach(checkbox => {
        selectedCategories.push(checkbox.value);
    });

    document.querySelectorAll('input[name="price"]:checked').forEach(checkbox => {
        selectedPrices.push(checkbox.value);
    });

    const productCards = document.querySelectorAll('.product-card');
    
    productCards.forEach(card => {
        let showCard = true;
        
        if(selectedCategories.length > 0) {
            const cardCategory = card.getAttribute('data-category');
            if(!selectedCategories.includes(cardCategory)) {
                showCard = false;
            }
        }
        
        if(selectedPrices.length > 0 && showCard) {
            const cardPrice = parseFloat(card.getAttribute('data-price'));
            let priceMatch = false;
            
            selectedPrices.forEach(priceRange => {
                if(priceRange === 'lower20' && cardPrice < 20) priceMatch = true;
                if(priceRange === '20-100' && cardPrice >= 20 && cardPrice <= 100) priceMatch = true;
                if(priceRange === '100-200' && cardPrice >= 100 && cardPrice <= 200) priceMatch = true;
                if(priceRange === 'more200' && cardPrice > 200) priceMatch = true;
            });
            
            if(!priceMatch) showCard = false;
        }
        
        if(showCard) {
            card.style.display = 'flex';
        } else {
            card.style.display = 'none';
        }
    });
}

// sort products
function sortProducts() {
    const sortValue = document.getElementById('sortDropdown').value;
    const productsGrid = document.querySelector('.products-grid');
    const productCards = Array.from(productsGrid.querySelectorAll('.product-card'));
    
    productCards.sort(function(a, b) {
        if(sortValue === 'price') {
            const priceA = parseFloat(a.getAttribute('data-price'));
            const priceB = parseFloat(b.getAttribute('data-price'));
            return priceA - priceB;
        } else if(sortValue === 'name') {
            const nameA = a.querySelector('h3').textContent;
            const nameB = b.querySelector('h3').textContent;
            return nameA.localeCompare(nameB);
        }
        return 0;
    });
    
    productsGrid.innerHTML = '';
    for(let i = 0; i < productCards.length; i++) {
        productsGrid.appendChild(productCards[i]);
    }
}
