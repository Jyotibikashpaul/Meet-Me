import { Context, Hono } from "hono";
import { Variables } from "hono/types";
import { authMiddleware } from "./middleware/authMiddleware";
import { promise } from "zod";
import { db } from "@/db";
import { communities, conversations, learningGoals, matches,  messages, users } from "@/db/schema";
import { eq, inArray } from "drizzle-orm";

import { HTTPException } from "hono/http-exception";
import { generateAISummaries, getLatestConversationSummary } from "@/lib/ai";
type variables = {
  userId: string;
};
export const conversationApp = new Hono<{ Variables: variables }>()
  .use("/*", authMiddleware)
  .get('/:conversationId/messages',async(c)=>{
    const conversationId=c.req.param('conversationId')
    const messagesData=await db.select().from(messages).where(
        eq(messages.conversationId,conversationId)
    ).orderBy(messages.createdAt)
    return c.json(messagesData)
  })
  .post('/:conversationId/messages',async(c)=>{
    const conversationId=c.req.param('conversationId')
    const {content}=await c.req.json()
    const message=await db.insert(messages).values({
        conversationId,
        content,
        senderId:c.get('user').id
    })
    .returning()
    await db.update(conversations)
    .set({
        lastMessageAt:new Date()
    })
    .where(eq(conversations.id,conversationId))
    return c.json(message)
  })
   .post('/:conversationId/summarize',async(c)=>{
    const conversationId=c.req.param('conversationId')
   const conversationMessages = await db
      .select()
      .from(messages)
      .where(eq(messages.conversationId, conversationId))
      .orderBy(messages.createdAt);

    const summary = await generateAISummaries(
      conversationId,
      conversationMessages
    );

    return c.json(summary);
  })
   .get("/:conversationId/summary", async (c) => {
    const conversationId = c.req.param("conversationId");
    const summary = await getLatestConversationSummary(conversationId);
    return c.json(summary);
   })