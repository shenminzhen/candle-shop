(function () {
  var CART_KEY = 'candleCart';

  function getCart() {
    try {
      var raw = localStorage.getItem(CART_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch (e) {
      return [];
    }
  }

  function saveCart(cart) {
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(cart));
    } catch (e) {
      // ignore
    }
    updateCartBadge();
  }

  function updateCartBadge() {
    var badge = document.getElementById('cart-count');
    if (!badge) return;
    var cart = getCart();
    var count = cart.reduce(function (sum, item) {
      return sum + (item.qty || 0);
    }, 0);
    if (count > 0) {
      badge.textContent = String(count);
      badge.classList.remove('is-empty');
    } else {
      badge.textContent = '0';
      badge.classList.add('is-empty');
    }
  }

  updateCartBadge();

  var toast = document.getElementById('cart-toast');
  var buttons = document.querySelectorAll('.btn-add');
  var hideTimeout = null;

  function showToast() {
    if (!toast) return;
    toast.setAttribute('aria-hidden', 'false');
    toast.classList.add('is-visible');

    if (hideTimeout) clearTimeout(hideTimeout);
    hideTimeout = setTimeout(function () {
      toast.classList.remove('is-visible');
      toast.setAttribute('aria-hidden', 'true');
      hideTimeout = null;
    }, 2500);
  }

  function addCardToCart(card) {
    if (!card) return;
    var id = card.getAttribute('data-id');
    var name = card.getAttribute('data-name') || (card.querySelector('h3') && card.querySelector('h3').textContent) || '';
    var price = parseInt(card.getAttribute('data-price'), 10) || 0;
    var imgEl = card.querySelector('.product-image');
    var image = '';
    if (imgEl) {
      var cs = getComputedStyle(imgEl);
      image = (cs.getPropertyValue('--img') || '').trim();
    }

    var cart = getCart();
    var existing = cart.find(function (item) { return item.id === id; });
    if (existing) {
      existing.qty += 1;
      if (!existing.image && image) {
        existing.image = image;
      }
    } else {
      cart.push({
        id: id,
        name: name,
        price: price,
        qty: 1,
        image: image
      });
    }

    saveCart(cart);
    showToast();
  }

  if (buttons.length) {
    buttons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var card = btn.closest('.product-card');
        addCardToCart(card);
      });
    });
  }

  // Quick View
  var quickview = document.getElementById('quickview');
  if (quickview) {
    var qvImage = document.getElementById('quickview-image');
    var qvTitle = document.getElementById('quickview-title');
    var qvNotes = document.getElementById('quickview-notes');
    var qvDesc = document.getElementById('quickview-desc');
    var qvPrice = document.getElementById('quickview-price');
    var qvAdd = document.getElementById('quickview-add');
    var qvClose = quickview.querySelector('.quickview-close');
    var currentCard = null;

    function openQuickview(card) {
      if (!card) return;
      currentCard = card;
      var name = card.getAttribute('data-name') || (card.querySelector('h3') && card.querySelector('h3').textContent) || '';
      var notes = card.getAttribute('data-notes') || '';
      var desc = card.getAttribute('data-desc') || (card.querySelector('.product-desc') && card.querySelector('.product-desc').textContent) || '';
      var priceText = card.querySelector('.product-price') ? card.querySelector('.product-price').textContent : '';
      var imgEl = card.querySelector('.product-image');
      var image = '';
      if (imgEl) {
        var cs = getComputedStyle(imgEl);
        image = (cs.getPropertyValue('--img') || '').trim();
      }

      qvTitle.textContent = name;
      qvNotes.textContent = notes;
      qvDesc.textContent = desc;
      qvPrice.textContent = priceText;
      if (image) {
        qvImage.style.setProperty('background-image', image);
      }

      quickview.classList.add('is-open');
      quickview.setAttribute('aria-hidden', 'false');
    }

    function closeQuickview() {
      quickview.classList.remove('is-open');
      quickview.setAttribute('aria-hidden', 'true');
      currentCard = null;
    }

    document.querySelectorAll('.product-image').forEach(function (img) {
      img.addEventListener('click', function () {
        var card = img.closest('.product-card');
        openQuickview(card);
      });
    });

    document.querySelectorAll('.product-info h3').forEach(function (title) {
      title.addEventListener('click', function () {
        var card = title.closest('.product-card');
        openQuickview(card);
      });
    });

    if (qvAdd) {
      qvAdd.addEventListener('click', function () {
        if (!currentCard) return;
        addCardToCart(currentCard);
      });
    }

    if (qvClose) {
      qvClose.addEventListener('click', closeQuickview);
    }

    quickview.addEventListener('click', function (e) {
      if (e.target === quickview) {
        closeQuickview();
      }
    });
  }
})();
