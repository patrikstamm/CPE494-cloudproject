const API = {
  // Point this at your backend (e.g. 'http://localhost:5000/api/v1' or your Cloudflare tunnel URL)
  baseUrl: 'http://localhost:5000/api/v1', // In real testing we would use a Cloudflare tunnel URL here but for local testing, we can use localhost

  async request(endpoint, options = {}) {
    const res = await fetch(`${this.baseUrl}${endpoint}`, {
      headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
      ...options
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'API Request Failed');
    return data;
  }
};
