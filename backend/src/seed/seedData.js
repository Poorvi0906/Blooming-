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
const ParentFeedback = require('../models/ParentFeedback');
const ChatMessage = require('../models/ChatMessage');

const runSeed = async () => {
  const connected = await connectDB();
  if (!connected) {
    console.error('Cannot seed without a valid MONGO_URI in backend/.env');
    process.exit(1);
  }

  await Promise.all([
    ChatMessage.deleteMany({}),
    ParentFeedback.deleteMany({}),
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

  // 15 fictional students (8 in Nursery A, 7 in LKG B)
  const studentSpecs = [
    { adm: 'BB-2026-001', first: 'Aarav', last: 'Kulkarni', dob: '2023-03-15', gender: 'male', cls: nursery._id, parents: [parent1._id], ratings: [4, 3], feedback: 'Expressed ideas clearly and engaged warmly in group play.' },
    { adm: 'BB-2026-002', first: 'Diya', last: 'Shetty', dob: '2023-05-22', gender: 'female', cls: nursery._id, parents: [parent2._id], ratings: [2, 2], feedback: 'Shy during circle time; needs gentle encouragement to speak up.' },
    { adm: 'BB-2026-003', first: 'Ishaan', last: 'Verma', dob: '2023-02-11', gender: 'male', cls: nursery._id, parents: [], ratings: [3, 4], feedback: 'Very creative with colours and cooperative with peers.' },
    { adm: 'BB-2026-004', first: 'Anvi', last: 'Desai', dob: '2023-06-18', gender: 'female', cls: nursery._id, parents: [], ratings: [2, 3], feedback: 'Developing motor coordination; enjoys rhythm activities.' },
    { adm: 'BB-2026-005', first: 'Kabir', last: 'Joshi', dob: '2023-01-29', gender: 'male', cls: nursery._id, parents: [], ratings: [1, 2], feedback: 'Needs extra support focusing on group instructions and sharing.' },
    { adm: 'BB-2026-006', first: 'Myra', last: 'Bhat', dob: '2023-04-04', gender: 'female', cls: nursery._id, parents: [], ratings: [4, 4], feedback: 'Flourishing in storytelling and independent tidy-up.' },
    { adm: 'BB-2026-007', first: 'Reyansh', last: 'Patel', dob: '2023-07-09', gender: 'male', cls: nursery._id, parents: [], ratings: [3, 3], feedback: 'Participates comfortably in building block tasks.' },
    { adm: 'BB-2026-008', first: 'Saanvi', last: 'Rao', dob: '2023-08-14', gender: 'female', cls: nursery._id, parents: [], ratings: null, feedback: '' },

    { adm: 'BB-2026-009', first: 'Vivaan', last: 'Kulkarni', dob: '2022-01-10', gender: 'male', cls: lkg._id, parents: [parent1._id], ratings: [4, 3], feedback: 'Solved pattern puzzles independently with strong focus.' },
    { adm: 'BB-2026-010', first: 'Sara', last: 'Menon', dob: '2022-07-08', gender: 'female', cls: lkg._id, parents: [], ratings: [2, 2], feedback: 'Needs encouragement in problem-solving and group games.' },
    { adm: 'BB-2026-011', first: 'Arjun', last: 'Reddy', dob: '2022-03-25', gender: 'male', cls: lkg._id, parents: [], ratings: [3, 4], feedback: 'Helpful teammate during block building and outdoor play.' },
    { adm: 'BB-2026-012', first: 'Kiara', last: 'Sharma', dob: '2022-05-12', gender: 'female', cls: lkg._id, parents: [], ratings: [3, 3], feedback: 'Consistent participation across craft and storytelling.' },
    { adm: 'BB-2026-013', first: 'Aditya', last: 'Kamath', dob: '2022-09-02', gender: 'male', cls: lkg._id, parents: [], ratings: [2, 1], feedback: 'Needs extra support with fine motor grip and task completion.' },
    { adm: 'BB-2026-014', first: 'Navya', last: 'Gowda', dob: '2022-04-19', gender: 'female', cls: lkg._id, parents: [], ratings: [4, 4], feedback: 'Leads group rhymes enthusiastically and helps classmates.' },
    { adm: 'BB-2026-015', first: 'Rohan', last: 'Iyer', dob: '2022-11-01', gender: 'male', cls: lkg._id, parents: [], ratings: null, feedback: '' },
  ];

  const students = await Student.create(
    studentSpecs.map((s) => ({
      admissionNumber: s.adm,
      firstName: s.first,
      lastName: s.last,
      dateOfBirth: new Date(s.dob),
      gender: s.gender,
      classId: s.cls,
      parents: s.parents,
    }))
  );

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

  const nurseryStudents = students.filter((s) => s.classId.toString() === nursery._id.toString());
  const lkgStudents = students.filter((s) => s.classId.toString() === lkg._id.toString());

  await Attendance.create([
    {
      classId: nursery._id,
      date: '2026-12-01',
      markedBy: teacher1._id,
      records: nurseryStudents.map((s, idx) => ({
        studentId: s._id,
        status: idx === 1 ? 'late' : idx === 7 ? 'absent' : 'present',
      })),
    },
    {
      classId: lkg._id,
      date: '2026-12-01',
      markedBy: teacher2._id,
      records: lkgStudents.map((s, idx) => ({
        studentId: s._id,
        status: idx === 1 ? 'absent' : 'present',
      })),
    },
  ]);

  const [sesNursery, sesLkg] = await ActivitySession.create([
    {
      activityId: storytelling._id,
      classId: nursery._id,
      teacherId: teacher1._id,
      date: '2026-12-01',
      participants: nurseryStudents.map((s) => s._id),
      notes: 'Animal puppet storytelling circle.',
    },
    {
      activityId: puzzles._id,
      classId: lkg._id,
      teacherId: teacher2._id,
      date: '2026-12-01',
      participants: lkgStudents.map((s) => s._id),
      notes: 'Pattern matching and teamwork.',
    },
  ]);

  const obsDocs = [];
  studentSpecs.forEach((spec, idx) => {
    if (!spec.ratings) return;
    const stu = students[idx];
    const isNursery = spec.cls.toString() === nursery._id.toString();
    obsDocs.push({
      studentId: stu._id,
      classId: spec.cls,
      teacherId: isNursery ? teacher1._id : teacher2._id,
      activitySessionId: isNursery ? sesNursery._id : sesLkg._id,
      date: '2026-12-01',
      ratings: [
        { area: isNursery ? 'Communication' : 'Problem-solving', level: spec.ratings[0] },
        { area: isNursery ? 'Social participation' : 'Motor skills', level: spec.ratings[1] },
      ],
      feedback: spec.feedback,
    });
  });

  // Add a second historical date for Aarav so progress trend chart shows multi-day growth
  obsDocs.push({
    studentId: students[0]._id,
    classId: nursery._id,
    teacherId: teacher1._id,
    activitySessionId: sesNursery._id,
    date: '2026-11-28',
    ratings: [
      { area: 'Communication', level: 3 },
      { area: 'Creativity', level: 4 },
    ],
    feedback: 'Shared imaginative story ideas during morning circle.',
  });

  await Observation.create(obsDocs);

  await ParentFeedback.create([
    {
      studentId: students[0]._id,
      classId: nursery._id,
      parentId: parent1._id,
      date: '2026-12-02',
      mood: 'Happy',
      feedback: 'Slept well and was excited to talk about the puppet story at home.',
    },
    {
      studentId: students[1]._id,
      classId: nursery._id,
      parentId: parent2._id,
      date: '2026-12-02',
      mood: 'Calm',
      feedback: 'Practised rhymes at home; still warming up to larger groups.',
    },
  ]);

  await ChatMessage.create([
    {
      classId: nursery._id,
      senderId: teacher1._id,
      senderRole: 'teacher',
      message: 'Good morning parents! Tomorrow we have Nature Finger Painting — please send an apron.',
    },
    {
      classId: nursery._id,
      senderId: parent1._id,
      senderRole: 'parent',
      message: 'Thank you Ms. Ananya! Will pack Aarav’s apron.',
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

  console.log(`Seed completed! Created ${students.length} students across 2 classes.`);
  console.log('Admin:   admin@bloomingbalya.edu / Admin@123');
  console.log('Teacher: ananya.teacher@bloomingbalya.edu / Teacher@123');
  console.log('Parent:  rohan.parent@bloomingbalya.edu / Parent@123');
  await mongoose.connection.close();
};

runSeed().catch((err) => {
  console.error('Seed error:', err);
  process.exit(1);
});
