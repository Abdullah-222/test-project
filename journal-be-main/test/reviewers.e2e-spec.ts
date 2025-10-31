import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import * as request from 'supertest';
import { AppModule } from '../src/app.module';

describe('Reviewers & Posts CRUD (e2e)', () => {
  let app: INestApplication;
  let http: any;
  let accessToken = '';
  let userId = '';
  let categoryId = '';
  let postId = '';

  const unique = () => Math.random().toString(36).slice(2, 8);

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(new ValidationPipe({ whitelist: false, transform: true }));
    await app.init();
    http = app.getHttpServer();
  });

  afterAll(async () => {
    await app.close();
  });

  it('registers a user', async () => {
    const email = `admin_${unique()}@example.com`;
    const res = await request(http)
      .post('/auth/register')
      .send({
        email,
        username: `admin_${unique()}`,
        password: 'StrongPass123!',
        fullName: 'Admin Test',
      })
      .expect(201);

    expect(res.body).toHaveProperty('accessToken');
    expect(res.body).toHaveProperty('user');
    accessToken = res.body.accessToken;
    userId = res.body.user.id;
  });

  it('promotes the user to admin (role update)', async () => {
    await request(http)
      .put(`/users/${userId}`)
      .set('Authorization', `Bearer ${accessToken}`)
      .send({ role: 'admin' })
      .expect(200);
  });

  it('creates a category', async () => {
    const res = await request(http)
      .post('/categories')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({ name: `Category ${unique()}` })
      .expect(201);
    categoryId = res.body.id;
  });

  it('creates a post with reviewers (one local, one foreign)', async () => {
    const title = `Test Post ${unique()}`;
    const res = await request(http)
      .post('/posts')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({
        title,
        slug: `test-post-${unique()}`,
        excerpt: 'Short excerpt',
        abstract: 'Abstract text',
        categoryId,
        files: [],
        contributors: [
          { fullName: 'Lead Author', email: 'lead@example.com', affiliation: 'Uni', role: 'Lead Author' },
        ],
        reviewers: [
          { fullName: 'Local Reviewer', email: `local_${unique()}@mail.com`, affiliation: 'Local Uni', country: 'PK', isLocal: true },
          { fullName: 'Foreign Reviewer', email: `foreign_${unique()}@mail.com`, affiliation: 'Foreign Uni', country: 'US', isLocal: false },
        ],
      })
      .expect(201);

    expect(res.body).toHaveProperty('id');
    postId = res.body.id;
  });

  it('reads the post details (including reviewers)', async () => {
    const res = await request(http)
      .get(`/posts/details/${postId}`)
      .expect(200);
    expect(Array.isArray(res.body.reviewers)).toBe(true);
    expect(res.body.reviewers.length).toBe(2);
    const locals = res.body.reviewers.filter((r: any) => r.isLocal === true).length;
    const foreigns = res.body.reviewers.filter((r: any) => r.isLocal === false).length;
    expect(locals).toBe(1);
    expect(foreigns).toBe(1);
  });

  it('updates reviewers and metadata', async () => {
    const res = await request(http)
      .put(`/posts/update/${postId}`)
      .set('Authorization', `Bearer ${accessToken}`)
      .send({
        title: 'Updated Title',
        reviewers: [
          { fullName: 'Local Rev 2', email: `local2_${unique()}@mail.com`, affiliation: 'Local Uni', country: 'PK', isLocal: true },
          { fullName: 'Foreign Rev 2', email: `foreign2_${unique()}@mail.com`, affiliation: 'Foreign Uni', country: 'GB', isLocal: false },
        ],
      })
      .expect(200);
    expect(res.body.title).toBe('Updated Title');
  });

  it('approves the post', async () => {
    await request(http)
      .put(`/posts/${postId}/approve`)
      .set('Authorization', `Bearer ${accessToken}`)
      .send({ approvedByAdmin: true })
      .expect(200);
  });

  it('archives and then unarchives the post', async () => {
    await request(http)
      .put(`/posts/${postId}/archive`)
      .set('Authorization', `Bearer ${accessToken}`)
      .send({ archive: true })
      .expect(200);

    await request(http)
      .put(`/posts/${postId}/archive`)
      .set('Authorization', `Bearer ${accessToken}`)
      .send({ archive: false })
      .expect(200);
  });

  it('deletes the post', async () => {
    await request(http)
      .delete(`/posts/delete/${postId}`)
      .set('Authorization', `Bearer ${accessToken}`)
      .expect(200);
  });
});



