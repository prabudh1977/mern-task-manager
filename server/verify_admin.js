const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');

dotenv.config();

mongoose.connect(process.env.MONGO_URI)
    .then(async () => {
        console.log('MongoDB Connected');
        const user = await User.findOne({ email: 'admin@example.com' });
        if (user) {
            console.log('Admin user FOUND:', user.email);
            console.log('Password Hash:', user.password);
        } else {
            console.log('Admin user NOT FOUND');
        }
        process.exit();
    })
    .catch(err => {
        console.error('MongoDB Connection Error:', err);
        process.exit(1);
    });
