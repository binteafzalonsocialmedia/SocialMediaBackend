# 🚀 Social Media Backend

A backend application for a social media platform built using **Node.js**, **Express.js**, and **MongoDB**. It provides secure authentication, user management, profile management, and social media functionalities through RESTful APIs.

---

# ✨ Features

## 🔐 Authentication

- User Registration
- User Login
- User Logout
- JWT Authentication
- Cookie-Based Authentication
- Password Hashing using bcrypt
- Protected Routes

---

## 👤 User Management

- View User Profile
- Edit User Profile
- Upload Profile Picture

---

## 📝 Post Management

- Create Posts
- View Posts
- Edit Posts
- Delete Posts

---

## ❤️ Social Features

- Like & Unlike Posts
- Comment on Posts


---

## 🛡️ Security

- JWT Authorization
- Password Encryption
- Cookie Management
- Error Handling

---

# 🛠️ Tech Stack

## Backend

- Node.js
- Express.js

## Database

- MongoDB
- Mongoose

## Authentication

- JWT
- bcrypt
- Cookie Parser

## Packages

- Multer
- Nodemailer

## Development Tools

- Git
- GitHub
- Postman
- VS Code

---

# 📂 Project Structure

```text
SocialMediaBackend/
│
├── models/
├── uploads/
├── views/
├── app.js
├── package.json
├── package-lock.json
└── README.md
```

---

# ⚙️ Installation

## Clone Repository

```bash
git clone https://github.com/binteafzalonsocialmedia/SocialMediaBackend.git
```

## Navigate to Project

```bash
cd SocialMediaBackend
```

## Install Dependencies

```bash
npm install
```

## Run the Server

```bash
npm start
```

or

```bash
nodemon app.js
```

---



# 📌 API Endpoints

## Authentication

- `POST /register`
- `POST /login`
- `POST /logout`
- `POST /forgot-password`
- `POST /reset-password`

## Users

- `GET /profile`
- `PUT /profile`
- `GET /users/:id`

## Posts

- `GET /posts`
- `POST /posts`
- `PUT /posts/:id`
- `DELETE /posts/:id`

## Social

- `POST /follow/:id`
- `POST /unfollow/:id`
- `POST /like/:id`
- `POST /comment/:id`

---

# 🚀 Future Improvements

- Real-time Chat
- Notifications
- Stories
- Search Users
- Email Verification
- Two-Factor Authentication (2FA)

---

# 👨‍💻 Author

**Fatima Afzal**

GitHub: https://github.com/binteafzalonsocialmedia

LinkedIn: https://linkedin.com/in/Bint-e-Afzal

---

# ⭐ Support

If you found this project helpful, consider giving it a ⭐ on GitHub.
