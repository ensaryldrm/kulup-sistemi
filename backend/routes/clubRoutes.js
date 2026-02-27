const express = require('express');
const router = express.Router();
const clubController = require('../controllers/clubController');

router.get('/', clubController.getAllClubs);
router.get('/:userId', clubController.getUserClubs);
router.post('/create', clubController.createClub);
router.post('/:userId/join/:clubId', clubController.joinClub);
router.post('/:userId/leave/:clubId', clubController.leaveClub);
router.delete('/:clubId', clubController.deleteClub);

module.exports = router;