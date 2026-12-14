import { Context, Hono } from "hono";
import { Variables } from "hono/types";
import { authMiddleware } from "./middleware/authMiddleware";
import { promise } from "zod";
import { db } from "@/db";
import { communities, conversations, learningGoals, matches,  messages, users } from "@/db/schema";
import { eq, inArray } from "drizzle-orm";
import { getOrCreateUserByClerkId } from "@/lib/user-util";

import { HTTPException } from "hono/http-exception";
type AuthVariables = {
  userId: string;
  user:NonNullable<Awaited<ReturnType<typeof getOrCreateUserByClerkId>>>
};
export const usersApp = new Hono<{ Variables: AuthVariables }>()
  .use("/*", authMiddleware)
  .get('/',async(c)=>{
    const user=c.get('user')
    return c.json(user)
  })