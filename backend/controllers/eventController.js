const Event = require('../models/Event');
const Club = require('../models/Club');
const User = require('../models/User');

exports.getAllEvents = async (req, res) => {
    try {
        const events = await Event.find()
            .populate('club', 'name manager') 
            .sort({ date: 1 });
        res.status(200).json(events);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.createEvent = async (req, res) => {
    try {
        const { title, description, date, location, clubId, userId } = req.body;

        const club = await Club.findById(clubId);
        if (!club) return res.status(404).json({ message: 'Kulüp bulunamadı' });

        if (club.manager.toString() !== userId) {
            return res.status(403).json({ message: 'Sadece kulüp yöneticisi etkinlik oluşturabilir.' });
        }

        const newEvent = new Event({
            title,
            description,
            date,
            location,
            club: clubId
        });

        await newEvent.save();
        res.status(201).json(newEvent);

    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.deleteEvent = async (req, res) => {
    try {
        const { eventId } = req.params;
        const { userId } = req.body;

        const event = await Event.findById(eventId).populate('club');
        if (!event) return res.status(404).json({ message: 'Etkinlik bulunamadı' });

        const user = await User.findById(userId);

        if (event.club.manager.toString() !== userId && user.role !== 'admin') {
            return res.status(403).json({ message: 'Bu etkinliği silme yetkiniz yok.' });
        }

        await Event.findByIdAndDelete(eventId);
        res.status(200).json({ message: 'Etkinlik başarıyla iptal edildi.' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};