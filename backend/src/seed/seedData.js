const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../../.env') });
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/User');
const Class = require('../models/Class');
const Student = require('../models/Student');
const Attendance = require('../models/Attendance');
const Activity = require('../models/Activity');
const ActivitySession = require('../models/ActivitySession');
const Observation = require('../models/Observation');
const Announcement = require('../models/Announcement');

const runSeed = async () => {
  const connected = await connectDB();
  if (!connected) {
    console.error('Cannot seed without a valid MONGO_URI in backend/.env');
    process.exit(1);
  }

  // Clear existing demo collections for a clean, repeatable dataset
  await Promise.all([
    Announcement.deleteMany({}),
    Observation.deleteMany({}),
    ActivitySession.deleteMany({}),
    Activity.deleteMany({}),
    Attendance.deleteMany({}),
    Student.deleteMany({}),
    Class.deleteMany({}),
    User.deleteMany({}),
  ]);

  const [adminHash, teacherHash, parentHash] = await Promise.all([
    User.hashPassword('Admin@123'),
    User.hashPassword('Teacher@123'),
    User.hashPassword('Parent@123'),
  ]);

  const admin = await User.create({
    name: 'Priya Nair (Admin)',
    email: 'admin@bloomingbalya.edu',
    passwordHash: adminHash,
    role: 'admin',
    phone: '9800000001',
  });

  const teacher1 = await User.create({
    name: 'Ananya Rao',
    email: 'ananya.teacher@bloomingbalya.edu',
    passwordHash: teacherHash,
    role: 'teacher',
    phone: '9800000002',
  });

  const teacher2 = await User.create({
    name: 'Kavya Hegde',
    email: 'kavya.teacher@bloomingbalya.edu',
    passwordHash: teacherHash,
    role: 'teacher',
    phone: '9800000003',
  });

  const parent1 = await User.create({
    name: 'Rohan Kulkarni',
    email: 'rohan.parent@bloomingbalya.edu',
    passwordHash: parentHash,
    role: 'parent',
    phone: '9800000004',
  });

  const parent2 = await User.create({
    name: 'Meera Shetty',
    email: 'meera.parent@bloomingbalya.edu',
    passwordHash: parentHash,
    role: 'parent',
    phone: '9800000005',
  });

  const nursery = await Class.create({
    name: 'Nursery A',
    ageGroup: '3-4 years',
    academicYear: '2026-2027',
    teachers: [teacher1._id],
    capacity: 20,
  });

  const lkg = await Class.create({
    name: 'LKG B',
    ageGroup: '4-5 years',
    academicYear: '2026-2027',
    teachers: [teacher2._id],
    capacity: 22,
  });

  teacher1.assignedClasses = [nursery._id];
  teacher2.assignedClasses = [lkg._id];
  await Promise.all([teacher1.save(), teacher2.save()]);

  const [aarav, diya, vivaan, sara] = await Student.create([
    {
      admissionNumber: 'BB-2026-001',
      firstName: 'Aarav',
      lastName: 'Kulkarni',
      dateOfBirth: new Date('2023-03-15'),
      gender: 'male',
      classId: nursery._id,
      parents: [parent1._id],
      notes: 'Enjoys picture books and block building',
    },
    {
      admissionNumber: 'BB-2026-002',
      firstName: 'Diya',
      lastName: 'Shetty',
      dateOfBirth: new Date('2023-05-22'),
      gender: 'female',
      classId: nursery._id,
      parents: [parent2._id],
    },
    {
      admissionNumber: 'BB-2026-003',
      firstName: 'Vivaan',
      lastName: 'Kulkarni',
      dateOfBirth: new Date('2022-01-10'),
      gender: 'male',
      classId: lkg._id,
      parents: [parent1._id],
    },
    {
      admissionNumber: 'BB-2026-004',
      firstName: 'Sara',
      lastName: 'Menon',
      dateOfBirth: new Date('2022-07-08'),
      gender: 'female',
      classId: lkg._id,
      parents: [],
    },
  ]);

  const [storytelling, drawing, blocks, outdoor, puzzles] = await Activity.create([
    {
      title: 'Morning Circle Storytelling',
      category: 'Storytelling',
      description: 'Interactive picture-book reading and sharing.',
      developmentalAreas: ['Communication', 'Social participation'],
      createdBy: admin._id,
    },
    {
      title: 'Nature Finger Painting',
      category: 'Drawing & Colouring',
      description: 'Expressive painting with safe natural colours.',
      developmentalAreas: ['Creativity', 'Motor skills'],
      createdBy: admin._id,
    },
    {
      title: 'Wooden Tower Building',
      category: 'Building Blocks',
      description: 'Collaborative sorting and balancing with wooden blocks.',
      developmentalAreas: ['Problem-solving', 'Motor skills', 'Social participation'],
      createdBy: admin._id,
    },
    {
      title: 'Garden Obstacle Walk',
      category: 'Outdoor',
      description: 'Guided outdoor balance and self-help tidy-up.',
      developmentalAreas: ['Motor skills', 'Independence'],
      createdBy: admin._id,
    },
    {
      title: 'Shape & Pattern Puzzles',
      category: 'Puzzles',
      description: 'Matching shapes and simple sequences independently.',
      developmentalAreas: ['Problem-solving', 'Independence'],
      createdBy: admin._id,
    },
  ]);

  await Attendance.create([
    {
      classId: nursery._id,
      date: '2026-11-28',
      markedBy: teacher1._id,
      records: [
        { studentId: aarav._id, status: 'present' },
        { studentId: diya._id, status: 'present' },
      ],
    },
    {
      classId: nursery._id,
      date: '2026-12-01',
      markedBy: teacher1._id,
      records: [
        { studentId: aarav._id, status: 'present' },
        { studentId: diya._id, status: 'late', note: 'Arrived 10 mins late' },
      ],
    },
    {
      classId: lkg._id,
      date: '2026-12-01',
      markedBy: teacher2._id,
      records: [
        { studentId: vivaan._id, status: 'present' },
        { studentId: sara._id, status: 'absent', note: 'Family trip' },
      ],
    },
  ]);

  const [ses1, ses2, ses3] = await ActivitySession.create([
    {
      activityId: storytelling._id,
      classId: nursery._id,
      teacherId: teacher1._id,
      date: '2026-11-28',
      participants: [aarav._id, diya._id],
      notes: 'Children retold the story using animal puppets.',
    },
    {
      activityId: drawing._id,
      classId: nursery._id,
      teacherId: teacher1._id,
      date: '2026-12-01',
      participants: [aarav._id, diya._id],
      notes: 'Explored leaf prints and primary colour mixing.',
    },
    {
      activityId: puzzles._id,
      classId: lkg._id,
      teacherId: teacher2._id,
      date: '2026-12-01',
      participants: [vivaan._id],
      notes: 'Completed 8-piece animal pattern puzzle.',
    },
  ]);

  await Observation.create([
    {
      studentId: aarav._id,
      classId: nursery._id,
      teacherId: teacher1._id,
      activitySessionId: ses1._id,
      date: '2026-11-28',
      ratings: [
        { area: 'Communication', level: 3 },
        { area: 'Social participation', level: 3 },
      ],
      feedback: 'Aarav spoke clearly when describing his favourite animal and waited for his turn.',
    },
    {
      studentId: aarav._id,
      classId: nursery._id,
      teacherId: teacher1._id,
      activitySessionId: ses2._id,
      date: '2026-12-01',
      ratings: [
        { area: 'Creativity', level: 4 },
        { area: 'Motor skills', level: 3 },
        { area: 'Communication', level: 4 },
      ],
      feedback: 'Combined colours imaginatively and explained his leaf artwork enthusiastically.',
    },
    {
      studentId: diya._id,
      classId: nursery._id,
      teacherId: teacher1._id,
      activitySessionId: ses1._id,
      date: '2026-11-28',
      ratings: [
        { area: 'Communication', level: 2 },
        { area: 'Social participation', level: 3 },
      ],
      feedback: 'Listened attentively and shared crayons happily with peers.',
    },
    {
      studentId: vivaan._id,
      classId: lkg._id,
      teacherId: teacher2._id,
      activitySessionId: ses3._id,
      date: '2026-12-01',
      ratings: [
        { area: 'Problem-solving', level: 4 },
        { area: 'Independence', level: 3 },
      ],
      feedback: 'Solved pattern puzzles independently with focused persistence.',
    },
  ]);

  await Announcement.create([
    {
      title: 'Winter Storytelling & Art Showcase',
      message: 'Parents are invited this Friday at 10:30 AM to view children’s classroom artwork.',
      targetAudience: 'all',
      priority: 'important',
      createdBy: admin._id,
    },
    {
      title: 'Weekly Observation Sync',
      message: 'Please log classroom activity observations by Friday 4:00 PM.',
      targetAudience: 'teachers',
      priority: 'normal',
      createdBy: admin._id,
    },
  ]);

  console.log('Seed completed successfully! Demo accounts:');
  console.log('Admin:   admin@bloomingbalya.edu / Admin@123');
  console.log('Teacher: ananya.teacher@bloomingbalya.edu / Teacher@123');
  console.log('Parent:  rohan.parent@bloomingbalya.edu / Parent@123');
  await mongoose.connection.close();
};

runSeed().catch((err) => {
  console.error('Seed error:', err);
  process.exit(1);
});
