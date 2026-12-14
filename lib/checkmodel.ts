import dotenv from "dotenv";
dotenv.config({ path: ".env.local" });

import Groq from "groq-sdk";

const client = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

async function run() {
  const models = await client.models.list();
  console.log("AVAILABLE MODELS:", models);
}

run();