let products = [];
let cart = JSON.parse(localStorage.getItem('cart')) || [];

// Funções existentes mantidas...
function mostrarSecao(secao) {
  document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
  document.getElementById(secao).classList.add('active');
  
  if (secao === 'produtos' && products.length === 0) {
    fetchProducts();
  }
}

async function fetchProducts() {
  const grid = document.getElementById('grid');
  grid.innerHTML = '<div class="loading">Carregando produtos...</div>';
  
  try {
    const response = await fetch("http://localhost:3000/produtos");
    
    if (!response.ok) {
      throw new Error(`Erro HTTP: ${response.status}`);
    }
    
    products = await response.json();
    console.log("Produtos recebidos:", products);
    
    const processedProducts = processProducts(products);
    loadProducts(processedProducts);
    updateCartCount();
  } catch (error) {
    console.error("Erro ao carregar produtos:", error);
    
    if (error.message.includes('Failed to fetch') || error.message.includes('CORS')) {
      grid.innerHTML = `
        <div class="error-message">
          <p>Não foi possível conectar ao servidor.</p>
          <p>Verifique se o servidor está rodando em http://localhost:3000</p>
          <button class="retry-button" onclick="fetchProducts()">Tentar Novamente</button>
        </div>
      `;
    } else {
      grid.innerHTML = `
        <div class="error-message">
          <p>Erro ao carregar os produtos. Por favor, tente novamente mais tarde.</p>
          <button class="retry-button" onclick="fetchProducts()">Tentar Novamente</button>
        </div>
      `;
    }
  }
}

function processProducts(products) {
  return products.map(product => {
    if (typeof product.price !== 'number') {
      product.price = parseFloat(product.price);
    }
    
    if (product.oldPrice && typeof product.oldPrice !== 'number') {
      product.oldPrice = parseFloat(product.oldPrice);
    }

    // Garantir que quantity seja tratado como número
    if (product.quantity !== null && product.quantity !== undefined) {
      product.quantity = parseFloat(product.quantity);
    }
    
    return product;
  });
}

function loadProducts(productsToLoad) {
  const grid = document.getElementById('grid');
  
  if (productsToLoad.length === 0) {
    grid.innerHTML = '<div class="error-message">Nenhum produto encontrado.</div>';
    return;
  }
  
  grid.innerHTML = '';
  
  productsToLoad.forEach(product => {
    const card = document.createElement('article');
    card.className = 'card';
    
    const price = typeof product.price === 'number' && !isNaN(product.price) 
      ? product.price.toFixed(2) 
      : 'Preço indisponível';
      
    let oldPriceHtml = '';
    if (product.oldPrice && typeof product.oldPrice === 'number' && !isNaN(product.oldPrice)) {
      oldPriceHtml = `<span class="old-price">R$ ${product.oldPrice.toFixed(2)}</span>`;
    }

    // Verificar disponibilidade
    const isAvailable = product.quantity === null || product.quantity === undefined || product.quantity > 0;
    const availableText = isAvailable ? 'Disponível' : 'Esgotado';
    const buttonText = isAvailable ? 'Adicionar ao Carrinho' : 'Esgotado';
    
    card.innerHTML = `
      <div class="card-content">
        <h3>${product.name} ${product.icon || ""}</h3>
        <p>${product.description}</p>
        <p class="price">
          R$ ${price}
          ${oldPriceHtml}
        </p>
        <span class="category">${getCategoryName(product.category)}</span>
        <p class="availability ${isAvailable ? 'available' : 'sold-out'}">${availableText}</p>
        <button class="add-to-cart" 
                onclick="addToCart(${product.id})" 
                ${!isAvailable ? 'disabled' : ''}>
          ${buttonText}
        </button>
      </div>
    `;
    
    grid.appendChild(card);
  });
}

function getCategoryName(category) {
  const categories = {
    'nordeste': 'Nordeste',
    'sudeste': 'Sudeste',
    'sul': 'Sul',
    'norte': 'Norte',
    'centro-oeste': 'Centro-Oeste'
  };
  
  return categories[category] || category;
}

// FUNÇÕES DO CARRINHO
function addToCart(productId) {
  const product = products.find(p => p.id === productId);
  
  if (!product) return;
  
  // Verificar se o produto já está no carrinho
  const existingItem = cart.find(item => item.id === productId);
  
  if (existingItem) {
    // Verificar se há estoque disponível
    if (product.quantity !== null && existingItem.quantity >= product.quantity) {
      alert('Quantidade máxima em estoque atingida para este produto!');
      return;
    }
    existingItem.quantity += 1;
  } else {
    cart.push({
      id: product.id,
      name: product.name,
      price: product.price,
      quantity: 1,
      icon: product.icon
    });
  }
  
  saveCart();
  updateCartCount();
  if (document.getElementById('cartSidebar').classList.contains('active')) {
    updateCartDisplay();
  }
  
  alert(`${product.name} adicionado ao carrinho!`);
}

function removeFromCart(productId) {
  cart = cart.filter(item => item.id !== productId);
  saveCart();
  updateCartCount();
  updateCartDisplay();
}

function updateQuantity(productId, change) {
  const item = cart.find(item => item.id === productId);
  const product = products.find(p => p.id === productId);
  
  if (item && product) {
    const newQuantity = item.quantity + change;
    
    if (newQuantity < 1) {
      removeFromCart(productId);
      return;
    }
    
    // Verificar estoque máximo
    if (product.quantity !== null && newQuantity > product.quantity) {
      alert(`Quantidade máxima disponível: ${product.quantity}`);
      return;
    }
    
    item.quantity = newQuantity;
    saveCart();
    updateCartCount();
    updateCartDisplay();
  }
}

function saveCart() {
  localStorage.setItem('cart', JSON.stringify(cart));
}

function updateCartCount() {
  const count = cart.reduce((total, item) => total + item.quantity, 0);
  document.getElementById('cartCount').textContent = count;
}

function toggleCart() {
  const sidebar = document.getElementById('cartSidebar');
  const overlay = document.getElementById('cartOverlay');
  
  sidebar.classList.toggle('active');
  overlay.classList.toggle('active');
  
  if (sidebar.classList.contains('active')) {
    updateCartDisplay();
  }
}

function updateCartDisplay() {
  const cartItems = document.getElementById('cartItems');
  const cartTotal = document.getElementById('cartTotal');
  
  if (cart.length === 0) {
    cartItems.innerHTML = '<p>Seu carrinho está vazio</p>';
    cartTotal.textContent = '0.00';
    return;
  }
  
  let total = 0;
  cartItems.innerHTML = '';
  
  cart.forEach(item => {
    const itemTotal = item.price * item.quantity;
    total += itemTotal;
    
    const itemElement = document.createElement('div');
    itemElement.className = 'cart-item';
    itemElement.innerHTML = `
      <div class="cart-item-info">
        <strong>${item.name} ${item.icon || ''}</strong>
        <p>R$ ${item.price.toFixed(2)} × ${item.quantity}</p>
        <p><strong>Subtotal: R$ ${itemTotal.toFixed(2)}</strong></p>
      </div>
      <div class="cart-item-controls">
        <button class="quantity-btn" onclick="updateQuantity(${item.id}, -1)">-</button>
        <span>${item.quantity}</span>
        <button class="quantity-btn" onclick="updateQuantity(${item.id}, 1)">+</button>
        <button onclick="removeFromCart(${item.id})">🗑️</button>
      </div>
    `;
    
    cartItems.appendChild(itemElement);
  });
  
  cartTotal.textContent = total.toFixed(2);
}

function finalizarCompra() {
  if (cart.length === 0) {
    alert('Seu carrinho está vazio!');
    return;
  }
  
  // Aqui você pode integrar com um gateway de pagamento
  // Por enquanto, vamos apenas simular uma compra
  const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  
  if (confirm(`Confirmar compra no valor de R$ ${total.toFixed(2)}?`)) {
    // Em uma aplicação real, você enviaria os dados para o servidor
    alert('Compra realizada com sucesso! Obrigado pela preferência!');
    
    // Limpar carrinho após compra
    cart = [];
    saveCart();
    updateCartCount();
    updateCartDisplay();
    toggleCart();
  }
}

// Inicializar
document.addEventListener('DOMContentLoaded', function() {
  fetchProducts();
  updateCartCount();
});