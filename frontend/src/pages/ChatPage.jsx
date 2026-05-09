import React, { useEffect, useState } from 'react'
import { useParams } from 'react-router';
import useAuthUser from '../hook/useAuthUser';
import { useQuery } from '@tanstack/react-query';
import { getStreamToken } from '../lib/api';
import {Channel,ChannelHeader,Chat,MessageInput,MessageList,Thread,Window} from 'stream-chat-react';
import { StreamChat } from 'stream-chat';
import ChatLoader from '../components/ChatLoader';
import toast from 'react-hot-toast';

const STREAM_KEY = import.meta.env.VITE_STREAM_KEY;

const ChatPage = () => {
  const { id:targetUserId } = useParams();

  const [chatClient, setChatClient] = useState(null);
  const [channel, setChannel] = useState(null);
  const [loading, setLoading] = useState(true);
  
  const {authUser} = useAuthUser();

  const {data:tokenData} = useQuery(
    {
      queryKey: ["streamToken"],
      queryFn: getStreamToken,
      enabled: !!authUser,
    }
  );

useEffect(() => {
    const initChat = async () => {
      if (!tokenData?.token || !authUser) return;

      try {
        console.log("Initializing stream chat client...");        

        const client = StreamChat.getInstance(STREAM_KEY);

        await client.connectUser(
          {
            id: authUser._id,
            name: authUser.fullname,
            image: authUser.profilePicture
          },
          tokenData.token
        )
        const channelId = [authUser._id,targetUserId].sort().join("-");

        const currentChannel = client.channel("messaging",channelId,
          {
            members: [authUser._id,targetUserId]
          }
        );

        await currentChannel.watch();

        setChatClient(client);
        setChannel(currentChannel);
      } catch (error) {
        console.error("Error initializing chat:", error);
        toast.error("Could not connect to chat. Please try again.");
      }finally {
        setLoading(false)
      }
    }
    initChat()
},[tokenData,authUser,targetUserId])

if (loading || !chatClient || !channel) return <ChatLoader/>
  return (
    <div className='h-[93vh]'>
      <Chat client={chatClient}>
          <Channel channel={channel}>
              <div className='w-full relative'>
                    <Window>
                      <ChannelHeader/>
                      <MessageList/>
                      <MessageInput/>
                    </Window>
              </div>
              <Thread/>
          </Channel>
      </Chat>
    </div>
  )
}

export default ChatPage
