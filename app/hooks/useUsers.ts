import { client } from "@/lib/api-client";
import { useQuery } from "@tanstack/react-query";

export const useCurrentUser=( )=>{
    return useQuery({
    queryKey:['messages'],
    queryFn:async()=>{
      const res=await client.api.users.$get()
        if (!res.ok) {
        throw new Error("Failed to accept match");
      }
      return res.json();
    },

    
  })
}