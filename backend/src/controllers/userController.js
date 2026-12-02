const User = require('../models/User');
const Class = require('../models/Class');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

const listUsers = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.role) {
    filter.role = req.query.role;
  }

  const users = await User.find(filter)
    .populate('assignedClasses', 'name ageGroup')
    .sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    count: users.length,
    users,
  });
});

const createUser = asyncHandler(async (req, res) => {
  const { name, email, password, role, phone, assignedClasses } = req.body;

  const existing = await User.findOne({ email: email.toLowerCase() });
  if (existing) {
    throw new ApiError(409, 'A user with this email already exists.');
  }

  const passwordHash = await User.hashPassword(password);
  const classIds = Array.isArray(assignedClasses) ? assignedClasses : [];

  const user = await User.create({
    name,
    email,
    passwordHash,
    role,
    phone: phone || '',
    assignedClasses: classIds,
  });

  if (role === 'teacher' && classIds.length > 0) {
    await Class.updateMany(
      { _id: { $in: classIds } },
      { $addToSet: { teachers: user._id } }
    );
  }

  const populated = await User.findById(user._id).populate('assignedClasses', 'name ageGroup');

  res.status(201).json({
    success: true,
    user: populated,
  });
});

const updateUser = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { name, phone, assignedClasses } = req.body;

  const user = await User.findById(id);
  if (!user) {
    throw new ApiError(404, 'User not found.');
  }

  if (name !== undefined) user.name = name;
  if (phone !== undefined) user.phone = phone;

  if (assignedClasses !== undefined && user.role === 'teacher') {
    const classIds = Array.isArray(assignedClasses) ? assignedClasses : [];
    user.assignedClasses = classIds;

    await Class.updateMany({ teachers: user._id }, { $pull: { teachers: user._id } });
    if (classIds.length > 0) {
      await Class.updateMany(
        { _id: { $in: classIds } },
        { $addToSet: { teachers: user._id } }
      );
    }
  }

  await user.save();
  const populated = await User.findById(user._id).populate('assignedClasses', 'name ageGroup');

  res.status(200).json({
    success: true,
    user: populated,
  });
});

const toggleUserStatus = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) {
    throw new ApiError(404, 'User not found.');
  }

  user.isActive = !user.isActive;
  await user.save();

  res.status(200).json({
    success: true,
    user,
  });
});

module.exports = {
  listUsers,
  createUser,
  updateUser,
  toggleUserStatus,
};
