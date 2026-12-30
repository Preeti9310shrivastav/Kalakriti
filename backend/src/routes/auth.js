const express = require('express');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const { authenticate, signToken } = require('../middleware/auth');

const router = express.Router();

const AVATAR_COLORS = ['#B84A27', '#1F5E5B', '#8B2635', '#A36A00', '#2E4057', '#5E3A6B'];

router.post('/register', async (req, res) => {
  try {
    const {
      name,
      email,
      password,
      role = 'buyer',
      region = '',
      craft_specialty = '',
      bio = '',
    } = req.body;

    if (!name || !name.trim() || !email || !email.trim() || !password) {
      return res.status(400).json({
        status: 'error',
        message: 'Name, email, and password are required.',
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        status: 'error',
        message: 'Password must be at least 6 characters long.',
      });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const safeRole = role === 'artisan' ? 'artisan' : 'buyer';

    const existing = await User.findOne({ email: normalizedEmail });
    if (existing) {
      return res.status(409).json({
        status: 'error',
        message: 'An account with this email already exists. Please sign in instead.',
      });
    }

    const passwordHash = bcrypt.hashSync(password, 10);
    const avatarColor = AVATAR_COLORS[Math.floor(Math.random() * AVATAR_COLORS.length)];

    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password_hash: passwordHash,
      role: safeRole,
      region: region.trim(),
      craft_specialty: craft_specialty.trim(),
      bio: bio.trim(),
      avatar_color: avatarColor,
    });

    const token = signToken(user);
    return res.status(201).json({
      status: 'success',
      message: 'Welcome to Kalakriti! Your account has been created.',
      data: {
        token,
        user: user.toJSON(),
      },
    });
  } catch (err) {
    console.error('Register error:', err);
    return res.status(500).json({ status: 'error', message: 'Failed to create account.' });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({
        status: 'error',
        message: 'Please enter both email and password.',
      });
    }

    const user = await User.findOne({ email: email.trim().toLowerCase() });
    if (!user || !bcrypt.compareSync(password, user.password_hash)) {
      return res.status(401).json({
        status: 'error',
        message: 'Invalid email or password.',
      });
    }

    const token = signToken(user);
    return res.json({
      status: 'success',
      message: `Welcome back, ${user.name}!`,
      data: {
        token,
        user: user.toJSON(),
      },
    });
  } catch (err) {
    console.error('Login error:', err);
    return res.status(500).json({ status: 'error', message: 'Login failed.' });
  }
});

router.get('/me', authenticate, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ status: 'error', message: 'User not found.' });
    }
    return res.json({
      status: 'success',
      data: { user: user.toJSON() },
    });
  } catch (err) {
    console.error('Get profile error:', err);
    return res.status(500).json({ status: 'error', message: 'Failed to load profile.' });
  }
});

router.put('/profile', authenticate, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ status: 'error', message: 'User not found.' });
    }

    const {
      name = user.name,
      region = user.region,
      craft_specialty = user.craft_specialty,
      bio = user.bio,
      become_artisan = false,
    } = req.body;

    user.name = name.trim() || user.name;
    user.region = region.trim();
    user.craft_specialty = craft_specialty.trim();
    user.bio = bio.trim();
    if (become_artisan) {
      user.role = 'artisan';
    }

    await user.save();
    const token = signToken(user);

    return res.json({
      status: 'success',
      message: become_artisan
        ? 'Artisan Studio activated! You can now list handmade crafts.'
        : 'Profile updated successfully.',
      data: { token, user: user.toJSON() },
    });
  } catch (err) {
    console.error('Profile update error:', err);
    return res.status(500).json({ status: 'error', message: 'Could not update profile.' });
  }
});

module.exports = router;
