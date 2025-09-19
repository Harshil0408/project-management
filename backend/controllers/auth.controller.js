import { User } from "../models/user.schema.js";
import bcrypt from 'bcrypt'
import jwt from 'jsonwebtoken'
import { sendEmail } from "../libs/send-email.js";
import aj from "../libs/arcjet.js";
import mongoose from "mongoose";
import { Verification } from "../models/verification.schema.js";

const registerUser = async (req, res) => {
    try {
        const { email, name, password } = req.body;

        const decision = await aj.protect(req, { email });
        if (decision.isDenied()) {
            return res.status(403).json({ error: "Invalid email address" });
        }

        const existingUser = await User.findOne({ email }).lean();
        if (existingUser) {
            return res.status(400).json({ message: "Email address already in use" });
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const newUser = await User.create({
            email,
            password: hashedPassword,
            name,
        });

        const verificationToken = jwt.sign(
            { userId: newUser._id, purpose: "email-verification" },
            process.env.JWT_SECRET,
            { expiresIn: "1h" }
        );

        await Verification.create({
            userId: newUser._id,
            token: verificationToken,
            expiresAt: new Date(Date.now() + 60 * 60 * 1000), // 1h
        });

        const verificationLink = `${process.env.FRONTEND_URL}/verify-email?token=${verificationToken}`;
        const emailBody = `<p>Click <a href="${verificationLink}">here</a> to verify your email</p>`;
        const emailSubject = "Verify your email";

        sendEmail(email, emailSubject, emailBody).catch((err) => {
            console.error("Failed to send email:", err);
        });

        return res.status(201).json({
            message: "Account created. Please check your email to verify your account.",
        });

    } catch (error) {
        console.log("Error in register controller", error);
        return res.status(500).json({ message: "Internal server error" });
    }
};


const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;

        const user = await User.findOne({ email })
            .select("+password")
            .lean();

        if (!user) {
            return res.status(400).json({ message: "Invalid email or password" });
        }

        if (!user.isEmailVerified) {
            const existingVerification = await Verification.findOne({
                userId: user._id,
                expiresAt: { $gt: new Date() },
            }).lean();

            if (!existingVerification) {
                const verificationToken = jwt.sign(
                    { userId: user._id, purpose: "email-verification" },
                    process.env.JWT_SECRET,
                    { expiresIn: "1h" }
                );

                await Verification.create({
                    userId: user._id,
                    token: verificationToken,
                    expiresAt: new Date(Date.now() + 60 * 60 * 1000),
                });

                const verificationLink = `${process.env.FRONTEND_URL}/verify-email?token=${verificationToken}`;
                const emailBody = `<p>Click <a href="${verificationLink}">here</a> to verify your email</p>`;
                const emailSubject = "Verify your email";

                sendEmail(email, emailSubject, emailBody).catch((err) =>
                    console.error("Email sending failed:", err)
                );
            }

            return res.status(400).json({
                message:
                    "Email not verified. A verification link has been sent to your email.",
            });
        }

        const isValidPassword = await bcrypt.compare(password, user.password);
        if (!isValidPassword) {
            return res.status(400).json({ message: "Invalid email or password" });
        }

        const token = jwt.sign(
            { userId: user._id, purpose: "login" },
            process.env.JWT_SECRET,
            { expiresIn: "7d" }
        );

        await User.updateOne(
            { _id: user._id },
            { $set: { lastLogin: new Date() } }
        );

        const { password: _, ...userData } = user;

        return res.status(200).json({
            message: "Login successful!",
            token,
            user: userData,
        });
    } catch (error) {
        console.error("Error in loginUser", error);
        return res.status(500).json({ message: "Internal server error" });
    }
};


const verifyEmail = async (req, res) => {
    try {
        const token = decodeURIComponent(req.query.token || req.body.token);

        if (!token) {
            return res.status(400).json({ message: "Token is required" });
        }

        const payload = jwt.verify(token, process.env.JWT_SECRET);

        if (!payload) {
            return res.status(401).json({ message: "Unauthorized!" });
        }

        const { userId, property } = payload;

        if (property !== "email-verification") {
            return res.status(401).json({ message: "Unauthorized" });
        }

        const verification = await Verification.findOne({
            userId: new mongoose.Types.ObjectId(userId),
            token
        });

        if (!verification) {
            return res.status(401).json({ message: "Unauthorized" });
        }

        if (verification.expiresAt < new Date()) {
            return res.status(401).json({ message: "Token expired" });
        }

        const user = await User.findById(userId);
        if (!user) return res.status(404).json({ message: "User not found" });

        if (user.isEmailVerified) {
            return res.status(400).json({ message: "Email already verified!" });
        }

        user.isEmailVerified = true;
        await user.save();
        await Verification.findByIdAndDelete(verification._id);

        return res.status(200).json({ message: "Email verified successfully!" });

    } catch (error) {
        console.error("Error in verifyEmail", error);
        return res.status(500).json({ message: "Internal server error!" });
    }
};

const resetPasswordRequest = async (req, res) => {
    try {
        const { email } = req.body;

        const user = await User.findOne({ email });

        if (!user) {
            return res.status(400).json({ message: "User not found" })
        }

        if (!user.isEmailVerified) {
            return res.status(400).json({ message: "Please verify your email first!" })
        }


        const existingVerification = await Verification.findOne({
            userId: user._id
        })

        if (existingVerification && existingVerification.expiresAt < new Date()) {
            return res.status(400).json({ message: "Reset password request alredy sent!" })
        }

        const resetPasswordToken = jwt.sign(
            { userId: user._id, purpose: "reset-password" },
            process.env.JWT_SECRET,
            { expiresIn: '15m' }
        );

        await Verification.create({
            userId: user._id,
            token: resetPasswordToken,
            expiresAt: new Date(Date.now() + 1 * 60 * 60 * 1000)
        })

        const verificationLink = `${process.env.FRONTEND_URL}/verify-email?token=${resetPasswordToken}`;
        const emailBody = `<p>Click <a href="${verificationLink}">here</a> to verify your email</p>`;
        const emailSubject = "Verify your email";

        const isEmailSent = await sendEmail(email, emailSubject, emailBody);

        if (!isEmailSent) {
            return res.status(500).json({
                message: "Failed to send reset password email"
            })
        }

        res.status(200).json({ message: "Reset password email sent!" })

    } catch (error) {
        return res.status(500).json({ message: "Internals server error" })
    }
}

const verifyResetPasswordTokenAndResetPassword = async () => {
    try {
        const { token, newPassword, confirmPassword } = req.body;

        const payload = jwt.verify(token, process.env.JWT_SECRET);

        if (!payload) {
            return res.status(401).json({ message: "Unautorized" })
        }

        const { userId, purpose } = payload;

        if (purpose !== 'reset-password') {
            return res.status(401).json({ message: "Unauthorized" })
        }

        const verification = await Verification.findOne({
            userId,
            token
        })

        if (!verification) {
            return res.status(401).json({ message: "Unauthorized" })
        }

        const isTokenExpired = await Verification.expiresIn < new Date();

        if (isTokenExpired) {
            return res.status(400).json({ message: "Token expired!" })
        }

        const user = await User.findById(userId)

        if (!user) {
            return res.status(401).json({ message: "Unauthorized" })
        }

        if (newPassword !== confirmPassword) {
            return res.status(400).json({ message: "Password do not match" })
        }

        const salt = await bcrypt.genSalt(10);

        const hashedPassword = await bcrypt.hash(newPassword, salt);

        user.password = hashedPassword;
        await user.save();

        await Verification.findByIdAndDelete(verification._id);

    } catch (error) {
        console.log("Error in reset password controller", error);
        return res.status(500).json({ message: "Internal server error" })
    }
}

export {
    registerUser,
    loginUser,
    verifyEmail,
    resetPasswordRequest,
    verifyResetPasswordTokenAndResetPassword
}