import { StreamChat } from 'stream-chat';
import dotenv from 'dotenv';
dotenv.config();

const api_key = process.env.STREAM_API_KEY;
const api_secret = process.env.STREAM_SECRET_KEY;

if (!api_key || !api_secret) {
    console.error('STREAM_API_KEY and STREAM_SECRET_KEY are not set');
    process.exit(1);
}
// ? What is StreamChat.getInstance()?
// ** StreamChat.getInstance() is a method like a constructor that creates and returns an instance of the StreamChat client. It takes the API key and secret as parameters to authenticate the client with the Stream service. 
// ? what is purpose of streamClient?
// ** streamClient is a holding on a Object that allows us to interact with the Stream API, such as creating users, managing channels, and sending messages. It is used throughout the application to perform various operations related to real-time messaging and user management.
const streamClient = StreamChat.getInstance(api_key,api_secret);


// ? What is the purpose of upsertStreamUser function?
// ** The upsertStreamUser function is responsible for creating or updating a user in the Stream service. It takes userData as a parameter, which contains the user's information such as id, name, and image. 
// ? what is holding the userData parameter in upsertStreamUser function?
// ** userData is an object containing the user details.
export const upsertStreamUser = async (userData) => {
    try {
        //  ? What is the purpose of upsertUsers method?
        // ** upsert = update + insert.
        // ** if user is exists -> update 
        // ** if user doesn't exist -> create new user.
        //  ? What is the purpose of passing an array with userData to upsertUsers method?
        // ** because upsertUsers() expects multiple users
        // ** even if we want to upsert a single user, we need to pass it as an array to the method.
        await streamClient.upsertUsers([userData]);
        return userData;
    } catch (error) {
        console.error('Error upserting Stream user:', error);
        throw error;
    }
}

export const generateStreamToken = (userId) => {
    try {
        const userIdStr = userId.toString();
        const token = streamClient.createToken(userIdStr);
        return token;
    } catch (error) {
        console.error('Error generating Stream token:', error);
        throw error;
    }
}
