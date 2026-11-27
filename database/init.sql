CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    password VARCHAR(100) NOT NULL,
    email VARCHAR(100) NOT NULL,
    role VARCHAR(20) NOT NULL DEFAULT 'customer',
    address TEXT,
    secret_note TEXT
);

CREATE TABLE products (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    price NUMERIC(10, 2) NOT NULL,
    description TEXT,
    image_url TEXT
);

CREATE TABLE reviews (
    id SERIAL PRIMARY KEY,
    product_id INTEGER REFERENCES products(id) ON DELETE CASCADE,
    username VARCHAR(50) NOT NULL,
    comment TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE orders (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id),
    items JSONB NOT NULL,
    total_price NUMERIC(10, 2) NOT NULL,
    status VARCHAR(30) DEFAULT 'Confirmed',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO users (username, password, email, role, address, secret_note) VALUES
('admin', 'admin123', 'admin@shop.local', 'admin', 'HQ Server Room', 'FLAG{ADMIN_DATABASE_COMPROMISED_2026}'),
('alice', 'alice123', 'alice@shop.local', 'customer', '123 Sukhumvit Rd, Bangkok', 'Card: 4111-XXXX-XXXX-1111'),
('bob', 'bob123', 'bob@shop.local', 'customer', '456 Rama 2 Rd, Bangkok', 'Recovery PIN: 998877');

INSERT INTO products (name, price, description, image_url) VALUES
('RTX 4090 Gaming Laptop', 2499.00, 'Flagship workstation & gaming notebook with 32GB RAM', 'https://placehold.co/300x200?text=Gaming+Laptop'),
('Mechanical Keychron K2', 99.00, 'Wireless mechanical keyboard with brown tactile switches', 'https://placehold.co/300x200?text=Mechanical+Keyboard'),
('Logitech MX Master 3S', 119.00, 'Ergonomic wireless mouse for developers', 'https://placehold.co/300x200?text=Wireless+Mouse'),
('Dell UltraSharp 27 4K', 549.00, '27-inch IPS USB-C Hub Monitor', 'https://placehold.co/300x200?text=4K+Monitor');

INSERT INTO reviews (product_id, username, comment) VALUES
(1, 'alice', 'Super fast rendering and great build quality!'),
(2, 'bob', 'Typing feel is amazing, battery lasts forever.');
