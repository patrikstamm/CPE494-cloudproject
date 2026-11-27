const Store = {
  products: [],
  currentProductId: null,

  init() {
    document.getElementById('review-form').addEventListener('submit', (e) => this.submitReview(e));
  },

  async loadProducts(query = '') {
    try {
      const endpoint = query ? `/products?q=${encodeURIComponent(query)}` : '/products';
      this.products = await API.request(endpoint);
      this.renderGrid();
    } catch (err) {
      document.getElementById('product-grid').innerHTML = `<p class="error-msg">${err.message}</p>`;
    }
  },

  searchProducts() {
    const q = document.getElementById('search-input').value;
    this.loadProducts(q);
  },

  resetSearch() {
    document.getElementById('search-input').value = '';
    this.loadProducts();
  },

  renderGrid() {
    const grid = document.getElementById('product-grid');
    if (this.products.length === 0) {
      grid.innerHTML = '<p>No products found.</p>';
      return;
    }

    grid.innerHTML = this.products.map(p => `
      <div class="product-card">
        <img src="${p.image_url}" alt="${p.name}">
        <div class="product-info">
          <div>
            <div class="product-title">${p.name}</div>
            <div class="product-price">$${Number(p.price).toFixed(2)}</div>
          </div>
          <div class="product-actions">
            <button class="btn-secondary" onclick="Store.viewDetail(${p.id})">Details</button>
            <button class="btn-primary" onclick="Cart.addItem(${p.id})">Add to Cart</button>
          </div>
        </div>
      </div>
    `).join('');
  },

  async viewDetail(productId) {
    this.currentProductId = productId;
    App.navigate('detail');
    try {
      const data = await API.request(`/products/${productId}`);
      const p = data.product;
      document.getElementById('product-detail-card').innerHTML = `
        <img src="${p.image_url}" alt="${p.name}">
        <div class="detail-content">
          <h2>${p.name}</h2>
          <p class="product-price" style="font-size: 1.5rem; margin: 10px 0;">$${Number(p.price).toFixed(2)}</p>
          <p style="margin-bottom: 20px;">${p.description}</p>
          <button class="btn-primary" onclick="Cart.addItem(${p.id})">Add to Cart</button>
        </div>
      `;
      this.renderReviews(data.reviews);
    } catch (err) {
      alert(err.message);
    }
  },

  renderReviews(reviews) {
    const list = document.getElementById('reviews-list');
    if (reviews.length === 0) {
      list.innerHTML = '<p>No reviews yet. Be the first to review!</p>';
      return;
    }
    // Stored XSS sink: review content is inserted with innerHTML without escaping
    list.innerHTML = reviews.map(r => `
      <div class="review-item">
        <div class="review-meta"><strong>${r.username}</strong> &bull; ${new Date(r.created_at).toLocaleString()}</div>
        <div>${r.comment}</div>
      </div>
    `).join('');
  },

  async submitReview(e) {
    e.preventDefault();
    const user = Auth.getCurrentUser();
    const comment = document.getElementById('review-comment').value;
    try {
      await API.request(`/products/${this.currentProductId}/reviews`, {
        method: 'POST',
        body: JSON.stringify({ username: user.username, comment })
      });
      document.getElementById('review-comment').value = '';
      this.viewDetail(this.currentProductId);
    } catch (err) {
      alert(err.message);
    }
  }
};
