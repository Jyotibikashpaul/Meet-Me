import { db } from "@/db";
import { communities, communityMembers, learningGoals } from "@/db/schema";
import { getOrCreateUserByClerkId } from "@/lib/user-util";
import { and, eq } from "drizzle-orm";
import { Hono } from "hono";
import { HTTPException } from "hono/http-exception";
import { authMiddleware } from "./middleware/authMiddleware";
// import { authMiddleware } from "./authMiddleware/authMiddleware";
// import { getOrCreateUserByClerkId } from '@/db/queries'
type variables = {
  userId: string;
};
export const communityApp = new Hono<{ Variables: variables }>()
.use('/*',authMiddleware)
  .get("/all", async (c) => {
    const allCommunities = await db.select().from(communities);
    return c.json(allCommunities);
  })
  .get("/", async (c) => {
       const user=c.get('user')
    const userCommunities = await db
      .select({
        id: communityMembers.id,
        userId: communityMembers.userId,
        communityId: communityMembers.communityId,
        joinedAt: communityMembers.joinedAt,
        community: communities,
      })
      .from(communityMembers)
      .innerJoin(communities, eq(communities.id, communityMembers.communityId))
      .where(eq(communityMembers.userId, user.id));
    return c.json(userCommunities);
    // console.log(userCommunities);
    
  })
 
  .post("/:communityId/join", async (c) => {

    const communityId=c.req.param('communityId')
       const user=c.get('user')
    const [community]=await db.select().from(communities).where(eq(communities.id,communityId))

    if(!community){
        throw new HTTPException(404,{message:'Community not found'})
    }

    const [existing]=await db.select().from(communityMembers).where(
        and(
            eq(communityMembers.userId,user.id),
            eq(communityMembers.communityId,communityId)
        )
    )

    if(existing){
        return c.json({message:"Already joined community"})
    }

    await db.insert(communityMembers).values({
        userId:user.id,
        communityId
    })

    return c.json({ message: "Joined community successfully",communityId:communityId });
  });
