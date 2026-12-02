const Observation = require('../models/Observation');
const ActivitySession = require('../models/ActivitySession');
const Attendance = require('../models/Attendance');
const Student = require('../models/Student');
const User = require('../models/User');
const Class = require('../models/Class');
const { DEVELOPMENTAL_AREAS, OBSERVATION_RUBRIC } = require('../utils/constants');

const DISCLAIMER =
  'Educational progress insights only. These observations support learning and are not clinical or medical diagnoses.';

/**
 * Aggregates developmental area averages from observation documents.
 * Areas with zero observations return averageLevel: null (never 0).
 */
const summarizeAreas = (observations) => {
  const stats = {};
  DEVELOPMENTAL_AREAS.forEach((area) => {
    stats[area] = { sum: 0, count: 0 };
  });

  observations.forEach((obs) => {
    (obs.ratings || []).forEach((r) => {
      if (stats[r.area]) {
        stats[r.area].sum += r.level;
        stats[r.area].count += 1;
      }
    });
  });

  return DEVELOPMENTAL_AREAS.map((area) => {
    const { sum, count } = stats[area];
    return {
      area,
      averageLevel: count > 0 ? Number((sum / count).toFixed(2)) : null,
      observationCount: count,
    };
  });
};

const computeStudentAnalytics = async (studentId, { from, to } = {}) => {
  const obsFilter = { studentId };
  const sessionFilter = { participants: studentId };

  if (from || to) {
    const dateRange = {};
    if (from) dateRange.$gte = from;
    if (to) dateRange.$lte = to;
    obsFilter.date = dateRange;
    sessionFilter.date = dateRange;
  }

  const [observations, sessions] = await Promise.all([
    Observation.find(obsFilter)
      .populate('teacherId', 'name')
      .populate({
        path: 'activitySessionId',
        select: 'activityId date',
        populate: { path: 'activityId', select: 'title category' },
      })
      .sort({ date: -1, createdAt: -1 })
      .lean(),
    ActivitySession.find(sessionFilter)
      .populate('activityId', 'title category developmentalAreas')
      .sort({ date: -1 })
      .lean(),
  ]);

  const areaSummary = summarizeAreas(observations);

  // Date-wise trend (chronological)
  const byDate = new Map();
  observations.forEach((obs) => {
    const levels = (obs.ratings || []).map((r) => r.level);
    if (levels.length === 0) return;
    if (!byDate.has(obs.date)) {
      byDate.set(obs.date, { sum: 0, count: 0 });
    }
    const entry = byDate.get(obs.date);
    levels.forEach((lvl) => {
      entry.sum += lvl;
      entry.count += 1;
    });
  });

  const progressTrend = Array.from(byDate.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, { sum, count }]) => ({
      date,
      averageLevel: Number((sum / count).toFixed(2)),
      ratingCount: count,
    }));

  // Activity participation by category
  const categoryCounts = new Map();
  sessions.forEach((s) => {
    const cat = s.activityId?.category || 'General';
    categoryCounts.set(cat, (categoryCounts.get(cat) || 0) + 1);
  });

  const byCategory = Array.from(categoryCounts.entries()).map(([category, count]) => ({
    category,
    count,
  }));

  return {
    totalObservations: observations.length,
    areaSummary,
    progressTrend,
    activityParticipation: {
      totalSessions: sessions.length,
      byCategory,
    },
    recentObservations: observations.slice(0, 10),
    rubric: OBSERVATION_RUBRIC,
    disclaimer: DISCLAIMER,
  };
};

const computeClassAnalytics = async (classId) => {
  const [students, sessionCount, observations] = await Promise.all([
    Student.find({ classId, status: 'active' })
      .select('firstName lastName admissionNumber')
      .sort({ firstName: 1, lastName: 1 })
      .lean(),
    ActivitySession.countDocuments({ classId }),
    Observation.find({ classId }).lean(),
  ]);

  const obsByStudent = new Map();
  observations.forEach((obs) => {
    const sid = obs.studentId.toString();
    if (!obsByStudent.has(sid)) {
      obsByStudent.set(sid, []);
    }
    obsByStudent.get(sid).push(obs);
  });

  const studentOverview = students.map((stu) => {
    const stuObs = obsByStudent.get(stu._id.toString()) || [];
    const areaStats = summarizeAreas(stuObs);

    let totalSum = 0;
    let totalRatings = 0;
    stuObs.forEach((obs) => {
      (obs.ratings || []).forEach((r) => {
        totalSum += r.level;
        totalRatings += 1;
      });
    });

    const overallAverage =
      totalRatings > 0 ? Number((totalSum / totalRatings).toFixed(2)) : null;

    const focusAreas = areaStats
      .filter((a) => a.averageLevel !== null && a.averageLevel <= 2.5)
      .map((a) => ({ area: a.area, averageLevel: a.averageLevel }));

    const needsSupport =
      overallAverage !== null && (overallAverage < 2.5 || focusAreas.length > 0);

    return {
      studentId: stu._id,
      name: `${stu.firstName} ${stu.lastName}`,
      admissionNumber: stu.admissionNumber,
      observationCount: stuObs.length,
      overallAverage,
      focusAreas,
      needsSupport,
    };
  });

  return {
    studentCount: students.length,
    sessionCount,
    totalObservations: observations.length,
    areaSummary: summarizeAreas(observations),
    studentOverview,
    rubric: OBSERVATION_RUBRIC,
    disclaimer: DISCLAIMER,
  };
};

const computePreschoolOverview = async () => {
  const [totalStudents, totalTeachers, totalClasses, totalSessions, observations, attendanceSheets] =
    await Promise.all([
      Student.countDocuments({ status: 'active' }),
      User.countDocuments({ role: 'teacher', isActive: true }),
      Class.countDocuments({ isActive: true }),
      ActivitySession.countDocuments(),
      Observation.find().lean(),
      Attendance.find().select('records.status').lean(),
    ]);

  let totalRecords = 0;
  let presentOrLate = 0;
  attendanceSheets.forEach((sheet) => {
    (sheet.records || []).forEach((r) => {
      totalRecords += 1;
      if (r.status === 'present' || r.status === 'late') {
        presentOrLate += 1;
      }
    });
  });

  const attendanceRate =
    totalRecords > 0 ? Math.round((presentOrLate / totalRecords) * 100) : null;

  return {
    counts: {
      students: totalStudents,
      teachers: totalTeachers,
      classes: totalClasses,
      activitySessions: totalSessions,
      observations: observations.length,
      attendanceRate,
    },
    areaSummary: summarizeAreas(observations),
    rubric: OBSERVATION_RUBRIC,
    disclaimer: DISCLAIMER,
  };
};

module.exports = {
  summarizeAreas,
  computeStudentAnalytics,
  computeClassAnalytics,
  computePreschoolOverview,
};
