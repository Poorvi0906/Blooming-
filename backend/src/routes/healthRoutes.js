const express = require('express');
const mongoose = require('mongoose');

const router = express.Router();

/**
 * GET /api/health
 * Basic server and database readiness check.
 */
router.get('/', (req, res) => {
  const dbStates = {
    0: 'disconnected',
    1: 'connected',
    2: 'connecting',
    3: 'disconnecting',
  };

  res.status(200).json({
    success: true,
    project: 'Bloomingಬಾಲ್ಯ',
    tagline: 'Every Child. Every Milestone. Every Bloom.',
    environment: process.env.NODE_ENV || 'development',
    databaseStatus: dbStates[mongoose.connection.readyState] || 'unknown',
    timestamp: new Date().toISOString(),
  });
});

module.exports = router;
