import { db } from "@/db";
import { communities, communityMembers, learningGoals } from "@/db/schema";
import { getOrCreateUserByClerkId } from "@/lib/user-util";
import { and, eq } from "drizzle-orm";
import { Context, Hono } from "hono";
import { HTTPException } from "hono/http-exception";
import { title } from "process";
import { z, ZodType } from "zod";
import { authMiddleware } from "./middleware/authMiddleware";

// import { getOrCreateUserByClerkId } from '@/db/queries'
type variables = {
  userId: string;
};
const createGoalSchema = z.object({
  communityId: z.string().min(1,"Community id is reqired"),
  title: z.string().min(1, "Title is required"),
  description: z.string().optional(),
  tags: z.array(z.string()).optional().default([]),
});
const validateBody = async <T>(c: Context, schema: ZodType<T>) => {
  const body = await c.req.json();
  const result = schema.safeParse(body);
  if (!result.success) {
    const errors = result.error.issues.map((err) => ({
      field: err.path.join("."),
      message: err.message,
    }));
     throw new HTTPException(400, {
      message:
        errors.length === 1
          ? errors[0].message
          : `Validation failed: ${errors.map((e) => e.message).join(", ")}`,
    });
  }
  
  return result.data;
};
export const learningGoalsApp = new Hono<{ Variables: variables }>()
.use('/*',authMiddleware)
 .get("/:communityId/goals", async (c) => {
       const user=c.get('user')
    const communityId = c.req.param("communityId");
    
    const goals = await db
      .select()
      .from(learningGoals)
      .where(
        and(
          eq(learningGoals.userId, user.id),
          eq(learningGoals.communityId, communityId),
        ),
      );
    return c.json(goals);
  })
.post(
  "/goals",
  async (c) => {
    const user=c.get('user')
    const communityId = c.req.param("communityId");

    const body = await validateBody(c, createGoalSchema);
    // console.log("user", user);

    if (!user) {
      throw new HTTPException(404, { message: "User Not Found" });
    }

    const [goal] = await db
      .insert(learningGoals)
      .values({
        userId: user.id,
        communityId: body.communityId,
        title: body.title,
        description: body.description,
        tags: body.tags || [],
      })
      .returning();
    return c.json(goal);
  },
)
.get('/goals',async(c)=>{
  const user=c.get('user')
  const goals=await db.select().from(learningGoals)
  .where(eq(learningGoals.userId,user.id))
  return c.json(goals)
})
