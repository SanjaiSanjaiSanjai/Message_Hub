import FriendRequest from "../models/FriendRequest.js";
import User from "../models/User.js";

export const getRecommendedUsers = async (req, res) => {
    try {
        // ? how to get id. i use req.user.id instead of req.user._id ?
        // ** whenever we use mongoose to fetch user from database it return _id but after that we convert it to id using toJSON method in user model. so we can use req.user.id to get the id of the user.
        const currentUserId = req.user.id;
        const currentUser = req.user;
        // ? explain the query ?
        // ** in this query is doing is fetching all the users from the database except the current(me) user and his friends(my friends) and also only fetching the users who are onboarded. 
        // ? what is meaning of $and, $ne, $nin in the query ?
        // ** $and is so for (AND operator) in mongodb, $ne is for (NOT EQUAL != ) and $nin is for (not in) operator in mongodb. 
        // ** Find users WHERE:
        //  ** -user is NOT me
        // ** -user is NOT in my friends list
        // ** -user is completed onboarding 
        const recommendedUsers = await User.find({
            $and: [
                { _id: { $ne: currentUserId } },
                { _id: { $nin: currentUser.friends } },
                { isOnboarded: true }
            ]
        })
        res.status(200).json(recommendedUsers);
    } catch (error) {
        console.error('Error fetching recommended users:', error);
        res.status(500).json({ message: error.message });
    }
}

// ? what is the purpose of this function.
export const getMyFriends = async (req, res) => {
    try {
        //  ? explain the query.
        // ** fetch the current logged-in user from DB and filter only the friends field and then using populate the friends desire fields from the User collection.
        // ? why we need to use select and populate in the query.
        // ** because we don't use select that is return entire user details and we only want to return the friends details so we use select to filter only the friends field and we don't use populate that is return only the friends id objectand we want to return the friends details like fullname, profilePicture, nativeLanguage and learningLanguage so we use populate to get the details of the friends.
        // ? why use populate in this type of query.
        // ** using populate filter the data in more efficient way.
        const user = await User.findById(req.user.id).select('friends').populate('friends', 'fullname profilePicture nativeLanguage learningLanguage');
        res.status(200).json(user.friends);
    } catch (error) {
        console.error('Error fetching my friends:', error);
        res.status(500).json({ message: error.message });
    }
}

export const sendFriendRequest = async (req, res) => {
    try {
        const myId = req.user.id;
        const { id: recipientId } = req.params;

        if (!recipientId) {
            return res.status(400).json({ message: "Invalid recipient ID" });
        }

        if (recipientId === myId) {
            return res.status(400).json({ message: "You cannot send a friend request to yourself" });
        }

        const recipient = await User.findById(recipientId);
        console.log("get User: ",recipient);

        if (!recipient) {
            return res.status(404).json({ message: "Recipient user not found" });
        }

        if (recipient.friends.includes(myId)) {
            return res.status(400).json({ message: "You are already friends with this user" });
        }
        // ? explain the query. why we need to check both sender and recipient in the query.
        // ** we need to check both sender and recipient in the query because we want to check if there is already a friend request exists between the two users in either direction (sender to recipient or recipient to sender). this is important to prevent duplicate friend requests and to maintain the integrity of the friend request system.
        const existingRequest = await FriendRequest.findOne({
            $or: [
                { sender: myId, recipient: recipientId },
                { sender: recipientId, recipient: myId }
            ]
        })

        if (existingRequest) {
            return res.status(409).json({ message: "A friend request already exists between you and this user" });
        }

        const friendrequest = await FriendRequest.create({
            sender: myId,
            recipient: recipientId
        })
        console.log("successully create: ",friendRequest);
        res.status(201).json({ message: "Friend request sent successfully", data: friendrequest });
    } catch (error) {
        console.error('Error sending friend request:', error);
        res.status(500).json({ message: error.message });
    }
}

export const acceptFriendRequest = async (req, res) => {
    try {
        const {id: friendRequestId } = req.params;

        const friendRequest = await FriendRequest.findById(friendRequestId);

        if (!friendRequest) {
            return res.status(404).json({ message: "Friend request not found" });
        }

        if (friendRequest.recipient.toString() !== req.user.id) {
            return res.status(403).json({ message: "You are not authorized to accept this friend request" });
        }

        friendRequest.status = "accepted";
        await friendRequest.save();

        await User.findByIdAndUpdate(friendRequest.sender, { $addToSet: { friends: friendRequest.recipient } });

        await User.findByIdAndUpdate(friendRequest.recipient, { $addToSet: { friends: friendRequest.sender } });

        res.status(200).json({ message: "Friend request accepted successfully" });
    } catch (error) {
        console.error('Error accepting friend request:', error);
        res.status(500).json({ message: error.message });
    }
}

// ? what is the purpose of this function.
export const getFriendRequests = async (req, res) => {
    try {
        const incomingRequests = await FriendRequest.find({
            recipient: req.user.id,
            status: "pending"
        }).populate('sender','fullname profilePicture nativeLanguage learningLanguage');

        const acceptedRequests = await FriendRequest.find({
            sender: req.user.id,
            status: "accepted"
        }).populate('recipient','fullname profilePicture');

        res.status(200).json({ incoming: incomingRequests, accepted: acceptedRequests });

    } catch (error) {
        console.error('Error fetching friend requests:', error);
        res.status(500).json({ message: error.message });
    }
}

export const getOutgoingFriendRequests = async (req, res) => {
    try {
        const outgoingRequests = await FriendRequest.find({
            sender: req.user.id,
            status: "pending"
        }).populate('recipient','fullname profilePicture nativeLanguage learningLanguage');

        res.status(200).json({ outgoing: outgoingRequests });
    } catch (error) {
        console.error('Error fetching outgoing friend requests:', error);
        res.status(500).json({ message: error.message });
    }
}