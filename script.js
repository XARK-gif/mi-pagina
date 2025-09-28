document.addEventListener('DOMContentLoaded', () => {
  // Referencias a elementos DOM
  const navLinks = document.querySelectorAll('nav a');
  const products = document.querySelectorAll('.product');
  const searchInput = document.getElementById('searchInput');
  const categoryFilter = document.getElementById('categoryFilter');
  const priceFilter = document.getElementById('priceFilter');
  const cartList = document.getElementById('cartList');
  const buyBtn = document.getElementById('buyBtn');
  const cart = document.querySelector('.cart');

  // Estructura para guardar productos en el carrito
  const cartItems = {}; // { "NombreProducto": { price: "$10", quantity: 2, element: <li> } }

  // -------------------------------
  // Función para filtrar productos
  // -------------------------------
  function filterProducts() {
    const activeCategory = document.querySelector('nav a.active')?.dataset.category;
    const searchText = searchInput.value.toLowerCase();
    const selectedSubcategory = categoryFilter.value;
    const selectedPriceOrder = priceFilter.value;

    let filtered = Array.from(products).filter(product => {
      if (activeCategory && product.dataset.category !== activeCategory) return false;
      if (!product.querySelector('h3').textContent.toLowerCase().includes(searchText)) return false;
      if (selectedSubcategory && product.dataset.subcategory !== selectedSubcategory) return false;
      return true;
    });

    if (selectedPriceOrder) {
      filtered.sort((a, b) => {
        const priceA = Number(a.querySelector('p').textContent.replace('$', ''));
        const priceB = Number(b.querySelector('p').textContent.replace('$', ''));
        return selectedPriceOrder === 'bajo' ? priceA - priceB : priceB - priceA;
      });
    }

    const productsContainer = document.getElementById('products');
    filtered.forEach(product => productsContainer.appendChild(product));

    products.forEach(prod => prod.style.display = 'none');
    filtered.forEach(prod => prod.style.display = 'block');
  }

  // -------------------------------
  // Carrito: ocultar y mostrar
  // -------------------------------
  function hideCart() {
    if (cart) {
      cart.classList.add('hidden');
      console.log('Carrito ocultado automáticamente.');
    }
  }

  function showCart() {
    if (cart) {
      cart.classList.remove('hidden');
      console.log('Carrito mostrado manualmente.');
      resetHideTimer(); // Reinicia el temporizador cada vez que se muestra
    }
  }

  // -------------------------------
  // Temporizador de ocultación
  // -------------------------------
  let hideTimer = setTimeout(hideCart, 15000);

  function resetHideTimer() {
    clearTimeout(hideTimer);
    hideTimer = setTimeout(hideCart, 15000);
  }

  // Click sobre la muesca para mostrar carrito
  cart.addEventListener('click', () => {
    if (cart.classList.contains('hidden')) {
      showCart();
    }
  });

  // -------------------------------
  // Navegación por categoría
  // -------------------------------
  navLinks.forEach(link => {
    link.addEventListener('click', e => {
      e.preventDefault();
      navLinks.forEach(l => {
        l.classList.remove('active');
        l.removeAttribute('aria-current');
      });
      link.classList.add('active');
      link.setAttribute('aria-current', 'page');
      filterProducts();
    });
  });

  // -------------------------------
  // Filtros dinámicos
  // -------------------------------
  searchInput.addEventListener('input', filterProducts);
  categoryFilter.addEventListener('change', filterProducts);
  priceFilter.addEventListener('change', filterProducts);

  // -------------------------------
  // Añadir producto al carrito
  // -------------------------------
  function addToCart(name, price) {
    if (cartItems[name]) {
      // Si ya existe, aumentar la cantidad y actualizar el texto
      cartItems[name].quantity++;
      cartItems[name].element.querySelector('.item-text').textContent = `${name} - ${price} x${cartItems[name].quantity}`;
    } else {
      // Crear nuevo elemento <li>
      const li = document.createElement('li');
      li.innerHTML = `
        <span class="item-text">${name} - ${price} x1</span>
        <button type="button" aria-label="Eliminar ${name} del carrito">−</button>
      `;

      // Botón para eliminar uno del carrito
      li.querySelector('button').addEventListener('click', () => {
        cartItems[name].quantity--;
        if (cartItems[name].quantity === 0) {
          li.remove();
          delete cartItems[name];
        } else {
          li.querySelector('.item-text').textContent = `${name} - ${price} x${cartItems[name].quantity}`;
        }
      });

      // Guardar en estructura y agregar al DOM
      cartItems[name] = {
        price: price,
        quantity: 1,
        element: li
      };
      cartList.appendChild(li);
    }
  }

  // Delegación para botones "Añadir al carrito"
  document.getElementById('products').addEventListener('click', e => {
    if (e.target.tagName === 'BUTTON') {
      const product = e.target.closest('.product');
      if (!product) return;
      const name = product.querySelector('h3').textContent;
      const price = product.querySelector('p').textContent;
      addToCart(name, price);
    }
  });

  // -------------------------------
  // Evento "Comprar"
  // -------------------------------
  buyBtn.addEventListener('click', () => {
    if (cartList.children.length > 0) {
      alert('¡Gracias por su compra!');
      cartList.innerHTML = '';
      // Vaciar estructura interna
      for (const key in cartItems) {
        delete cartItems[key];
      }
    } else {
      alert('Tu carrito está vacío.');
    }
  });

  // Inicializa filtrado
  filterProducts();
});
