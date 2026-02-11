const mongoose = require('mongoose');

const DistributedListSchema = new mongoose.Schema({
    agent: { type: mongoose.Schema.Types.ObjectId, ref: 'Agent', required: true },
    tasks: [{
        firstName: String,
        phone: String,
        notes: String
    }],
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('DistributedList', DistributedListSchema);
