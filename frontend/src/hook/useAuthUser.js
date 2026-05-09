import { useQuery } from "@tanstack/react-query"
import { getAuthUser } from "../lib/api";

const useAuthUser = () => {
    const authUser = useQuery({
        queryKey: ["authUser"],
        queryFn: getAuthUser,
        retry: false
    })
    return { isLoading: authUser.isLoading, isError: authUser.isError, authUser: authUser.data?.data?.user}
}

export default useAuthUser;