const mongoose = require('mongoose');

// यूज़र का डिज़ाइन (Schema)
const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },
    email: {
        type: String,
        required: true,
        unique: true // एक ईमेल से सिर्फ एक ही अकाउंट बन पाएगा
    },
    password: {
        type: String,
        required: true
    }
}, { timestamps: true }); // यह अपने आप अकाउंट बनने का टाइम सेव कर लेगा

module.exports = mongoose.model('User', userSchema);