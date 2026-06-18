const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({

    // ======================
    // AUTH BASIC INFO
    // ======================
    username: {
        type: String,
        required: true,
        trim: true
    },

    email: {
        type: String,
        required: true,
        unique: true,
        trim: true
    },

    password: {
        type: String,
        required: true
    },

    age: {
        type: Number,
        default: null
    },

    // ======================
    // PROFILE DATA (NEW)
    // ======================
    bio: {
        type: String,
        default: ""
    },

    profilePic: {
        type: String,
        default: "/uploads/default-profile.png"
    },

    coverImage: {
        type: String,
        default: "/uploads/default-cover.jpg"
    },

    socialLinks: {
        instagram: { type: String, default: "" },
        twitter: { type: String, default: "" },
        linkedin: { type: String, default: "" },
        github: { type: String, default: "" }
    },

    // ======================
    // RELATIONS
    // ======================
    post: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: "post"
    }],

    comment: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: "comment"
    }],

    // ======================
    // AUTH FEATURES
    // ======================
    resetPasswordToken: {
        type: String,
        default: null
    },

    resetPasswordExpires: {
        type: Date,
        default: null
    },

    isVerified: {
        type: Boolean,
        default: false
    }

}, {
    timestamps: true
});

module.exports = mongoose.model("user", userSchema);