const request = require('supertest');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const app = require('../app');
const User = require('../models/User');
const Company = require('../models/Company');
const Job = require('../models/Job');
const CandidateProfile = require('../models/CandidateProfile');

let mongoServer;

beforeAll(async () => {
  // Start in-memory MongoDB server
  mongoServer = await MongoMemoryServer.create();
  const mongoUri = mongoServer.getUri();
  
  // Override MONGO_URI env
  process.env.MONGO_URI = mongoUri;
  process.env.JWT_SECRET = 'test_secret_for_jest_specifications_1234';
  
  // Connect Mongoose to the memory database
  await mongoose.connect(mongoUri);
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
});

beforeEach(async () => {
  // Clean database before each test
  const collections = mongoose.connection.collections;
  for (const key in collections) {
    await collections[key].deleteMany();
  }
});

describe('Job Board REST API Workflows', () => {
  describe('Authentication Endpoints', () => {
    it('should register a new candidate and return profile details', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send({
          name: 'Jane Doe',
          email: 'jane@example.com',
          password: 'password123',
          role: 'candidate',
        });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.token).toBeDefined();
      expect(res.body.user.name).toBe('Jane Doe');
      expect(res.body.user.role).toBe('candidate');

      // Verify profile is created
      const profile = await CandidateProfile.findOne({ user: res.body.user.id });
      expect(profile).toBeDefined();
    });

    it('should validate inputs during registration', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send({
          name: '',
          email: 'invalid-email',
          password: '123',
        });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });

    it('should authenticate user and return JWT token', async () => {
      // Register
      const user = await User.create({
        name: 'John Test',
        email: 'john@test.com',
        password: 'password123',
        role: 'candidate',
      });

      // Login
      const res = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'john@test.com',
          password: 'password123',
        });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.token).toBeDefined();
    });
  });

  describe('Jobs and Filtering Endpoints', () => {
    it('should list only active jobs and filter by keyword', async () => {
      // Setup mock data
      const employer = await User.create({
        name: 'Employer',
        email: 'employer@test.com',
        password: 'password123',
        role: 'employer',
      });

      const company = await Company.create({
        name: 'Jest Tech Inc',
        employer: employer._id,
        description: 'Test description',
        location: 'Chicago, IL',
      });

      const activeJob = await Job.create({
        title: 'Full Stack Engineer Jest',
        company: company._id,
        employer: employer._id,
        salary: '100k',
        experience: 2,
        skillsRequired: ['React', 'Node.js'],
        employmentType: 'full-time',
        workSetting: 'remote',
        description: 'Writing integrations tests with Jest',
        deadline: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000),
        status: 'active',
      });

      const closedJob = await Job.create({
        title: 'Python Engineer Jest',
        company: company._id,
        employer: employer._id,
        salary: '100k',
        experience: 3,
        skillsRequired: ['Python'],
        employmentType: 'full-time',
        workSetting: 'remote',
        description: 'Writing backend endpoints',
        deadline: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000),
        status: 'closed',
      });

      // Fetch all active jobs
      const res = await request(app).get('/api/jobs');
      expect(res.status).toBe(200);
      expect(res.body.count).toBe(1);
      expect(res.body.data[0].title).toBe('Full Stack Engineer Jest');

      // Filter by keyword
      const keywordRes = await request(app).get('/api/jobs?keyword=jest');
      expect(keywordRes.body.count).toBe(1);
    });
  });
});
