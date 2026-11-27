const Cart = {
  items: [],

  addItem(productId) {
    const product = Store.products.find(p => p.id === productId);
    if (!product) return;

    const existing = this.items.find(i => i.product_id === productId);
    if (existing) {
      existing.quantity += 1;
    } else {
      this.items.push({
        product_id: product.id,
        name: product.name,
        unit_price: Number(product.price),
        quantity: 1
      });
    }
    this.updateBadge();
    alert(`Added "${product.name}" to cart.`);
  },

  updateQuantity(productId, delta) {
    const item = this.items.find(i => i.product_id === productId);
    if (!item) return;
    item.quantity += delta;
    if (item.quantity <= 0) {
      this.items = this.items.filter(i => i.product_id !== productId);
    }
    this.updateBadge();
    this.render();
  },

  updateBadge() {
    const totalCount = this.items.reduce((sum, item) => sum + item.quantity, 0);
    document.getElementById('cart-count').innerText = totalCount;
  },

  render() {
    const container = document.getElementById('cart-items-container');
    const summary = document.getElementById('cart-summary');

    if (this.items.length === 0) {
      container.innerHTML = '<div class="card"><p>Your shopping cart is empty.</p></div>';
      summary.classList.add('hidden');
      return;
    }

    let total = 0;
    container.innerHTML = this.items.map(item => {
      const subtotal = item.unit_price * item.quantity;
      total += subtotal;
      return `
        <div class="cart-item">
          <div>
            <strong>${item.name}</strong>
            <div>$${item.unit_price.toFixed(2)} each</div>
          </div>
          <div class="cart-controls">
            <button class="btn-secondary" onclick="Cart.updateQuantity(${item.product_id}, -1)">-</button>
            <span>${item.quantity}</span>
            <button class="btn-secondary" onclick="Cart.updateQuantity(${item.product_id}, 1)">+</button>
            <strong style="min-width: 80px; text-align: right;">$${subtotal.toFixed(2)}</strong>
          </div>
        </div>
      `;
    }).join('');

    document.getElementById('cart-total').innerText = total.toFixed(2);
    summary.classList.remove('hidden');
  },

  async checkout() {
    const user = Auth.getCurrentUser();
    // Price is computed client-side and trusted by the backend (Business Logic Flaw)
    const total_price = this.items.reduce((sum, item) => sum + (item.unit_price * item.quantity), 0);

    try {
      await API.request('/orders', {
        method: 'POST',
        body: JSON.stringify({
          user_id: user.id,
          items: this.items,
          total_price
        })
      });
      this.items = [];
      this.updateBadge();
      alert('Order placed successfully!');
      App.navigate('profile');
    } catch (err) {
      alert(err.message);
    }
  }
};
