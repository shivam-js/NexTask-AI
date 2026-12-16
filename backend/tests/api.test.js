import { after, before, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test_secret_key_for_nextask_ai';

const { default: app } = await import('../src/app.js');

let mongoServer;
let userAToken;
let userBToken;
let createdTaskId;

describe('NexTask-AI Backend API Integration Tests', () => {
  before(async () => {
    mongoServer = await MongoMemoryServer.create();
    await mongoose.connect(mongoServer.getUri());
  });

  after(async () => {
    await mongoose.disconnect();
    if (mongoServer) await mongoServer.stop();
  });

  it('GET /api/health returns healthy status', async () => {
    const res = await request(app).get('/api/health');
    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.equal(res.body.status, 'healthy');
  });

  describe('Authentication & Authorization', () => {
    it('registers a new user and returns JWT', async () => {
      const res = await request(app).post('/api/auth/register').send({
        name: 'Shivam Prasad',
        email: 'shivam@example.com',
        password: 'Password123!',
      });
      assert.equal(res.status, 201);
      assert.equal(res.body.success, true);
      assert.ok(res.body.data.token);
      assert.equal(res.body.data.user.email, 'shivam@example.com');
      assert.equal(res.body.data.user.password, undefined);
      userAToken = res.body.data.token;
    });

    it('rejects duplicate email registration with 409', async () => {
      const res = await request(app).post('/api/auth/register').send({
        name: 'Duplicate',
        email: 'shivam@example.com',
        password: 'Password123!',
      });
      assert.equal(res.status, 409);
      assert.equal(res.body.success, false);
    });

    it('logs in existing user', async () => {
      const res = await request(app).post('/api/auth/login').send({
        email: 'shivam@example.com',
        password: 'Password123!',
      });
      assert.equal(res.status, 200);
      assert.ok(res.body.data.token);
    });

    it('rejects invalid login password with 401', async () => {
      const res = await request(app).post('/api/auth/login').send({
        email: 'shivam@example.com',
        password: 'WrongPassword',
      });
      assert.equal(res.status, 401);
    });

    it('protects /api/auth/me without token', async () => {
      const res = await request(app).get('/api/auth/me');
      assert.equal(res.status, 401);
    });

    it('returns authenticated profile on /api/auth/me', async () => {
      const res = await request(app)
        .get('/api/auth/me')
        .set('Authorization', `Bearer ${userAToken}`);
      assert.equal(res.status, 200);
      assert.equal(res.body.data.user.email, 'shivam@example.com');
    });
  });

  describe('Task CRUD, Filtering & Data Isolation', () => {
    it('creates a task with subtasks', async () => {
      const res = await request(app)
        .post('/api/tasks')
        .set('Authorization', `Bearer ${userAToken}`)
        .send({
          title: 'Build NexTask-AI REST API',
          description: 'Implement auth, tasks, and AI endpoints',
          priority: 'high',
          status: 'in_progress',
          category: 'Engineering',
          dueDate: new Date(Date.now() + 86400000).toISOString(),
          subtasks: [{ title: 'Create Mongoose schemas', completed: true }],
        });

      assert.equal(res.status, 201);
      assert.equal(res.body.data.task.title, 'Build NexTask-AI REST API');
      assert.equal(res.body.data.task.subtasks.length, 1);
      createdTaskId = res.body.data.task._id;
    });

    it('filters and searches tasks', async () => {
      const res = await request(app)
        .get('/api/tasks?priority=high&search=NexTask')
        .set('Authorization', `Bearer ${userAToken}`);
      assert.equal(res.status, 200);
      assert.equal(res.body.data.tasks.length, 1);
    });

    it('updates a task status to completed and sets completedAt', async () => {
      const res = await request(app)
        .patch(`/api/tasks/${createdTaskId}`)
        .set('Authorization', `Bearer ${userAToken}`)
        .send({ status: 'completed' });
      assert.equal(res.status, 200);
      assert.equal(res.body.data.task.status, 'completed');
      assert.ok(res.body.data.task.completedAt);
    });

    it('prevents another user from accessing or deleting user A tasks', async () => {
      const regB = await request(app).post('/api/auth/register').send({
        name: 'Other User',
        email: 'other@example.com',
        password: 'Password123!',
      });
      userBToken = regB.body.data.token;

      const getRes = await request(app)
        .get(`/api/tasks/${createdTaskId}`)
        .set('Authorization', `Bearer ${userBToken}`);
      assert.equal(getRes.status, 404);

      const delRes = await request(app)
        .delete(`/api/tasks/${createdTaskId}`)
        .set('Authorization', `Bearer ${userBToken}`);
      assert.equal(delRes.status, 404);
    });

    it('returns task statistics', async () => {
      const res = await request(app)
        .get('/api/tasks/stats')
        .set('Authorization', `Bearer ${userAToken}`);
      assert.equal(res.status, 200);
      assert.equal(res.body.data.total, 1);
      assert.equal(res.body.data.completionRate, 100);
    });

    it('deletes the task for owner', async () => {
      const res = await request(app)
        .delete(`/api/tasks/${createdTaskId}`)
        .set('Authorization', `Bearer ${userAToken}`);
      assert.equal(res.status, 200);
    });
  });

  describe('AI Integration Endpoints', () => {
    it('generates task description', async () => {
      const res = await request(app)
        .post('/api/ai/generate-description')
        .set('Authorization', `Bearer ${userAToken}`)
        .send({ title: 'Deploy Node.js backend to production', category: 'Engineering' });
      assert.equal(res.status, 200);
      assert.ok(res.body.data.description.length > 20);
      assert.ok(['gemini', 'mock'].includes(res.body.data.provider));
    });

    it('breaks down a task into actionable steps', async () => {
      const res = await request(app)
        .post('/api/ai/breakdown')
        .set('Authorization', `Bearer ${userAToken}`)
        .send({ title: 'Build React Task Dashboard', category: 'Engineering' });
      assert.equal(res.status, 200);
      assert.ok(Array.isArray(res.body.data.steps));
      assert.ok(res.body.data.steps.length >= 3);
    });

    it('returns AI productivity suggestions', async () => {
      const res = await request(app)
        .get('/api/ai/suggestions')
        .set('Authorization', `Bearer ${userAToken}`);
      assert.equal(res.status, 200);
      assert.ok(res.body.data.summary);
      assert.ok(Array.isArray(res.body.data.suggestions));
    });
  });

  describe('Account Deletion', () => {
    it('deletes user account and all associated tasks', async () => {
      // Create a task for user B first
      const taskRes = await request(app)
        .post('/api/tasks')
        .set('Authorization', `Bearer ${userBToken}`)
        .send({ title: 'Temporary task before account deletion' });
      assert.equal(taskRes.status, 201);

      const delRes = await request(app)
        .delete('/api/auth/me')
        .set('Authorization', `Bearer ${userBToken}`);
      assert.equal(delRes.status, 200);
      assert.equal(delRes.body.success, true);

      // Token should now be rejected since user no longer exists
      const meRes = await request(app)
        .get('/api/auth/me')
        .set('Authorization', `Bearer ${userBToken}`);
      assert.equal(meRes.status, 401);
    });
  });
});
