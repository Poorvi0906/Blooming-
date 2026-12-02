const Class = require('../models/Class');
const Student = require('../models/Student');

/**
 * Returns all class IDs assigned to a teacher (from Class.teachers or User.assignedClasses).
 */
const getTeacherClassIds = async (user) => {
  const fromClasses = await Class.find({ teachers: user._id }).select('_id');
  const ids = new Set([
    ...(user.assignedClasses || []).map((id) => id.toString()),
    ...fromClasses.map((c) => c._id.toString()),
  ]);
  return Array.from(ids);
};

const canAccessClass = async (user, classId) => {
  if (!user || !classId) return false;
  if (user.role === 'admin') return true;
  if (user.role === 'teacher') {
    const classIds = await getTeacherClassIds(user);
    return classIds.includes(classId.toString());
  }
  return false;
};

const canAccessStudent = async (user, student) => {
  if (!user || !student) return false;
  if (user.role === 'admin') return true;
  if (user.role === 'teacher') {
    if (!student.classId) return false;
    const targetClassId = student.classId._id || student.classId;
    return canAccessClass(user, targetClassId);
  }
  if (user.role === 'parent') {
    return (student.parents || []).some(
      (p) => (p._id || p).toString() === user._id.toString()
    );
  }
  return false;
};

/**
 * Allows Admin, assigned Teacher, or Parent with an active child in the class.
 */
const canAccessClassChat = async (user, classId) => {
  if (!user || !classId) return false;
  if (user.role === 'admin') return true;
  if (user.role === 'teacher') return canAccessClass(user, classId);
  if (user.role === 'parent') {
    const hasChild = await Student.exists({
      parents: user._id,
      classId,
      status: 'active',
    });
    return Boolean(hasChild);
  }
  return false;
};

module.exports = {
  getTeacherClassIds,
  canAccessClass,
  canAccessStudent,
  canAccessClassChat,
};
