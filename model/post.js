const mongoose = require("mongoose");

const postSchema = new mongoose.Schema({

    postData: String,
    image: String,

    date: {
        type: Date,
        default: Date.now
    },

    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "user"
    },

    // FIXED: likes comparison works properly
    likes: [
        {
            type: mongoose.Schema.Types.ObjectId,
            ref: "user"
        }
    ],

    // FIXED: embedded comments only (no separate comment model)
    comments: [
        {
            userId: {
                type: mongoose.Schema.Types.ObjectId,
                ref: "user"
            },
            text: String,
            createdAt: {
                type: Date,
                default: Date.now
            }
        }
    ]

});

module.exports = mongoose.model("post", postSchema);