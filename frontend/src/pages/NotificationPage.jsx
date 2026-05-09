import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { acceptFriendRequest, getFrienRequest } from "../lib/api";
import { BellIcon, ClockIcon, MessageSquareIcon, UserCheckIcon } from "lucide-react";
import NoNotificationFound from "../components/NoNotificationFound";


const NotificationPage = () => {
  const query_client = useQueryClient();
  const { data: friendRequests, isLoading } = useQuery(
    {
      queryKey: ["friendRequests"],
      queryFn: getFrienRequest
    }
  );

  const { mutate: acceptRequestMutation, isPending } = useMutation(
    {
      mutationFn: acceptFriendRequest,
      onSuccess: () => {
        query_client.invalidateQueries({ queryKey: ["friendRequests"] });
        query_client.invalidateQueries({ queryKey: ["friends"] });
      }
    }
  );

  const incoming_requests = friendRequests?.incoming || [];
  const accepted_requests = friendRequests?.accepted || [];


  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="container mx-auto max-w-4xl space-y-8">
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight mb-6">Notifications</h1>
        {isLoading ?
          (<div className="flex justify-center py-12">
            <span className="loading loading-spinner loading-lg"></span>
          </div>) : (
            <>
              {incoming_requests.length > 0 && (
                <section className="space-y-4">
                  <h2 className="text-xl sm:text-2xl font-semibold flex items-center gap-2">
                    <UserCheckIcon className="w-6 h-6 text-primary" />
                    Friend Requests
                    <span className="badge badge-sm badge-primary ml-2">{incoming_requests.length}</span>
                  </h2>

                  <div className="space-y-4">
                    {incoming_requests.map((request) => (
                      <div key={request._id} className="card bg-base-200 shadow-sm hover:shadow-md transition-shadow">
                        <div className="card-body p-4">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                              <div className="avatar w-14 h-14 rounded-full bg-base-300">
                                <img src={request.sender.profilePicture} alt={request.sender.fullname} />
                              </div>
                              <div>
                                <h3 className="font-semibold">{request.sender.fullname}</h3>
                                <div className="flex flex-wrap gap-1.5 mt-1">
                                  <span className="badge badge-secondary badge-sm">Native: {request.sender.nativeLanguage}</span>
                                  <span className="badge badge-outline badge-sm">Learning: {request.sender.learningLanguage}</span>
                                </div>
                              </div>
                            </div>
                            <button className="btn btn-primary btn-sm" onClick={() => acceptRequestMutation(request._id)} disabled={isPending}>Accept</button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              )}
              {/* Accepted Requests Notification */}
              {accepted_requests.length > 0 && (
                <section className="space-y-4">
                  <h2 className="text-xl sm:text-2xl font-semibold flex items-center gap-2">
                    <BellIcon className="w-6 h-6 text-success" />
                    New Connections
                  </h2>
                  <div className="space-y-3">
                    {accepted_requests.map((notification) => (
                      <div key={notification._id} className="card bg-base-200 shadow-sm hover:shadow-md transition-shadow">
                        <div className="card-body p-4">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                              <div className="avatar w-14 h-14 rounded-full bg-base-300">
                                <img src={notification.recipient.profilePicture} alt={notification.recipient.fullname} />
                              </div>
                              <div>
                                <h3 className="font-semibold">{notification.recipient.fullname}</h3>
                                <p className="text-sm text-base-content opacity-70">You are now friends with {notification.recipient.fullname}</p>
                                <p className="text-sm text-base-content opacity-70"><ClockIcon className="w-4 h-4 inline-block mr-1"/>Recently</p>
                              </div>
                              <div className="badge badge-success">
                                <MessageSquareIcon className="w-4 h-4 mr-1"/>
                                New Friend
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              )}
              {incoming_requests.length === 0 && accepted_requests.length === 0 && (
                <NoNotificationFound />
              )}
            </>
          )}
        </div>
    </div>
  );
};

export default NotificationPage;
