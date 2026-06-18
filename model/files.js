const mongoose = require("mongoose");

const fileSchema = new mongoose.Schema({
    filename: String,
    originalname: String,
    size: Number,

    uploadedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "user"
    },

    likes: {
        type: Array,
        default: []
    },

    comments: [
        {
            text: String,
            createdAt: { type: Date, default: Date.now }
        }
    ]
});

module.exports = mongoose.model("files", fileSchema);