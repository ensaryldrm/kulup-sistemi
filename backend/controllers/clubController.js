const User = require('../models/User');
const Club = require('../models/Club');
const Event = require('../models/Event');
const Announcement = require('../models/Announcement');

exports.getAllClubs = async (req, res) => {
    try {
        const clubs = await Club.find();
        res.status(200).json(clubs);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.getUserClubs = async (req, res) => {
    try {
        const user = await User.findById(req.params.userId).populate('clubs');
        if (!user) return res.status(404).json({ message: 'Kullanıcı bulunamadı' });
        res.status(200).json(user.clubs);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.createClub = async (req, res) => {
    try {
        const { name, desc, userId } = req.body;

        const existingClub = await Club.findOne({ name });
        if (existingClub) return res.status(400).json({ message: 'Bu isimde bir kulüp zaten var.' });

        const newClub = new Club({ name, desc, manager: userId });
        await newClub.save();

        const user = await User.findById(userId);
        user.clubs.push(newClub._id);
        await user.save();

        res.status(201).json(newClub);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.joinClub = async (req, res) => {
    try {
        const user = await User.findById(req.params.userId);
        const club = await Club.findById(req.params.clubId);

        if (!user || !club) return res.status(404).json({ message: 'Bulunamadı' });

        if (!user.clubs.includes(club._id)) {
            user.clubs.push(club._id);
            await user.save();
        }
        res.status(200).json(user.clubs);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.leaveClub = async (req, res) => {
    try {
        const user = await User.findById(req.params.userId);
        const club = await Club.findById(req.params.clubId);

        if (!user) return res.status(404).json({ message: 'Kullanıcı bulunamadı' });

        if (club.manager.toString() === req.params.userId) {
            return res.status(400).json({ message: 'Kulüp yöneticisi kulüpten ayrılamaz.' });
        }

        user.clubs = user.clubs.filter(id => id.toString() !== req.params.clubId);
        await user.save();
        res.status(200).json(user.clubs);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.deleteClub = async (req, res) => {
    try {
        const { clubId } = req.params;
        const { userId } = req.body;

        const club = await Club.findById(clubId);
        const user = await User.findById(userId);

        if (!club) return res.status(404).json({ message: 'Kulüp bulunamadı' });

        if (club.manager.toString() !== userId && user.role !== 'admin') {
            return res.status(403).json({ message: 'Yetkiniz yok.' });
        }

        await Event.deleteMany({ club: clubId });
        await Announcement.deleteMany({ club: clubId });

        await User.updateMany(
            { clubs: clubId },
            { $pull: { clubs: clubId } }
        );

        await Club.findByIdAndDelete(clubId);

        res.status(200).json({ message: 'Kulüp ve ait olduğu tüm veriler başarıyla silindi.' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};