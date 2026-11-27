const Auth = {
  isRegisterMode: false,

  init() {
    document.getElementById('auth-form').addEventListener('submit', (e) => this.handleSubmit(e));
  },

  toggleMode(e) {
    e.preventDefault();
    this.isRegisterMode = !this.isRegisterMode;
    document.getElementById('auth-title').innerText = this.isRegisterMode ? 'Create Account' : 'Sign In to TechVault';
    document.getElementById('auth-submit-btn').innerText = this.isRegisterMode ? 'Register' : 'Login';
    document.getElementById('auth-toggle-text').innerText = this.isRegisterMode ? 'Already have an account?' : "Don't have an account?";
    document.getElementById('auth-toggle-link').innerText = this.isRegisterMode ? 'Sign in' : 'Create one';
    document.getElementById('register-fields').classList.toggle('hidden', !this.isRegisterMode);
    document.getElementById('auth-error').innerText = '';
  },

  async handleSubmit(e) {
    e.preventDefault();
    const errorEl = document.getElementById('auth-error');
    errorEl.innerText = '';

    const username = document.getElementById('auth-username').value.trim();
    const password = document.getElementById('auth-password').value;

    try {
      let data;
      if (this.isRegisterMode) {
        const email = document.getElementById('auth-email').value.trim();
        const address = document.getElementById('auth-address').value.trim();
        data = await API.request('/auth/register', {
          method: 'POST',
          body: JSON.stringify({ username, password, email, address })
        });
      } else {
        data = await API.request('/auth/login', {
          method: 'POST',
          body: JSON.stringify({ username, password })
        });
      }

      localStorage.setItem('currentUser', JSON.stringify(data.user));
      App.onLoginSuccess(data.user);
    } catch (err) {
      errorEl.innerText = err.message;
    }
  },

  getCurrentUser() {
    const raw = localStorage.getItem('currentUser');
    return raw ? JSON.parse(raw) : null;
  },

  logout() {
    localStorage.removeItem('currentUser');
    Cart.items = [];
    App.showAuth();
  }
};
