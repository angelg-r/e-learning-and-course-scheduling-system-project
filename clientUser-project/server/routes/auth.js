const jwt = require("jsonwebtoken");
const express = require("express");
const bcrypt = require("bcryptjs");
const crypto = require("crypto");
const User = require("../models/User");
const PasswordReset = require("../models/PasswordReset");
const { isNonEmptyString, isValidEmail, isValidPassword } = require("../utils/security");
const { sendEmail } = require("../utils/notifications");

const router = express.Router();

// REGISTER TRAINEE
router.post("/register", async (req, res) => {
    try {
        const { fullName, email, password } = req.body;

        if (!isNonEmptyString(fullName, 120) || !isValidEmail(email) || !password) {
            return res.status(400).json({
                message: "Please provide a valid full name, email, and password."
            });
        }

        if (!isValidPassword(password)) {
            return res.status(400).json({
                message: "Password must be at least 8 characters long."
            });
        }

        const normalizedEmail = email.toLowerCase().trim();
        const existingUser = await User.findOne({ email: normalizedEmail });

        if (existingUser) {
            return res.status(409).json({
                message: "Email is already registered."
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const newUser = new User({
            fullName: fullName.trim(),
            email: normalizedEmail,
            password: hashedPassword,
            role: "trainee"
        });

        await newUser.save();

        res.status(201).json({
            message: "Registration successful!",
            user: {
                id: newUser._id,
                fullName: newUser.fullName,
                email: newUser.email,
                role: newUser.role
            }
        });
    } catch (error) {
        console.error("Registration error:", error);
        res.status(500).json({ message: "Registration failed." });
    }
});

// LOGIN
router.post("/login", async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!isValidEmail(email) || typeof password !== "string" || !password) {
            return res.status(400).json({
                message: "Valid email and password are required."
            });
        }

        const user = await User.findOne({
            email: email.toLowerCase().trim()
        });

        if (!user) {
            return res.status(401).json({
                message: "Invalid email or password."
            });
        }

        const isMatch = await bcrypt.compare(password, user.password);

        if (!isMatch) {
            return res.status(401).json({
                message: "Invalid email or password."
            });
        }

        const token = jwt.sign(
            { id: user._id, email: user.email, role: user.role },
            process.env.JWT_SECRET,
            { expiresIn: "1d" }
        );

        res.status(200).json({
            message: "Login successful!",
            token,
            user: {
                id: user._id,
                fullName: user.fullName,
                email: user.email,
                role: user.role
            }
        });
    } catch (error) {
        console.error("Login error:", error);
        res.status(500).json({ message: "Login failed." });
    }
});

// FORGOT PASSWORD (request 6-digit code)
router.post("/forgot-password", async (req, res) => {
    try {
        const { email } = req.body;
        if (!isValidEmail(email)) {
            return res.status(400).json({ message: "Please enter a valid email address." });
        }

        const normalizedEmail = email.toLowerCase().trim();
        const user = await User.findOne({ email: normalizedEmail });

        if (user) {
            const code = String(crypto.randomInt(100000, 1000000));
            const codeHash = await bcrypt.hash(code, 10);
            const expiresAt = new Date(Date.now() + 15 * 60 * 1000);

            await PasswordReset.deleteMany({ email: normalizedEmail });
            await PasswordReset.create({ email: normalizedEmail, codeHash, expiresAt });

            await sendEmail({
                userId: user._id,
                to: user.email,
                subject: "GRTI Portal — Password Reset Code",
                message: `Hi ${user.fullName},\n\nYour GRTI password reset code is: ${code}\n\nThis code expires in 15 minutes. If you did not request a reset, you can ignore this email.`,
                event: "password_reset"
            });
        }

        res.json({
            message: "If an account exists for that email, a 6-digit reset code has been sent."
        });
    } catch (error) {
        console.error("Forgot password error:", error);
        res.status(500).json({ message: "Could not process password reset request." });
    }
});

// RESET PASSWORD (verify 6-digit code & update password)
router.post("/reset-password", async (req, res) => {
    try {
        const { email, code, newPassword } = req.body;
        if (!isValidEmail(email) || !isNonEmptyString(code, 12) || !isValidPassword(newPassword)) {
            return res.status(400).json({
                message: "Valid email, 6-digit code, and new password (min 8 chars) are required."
            });
        }

        const normalizedEmail = email.toLowerCase().trim();
        const resetRecord = await PasswordReset.findOne({ email: normalizedEmail });

        if (!resetRecord || resetRecord.expiresAt < new Date()) {
            return res.status(400).json({ message: "Reset code is invalid or has expired." });
        }

        const validCode = await bcrypt.compare(code.trim(), resetRecord.codeHash);
        if (!validCode) {
            return res.status(400).json({ message: "Incorrect reset code." });
        }

        const hashedPassword = await bcrypt.hash(newPassword, 10);
        const updated = await User.findOneAndUpdate(
            { email: normalizedEmail },
            { password: hashedPassword },
            { new: true }
        );

        if (!updated) {
            return res.status(404).json({ message: "Account not found." });
        }

        await PasswordReset.deleteMany({ email: normalizedEmail });

        res.json({ message: "Password reset successful! You can now log in." });
    } catch (error) {
        console.error("Reset password error:", error);
        res.status(500).json({ message: "Failed to reset password." });
    }
});

module.exports = router;
