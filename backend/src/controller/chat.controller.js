import { generateStreamToken } from "../config/stream.js"

export const generateStreamTokenController = async (req, res) => {
    try {
        const token = await generateStreamToken(req.user.id);
        res.status(200).json({ token });
    } catch (error) {
        console.error('Error generating Stream token:', error);
        res.status(500).json({ message: error.message });
    }
}