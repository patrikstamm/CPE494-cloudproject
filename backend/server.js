const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const openApiSpec = require('./openapi');

const authRoutes = require('./routes/auth');
const productRoutes = require('./routes/products');
const orderRoutes = require('./routes/orders');
const userRoutes = require('./routes/users');
const adminRoutes = require('./routes/admin');

const app = express();
app.use(cors());
app.use(express.json());

const openApiPath = path.join(__dirname, 'openapi.json');
fs.writeFileSync(openApiPath, JSON.stringify(openApiSpec, null, 2));

app.get('/openapi.json', (req, res) => {
  res.sendFile(openApiPath);
});

app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/products', productRoutes);
app.use('/api/v1/orders', orderRoutes);
app.use('/api/v1/users', userRoutes);
app.use('/api/v1/admin', adminRoutes);

app.listen(5000, '0.0.0.0', () => {
  console.log('Modular E-Commerce Backend running on port 5000');
});
