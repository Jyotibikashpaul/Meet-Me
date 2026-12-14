import { client } from "@/lib/api-client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { error } from "console";
export function UseCommunities() {
  return useQuery({
    queryKey: ["communities"],
    queryFn: async () => {
      const res = await client.api.communities.$get();
      if (!res.ok) {
        throw new Error("Failed to fetch communities");
      }
      return await res.json();
    },
    // enabled: isLoaded && isSignedIn,
  });
}
export function UseAllCommunities() {
  return useQuery({
    queryKey: ["allCommunities"],
    queryFn: async () => {
      const res = await client.api.communities.all.$get();
      if (!res.ok) {
        throw new Error("Failed to fetch communities");
      }
      return await res.json();
    },
    // enabled: isLoaded && isSignedIn,
  });
}
export function UseCommunitiyGoals(communityId:string | null) {
  return useQuery({
    queryKey: ["communityGoals",communityId],
    queryFn: async () => {
      const res = await client.api.communities[':communityId'].goals.$get({
        param:{communityId:communityId!}
      });
      if (!res.ok) {
        throw new Error("Failed to fetch communities");
      }
      return await res.json();
    },
    enabled: !!communityId
  });
}
export function UseJoinCommunitiy() {
    const queryClient=useQueryClient()
  return useMutation({
    mutationFn: async (communityId: string) => {
      const res = await client.api.communities[':communityId'].join.$post({
        param:{communityId:communityId}
      });
      if (!res.ok) {
        throw new Error("Failed to fetch communities");
      }
      return await res.json();
    },
    onSuccess:()=>{
        queryClient.invalidateQueries({queryKey:['communities']})
    },
    onError:(error)=>{
        console.error("Error joining community",error)
    }
  
  });
}



