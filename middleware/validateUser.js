import { getManagerById } from '../models/managerModel.js';

export default async function validateUser(req, res, next) {
  try {
    let { full_name, mob_num, pan_num, manager_id } = req.body;

    // 🔍 Check for missing keys
    if (!full_name || !mob_num || !pan_num || !manager_id) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    // 🧹 Trim and sanitize inputs
    full_name = full_name.trim();
    pan_num = pan_num.trim().toUpperCase();
    manager_id = manager_id.toString().trim(); // Ensure it's a string before regex

    // 📱 Normalize mobile number
    mob_num = mob_num.replace(/\D/g, '');
    if (mob_num.startsWith('91') && mob_num.length > 10) {
      mob_num = mob_num.slice(2);
    } else if (mob_num.startsWith('0') && mob_num.length > 10) {
      mob_num = mob_num.slice(1);
    }
    if (mob_num.length !== 10) {
      return res.status(400).json({ error: 'Invalid mobile number. Must be a 10-digit number.' });
    }

    // 🧾 Validate PAN format
    const panRegex = /^[A-Z]{5}[0-9]{4}[A-Z]$/;
    if (!panRegex.test(pan_num)) {
      return res.status(400).json({
        error: 'Invalid PAN format',
        hint: 'Expected format: ABCDE1234F',
      });
    }

    // 🔢 Validate manager_id format
    if (!/^\d+$/.test(manager_id) || Number(manager_id) <= 0) {
      return res.status(400).json({ error: 'Invalid manager_id format. Must be a positive number.' });
    }
    manager_id = Number(manager_id);

    // 👤 Validate manager from DB
    const manager = await getManagerById(manager_id);
    if (!manager || manager.is_active !== 1) {
      return res.status(400).json({ error: 'Invalid or inactive manager_id' });
    }

    // ✅ Pass sanitized data forward
    req.body = { full_name, mob_num, pan_num, manager_id };
    console.log(manager_id);
    next();

  } catch (error) {
    console.error('Validation error:', error);
    res.status(500).json({ error: 'Validation failed', details: error.message });
  }
}