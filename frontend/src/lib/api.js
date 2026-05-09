import { axiosInstance } from "./axios"
import toast from 'react-hot-toast'

export const getAuthUser = async () => {
    try {
        const res = await axiosInstance.get("/auth/me");
        return res.data;
    } catch (error) {
        console.error("Error fetching authenticated user:", error);
        return null;
    }
}

export const signup = async (signupData) => {
    try {
        const response = await axiosInstance.post("/auth/signup", signupData);
        console.log("Signup successful:", response.data);
        return response.data;
    } catch (error) {
        console.error("Error during signup:", error);
        throw error;
    }
}

export const login = async (LoginData) => {
    try {
        const response = await axiosInstance.post("/auth/login", LoginData);
        console.log("Login successful:", response.data);
        return response.data;
    } catch (error) {
        console.error("Error during login:", error);
        throw error;
    }
}

export const logout = async () => {
    try {
        // ? Why we call POST req instead of GET ?
        const response = await axiosInstance.post("/auth/logout");
        console.log("Logout successfull",response.data);
        return response.data;
    } catch (error) {
        console.error("Error during logout:", error);
        throw error;
    }
}

export const completeOnboarding = async (onboarding_useDetails) => {
    try {
        const response = await axiosInstance.post("/auth/onboarding",onboarding_useDetails)
        console.log("complete onboarding complete data:", response.data);
        return response.data;
    } catch (error) {
        console.error("Error in onboarding: ",error);
        throw error;
    }
}

export const getRecommendedUsers = async () => {
    try {
        const response = await axiosInstance.get("/users");
        console.log("recommendeduser data:", response.data);
        return response.data;
    } catch (error) {
        console.error("Error in recommendedUser: ",error);
        throw error;
    }
}

export const getMyFriends = async () => {
    try {
        const response = await axiosInstance.get("/users/friends");
        console.log("Myfriends data:", response.data);
        return response.data;
    } catch (error) {
        console.error("Error in Myfriends: ",error);
        throw error;
    }
}

export const getOutgoingFriendRequest = async () => {
    try {
        const response = await axiosInstance.get("/users/outgoing-friend-requests");
        console.log("Your Outgoing Pending Friend Request List: ",response.data);
        return response.data;
    } catch (error) {
        console.error("Your Outgoing Friend request API is error: ",error);
        throw error;
    }
}

export const sendFriendRequest = async (receiverId) => {
    try {
        console.log("isRecived: ",receiverId);
        const response = await axiosInstance.post(`/users/friend-request/${receiverId}`);
        console.log("Send Friend Request Data: ", response);
        toast.success("Friend request sent successfully!");
        return response.data;
    } catch (error) {
        const message =  error.response?.data?.message || "Something went wrong";
    // 🔥 Show error toast
    toast.error(message);

    console.error("Send Friend request API error: ", error);

    throw error; // optional (keep if you want further handling)
    }
}

export const getFrienRequest = async() => {
    try {
        const response = await axiosInstance.get("/users/friend-requests");
        console.log("get all friend request: ", response.data)
        return response.data;
    } catch (error) {
        const message =  error.response?.data?.message
        toast.error(message);
        console.error("get all friend request error: ", error);
        throw error;
    }
}

export const acceptFriendRequest = async (senderId) => {
    try {
        const response = await axiosInstance.put(`/users/friend-request/${senderId}/accept`);
        console.log("Accept Friend Request Data: ", response.data);
        toast.success("Friend request accepted successfully!");
        return response.data;
    } catch (error) {
        const message =  error.response?.data?.message
        console.log("Accept Friend Request Error: ", message);
        toast.error(message);
        console.error("Accept Friend request API error: ", error);
        throw error;
    }
}

export const getStreamToken = async () => {
    try {
        const response = await axiosInstance.get("/chat/token");
        console.log("Stream Token: ", response.data);
        return response.data;
    } catch (error) {
        const message =  error.response?.data?.message
        console.log("Stream Token Error: ", message);
        toast.error(message);
        console.error("Stream Token API error: ", error);
        throw error;
    }
}