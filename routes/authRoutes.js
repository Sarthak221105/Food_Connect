const express = require('express');
const router = express.Router();
const User = require('../models/User');
const bcrypt = require('bcryptjs');
const { generateToken, jwtAuthMiddleware } = require('../middleware/authMiddleware');

// Register
router.post('/register', async (req, res) => {
    const { name, email, password, userType, phone, location } = req.body;
    const hashedPassword = await bcrypt.hash(password, 10);

    try {
        const user = await User.create({
            name, email, password: hashedPassword, userType, phone, location
        });
        res.status(201).json({ message: 'User registered successfully' });
    } catch (err) {
        res.status(400).json({ error: 'Email already exists' });
    }

});

// Login
router.post('/login', async (req, res) => {
    const { email, password } = req.body;
    console.log('Login attempt for email:', email);

    const user = await User.findOne({ email });
    if (!user) {
        console.log('User not found for email:', email);
        return res.status(400).json({ error: 'User not found' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
        console.log('Invalid password for email:', email);
        return res.status(400).json({ error: 'Invalid credentials' });
    }

    console.log('Login successful for user:', user.name, 'with userType:', user.userType);
    const token = generateToken(user);
    res.status(200).json({
        token,
        user: { id: user._id, name: user.name, userType: user.userType }
    });

});

router.get('/verify', jwtAuthMiddleware, (req, res) => {
    console.log('Token verification - User info:', req.user);
    res.json({
        message: 'Token is valid',
        user: req.user
    });
});

module.exports = router;
