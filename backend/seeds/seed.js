const mongoose = require('mongoose');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');

// Load env variables
dotenv.config();

const User = require('../models/User');
const Company = require('../models/Company');
const Job = require('../models/Job');
const CandidateProfile = require('../models/CandidateProfile');
const Application = require('../models/Application');
const SavedJob = require('../models/SavedJob');
const Notification = require('../models/Notification');

const seedData = async () => {
  try {
    const mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/job-board-platform';
    const allowDatabaseReset = process.env.CONFIRM_CLEAR_DATABASE === 'true';

    if (!allowDatabaseReset) {
      console.error(
        'Seeding stopped: this script deletes all existing data. Set CONFIRM_CLEAR_DATABASE=true to run it intentionally.'
      );
      process.exit(1);
    }

    if (process.env.NODE_ENV === 'production') {
      console.error('Seeding stopped: database reset is blocked when NODE_ENV=production.');
      process.exit(1);
    }

    console.log('Connecting to database for seeding...');
    await mongoose.connect(mongoUri);
    console.log('Database connected.');

    // Clear existing data
    console.log('Cleaning collections...');
    await User.deleteMany();
    await Company.deleteMany();
    await Job.deleteMany();
    await CandidateProfile.deleteMany();
    await Application.deleteMany();
    await SavedJob.deleteMany();
    await Notification.deleteMany();
    console.log('Collections cleared.');

    // 1. Create Users
    console.log('Creating Seed Users...');
    
    // Hash password helper
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash('password123', salt);

    // Candidates
    const cand1 = await User.create({
      name: 'John Doe',
      email: 'john@example.com',
      password: 'password123', // hooks will trigger pre-save hashing
      role: 'candidate',
      isVerified: true,
    });

    const cand2 = await User.create({
      name: 'Sarah Connor',
      email: 'sarah@example.com',
      password: 'password123',
      role: 'candidate',
      isVerified: true,
    });

    // Employers
    const emp1 = await User.create({
      name: 'Alice Smith',
      email: 'alice@techcorp.com',
      password: 'password123',
      role: 'employer',
      isVerified: true,
    });

    const emp2 = await User.create({
      name: 'Bob Johnson',
      email: 'bob@designstudio.com',
      password: 'password123',
      role: 'employer',
      isVerified: true,
    });

    // Admin
    const admin = await User.create({
      name: 'System Admin',
      email: 'admin@jobboard.com',
      password: 'password123',
      role: 'admin',
      isVerified: true,
    });

    console.log('Users created.');

    // 2. Create Candidate Profiles
    console.log('Creating Candidate Profiles...');
    const profile1 = await CandidateProfile.create({
      user: cand1._id,
      photo: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80',
      resume: '/uploads/sample_resume.pdf',
      resumeName: 'John_Doe_CV.pdf',
      skills: ['React', 'Node.js', 'Express', 'MongoDB', 'JavaScript', 'Tailwind CSS'],
      education: [
        {
          school: 'State University of Technology',
          degree: 'Bachelor of Science',
          fieldOfStudy: 'Computer Science',
          from: new Date('2020-09-01'),
          to: new Date('2024-06-01'),
          current: false,
          description: 'Graduated with honors. Specialized in Web Technologies.',
        },
      ],
      experience: [
        {
          company: 'WebDev Solutions Inc',
          title: 'Frontend Intern',
          location: 'San Francisco, CA',
          from: new Date('2023-06-01'),
          to: new Date('2023-12-01'),
          current: false,
          description: 'Built React modules, integrated endpoints via Axios, optimized CSS layout.',
        },
      ],
      socials: {
        github: 'https://github.com',
        linkedin: 'https://linkedin.com',
        portfolio: 'https://john-doe.dev',
      },
    });

    const profile2 = await CandidateProfile.create({
      user: cand2._id,
      photo: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&q=80',
      resume: '/uploads/sample_resume.pdf',
      resumeName: 'Sarah_Connor_Resume.pdf',
      skills: ['Python', 'Django', 'PostgreSQL', 'Docker', 'AWS', 'JavaScript'],
      education: [
        {
          school: 'Cyberdyne Systems Academy',
          degree: 'Master of Science',
          fieldOfStudy: 'Software Engineering',
          from: new Date('2018-09-01'),
          to: new Date('2020-05-01'),
          current: false,
          description: 'Focus on distributed backends.',
        },
      ],
      experience: [
        {
          company: 'Resistant Code Ltd',
          title: 'Backend Developer',
          location: 'Los Angeles, CA',
          from: new Date('2021-01-01'),
          current: true,
          description: 'Managing REST APIs with Python/Django, deployment to AWS ECS.',
        },
      ],
      socials: {
        github: 'https://github.com',
        linkedin: 'https://linkedin.com',
        twitter: 'https://twitter.com',
      },
    });

    console.log('Candidate Profiles created.');

    // 3. Create Companies
    console.log('Creating Companies...');
    const comp1 = await Company.create({
      name: 'TechCorp Solutions',
      employer: emp1._id,
      logo: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=120&q=80',
      description: 'Leading global enterprise cloud and SaaS solutions vendor.',
      website: 'https://techcorp.example.com',
      location: 'San Francisco, CA',
      isVerified: true,
    });

    const comp2 = await Company.create({
      name: 'Studio Design & Code',
      employer: emp2._id,
      logo: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=120&q=80',
      description: 'Creative design studio designing modern identities and high-performing apps.',
      website: 'https://studiodesign.example.com',
      location: 'New York, NY',
      isVerified: false, // Let admin verify this
    });

    console.log('Companies created.');

    // 4. Create Jobs
    console.log('Creating Jobs...');
    
    // TechCorp Jobs
    const job1 = await Job.create({
      title: 'Full Stack Node/React Developer',
      company: comp1._id,
      employer: emp1._id,
      salary: '$80,000 - $110,000',
      experience: 2,
      skillsRequired: ['React', 'Node.js', 'Express', 'MongoDB', 'JavaScript'],
      employmentType: 'full-time',
      workSetting: 'remote',
      description: 'We are looking for a capable Full Stack Developer to build out new workflows on our core product dashboard.',
      responsibilities: [
        'Collaborate with UI designers to deploy responsive screens.',
        'Implement scalable API routes and middleware checks in Node/Express.',
        'Maintain database cleanliness in MongoDB Atlas.'
      ],
      benefits: ['Health, Dental, and Vision insurance', 'Unlimited PTO', 'Home Office Allowance'],
      deadline: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days from now
      status: 'active',
    });

    const job2 = await Job.create({
      title: 'QA Engineer',
      company: comp1._id,
      employer: emp1._id,
      salary: '$60,000 - $75,000',
      experience: 1,
      skillsRequired: ['Jest', 'Supertest', 'JavaScript', 'Selenium'],
      employmentType: 'full-time',
      workSetting: 'hybrid',
      description: 'Join our QA team writing automated backend integration tests and web driver scripts.',
      responsibilities: [
        'Write and verify comprehensive end-to-end API test suites.',
        'Document bugs and coordinate with development teams for hotfixes.'
      ],
      benefits: ['401k matching', 'Transit stipend', 'Wellness benefits'],
      deadline: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000),
      status: 'active',
    });

    // Studio Design Jobs
    const job3 = await Job.create({
      title: 'Senior Python Developer',
      company: comp2._id,
      employer: emp2._id,
      salary: '$120,000 - $140,000',
      experience: 5,
      skillsRequired: ['Python', 'Django', 'PostgreSQL', 'Docker'],
      employmentType: 'full-time',
      workSetting: 'onsite',
      description: 'Help direct our custom web design studio’s backend platform architectures.',
      responsibilities: [
        'Lead architectural decisions and design schema patterns.',
        'Mentor junior engineers and run code quality reviews.'
      ],
      benefits: ['Premium health cover', 'Annual learning stipend', 'Free lunches'],
      deadline: new Date(Date.now() + 20 * 24 * 60 * 60 * 1000),
      status: 'active',
    });

    const job4 = await Job.create({
      title: 'React Native Developer',
      company: comp2._id,
      employer: emp2._id,
      salary: '$70,000 - $90,000',
      experience: 3,
      skillsRequired: ['React Native', 'JavaScript', 'Tailwind CSS'],
      employmentType: 'contract',
      workSetting: 'remote',
      description: 'A 6-month contract role building features for our mobile client.',
      responsibilities: [
        'Deploy cross-platform applications to iOS App Store and Google Play.',
        'Optimize mobile application rendering pipelines.'
      ],
      benefits: ['Flexible hours', '100% remote workspace'],
      deadline: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), // CLOSED / Expired deadline
      status: 'closed',
    });

    console.log('Jobs created.');

    // 5. Create Applications
    console.log('Creating Applications...');
    
    // John Doe applied to TechCorp Full Stack Job (90%+ skill match)
    await Application.create({
      job: job1._id,
      candidate: cand1._id,
      resume: '/uploads/sample_resume.pdf',
      coverLetter: 'I am highly experienced with MERN stacks and believe I am a strong candidate for TechCorp.',
      status: 'interview-scheduled',
      notes: 'John looked great in technical screening. Scheduled panel round.',
    });

    // Sarah Connor applied to TechCorp Full Stack Job (smaller match but applied)
    await Application.create({
      job: job1._id,
      candidate: cand2._id,
      resume: '/uploads/sample_resume.pdf',
      coverLetter: 'Experienced backend developer looking to branch into React workflows.',
      status: 'applied',
    });

    // Sarah Connor applied to Senior Python Job (100% match)
    await Application.create({
      job: job3._id,
      candidate: cand2._id,
      resume: '/uploads/sample_resume.pdf',
      coverLetter: 'I have worked with Django backends for over 4 years. Excited to apply.',
      status: 'under-review',
    });

    console.log('Applications created.');
    
    console.log('Database Seeding Completed Successfully!');
    process.exit(0);
  } catch (err) {
    console.error('Seeding process failed:', err);
    process.exit(1);
  }
};

seedData();
