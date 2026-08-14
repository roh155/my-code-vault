const express = require('express');
const mongoose = require('mongoose');
const Snippet = require('./models/Snippet'); 
const authRoutes = require('./routes/auth');
require('dotenv').config();
const cors = require('cors');
const jwt = require('jsonwebtoken'); // 🔐 टोकन चेक करने के लिए

const app = express();
app.use(cors());
app.use(express.json()); 
app.use('/api/auth', authRoutes);

// अलमारी (MongoDB) से कनेक्शन
mongoose.connect(process.env.MONGO_URI)
    .then(() => console.log("अलमारी (MongoDB) से कनेक्शन सफलतापूर्वक जुड़ गया! 🗄️"))
    .catch((err) => console.log("अलमारी से जुड़ने में एरर आ गया:", err));

app.get('/', (req, res) => {
    res.send("Code Vault का इंजन चालू हो गया है! 🚀");
});

// 🛡️ VIP गार्ड: यह फंक्शन चेक करेगा कि यूज़र लॉगिन है या नहीं
const fetchuser = (req, res, next) => {
    const token = req.header('auth-token'); // फ्रंटएंड से टोकन लेंगे
    if (!token) return res.status(401).json({ error: "बिना टोकन के अंदर आना मना है!" });
    try {
        const data = jwt.verify(token, "supersecretkey");
        req.user = data; // टोकन में से यूज़र की ID निकाल ली
        next(); // गार्ड ने अंदर जाने दिया
    } catch (error) {
        res.status(401).json({ error: "टोकन गलत है!" });
    }
};

// --- POST: नया कोड सेव करना (अब सिर्फ लॉगिन यूज़र के लिए) ---
app.post('/api/snippets', fetchuser, async (req, res) => {
    try {
        const { title, code, language, category } = req.body;
        const newSnippet = new Snippet({
            title, code, language, category,
            user: req.user.id // 👤 कोड के साथ यूज़र की ID भी सेव कर दी
        });
        await newSnippet.save();
        res.status(201).json({ message: "आपका कोड सुरक्षित रख दिया गया है! 🎉", data: newSnippet });
    } catch (error) {
        res.status(500).json({ error: "गड़बड़ हो गई।" });
    }
});

// --- GET: सारा कोड देखना (अब सिर्फ उसी यूज़र के कोड दिखेंगे जो लॉगिन है) ---
app.get('/api/snippets', fetchuser, async (req, res) => {
    try {
        // अलमारी में सिर्फ उसी के कोड ढूँढो जिसकी ID टोकन से मैच करती है
        const userSnippets = await Snippet.find({ user: req.user.id });
        res.status(200).json({ data: userSnippets });
    } catch (error) {
        res.status(500).json({ error: "कोड निकालने में गड़बड़ हो गई।" });
    }
});

// --- PUT: कोड अपडेट करना ---
app.put('/api/snippets/:id', fetchuser, async (req, res) => {
    try {
        let snippet = await Snippet.findById(req.params.id);
        if (!snippet) return res.status(404).json({ message: "कोड नहीं मिला!" });

        // चेक करो कि क्या यह कोड उसी का है जो अपडेट कर रहा है
        if (snippet.user.toString() !== req.user.id) {
            return res.status(401).json({ message: "आप दूसरों का कोड नहीं बदल सकते!" });
        }

        snippet = await Snippet.findByIdAndUpdate(req.params.id, req.body, { new: true });
        res.status(200).json({ message: "कोड अपडेट हो गया! 🛠️", data: snippet });
    } catch (error) {
        res.status(500).json({ error: "अपडेट करने में गड़बड़ हो गई।" });
    }
});

// --- DELETE: कोड मिटाना ---
app.delete('/api/snippets/:id', fetchuser, async (req, res) => {
    try {
        let snippet = await Snippet.findById(req.params.id);
        if (!snippet) return res.status(404).json({ message: "कोड नहीं मिला!" });

        // चेक करो कि क्या यह कोड उसी का है जो डिलीट कर रहा है
        if (snippet.user.toString() !== req.user.id) {
            return res.status(401).json({ message: "आप दूसरों का कोड नहीं मिटा सकते!" });
        }

        await Snippet.findByIdAndDelete(req.params.id);
        res.status(200).json({ message: "कोड डिलीट हो गया! 🗑️" });
    } catch (error) {
        res.status(500).json({ error: "डिलीट करने में गड़बड़ हो गई।" });
    }
});

app.listen(5000, () => {
    console.log("सर्वर पोर्ट 5000 पर बिल्कुल सही दौड़ रहा है...");
});