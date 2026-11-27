const App = {
  init() {
    Auth.init();
    Store.init();
    Admin.init();

    const user = Auth.getCurrentUser();
    if (user) {
      this.onLoginSuccess(user);
    } else {
      this.showAuth();
    }
  },

  showAuth() {
    document.getElementById('navbar').classList.add('hidden');
    this.hideAllViews();
    document.getElementById('view-auth').classList.remove('hidden');
  },

  onLoginSuccess(user) {
    document.getElementById('navbar').classList.remove('hidden');
    document.getElementById('nav-user-badge').innerText = `${user.username} (${user.role})`;
    // Admin button is only hidden client-side; backend has no role check
    document.getElementById('nav-admin-btn').classList.toggle('hidden', user.role !== 'admin');
    this.navigate('store');
  },

  hideAllViews() {
    document.querySelectorAll('.view').forEach(v => v.classList.add('hidden'));
  },

  navigate(viewName) {
    this.hideAllViews();
    document.getElementById(`view-${viewName}`).classList.remove('hidden');

    if (viewName === 'store') Store.loadProducts();
    if (viewName === 'cart') Cart.render();
    if (viewName === 'profile') Profile.load();
    if (viewName === 'admin') Admin.loadDashboard();
  }
};

window.addEventListener('DOMContentLoaded', () => App.init());
