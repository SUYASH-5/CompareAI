const express = require('express');
const router = express.Router();
const { register, login ,deleteUser,getProfile} = require('../controllers/authController');
const auth =require('../utils/authMiddleware')

router.post('/register', register);
router.post('/login', login);
router.delete('/delete',auth,deleteUser);
router.get('/getUser',auth,getProfile);

module.exports = router;
