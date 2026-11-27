const Admin = {
  init() {
    document.getElementById('admin-add-product-form').addEventListener('submit', (e) => this.addProduct(e));
  },

  async loadDashboard() {
    try {
      const [products, users, orders] = await Promise.all([
        API.request('/products'),
        API.request('/admin/users'),
        API.request('/admin/orders')
      ]);

      document.getElementById('admin-products-list').innerHTML = products.map(p => `
        <div class="list-row">
          <span>${p.name} ($${Number(p.price).toFixed(2)})</span>
          <button class="btn-danger" onclick="Admin.deleteProduct(${p.id})">Delete</button>
        </div>
      `).join('');

      document.getElementById('admin-users-list').innerHTML = `
        <table>
          <thead><tr><th>ID</th><th>Username</th><th>Email</th><th>Role</th><th>Secret Note</th></tr></thead>
          <tbody>
            ${users.map(u => `<tr><td>${u.id}</td><td>${u.username}</td><td>${u.email}</td><td>${u.role}</td><td>${u.secret_note || '-'}</td></tr>`).join('')}
          </tbody>
        </table>
      `;

      document.getElementById('admin-orders-list').innerHTML = orders.length === 0 ? '<p>No orders yet.</p>' : `
        <table>
          <thead><tr><th>Order ID</th><th>User ID</th><th>Total</th><th>Status</th><th>Date</th></tr></thead>
          <tbody>
            ${orders.map(o => `<tr><td>#${o.id}</td><td>${o.user_id}</td><td>$${Number(o.total_price).toFixed(2)}</td><td>${o.status}</td><td>${new Date(o.created_at).toLocaleString()}</td></tr>`).join('')}
          </tbody>
        </table>
      `;
    } catch (err) {
      alert(err.message);
    }
  },

  async addProduct(e) {
    e.preventDefault();
    const payload = {
      name: document.getElementById('prod-name').value,
      price: Number(document.getElementById('prod-price').value),
      description: document.getElementById('prod-desc').value,
      image_url: document.getElementById('prod-img').value
    };

    try {
      await API.request('/admin/products', {
        method: 'POST',
        body: JSON.stringify(payload)
      });
      e.target.reset();
      this.loadDashboard();
      Store.loadProducts();
    } catch (err) {
      alert(err.message);
    }
  },

  async deleteProduct(id) {
    if (!confirm('Delete this product?')) return;
    try {
      await API.request(`/admin/products/${id}`, { method: 'DELETE' });
      this.loadDashboard();
      Store.loadProducts();
    } catch (err) {
      alert(err.message);
    }
  }
};
