import { upsertStreamUser } from '../config/stream.js';
import User from '../models/User.js';
import jwt from 'jsonwebtoken';

export const signup = async (req, res) => {
    const { fullname, email, password } = req.body;

    try {
        if (!fullname || !email || !password) {
            console.log('Validation error: Missing fields', { fullname, email, password });
            return res.status(400).json({ message: 'Please provide all required fields' });
        }

        if (password.length < 6) {
            return res.status(400).json({ message: 'Password must be at least 6 characters long' });
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            return res.status(400).json({ message: 'Please provide a valid email address' });
        }

        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({ message: 'Email is already in use' });
        }
        // Generate a random number between 1 and 100 for avatar selection
        const idx = Math.floor(Math.random() * 100) + 1;
        // Use the random number to create a unique avatar URL
        const randomAvatar = `https://api.dicebear.com/7.x/avataaars/svg?seed=${idx}`;
        // Create the new user with the generated avatar URL
        const newUser = await User.create({
            fullname,
            email,
            password,
            profilePicture: randomAvatar
        })
        
        try {
            await upsertStreamUser({
                id: newUser._id.toString(),
                name: newUser.fullname,
                image: newUser.profilePicture || ""
            });
            console.log(`Stream user created/updated for ${newUser.fullname}`);
        } catch (error) {
            console.error('Error upserting Stream user:', error);
        }

        const token = jwt.sign({ userId: newUser._id }, process.env.JWT_SECRET, { expiresIn: '7d' });
        // Set the token in an HTTP-only cookie
        res.cookie('token', token, {
            maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
            httpOnly: true,
            sameSite: 'strict',
            secure: process.env.NODE_ENV === 'production'
        })

        return res.status(201).json({ success: true, data: { user: newUser } });
    } catch (error) {
        console.error("Error in signup controller:", error);
        return res.status(500).json({ message: 'Internal server error' });
    }
}

export const login = async (req, res) => {
    const { email, password } = req.body;

    try {
        if (!email || !password) {
            return res.status(400).json({ message: 'Please provide both email and password' });
        }

        const user = await User.findOne({ email });
        if (!user) {
            return res.status(400).json({ message: 'Invalid email or password' });
        }

        const isPasswordCorrect = await user.matchPassword(password);
        if (!isPasswordCorrect) {
            return res.status(400).json({ message: 'Invalid email or password' });
        }

        const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' });

        res.cookie('token', token, {
            maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
            httpOnly: true,
            sameSite: 'strict',
            secure: process.env.NODE_ENV === 'production'
        })

        res.status(200).json({ success: true, data: { user } });
    } catch (error) {
        console.error("Error in login controller:", error);
        res.status(500).json({ message: 'Internal server error' });
    }
}

export const logout = async (req, res) => {
    try {
        res.clearCookie('token');
        res.status(200).json({ success: true, message: 'Logged out successfully' });
    } catch (error) {
        console.error("Error in logout controller:", error);
        res.status(500).json({ message: 'Internal server error' });
    }
}

export const onboard = async (req, res) => {
    try {
        const userId = req.user._id;

        const { fullname, bio, nativeLanguage, learningLanguage, location } = req.body;

        if (!fullname || !bio || !nativeLanguage || !learningLanguage || !location) {
            return res.status(400).json({
                message: "Please provide all required fields",
                missingFields: [!fullname && 'fullname', !bio && 'bio', !nativeLanguage && 'nativeLanguage', !learningLanguage && 'learningLanguage', !location && 'location'].filter(Boolean)
            });
        }

        const updatedUser = await User.findByIdAndUpdate(userId, {
            ...req.body,
            isOnboarded: true
        }, { new: true }).select("-password");

        if (!updatedUser) {
            return res.status(404).json({ message: "User not found" });
        }

        try {
            const updatedStreamUserData = {
                id: updatedUser._id.toString(),
                name: updatedUser.fullname,
                image: updatedUser.profilePicture || ""
            }
            await upsertStreamUser(updatedStreamUserData);
            console.log(`Stream user updated for ${updatedUser.fullname}`);
        } catch (error) {
            console.error('Error upserting Stream user during onboarding:', error);
        }

        res.status(200).json({ success: true, data: { user: updatedUser } });
    } catch (error) {
        console.error("Error in onboard controller:", error);
        res.status(500).json({ message: "Internal server error" });
    }
}