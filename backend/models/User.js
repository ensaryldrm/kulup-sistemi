const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    username: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    studentNumber: { type: String, required: true, unique: true },
    grade: { type: String, required: true },
    role: { 
        type: String, 
        enum: ['student', 'admin'], 
        default: 'student' 
    },

    clubs: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Club' }]
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);