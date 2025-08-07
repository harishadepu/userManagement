import { getDb } from '../db/database.js';

export const createUserInDB = async (user) => {
  try{const db = getDb();
  await db.run(
    `INSERT INTO users (user_id, full_name, mob_num, pan_num,manager_id, created_at, updated_at, is_active)
     VALUES (?, ?, ?, ?, ?, ?, ?,?)`,
    [user.user_id, user.full_name, user.mob_num, user.pan_num,user.manager_id, user.created_at, user.updated_at, 1]
  );}
  catch (error) {
    console.error('Error creating user in DB:', error);
    throw error;
  }
};

export const getAllUsersFromDB = async () => {
  const db = getDb();
  return await db.all(`SELECT * FROM users`);
};

export const deleteUserFromDB = async ({ user_id, mob_num }) => {
  const db = getDb();
  const conditions = [];
  const values = [];

  if (user_id) {
    conditions.push('user_id = ?');
    values.push(user_id);
  }
  if (mob_num) {
    conditions.push('mob_num = ?');
    values.push(mob_num);
  }

  const query = `DELETE FROM users WHERE ${conditions.join(' OR ')}`;
  const result = await db.run(query, values);
  return result
};

// updateUserInDB function to handle bulk updatesexport 

export const updateUserInDB = async ({ user_ids, update_data }) => {
  if (!Array.isArray(user_ids) || user_ids.length === 0) {
    throw new Error('user_ids must be a non-empty array');
  }

  if (!update_data || typeof update_data !== 'object') {
    throw new Error('update_data must be a valid object');
  }

  const db = getDb();
  const keys = Object.keys(update_data);
  let updatedCount = 0;

  try {
    if (keys.length === 1 && keys[0] === 'manager_id') {
      const stmt = await db.prepare(
        `UPDATE users SET manager_id = ? WHERE user_id IN (${user_ids.map(() => '?').join(',')})`
      );
      await stmt.run(update_data.manager_id, ...user_ids);
      return { message: 'Manager updated for selected users' };
    }

    for (const user_id of user_ids) {
      const user = await db.get(`SELECT * FROM users WHERE user_id = ? AND is_active = 1`, [user_id]);
      if (!user) continue;

      const validationError = validateUserData(update_data);
      if (validationError) {
        throw new Error(`Validation failed for user ${user_id}: ${validationError}`);
      }

      if (update_data.manager_id && update_data.manager_id !== user.manager_id) {
        await db.run(`UPDATE users SET is_active = 0 WHERE user_id = ?`, [user_id]);

        const newUser = {
          ...user,
          ...update_data,
          user_id: generateUUID(),
          created_at: new Date().toISOString(),
          is_active: 1
        };

        const fields = Object.keys(newUser);
        const placeholders = fields.map(() => '?').join(',');
        await db.run(
          `INSERT INTO users (${fields.join(',')}) VALUES (${placeholders})`,
          fields.map(f => newUser[f])
        );
      } else {
        const updates = keys.map(k => `${k} = ?`).join(', ');
        await db.run(`UPDATE users SET ${updates} WHERE user_id = ?`, [...keys.map(k => update_data[k]), user_id]);
      }

      updatedCount++;
    }

    return { message: 'User(s) updated successfully', updatedCount };

  } catch (err) {
    console.error('Update error:', err.message);
    throw err;
  }
};