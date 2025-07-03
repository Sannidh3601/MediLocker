const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');


// User management routes
router.post('/', userController.createUser);
router.get('/:did', userController.getUser);
router.put('/:did', userController.updateUser);

module.exports = router;