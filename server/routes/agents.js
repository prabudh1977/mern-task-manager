const express = require('express');
const router = express.Router();
const Agent = require('../models/Agent');
const auth = require('../middleware/auth');
const bcrypt = require('bcryptjs');

// @route   POST api/agents
// @desc    Add a new agent
// @access  Private (Admin only)
router.post('/', auth, async (req, res) => {
    const { name, email, mobile, password } = req.body;

    try {
        let agent = await Agent.findOne({ email });
        if (agent) {
            return res.status(400).json({ msg: 'Agent already exists' });
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        agent = new Agent({
            name,
            email,
            mobile,
            password: hashedPassword
        });

        await agent.save();
        res.json(agent);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
});

// @route   GET api/agents
// @desc    Get all agents
// @access  Private
router.get('/', auth, async (req, res) => {
    try {
        const agents = await Agent.find().select('-password');
        res.json(agents);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
});

module.exports = router;
