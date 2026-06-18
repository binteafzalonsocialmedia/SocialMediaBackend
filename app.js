const express = require('express');
const jwt = require('jsonwebtoken');
const cookieParser = require('cookie-parser');
const bcrypt = require('bcrypt');
const mongoose = require('mongoose');
const path = require("path");
const mime = require("mime-types");
const multer = require("multer");
const fs = require("fs");
const crypto = require("crypto");
const nodemailer = require("nodemailer");



const app = express();
const router = express.Router();

app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(cookieParser());
app.use("/uploads", express.static("uploads"));

app.set("view engine", "ejs");

const userModel = require('./model/user');
const postModel = require('./model/post');
const Tweet = require("./model/Tweet");
const Files = require("./model/files");

mongoose.connect("mongodb://localhost:27017/socialmedia");




//-------------port 300----------------
app.get('/', (req, res) => {
    res.redirect("/login")
});


// ---------------- REGISTER ----------------
app.get("/register", (req, res) => {
    res.render("registration");
});
//----------------access----------------
app.post("/register", async (req, res) => {
    let { username, email, password } = req.body;
    let hash = await bcrypt.hash(password, 10);
    await userModel.create({
        username,
        email,
        password: hash
    });
    res.redirect("/login");
});


// ---------------- LOGIN ----------------
app.get("/login", (req, res) => {
    res.render("login");
});
app.post("/login", async (req, res) => {
    let { email, password } = req.body;
    let user = await userModel.findOne({ email });
    if (!user) return res.send("User not found");
    let match = await bcrypt.compare(password, user.password);
    if (!match) return res.send("Wrong password");
    let token = jwt.sign({ id: user._id }, "secret");
    res.cookie("token", token);
    res.redirect("/dashboard");
});


//-----------forgot password------------
app.get("/forgotpassword", async (req, res) => {
    res.render("forgotpassword")
});

//------------post request from email verification page--------------


app.post("/forgot-password", async (req, res) => {
    try {
        const { email } = req.body;

        const user = await User.findOne({ email });

        if (!user) {
            return res.status(404).send("User not found");
        }

        // Generate raw token
        const resetToken = crypto.randomBytes(32).toString("hex");

        // Hash token before storing in DB
        const hashedToken = crypto
            .createHash("sha256")
            .update(resetToken)
            .digest("hex");

        // Save hashed token and expiry
        user.resetPasswordToken = hashedToken;
        user.resetPasswordExpires = Date.now() + 15 * 60 * 1000;

        await user.save();

        // Create link with RAW token
        const resetLink =
            `http://localhost:3000/reset-password/${resetToken}`;

        // Gmail transporter
        const transporter = nodemailer.createTransport({
            service: "gmail",
            auth: {
                user: process.env.EMAIL,
                pass: process.env.EMAIL_PASS
            }
        });

        await transporter.sendMail({
            from: process.env.EMAIL,
            to: user.email,
            subject: "Reset Your Password",
            html: `
                <h2>Password Reset</h2>
                <p>Click the link below:</p>
                <a href="${resetLink}">${resetLink}</a>
                <p>This link expires in 15 minutes.</p>
            `
        });

        res.send("Reset link sent to your email.");

    } catch (err) {
        console.log(err);
        res.status(500).send("Server error");
    }
});






//------------dashboard---------
app.get("/dashboard", async (req, res) => {
    res.render("dashboard")
});

////////////////////////////////////////////
//------------tweets------------
app.get("/tweets", async (req, res) => {
    const tweets = await Tweet.find().populate("user");
    res.render("tweet", { tweets });
});
//--------access-----------
app.post("/tweet/read", async (req, res) => {
    let token = req.cookies.token;
    if (!token) {
        return res.send("login to continue")
    };
    let data = jwt.verify(token, "secret");

    await Tweet.create({
        tweetData: req.body.tweetData,
        user: req.user._id   // logged-in user ID
    });
    res.redirect("/tweets");
});
//----------------create tweet and store in database-----------------
app.post("/tweet/create", async (req, res) => {
    let token = req.cookies.token;
    if (!token) {
        return res.send("login to continue")
    };
    let data = jwt.verify(token, "secret");
    await Tweet.create({
        tweetData: req.body.tweetData,
        user: data.id
    });
    res.redirect("/tweets");
});
// ---------------- DELETE TWEET----------------
app.get("/tweet/delete/:id", async (req, res) => {
    await Tweet.findByIdAndDelete(req.params.id);
    res.redirect("/tweets");
});
//----------------EDIT TWEET------------------
app.get("/tweet/edit/:id", async (req, res) => {
    const tweet = await Tweet.findById(req.params.id);
    res.render("tweetedit", { tweet });
});

//////////////////////////////////////////////////
//----------posts----------
app.get("/post", async (req, res) => {
    res.redirect("/feed")
});
// ---------------- FEED ----------------
app.get("/feed", async (req, res) => {
    let posts = await postModel.find().populate("user");
    res.render("feed", { posts });
});
// ---------------- CREATE POST ----------------
app.post("/post/create", async (req, res) => {
    let token = req.cookies.token;
    if (!token) {
        return res.send("login to continue")
    };
    let data = jwt.verify(token, "secret");
    let post = await postModel.create({
        postData: req.body.postData,
        image: req.body.image,
        user: data.id
    });
    res.redirect("/feed");
});
// ---------------- LIKE (TOGGLE FIXED) ----------------
app.post("/post/like/:id", async (req, res) => {
    let token = req.cookies.token;
    if (!token) {
        return res.send("login to continue")
    };
    let data = jwt.verify(token, "secret");
    let post = await postModel.findById(req.params.id);
    let userId = data.id;
    let alreadyLiked = post.likes.some(
        id => id.toString() === userId
    );
    if (alreadyLiked) {
        post.likes = post.likes.filter(
            id => id.toString() !== userId
        );
    } else {
        post.likes.push(userId);
    }
    await post.save();
    res.redirect("/feed");
});
// ---------------- COMMENT (FIXED - EMBEDDED ONLY) ----------------
app.post("/comment/create/:postId", async (req, res) => {
    let token = req.cookies.token;
    if (!token) {
        return res.send("login to continue")
    };
    let data = jwt.verify(token, "secret");
    let post = await postModel.findById(req.params.postId);
    post.comments.push({
        userId: data.id,
        text: req.body.commentData
    });
    await post.save();
    res.redirect("/feed");
});
// ---------------- DELETE POST ----------------
app.get("/post/delete/:id", async (req, res) => {
    await postModel.findByIdAndDelete(req.params.id);
    res.redirect("/feed");
});
//----------Edit--------------
app.get("/post/edit/:id", async (req, res) => {
    let post = await postModel.findById(req.params.id);
    res.render("editPost", { post });
});
//-----change in edit ----------
app.post("/post/update/:id", async (req, res) => {
    await postModel.findByIdAndUpdate(
        req.params.id,
        {
            postData: req.body.postData,
            image: req.body.image
        });
    res.redirect("/feed");
});

//////////////////////////////////////////////////
//-----------file creation---------
// const fs = require("fs");
if (!fs.existsSync("./uploads")) {
    fs.mkdirSync("./uploads");
};

//------------files multer-----------------
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, "./uploads");
    },
    filename: function (req, file, cb) {
        cb(null, Date.now() + "-" + file.originalname);
    }
});
const upload = multer({
    storage,
    limits: {
        fileSize: 2 * 1024 * 1024 // 2 MB
    }
});
//------------------files page--------
app.get("/files", async (req, res) => {
    const files = await Files.find().populate("uploadedBy");
    res.render("fileupload", { files });
});
//-------------access/post file----------------
app.post("/file/upload", upload.single("file"),
    async (req, res) => {
        let token = req.cookies.token;
        if (!token) {
            return res.send("login to continue")
        };
        let data = jwt.verify(token, "secret");

        await Files.create({
            originalname: req.file.originalname,
            filename: req.file.filename,
            size: req.file.size,
            uploadedBy: data.id
        });
        res.redirect("/files");
    }
);
//--------------delete file ------------
app.get("/file/delete/:id", async (req, res) => {
    const file = await Files.findById(req.params.id);
    if (!file) return res.send("File not found");

    const filePath = path.join(__dirname, "uploads", file.filename);
    // delete from disk
    if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
    }
    // delete from DB
    await Files.findByIdAndDelete(req.params.id);
    res.redirect("/files");
});
//----------like file------------
app.post("/file/like/:id", async (req, res) => {
    try {
        const token = req.cookies.token;
        if (!token) {
            return res.status(401).send("Login required");
        }
        const data = jwt.verify(token, "secret");
        const userId = data.id;
        const file = await Files.findById(req.params.id);
        if (!file) {
            return res.status(404).send("File not found");
        }
        // ensure likes array exists
        if (!file.likes) {
            file.likes = [];
        }
        const alreadyLiked = file.likes.some(
            id => id.toString() === userId
        );
        if (alreadyLiked) {
            file.likes = file.likes.filter(
                id => id.toString() !== userId
            );
        } else {
            file.likes.push(userId);
        }
        await file.save();
        res.redirect("/files");
    } catch (err) {
        console.error("Like error:", err);
        res.status(500).send("Server error");
    }
});
//-----------comment file-------------
app.post("/file/comment/:id", async (req, res) => {
    let token = req.cookies.token;
    if (!token) {
        return res.send("login to continue")
    };
    let data = jwt.verify(token, "secret");
    let file = await Files.findById(req.params.id);
    if (!file) return res.status(404).send("File not found");
    file.comments.push({
        userId: data.id,
        text: req.body.commentData
    });
    await file.save();
    res.redirect("/files");
});
//--------file viewer---------
app.get("/file/view/:id", async (req, res) => {
    try {
        const file = await Files.findById(req.params.id);
        if (!file) {
            return res.status(404).send("File not found");
        }
        const filePath = path.join(__dirname, "uploads", file.filename);
        const contentType = mime.lookup(filePath) || "application/octet-stream";
        res.setHeader("Content-Type", contentType);
        // IMPORTANT: inline forces browser to open instead of download
        res.setHeader("Content-Disposition", "inline");
        res.sendFile(filePath);
    } catch (err) {
        console.log(err);
        res.status(500).send("Server error");
    }
});

//-------------download file------------------
app.get("/file/download/:id", async (req, res) => {
    const file = await Files.findById(req.params.id);
    if (!file) return res.status(404).send("File not found");
    const filePath = path.join(__dirname, "uploads", file.filename);
    res.download(filePath, file.originalname);
});


//---------logout-------------
app.get("/logout", async (req, res) => {
    res.send("LOGOUT , Login to your account to get start with app")
})

//-------profile page ---------
app.get("/profile", async (req, res) => {
    try {
        let token = req.cookies.token;
        if (!token) return res.redirect("/login");
        let decoded = jwt.verify(token, "secret");
        let user = await userModel.findById(decoded.id); // ✅ FIRST define
        return res.render("profile", {
            user: user
        });
    } catch (err) {
        console.log(err);
        res.status(500).send("Server error");
    }
});








//AUTH MOIDDLEWARE
function isLoggedIn(req, res, next) {
    try {
        let token = req.cookies.token;
        if (!token) return res.redirect("/login");
        let data = jwt.verify(token, "secret");
        req.user = data;
        next();
    } catch (err) {
        return res.redirect("/login");
    }
};

//GET PROFILE
app.get("/profile", isLoggedIn, async (req, res) => {
    try {
        let user = await user.findById(req.user.id);
        res.render("profile", { user });
    } catch (err) {
        console.log(err);
        res.status(500).send("Server error");
    }
});

//update profile text
app.post("/profile/update", isLoggedIn, async (req, res) => {
    try {
        const { username, bio, instagram, twitter, linkedin, github } = req.body;
        await user.findByIdAndUpdate(req.user.id, {
            username,
            bio,
            instagram,
            twitter,
            linkedin,
            github
        });
        res.redirect("/profile");
    } catch (err) {
        console.log(err);
        res.status(500).send("Server error");
    }
});

//update image
app.post("/profile/upload-images", isLoggedIn, upload.fields([
    { name: "profilePic", maxCount: 1 },
    { name: "coverImage", maxCount: 1 }
]),
    async (req, res) => {
        try {
            let updateData = {};
            if (req.files.profilePic) {
                updateData.profilePic = "/uploads/" + req.files.profilePic[0].filename;
            }
            if (req.files.coverImage) {
                updateData.coverImage = "/uploads/" + req.files.coverImage[0].filename;
            }
            await user.findByIdAndUpdate(req.user.id, updateData);
            res.redirect("/profile");
        } catch (err) {
            console.log(err);
            res.status(500).send("Server error");
        }
    }
);

// ---------------- SERVER ----------------
app.listen(3000, () => {
    console.log("Server is START now.");
});