const mongoose = require('mongoose');

const snippetSchema = new mongoose.Schema({
    user: { 
        type: mongoose.Schema.Types.ObjectId, 
        ref: 'User' 
    }, // 👤 नया: यह बताएगा कि यह कोड किस यूज़र का है
    title: { type: String, required: true },
    code: { type: String, required: true },
    language: { type: String, required: true },
    category: { type: String }
});

module.exports = mongoose.model('Snippet', snippetSchema);