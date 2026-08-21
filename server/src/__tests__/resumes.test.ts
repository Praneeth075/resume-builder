import request from 'supertest';
import app from '../index';
import prisma from '../utils/prisma';
import { signToken } from '../utils/jwt';

jest.mock('../utils/prisma', () => ({
  resume: {
    create: jest.fn(),
    findMany: jest.fn(),
    findUnique: jest.fn(),
    update: jest.fn(),
    aggregate: jest.fn(),
  },
  resumeVersion: {
    findFirst: jest.fn(),
    findMany: jest.fn(),
    create: jest.fn(),
    findUnique: jest.fn(),
  },
  resumeContent: {
    upsert: jest.fn(),
  },
}));

const mockPrisma = prisma as jest.Mocked<typeof prisma>;
const validToken = signToken({ id: 'user-123', email: 'test@example.com' });

describe('Resume CRUD', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('POST /api/resumes', () => {
    it('should create a resume', async () => {
      (mockPrisma.resume.create as jest.Mock).mockResolvedValue({
        id: 'resume-123',
        userId: 'user-123',
        title: 'My Resume',
        template: 'classic-ats',
        content: null,
      });

      const res = await request(app)
        .post('/api/resumes')
        .set('Authorization', `Bearer ${validToken}`)
        .send({ title: 'My Resume' });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
    });

    it('should reject without authentication', async () => {
      const res = await request(app).post('/api/resumes').send({ title: 'My Resume' });
      expect(res.status).toBe(401);
    });

    it('should reject missing title', async () => {
      const res = await request(app)
        .post('/api/resumes')
        .set('Authorization', `Bearer ${validToken}`)
        .send({});
      expect(res.status).toBe(400);
    });
  });

  describe('GET /api/resumes', () => {
    it('should return resumes list', async () => {
      (mockPrisma.resume.findMany as jest.Mock).mockResolvedValue([]);
      (mockPrisma.resume.aggregate as jest.Mock).mockResolvedValue({
        _count: { id: 0 },
        _avg: { lastAtsScore: null },
        _max: { lastAtsScore: null },
      });

      const res = await request(app)
        .get('/api/resumes')
        .set('Authorization', `Bearer ${validToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(Array.isArray(res.body.data)).toBe(true);
    });
  });

  describe('DELETE /api/resumes/:id', () => {
    it('should prevent deleting another user resume', async () => {
      (mockPrisma.resume.findUnique as jest.Mock).mockResolvedValue({
        id: 'resume-123',
        userId: 'different-user',
      });

      const res = await request(app)
        .delete('/api/resumes/resume-123')
        .set('Authorization', `Bearer ${validToken}`);

      expect(res.status).toBe(403);
    });
  });
});
