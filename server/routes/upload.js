const express = require('express');
const router = express.Router();
const multer = require('multer');
const csv = require('csv-parser');
const xlsx = require('xlsx');
const fs = require('fs');
const Agent = require('../models/Agent');
const DistributedList = require('../models/DistributedList');
const auth = require('../middleware/auth');

const upload = multer({ dest: 'uploads/' });

// @route   POST api/upload
// @desc    Upload file and distribute lists
// @access  Private (Admin)
router.post('/', [auth, upload.single('file')], async (req, res) => {
    if (!req.file) {
        return res.status(400).json({ msg: 'No file uploaded' });
    }

    const results = [];
    const filePath = req.file.path;
    const mimeType = req.file.mimetype;
    const originalName = req.file.originalname;

    try {
        if (originalName.endsWith('.csv') || mimeType === 'text/csv') {
            fs.createReadStream(filePath)
                .pipe(csv())
                .on('data', (data) => results.push(data))
                .on('end', async () => {
                    await processDistribution(results, res, filePath);
                });
        } else if (originalName.match(/\.(xlsx|xls)$/) || mimeType.includes('spreadsheet')) {
            const workbook = xlsx.readFile(filePath);
            const sheetName = workbook.SheetNames[0];
            const sheet = workbook.Sheets[sheetName];
            const data = xlsx.utils.sheet_to_json(sheet);
            await processDistribution(data, res, filePath);
        } else {
            fs.unlinkSync(filePath);
            return res.status(400).json({ msg: 'Invalid file format. Only CSV, XLSX, XLS allowed' });
        }
    } catch (err) {
        console.error(err);
        if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
        res.status(500).send('Server Error during processing');
    }
});

async function processDistribution(data, res, filePath) {
    try {
        // Validate Data Structure (Basic check)
        // Expected: FirstName, Phone, Notes (keys might differ case slightly, but let's assume standard)
        // We can normalize keys if needed, but for now assuming headers match.

        if (data.length > 0) {
            console.log('First item keys:', Object.keys(data[0]));
            console.log('First item sample:', data[0]);
        } else {
            console.log('Data is empty');
        }

        const agents = await Agent.find();
        if (agents.length === 0) {
            fs.unlinkSync(filePath);
            return res.status(400).json({ msg: 'No agents available to distribute lists' });
        }

        const agentCount = agents.length;
        const totalItems = data.length;
        const itemsPerAgent = Math.floor(totalItems / agentCount);
        let remainder = totalItems % agentCount;

        const distribution = {}; // Map agentId -> items
        agents.forEach(agent => distribution[agent._id] = []);

        let dataIndex = 0;

        // Distribute equal parts
        for (let i = 0; i < agentCount; i++) {
            const agentId = agents[i]._id;
            for (let j = 0; j < itemsPerAgent; j++) {
                if (dataIndex < totalItems) {
                    distribution[agentId].push(data[dataIndex++]);
                }
            }
        }

        // Distribute remainder
        for (let i = 0; i < remainder; i++) {
            const agentId = agents[i]._id;
            if (dataIndex < totalItems) {
                distribution[agentId].push(data[dataIndex++]);
            }
        }

        // Save to DB
        // We can either create one DistributedList per batch, or append to existing?
        // Requirement says "Save the distributed lists". 
        // A simple way is to create a new DistributedList document for each agent for this upload.

        const createdLists = [];

        for (const agent of agents) {
            const tasks = distribution[agent._id].map(item => ({
                firstName: item.FirstName || item['First Name'] || item.name,
                phone: item.Phone || item.Mobile || item.phone,
                notes: item.Notes || item.notes
            }));

            if (tasks.length > 0) {
                const newList = new DistributedList({
                    agent: agent._id,
                    tasks: tasks
                });
                await newList.save();
                createdLists.push(newList);
            }
        }

        fs.unlinkSync(filePath); // Cleanup
        res.json({ msg: 'Distribution successful', createdLists });

    } catch (err) {
        console.error(err);
        if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
        res.status(500).send('Server Error during distribution');
    }
}

// @route   GET api/upload/lists
// @desc    Get all distributed lists
// @access  Private
router.get('/lists', auth, async (req, res) => {
    try {
        const lists = await DistributedList.find().populate('agent', 'name email');
        res.json(lists);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
});


module.exports = router;
