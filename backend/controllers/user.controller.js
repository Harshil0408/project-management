import { User } from "../models/user.schema.js";
import bcrypt from 'bcrypt'

const getUserProfile = async (req, res) => {
    try {
        const user = await User.findById(req.user._id);

        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }
        delete user.password;

        res.status(200).json(user);

    } catch (error) {
        console.log("Error in getUserProfile controller", error);
        res.status(500).json({
            message: "Internal server error"
        })
    }
}

const updateUserProfile = async (req, res) => {
    try {
        const { name, profilePicture } = req.body;

        const user = await User.findById(req.user._id);

        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        user.name = name;
        user.profilePicture = profilePicture;

        await user.save();

        res.status(200).json(user);

    } catch (error) {
        console.log("Error in updateUserProfile controller", error);
        res.status(500).json({
            message: "Internal server error"
        })
    }
}

const changePassword = async (req, res) => {
    try {
        const { currentPassword, newPassword, confirmPassword } = req.body;

        const user = await User.findById(req.user._id).select("password");

        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        if (newPassword !== confirmPassword) {
            return res.status(400).json({
                message: "New password and confirm password do not match"
            })
        }

        const isValidPassword = await bcrypt.compare(
            currentPassword,
            user.password
        )

        if (!isValidPassword) {
            return res.status(400).json({
                message: "Old password is invalid"
            })
        }

        const hashedPassword = await bcrypt.hash(newPassword, 10);

        user.password = hashedPassword;
        await user.save();

        res.status(200).json({ message: "Password updated successfully!" })

    } catch (error) {
        console.log("Error in changePassword controller", error);
        res.status(500).json({
            message: "Internal server error"
        })
    }
}

export {
    getUserProfile,
    updateUserProfile,
    changePassword,
}