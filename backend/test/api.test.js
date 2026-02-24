// tests/api.test.js
// Integration tests for API endpoints based on provided documentation
// Assumes:
// - server.js exports the Express app (module export)
// - MongoDB test database or in-memory MongoDB is configured

import request from 'supertest';
import app from '../server.js';
import mongoose from 'mongoose';
import {reinitializeSearchEngine} from '../services/aiSearch.service.js';
import Product from "../models/product.js";

let clientToken;
let adminToken;
let categoryId;
let productId;
let orderId;

const testUser = {
  email: 'user@test.com',
  password: 'Password123',
  username: 'testuser'
};

const adminUser = {
  email: 'admin@test.com',
  password: 'AdminPass123',
  username: 'admin'
};

describe('Authentication', () => {
  it('should register a client user', async () => {
    const res = await request(app)
      .post('/auth/register')
      .send(testUser);

    expect(res.statusCode).toBe(201);
    expect(res.body.token).toBeDefined();
    clientToken = res.body.token;
    resClient = res.body.user;
  });

  it('should login a client user', async () => {
    const res = await request(app)
      .post('/auth/login')
      .send({ email: testUser.email, password: testUser.password });

    expect(res.statusCode).toBe(200);
    expect(res.body.token).toBeDefined();
  });
});

describe('Admin registration', () => {
  it('should register an admin (bootstrap)', async () => {
    const res = await request(app)
      .post('/auth/register')
      .send({ ...adminUser, role: 'ADMIN' });

    adminToken = res.body.token;
    expect(adminToken).toBeDefined();
  });
});

describe('Categories', () => {
  it('should get all categories', async () => {
    const res = await request(app).get('/categories');
    expect([200, 204]).toContain(res.statusCode);
  });
});

describe('Products', () => {
  it('should create a product', async () => {
    const res = await request(app)
      .post('/products')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        name: 'Laptop',
        description: 'Gaming laptop',
        price: 1200,
        weight: 2.5,
        category: categoryId
      });

    expect(res.statusCode).toBe(201);
    productId = res.body._id;
  });

  it('should get all products', async () => {
    const res = await request(app).get('/products');
    expect([200, 204]).toContain(res.statusCode);
  });

  it('should get product by id', async () => {
    const res = await request(app).get(`/products/id/${productId}`);
    expect(res.statusCode).toBe(200);
  });
});

describe('Orders', () => {
  it('should create an order', async () => {
    const res = await request(app)
      .post('/orders')
      .set('Authorization', `Bearer ${clientToken}`)
      .send({
        username: resClient.id,
        email: testUser.email,
        phone: '+19834888539',
        status: 'NEW',
        products: [{ product: productId, amount: 1 }]
      });

    expect(res.statusCode).toBe(201);
    orderId = res.body._id;
  });

  it('should get all orders', async () => {
    const res = await request(app)
      .get('/orders')
      .set('Authorization', `Bearer ${adminToken}`);

    expect([200, 204]).toContain(res.statusCode);
  });

  it('should update order status to APPROVED', async () => {
    const res = await request(app)
      .patch(`/orders/id/${orderId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: 'APPROVED' });

    expect(res.statusCode).toBe(200);
    expect(res.body.status).toBe('APPROVED');
  });
});

describe('Order Opinions', () => {
  it('should fail to add opinion before completion', async () => {
    const res = await request(app)
      .post(`/orders/${orderId}/opinions`)
      .set('Authorization', `Bearer ${clientToken}`)
      .send({ text: 'Nice', stars: 5 });

    expect(res.statusCode).toBe(400);
  });
});

describe('Gemini AI', () => {
  it('should generate product description', async () => {
    const res = await request(app)
      .post('/gemini/generate')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ id: productId });

    expect(res.statusCode).toBe(200);
    expect(res.body).toContain('<');
  }, 20000);
});

describe('AI Search / KNN', () => {


  
  beforeAll(async () => {    
    await Product.create([
      { name: 'Laptop Pro', description: 'Mocny laptop do gier', categories: "Elektronika", price: 5000, weight:1 },
      { name: 'Smartfon', description: 'Telefon z dobrym aparatem', categories: "Elektronika", price: 2000, weight:1 },
      { name: 'Myszka', description: 'Myszka bezprzewodowa gamingowa', categories: "Elektronika", price: 200, weight:1 }
    ]);

    await reinitializeSearchEngine();
  });

  it('should return a predicted category for a given search query', async () => {
    const res = await request(app)
      .get('/search')
      .query({ q: 'gaming%20laptop' });

    expect(res.statusCode).toBe(200);
    
    console.log(res.body)
    expect(res.body).toHaveProperty('query');
    expect(res.body).toHaveProperty('aiCategory');
    
    expect(res.body.aiCategory).toBeDefined();
    expect(typeof res.body.aiCategory).toBe('string');
  });

  it('should handle empty search queries gracefully', async () => {
    const res = await request(app)
      .get('/search')
      .query({ q: '' });

    expect([400, 200]).toContain(res.statusCode); 
  });
});

afterAll(async () => {
  // Clean up database and close connection
  await mongoose.connection.dropDatabase();
  await mongoose.connection.close();
});