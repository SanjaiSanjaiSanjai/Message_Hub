import mongoose from "mongoose";
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema(
    {
        fullname: {
            type: String,
            required: true,
        },
        email: {
            type: String,
            required: true,
        },
        password: {
            type: String,
            required: true,
            minlength: 6,
        },
        bio: {
            type: String,
            default: '',
        },
        profilePicture: {
            type: String,
            default: '',
        },
        nativeLanguage: {
            type: String,
            default: '',
        },
        learningLanguage: {
            type: String,
            default: '',
        },
        location: {
            type: String,
            default: '',
        },
        isOnboarded: {
            type: Boolean,
            default: false,
        },
        friends: [{
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
        }]
    },
    {
        timestamps: true
    }
);

// Hash the password before saving the user
userSchema.pre('save', async function (next) {
    if (!this.isModified('password')) {
        return next();
    }
    try {
        const salt = await bcrypt.genSalt(10);
        this.password = await bcrypt.hash(this.password, salt);
        next();
    } catch (error) {
        next(error);
    }
});
// Method to compare entered password with hashed password in the database
userSchema.methods.matchPassword = async function (enteredPassword) {
    const isPasswordMatch = await bcrypt.compare(enteredPassword, this.password);
    return isPasswordMatch;
}

const User = mongoose.model('User', userSchema);

export default User;