const Profile = {
  async load() {
    const currentUser = Auth.getCurrentUser();
    if (!currentUser) return;

    try {
      const userData = await API.request(`/users/${currentUser.id}`);
      document.getElementById('profile-details').innerHTML = `
        <p><strong>Username:</strong> ${userData.username}</p>
        <p><strong>Email:</strong> ${userData.email}</p>
        <p><strong>Role:</strong> ${userData.role}</p>
        <p><strong>Shipping Address:</strong> ${userData.address || 'N/A'}</p>
        <p><strong>Account Note:</strong> ${userData.secret_note || 'None'}</p>
      `;

      const orders = await API.request(`/orders/user/${currentUser.id}`);
      const list = document.getElementById('order-history-list');
      if (orders.length === 0) {
        list.innerHTML = '<p>No orders placed yet.</p>';
        return;
      }

      list.innerHTML = orders.map(o => `
        <div class="list-row" style="flex-direction: column; align-items: flex-start; gap: 5px;">
          <div><strong>Order #${o.id}</strong> &bull; Total: <strong>$${Number(o.total_price).toFixed(2)}</strong></div>
          <div style="font-size: 0.85rem; color: #6b7280;">Status: ${o.status} | Date: ${new Date(o.created_at).toLocaleString()}</div>
          <div style="font-size: 0.85rem;">Items: ${o.items.map(i => `${i.name} (x${i.quantity})`).join(', ')}</div>
        </div>
      `).join('');
    } catch (err) {
      alert(err.message);
    }
  }
};
