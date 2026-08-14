const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

// 1️⃣ SIGN UP (नया अकाउंट बनाना)
router.post('/signup', async (req, res) => {
    try {
        const { name, email, password } = req.body;
        
        // चेक करें कि इस ईमेल से पहले ही कोई अकाउंट तो नहीं है
        let user = await User.findOne({ email });
        if (user) {
            return res.status(400).json({ message: "यह ईमेल पहले से मौजूद है!" });
        }

        // पासवर्ड को लॉक (Encrypt) करना
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        // नया यूज़र डेटाबेस में सेव करना
        user = new User({ name, email, password: hashedPassword });
        await user.save();

        res.status(201).json({ message: "अकाउंट सफलतापूर्वक बन गया! 🚀" });
    } catch (err) {
        res.status(500).json({ message: "सर्वर में कुछ गड़बड़ है", error: err });
    }
});

// 2️⃣ LOGIN (अकाउंट में घुसना)
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        // चेक करें कि यूज़र डेटाबेस में है या नहीं
        const user = await User.findOne({ email });
        if (!user) {
            return res.status(400).json({ message: "ईमेल या पासवर्ड गलत है!" });
        }

        // पासवर्ड मैच करना
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(400).json({ message: "ईमेल या पासवर्ड गलत है!" });
        }

        // VIP पास (Token) बनाना ताकि यूज़र अपने कोड देख सके
        const token = jwt.sign({ id: user._id }, "supersecretkey", { expiresIn: "1h" });

        res.json({ 
            message: "लॉगिन सफल!", 
            token, 
            user: { id: user._id, name: user.name, email: user.email } 
        });
    } catch (err) {
        res.status(500).json({ message: "सर्वर में कुछ गड़बड़ है", error: err });
    }
});

module.exports = router;