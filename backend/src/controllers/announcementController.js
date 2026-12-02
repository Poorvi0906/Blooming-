const Announcement = require('../models/Announcement');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

const listAnnouncements = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.user.role === 'teacher') {
    filter.targetAudience = { $in: ['all', 'teachers'] };
  } else if (req.user.role === 'parent') {
    filter.targetAudience = { $in: ['all', 'parents'] };
  }

  const announcements = await Announcement.find(filter)
    .populate('createdBy', 'name role')
    .sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    count: announcements.length,
    announcements,
  });
});

const createAnnouncement = asyncHandler(async (req, res) => {
  const { title, message, targetAudience, priority } = req.body;

  const announcement = await Announcement.create({
    title,
    message,
    targetAudience: targetAudience || 'all',
    priority: priority || 'normal',
    createdBy: req.user._id,
  });

  const populated = await Announcement.findById(announcement._id).populate('createdBy', 'name role');

  res.status(201).json({
    success: true,
    announcement: populated,
  });
});

const deleteAnnouncement = asyncHandler(async (req, res) => {
  const announcement = await Announcement.findById(req.params.id);
  if (!announcement) {
    throw new ApiError(404, 'Announcement not found.');
  }

  await announcement.deleteOne();
  res.status(200).json({
    success: true,
    message: 'Announcement deleted.',
  });
});

module.exports = {
  listAnnouncements,
  createAnnouncement,
  deleteAnnouncement,
};
