const mongoose = require("mongoose");

const tweetSchema = new mongoose.Schema({
    tweetData: {
        type: String,
        required: true,
        maxlength: 280
    },

    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "user",
        required: true
    },

    createdAt: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model("Tweet", tweetSchema);