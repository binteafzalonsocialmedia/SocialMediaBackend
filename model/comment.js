const mongoose = require("mongoose");

const commentSchema = mongoose.Schema({
    commentData: String,
    date: {
        type: Date,
        default: Date.now
    },
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "user"
    },
});

module.exports = mongoose.model("comment", commentSchema);