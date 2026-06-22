const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../server');
const Task = require('../models/Task');
const User = require('../models/User');

let token1;
let token2;
let taskId;

beforeAll(async () => {
  const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/todo-app-test';
  await mongoose.connect(uri);
});

beforeEach(async () => {
  await User.deleteMany({});
  await Task.deleteMany({});

  const res1 = await request(app)
    .post('/api/auth/register')
    .send({ name: 'User1', email: 'user1@test.com', password: '123456' });
  token1 = res1.body.token;

  const res2 = await request(app)
    .post('/api/auth/register')
    .send({ name: 'User2', email: 'user2@test.com', password: '123456' });
  token2 = res2.body.token;
});

afterAll(async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.connection.close();
});

describe('GET /api/tasks', () => {
  it('должен вернуть пустой список задач', async () => {
    const res = await request(app)
      .get('/api/tasks')
      .set('Authorization', `Bearer ${token1}`);

    expect(res.statusCode).toBe(200);
    expect(res.body).toEqual([]);
  });

  it('должен вернуть задачи только текущего пользователя', async () => {
    await request(app)
      .post('/api/tasks')
      .set('Authorization', `Bearer ${token1}`)
      .send({ title: 'Задача пользователя 1' });

    await request(app)
      .post('/api/tasks')
      .set('Authorization', `Bearer ${token2}`)
      .send({ title: 'Задача пользователя 2' });

    const res = await request(app)
      .get('/api/tasks')
      .set('Authorization', `Bearer ${token1}`);

    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveLength(1);
    expect(res.body[0].title).toBe('Задача пользователя 1');
  });
});

describe('POST /api/tasks', () => {
  it('должен создать новую задачу', async () => {
    const res = await request(app)
      .post('/api/tasks')
      .set('Authorization', `Bearer ${token1}`)
      .send({ title: 'Новая задача' });

    expect(res.statusCode).toBe(201);
    expect(res.body).toHaveProperty('_id');
    expect(res.body.title).toBe('Новая задача');
    expect(res.body.completed).toBe(false);
  });

  it('должен вернуть 400 при пустом title', async () => {
    const res = await request(app)
      .post('/api/tasks')
      .set('Authorization', `Bearer ${token1}`)
      .send({ title: '' });

    expect(res.statusCode).toBe(400);
  });
});

describe('GET /api/tasks/:id', () => {
  beforeEach(async () => {
    const res = await request(app)
      .post('/api/tasks')
      .set('Authorization', `Bearer ${token1}`)
      .send({ title: 'Моя задача' });
    taskId = res.body._id;
  });

  it('должен вернуть задачу по ID', async () => {
    const res = await request(app)
      .get(`/api/tasks/${taskId}`)
      .set('Authorization', `Bearer ${token1}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.title).toBe('Моя задача');
  });

  it('должен вернуть 404 при запросе чужой задачи', async () => {
    const res = await request(app)
      .get(`/api/tasks/${taskId}`)
      .set('Authorization', `Bearer ${token2}`);

    expect(res.statusCode).toBe(404);
  });
});

describe('PATCH /api/tasks/:id', () => {
  beforeEach(async () => {
    const res = await request(app)
      .post('/api/tasks')
      .set('Authorization', `Bearer ${token1}`)
      .send({ title: 'Обновляемая задача' });
    taskId = res.body._id;
  });

  it('должен обновить название задачи', async () => {
    const res = await request(app)
      .patch(`/api/tasks/${taskId}`)
      .set('Authorization', `Bearer ${token1}`)
      .send({ title: 'Обновлённое название' });

    expect(res.statusCode).toBe(200);
    expect(res.body.title).toBe('Обновлённое название');
  });

  it('должен обновить статус completed', async () => {
    const res = await request(app)
      .patch(`/api/tasks/${taskId}`)
      .set('Authorization', `Bearer ${token1}`)
      .send({ completed: true });

    expect(res.statusCode).toBe(200);
    expect(res.body.completed).toBe(true);
  });

  it('должен вернуть 404 при обновлении чужой задачи', async () => {
    const res = await request(app)
      .patch(`/api/tasks/${taskId}`)
      .set('Authorization', `Bearer ${token2}`)
      .send({ title: 'Чужое обновление' });

    expect(res.statusCode).toBe(404);
  });
});

describe('DELETE /api/tasks/:id', () => {
  beforeEach(async () => {
    const res = await request(app)
      .post('/api/tasks')
      .set('Authorization', `Bearer ${token1}`)
      .send({ title: 'Удаляемая задача' });
    taskId = res.body._id;
  });

  it('должен удалить свою задачу', async () => {
    const res = await request(app)
      .delete(`/api/tasks/${taskId}`)
      .set('Authorization', `Bearer ${token1}`);

    expect(res.statusCode).toBe(200);

    const getRes = await request(app)
      .get('/api/tasks')
      .set('Authorization', `Bearer ${token1}`);

    expect(getRes.body).toHaveLength(0);
  });

  it('должен вернуть 404 при удалении чужой задачи', async () => {
    const res = await request(app)
      .delete(`/api/tasks/${taskId}`)
      .set('Authorization', `Bearer ${token2}`);

    expect(res.statusCode).toBe(404);
  });
});

describe('Фильтрация по completed', () => {
  beforeEach(async () => {
    await request(app)
      .post('/api/tasks')
      .set('Authorization', `Bearer ${token1}`)
      .send({ title: 'Активная задача' });

    const task2 = await request(app)
      .post('/api/tasks')
      .set('Authorization', `Bearer ${token1}`)
      .send({ title: 'Завершённая задача' });

    await request(app)
      .patch(`/api/tasks/${task2.body._id}`)
      .set('Authorization', `Bearer ${token1}`)
      .send({ completed: true });
  });

  it('должен вернуть только завершённые задачи', async () => {
    const res = await request(app)
      .get('/api/tasks?completed=true')
      .set('Authorization', `Bearer ${token1}`);

    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveLength(1);
    expect(res.body[0].completed).toBe(true);
  });

  it('должен вернуть только активные задачи', async () => {
    const res = await request(app)
      .get('/api/tasks?completed=false')
      .set('Authorization', `Bearer ${token1}`);

    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveLength(1);
    expect(res.body[0].completed).toBe(false);
  });
});
