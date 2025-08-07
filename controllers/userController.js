import { createUserInDB, deleteUserFromDB, getAllUsersFromDB, updateUserInDB } from '../models/userModels.js';
import { formatDate } from '../utils/formatDate.js';
import { v4 as uuidv4 } from 'uuid';

export const createUser = async (req, res) => {
  try {
    const { full_name, mob_num, pan_num,managet_id} = req.body;
    const now = formatDate(new Date());

    const user = {
      user_id: uuidv4(),
      full_name,
      mob_num,
      pan_num,
      managet_id,
      created_at: now,
      updated_at: now,
      is_active: 1
    };

    await createUserInDB(user);
    res.status(201).json({ message: 'User created successfully', user });
  } catch (error) {
    res.status(401).json({ error: 'Failed to create user' });
  }
};

export const getAllUsers = async (req, res) => {
  try {
    const users = await getAllUsersFromDB();
    res.json(users);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch users' });
  }
};

export const deleteUser = async (req, res) => {
  try {
    const { user_id, mob_num } = req.body;

    if (!user_id && !mob_num) {
      return res.status(400).json({ error: 'Provide either user_id or mob_num' });
    }

    const result = await deleteUserFromDB({ user_id, mob_num });

    if (result.changes === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({ message: 'User deleted successfully' });

  } catch (error) {
    console.error('Delete error:', error.message);
    res.status(500).json({ error: 'Failed to delete user', details: error.message });
  }
};

export const updateUser = async (req, res) => {
  try {
    const result = await updateUserInDB(req.body);
    res.json(result);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};