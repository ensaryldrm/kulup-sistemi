const Club = require('../models/Club');
const Event = require('../models/Event');
const Announcement = require('../models/Announcement');

const fetch = (...args) => import('node-fetch').then(({ default: fetch }) => fetch(...args));

exports.chatWithAI = async (req, res) => {
    try {
        const { userMessage } = req.body;
        const apiKey = process.env.GEMINI_API_KEY;

        if (!apiKey) {
            return res.status(500).json({ error: "API Anahtarı bulunamadı." });
        }

        const [clubs, events, announcements] = await Promise.all([
            Club.find({}, 'name desc'),
            Event.find({}, 'title description date location').populate('club', 'name'),
            Announcement.find({}, 'title content').populate('club', 'name')
        ]);

        const clubListText = clubs.length > 0
            ? clubs.map(c => `- ${c.name}: ${c.desc}`).join("\n")
            : "Şu an kulüp yok.";

        const eventListText = events.length > 0
            ? events.map(e => {
                const dateStr = new Date(e.date).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' });
                const clubName = e.club ? e.club.name : "Bilinmeyen Kulüp";
                return `- [ETKİNLİK] ${e.title} (${clubName}): ${dateStr} tarihinde, ${e.location} konumunda. Açıklama: ${e.description}`;
            }).join("\n")
            : "Şu an planlanmış etkinlik yok.";

        const announceListText = announcements.length > 0
            ? announcements.map(a => {
                const clubName = a.club ? a.club.name : "Genel";
                return `- [DUYURU] ${clubName} Kulübü: ${a.title} - ${a.content}`;
            }).join("\n")
            : "Şu an güncel duyuru yok.";


        const prompt = `
        Sen Doğuş Üniversitesi Kulüp Yönetim Sistemi'nin süper zeka asistanısın. İsmin "Kampüs AI".
        
        ELİNDEKİ GÜNCEL VERİLER ŞUNLAR:
        
        === KULÜPLER ===
        ${clubListText}

        === ETKİNLİKLER (Gelecek Aktiviteler) ===
        ${eventListText}

        === DUYURULAR (Son Haberler) ===
        ${announceListText}

        KULLANICININ MESAJI: "${userMessage}"

        GÖREVİN:
        1. Kullanıcı etkinlik sorarsa (Örn: "Ne yapabilirim?", "Etkinlik var mı?"), yukarıdaki ETKİNLİKLER listesinden cevap ver.
        2. Kullanıcı haber sorarsa, DUYURULAR listesine bak.
        3. Kulüp sorarsa KULÜPLER listesine bak.
        4. Eğer listede olmayan bir şey sorulursa "Şu an sistemde buna dair bilgi yok ama belki yakında eklenir!" de.
        5. Tarihleri söylerken "Yarın", "Haftaya" gibi samimi ifadeler kullanmaya çalış (Bugünün tarihini baz alabilirsin).
        6. Üslubun: Samimi, enerjik, emoji kullanan bir öğrenci dostu gibi olsun.
        `;

        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                contents: [{ parts: [{ text: prompt }] }]
            })
        });

        const data = await response.json();

        if (!response.ok) {
            console.error("Google API Hatası:", data);
            return res.status(500).json({ error: `AI Hatası: ${data.error?.message || 'Bilinmeyen hata'}` });
        }

        const text = data.candidates[0].content.parts[0].text;
        res.status(200).json({ result: text });

    } catch (err) {
        console.error("Sunucu Hatası:", err);
        res.status(500).json({ error: "Şu an cevap veremiyorum, sunucuda sorun var." });
    }
};

exports.generateContent = async (req, res) => {
    try {
        const { promptType, topic } = req.body;
        const apiKey = process.env.GEMINI_API_KEY;

        let prompt = "";
        if (promptType === 'event') {
            prompt = `Bir üniversite kulübü için "${topic}" hakkında dikkat çekici, emojili ve heyecan verici kısa bir etkinlik açıklama metni yaz. Türkçe olsun.`;
        } else {
            prompt = `Bir öğrenci kulübü için "${topic}" hakkında resmi ama samimi, bilgilendirici kısa bir duyuru metni yaz. Türkçe olsun.`;
        }

        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] })
        });

        const data = await response.json();

        if (!response.ok) {
            return res.status(500).json({ error: "AI yanıt veremedi." });
        }

        const text = data.candidates[0].content.parts[0].text;
        res.status(200).json({ result: text });

    } catch (err) {
        console.error("Sunucu Hatası:", err);
        res.status(500).json({ error: "Yapay zeka yanıt veremedi." });
    }
};