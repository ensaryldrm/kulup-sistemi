const Announcement = require('../models/Announcement');
const Club = require('../models/Club');

exports.getAllAnnouncements = async (req, res) => {
    try {
        const announcements = await Announcement.find()
            .populate('club', 'name manager')
            .sort({ createdAt: -1 });
        res.status(200).json(announcements);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.createAnnouncement = async (req, res) => {
    try {
        const { title, content, clubId, userId } = req.body;

        const club = await Club.findById(clubId);
        if (!club) return res.status(404).json({ message: 'Kulüp bulunamadı' });

        if (club.manager.toString() !== userId) {
            return res.status(403).json({ message: 'Sadece kulüp yöneticisi duyuru yapabilir.' });
        }

        const newAnnouncement = new Announcement({
            title,
            content,
            club: clubId
        });

        await newAnnouncement.save();
        res.status(201).json(newAnnouncement);

    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.deleteAnnouncement = async (req, res) => {
    try {
        const { id } = req.params;
        const { userId } = req.body;

        const announcement = await Announcement.findById(id).populate('club');
        if (!announcement) return res.status(404).json({ message: 'Duyuru bulunamadı' });

        const user = await require('../models/User').findById(userId);

        if (announcement.club.manager.toString() !== userId && user.role !== 'admin') {
            return res.status(403).json({ message: 'Yetkiniz yok.' });
        }

        await Announcement.findByIdAndDelete(id);
        res.status(200).json({ message: 'Duyuru silindi.' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};