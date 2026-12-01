const express = require('express');

function createDefaultActivities() {
  return {
    'Chess Club': {
      description: 'Learn strategies and compete in chess tournaments',
      schedule: 'Fridays, 3:30 PM - 5:00 PM',
      max_participants: 12,
      participants: ['michael@mergington.edu', 'daniel@mergington.edu'],
    },
    'Programming Class': {
      description: 'Learn programming fundamentals and build software projects',
      schedule: 'Tuesdays and Thursdays, 3:30 PM - 4:30 PM',
      max_participants: 20,
      participants: ['emma@mergington.edu', 'sophia@mergington.edu'],
    },
    'Gym Class': {
      description: 'Physical education and sports activities',
      schedule: 'Mondays, Wednesdays, Fridays, 2:00 PM - 3:00 PM',
      max_participants: 30,
      participants: ['john@mergington.edu', 'olivia@mergington.edu'],
    },
  };
}

function createApiRouter(activities = createDefaultActivities()) {
  const router = express.Router();

  router.get('/activities', (_request, response) => {
    response.json(activities);
  });

  router.post('/activities/:activityName/signup', (request, response) => {
    const activityName = request.params.activityName;
    const activity = activities[activityName];

    if (!activity) {
      return response.status(404).json({ error: 'Activity not found' });
    }

    // Accept JSON bodies and query strings to match the original API usage.
    const email = request.body?.email ?? request.query.email;
    if (typeof email !== 'string' || email.trim() === '') {
      return response.status(400).json({ error: 'A valid email is required' });
    }

    const normalizedEmail = email.trim();
    if (!normalizedEmail.includes('@')) {
      return response.status(400).json({ error: 'A valid email is required' });
    }
    if (activity.participants.includes(normalizedEmail)) {
      return response.status(409).json({ error: 'Student is already signed up' });
    }
    if (activity.participants.length >= activity.max_participants) {
      return response.status(409).json({ error: 'Activity is full' });
    }

    activity.participants.push(normalizedEmail);
    return response.status(200).json({
      message: `Signed up ${normalizedEmail} for ${activityName}`,
    });
  });

  return router;
}

module.exports = { createApiRouter, createDefaultActivities };
