const mongoose = require('mongoose');

const announcementSchema = new mongoose.Schema({
    title: { type: String, required: true },
    content: { type: String, required: true },
    
    club: { 
        type: mongoose.Schema.Types.ObjectId, 
        ref: 'Club',
        required: true 
    }
}, { timestamps: true });

module.exports = mongoose.model('Announcement', announcementSchema);