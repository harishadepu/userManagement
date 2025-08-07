

import express from 'express';
import { createUser, deleteUser, getAllUsers, updateUser } from '../controllers/userController.js';
import validateUser from '../middleware/validateUser.js';

const router = express.Router();

router.post('/create_user', validateUser, createUser);
router.get('/get_users', getAllUsers);
router.delete('/delete_user', deleteUser)
router.put('/update_user', updateUser)


export default router;