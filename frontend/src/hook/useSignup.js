import {useQueryClient,useMutation} from '@tanstack/react-query';
import { signup } from '../lib/api';

export const useSignup = () => {
    const queryClient = useQueryClient();
    const {mutate,isPending,isError} = useMutation(
        {
            mutationFn: signup,
            onSuccess: () => {
                queryClient.invalidateQueries({queryKey: ["authUser"]});
            }
        }
    );
    return {signupMutate:mutate,isPending,isError};
}