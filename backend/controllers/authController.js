const User = require('../models/User');
const bcrypt = require('bcryptjs');

exports.register = async (req, res) => {
    try {
        let { username, email, password, studentNumber, grade, role } = req.body;

        email = email.toLowerCase();

        const existingUser = await User.findOne({ email });
        if (existingUser) return res.status(400).json({ message: 'Email zaten kullanılıyor.' });

        const finalRole = role || 'student';
        let finalStudentNumber = studentNumber;
        let finalGrade = grade;

        if (finalRole === 'admin') {

            finalStudentNumber = `ADMIN-${Date.now()}`; 
            finalGrade = 'Yönetim';
        } else {

            const existingStudent = await User.findOne({ studentNumber });
            if (existingStudent) return res.status(400).json({ message: 'Bu okul numarası zaten kayıtlı.' });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const newUser = new User({ 
            username, 
            email, 
            password: hashedPassword,
            studentNumber: finalStudentNumber,
            grade: finalGrade,
            role: finalRole 
        });
        
        await newUser.save();

        res.status(201).json({ message: 'Kullanıcı başarıyla kaydedildi!' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.login = async (req, res) => {
    try {
        let { email, password } = req.body;
        
        email = email.toLowerCase();

        const user = await User.findOne({ email });
        if (!user) return res.status(400).json({ message: 'Kullanıcı bulunamadı' });

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) return res.status(400).json({ message: 'Şifre yanlış' });

        res.status(200).json({ 
            message: 'Giriş başarılı!', 
            username: user.username,
            userId: user._id,
            role: user.role 
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};