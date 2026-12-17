import { ChatGroq } from "@langchain/groq"
import readline from "node:readline/promises";

try { process.loadEnvFile?.(); } catch {}

const model = new ChatGroq({
    model: "openai/gpt-oss-120b",
    apiKey: process.env.GROQ_API_KEY
})

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
});

const messages = [];

while(true){

    const ans = await rl.question("You: ");

    messages.push({
        role: "user",
        content: ans
    })

    const res = await model.invoke(messages);

    messages.push({
        role: "ai",
        content: res.content
    })

    console.log("Ai:", res.content);

}