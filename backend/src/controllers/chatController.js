const ChatMessage = require('../models/ChatMessage');
const Class = require('../models/Class');
const Student = require('../models/Student');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { getTeacherClassIds, canAccessClassChat } = require('../utils/accessControl');

const listChatRooms = asyncHandler(async (req, res) => {
  let filter = { isActive: true };

  if (req.user.role === 'teacher') {
    const classIds = await getTeacherClassIds(req.user);
    filter._id = { $in: classIds };
  } else if (req.user.role === 'parent') {
    const children = await Student.find({
      parents: req.user._id,
      status: 'active',
      classId: { $ne: null },
    }).select('classId');
    const classIds = children.map((c) => c.classId);
    filter._id = { $in: classIds };
  }

  const rooms = await Class.find(filter)
    .populate('teachers', 'name')
    .select('name ageGroup teachers')
    .sort({ name: 1 });

  res.status(200).json({
    success: true,
    rooms,
  });
});

const getClassMessages = asyncHandler(async (req, res) => {
  const { classId } = req.params;
  const allowed = await canAccessClassChat(req.user, classId);
  if (!allowed) {
    throw new ApiError(403, 'Access denied to this class chat room.');
  }

  const messages = await ChatMessage.find({ classId })
    .populate('senderId', 'name role')
    .sort({ createdAt: 1 })
    .limit(100);

  res.status(200).json({
    success: true,
    messages,
  });
});

const sendClassMessage = asyncHandler(async (req, res) => {
  const { classId } = req.params;
  const allowed = await canAccessClassChat(req.user, classId);
  if (!allowed) {
    throw new ApiError(403, 'You do not have access to post in this class chat room.');
  }

  const chatMsg = await ChatMessage.create({
    classId,
    senderId: req.user._id,
    senderRole: req.user.role,
    message: req.body.message,
  });

  const populated = await ChatMessage.findById(chatMsg._id).populate('senderId', 'name role');

  res.status(201).json({
    success: true,
    chatMessage: populated,
  });
});

module.exports = {
  listChatRooms,
  getClassMessages,
  sendClassMessage,
};
