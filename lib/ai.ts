import { User } from "@clerk/nextjs/server";
import { generateText } from "ai";
import { getOrCreateUserByClerkId } from "./user-util";
import { db } from "@/db";
import { conversationSummaries, learningGoals, matches, messages } from "@/db/schema";
import { and, desc, eq } from "drizzle-orm";
// import { openai } from "@ai-sdk/openai";
import { groq } from "@ai-sdk/groq";
import Groq from "groq-sdk";
import {
  createMatch,
  getGoalsByUsersAndCommunity,
  getMembersInCommunity,
  getPartnerUserId,
  getUserMatchesInCommunity,
  getUsersByIds,
  goalsByUserAndCommunity,
} from "./dbHelpers";
import { log } from "console";

// Groq retired llama-3.3-70b-versatile; openai/gpt-oss-120b is the active production replacement.
const GROQ_MODEL = "openai/gpt-oss-120b";

// const { text } = await generateText({
//   model: "openai/o4-mini",
//   prompt: "What is love?",
// });
export const aiMatchUsers = async (
  user: NonNullable<Awaited<ReturnType<typeof getOrCreateUserByClerkId>>>,
  communityId: string,
) => {
  //get current user learning goals based on communityid
  try {
    const currentUserLearningGoals = await goalsByUserAndCommunity(
      user.id,
      communityId,
    );
    // get all other members in the same community and their learning goals
    const members = await getMembersInCommunity(user.id, communityId);
    //
    const existingMatches = await getUserMatchesInCommunity(
      user.id,
      communityId,
    );
    const existingMatchUserIds = new Set(
      existingMatches.map((m) => getPartnerUserId(m, user.id)),
    );
    const potentialMemberIds = members
      .filter((m) => !existingMatchUserIds.has(m.user.id))
      .map((m) => m.user.id);

    const goalsMap = await getGoalsByUsersAndCommunity(
      potentialMemberIds,
      communityId,
    );
    const potentialPartners = [];
    const memberWithoutGoals = [];

    for (const member of members) {
      if (existingMatchUserIds.has(member.user.id)) continue;

      const memberGoals = goalsMap.get(member.user.id) || [];

      if (memberGoals.length > 0) {
        potentialPartners.push({
          userId: member.user.id,
          username: member.user.name,
          goals: memberGoals.map((g: typeof learningGoals.$inferSelect) => ({
            title: g.title,
            description: g.description || "",
          })),
        });
      } else {
        memberWithoutGoals.push(member.user.name);
      }
    }

    // console.log("Current user goals:", currentUserLearningGoals);
    // console.log("Total members:", members.length);
    // console.log("Potential partners:", potentialPartners.length);
    // console.log("Members without goals:", memberWithoutGoals);

    if (potentialPartners.length === 0) {
      return {
        matched: 0,
        matches: [],
        message: "No potential partners found with learning goals",
      };
    }

    // Use AI to analyze and match

    const prompt = `You are an AI matching assistant for a learning platform. Your job is to match learners with compatible learning partners.

Current User: ${user.name}
Their Learning Goals:
${currentUserLearningGoals.map((g) => `- ${g.title}: ${g.description}`).join("\n")}

Potential Partners:
${potentialPartners
  .map(
    (p, idx) => `
${idx + 1}. ${p.username}
   Goals:
   ${p.goals
     .map(
       (g: typeof learningGoals.$inferSelect) =>
         `   - ${g.title}: ${g.description}`,
     )
     .join("\n")}
`,
  )
  .join("\n")}

Task: Analyze the learning goals and identify the TOP 3 most compatible learning partners for ${
      user.name
    }.

IMPORTANT MATCHING CRITERIA:
1. Use SEMANTIC SIMILARITY - goals don't need exact title matches. For example:
   - "Learn the basics of React" matches with "React Hooks deep dive" (both about React)
   - "Next.js - App Router - Build and Ship an app" matches with "Next.js App Router" (both about Next.js App Router)
   - "JavaScript fundamentals" matches with "JavaScript ES6+ features" (both about JavaScript)

2. Look at BOTH title and description to understand what the person wants to learn

3. Consider:
   - Overlapping or complementary learning goals (even if worded differently)
   - Similar skill levels or learning paths
   - Potential for mutual learning and knowledge sharing
   - Common interests and learning styles

4. Be INCLUSIVE - if there's any reasonable connection between learning goals, include them as a potential match
Return ONLY a JSON array of partner indices (1-based) in order of compatibility.

STRICT OUTPUT RULES:
- Output MUST be valid JSON
- Output MUST be ONLY the array
- Do NOT include any explanation
- Do NOT include any text before or after
- Do NOT include markdown (no backticks)
- Do NOT include labels like "Answer:"
- Do NOT include newlines outside JSON

VALID EXAMPLES:
[2,5,1]
[1,3]
[]

INVALID EXAMPLES:
"Here are matches: [1,2]" 
Explanation + [1,2] 
[1,2] with explanation 

`;

    const { text } = await generateText({
      model: groq(GROQ_MODEL),
      prompt,
    });

    console.log(text);
    let jsonText = text.trim();
    if (jsonText.startsWith("```json")) {
      jsonText = jsonText.replace(/^```json\s*\n/, "").replace(/\n```\s*$/, "");
    } else if (jsonText.startsWith("```")) {
      jsonText = jsonText.replace(/^```\s*\n/, "").replace(/\n```\s*$/, "");
    }

    console.log("Cleaned AI response:", jsonText);
    let matchIndices = [];

    try {
      matchIndices = JSON.parse(jsonText);
      if (!Array.isArray(matchIndices)) {
        console.warn("Invalid JSON format returned by AI");
        matchIndices = [];
      }
    } catch (error) {
      console.warn("Invalid JSON format returned by AI", error);
      const arrayMatch = jsonText.match(/\[[\d,\s]+\]/);
      if (arrayMatch) {
        matchIndices = JSON.parse(arrayMatch[0]);
        console.log("Extracted array from response:", matchIndices);
      } else {
        console.warn("No valid match indices found in AI response");
        throw new Error("AI returned invalid response");
      }
    }

    //check for existing matches
    //invoke ai to match users based on learning goals
    //create a new match record in the database
    const createdMatches = [];

    for (const idx of matchIndices) {
      const partnerIndex = idx - 1;
      if (partnerIndex >= 0 && partnerIndex < potentialPartners.length) {
        const partner = potentialPartners[partnerIndex];
        const match = await createMatch(user.id, partner.userId, communityId);
        createdMatches.push({
          ...match,
          partnerName: partner.username,
        });
      }
    }
    console.log("created matches", createdMatches, createdMatches.length);

    return {
      matched: createdMatches.length,
      matches: createdMatches,
    };
  } catch (error) {
    console.error("Error matching users", error);
    return {
      matched: 0,
      matches: [],
      error: error instanceof Error ? error.message : "Unknown error",
    };
  }
};
export const findMatchesByUserId = async (
  userId: string,
  communityId: string,
) => {
  const members = await getMembersInCommunity(userId, communityId);
  const existingMatches = await getUserMatchesInCommunity(userId, communityId);
  const existingMatchesIds = new Set(
    existingMatches.map((m) => getPartnerUserId(m, userId)),
  );
  const availableMatches = [];
  for (const member of members) {
    if (existingMatchesIds.has(member.user.id)) {
      continue;
    }
    availableMatches.push({
      userId: member.member.id,
      // name:member.user.name,
      // imageURL:member.user.imageUrl
    });
  }
  return availableMatches;
};
export const generateAISummaries =async (conversationId:string,conversationMessage:(typeof messages.$inferSelect)[]) => {
  //get user details from the converstions
  const userIds=[...new Set(conversationMessage.map((m)=>m.senderId))]
  const usersMap=await getUsersByIds(userIds)
  const formattedMessages = conversationMessage.map((m) => {
    const user = usersMap.get(m.senderId);
    return `${user?.name}: ${m.content}`;
  });

  const conversationText = formattedMessages.join("\n");
  //prompt for ai to generate ai summaries of the conversations
    const prompt = `You are an AI assistant that summarizes learning conversations between matched learning partners.

Analyze the following conversation and provide:
1. A concise summary of what was discussed
2. Key points and insights shared
3. Action items mentioned in the conversation
4. Next steps for the learning partners

Conversation:
${conversationText}

Please format your response as JSON with this structure:
{
  "summary": "A 2-3 sentence overview",
  "keyPoints": ["point 1", "point 2", ...],
  "actionItems": ["action item 1", "action item 2", ...],
  "nextSteps": ["step 1", "step 2", ...]
}`;
  //invoke AI
  try {
      const { text } = await generateText({
      model: groq(GROQ_MODEL),
      prompt,
    });

    //format and parse the json
    let jsonText = text.trim();
    if (jsonText.startsWith("```json")) {
      jsonText = jsonText.replace(/^```json\s*\n/, "").replace(/\n```\s*$/, "");
    } else if (jsonText.startsWith("```")) {
      jsonText = jsonText.replace(/^```\s*\n/, "").replace(/\n```\s*$/, "");
    }

    const parsed = JSON.parse(jsonText);

  //format and parse the json
   const [summary] = await db
      .insert(conversationSummaries)
      .values({
        conversationId,
        summary: parsed.summary || "",
        actionItems: parsed.actionItems || [],
        keyPoints: parsed.keyPoints || [],
        nextSteps: parsed.nextSteps || [],
      })
      .returning();

    return summary;
  } catch (error) {
    console.error("Error generating AI summary", error);
    throw new Error("Error generating AI summary");
  }
  //save the summary gto the database

}
export const getLatestConversationSummary =async (conversationId:string) => {
  //get the latest summary from the database
  const [summary] = await db
    .select()
    .from(conversationSummaries)
    .where(eq(conversationSummaries.conversationId, conversationId))
    .orderBy(desc(conversationSummaries.generatedAt))
    .limit(1);

  return summary || null;
  //return the summary
  

};



