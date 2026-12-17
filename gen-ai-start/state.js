import { ChatGroq } from "@langchain/groq";
import * as z from "zod";
import { StateGraph, START, END } from "@langchain/langgraph";

try { process.loadEnvFile?.(); } catch {}

const model = new ChatGroq({
    model: "openai/gpt-oss-120b",
    apiKey: process.env.GROQ_API_KEY
})

async function LLMNode(state){
    console.log("LLMNode state:", state)

    const response = await model.invoke(state.messages)

    return{
        messages: [
            ...state.messages,
            response
        ]
    }
}

const graph = new StateGraph(
    z.object({
        messages: z.array(z.any())
    }))
    .addNode("LLMNode", LLMNode)
    .addEdge(START, "LLMNode")
    .addEdge("LLMNode", END)
    .compile()

const graphResult = await graph.invoke({
    messages: [
        {
            role: "user",
            content: "Hello, world!"
        }
    ]
})

console.log("Graph result:", graphResult)