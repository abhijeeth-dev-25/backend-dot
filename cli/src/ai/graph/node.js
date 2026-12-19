import { ChatGroq } from "@langchain/groq"
import { getApiKey } from "../../utils/file.utils.js"
import rl from "../../utils/readline.js"
import * as fileTools from "../tools/files.tool.js";
import { ToolMessage } from "langchain";

/**
 * Handles the LLM node logic for the state graph.
 * @param {Object} state - The current state of the graph. 
 * @returns {Promise<Object>} - The updated state after processing.
 */
export async function LLMNode(state, config) {

    const model = new ChatGroq({
        model: "openai/gpt-oss-120b",
        apiKey: (await getApiKey()).apiKey,
    });

    const modelWithTool = model.bindTools([
        fileTools.upsertFiles,
        fileTools.listFiles,
        fileTools.readFiles,
        fileTools.deletePaths,
    ])

    const stream = await modelWithTool.stream(state.messages);

    let aiMessage = null;

    for await ( const chuck of stream ) {
        process.stdout.write(chuck.text)
        if (!aiMessage) {
            aiMessage = chuck
        }else{
            aiMessage = aiMessage.concat(chuck);
        }
    }

    process.stdout.write("\n");

    return {
        messages: [
            ...state.messages,
            aiMessage
        ]
    }
}


export async function ToolNode(state, config){

    const messages = state.messages;
    const lastMessage = state.messages[state.messages.length -1];
    const toolCalls = lastMessage.tool_calls

    const toolResults = []

    for (const toolCall of toolCalls){

        switch (toolCall.name) {
           case "upsertFiles": {
               process.stdout.write(`[Tool]: Updating/creating files ${JSON.stringify(toolCall.args.files.map(f => f.path).join(", "))}\n`)
               const userInput = await rl.question("Do you want to proceed? (yes/no): ");
               if (userInput.toLowerCase() !== "yes"){
                process.stdout.write("Aborting file update.\n");
                toolResults.push(new ToolMessage({
                    content: "User aborted file update/create.",
                    tool_call_id: toolCall.id,
                }));
                break;
               }
               const result = await fileTools.upsertFiles.invoke(toolCall);
               toolResults.push(result);
               break;
           }

           case "readFiles": {
               process.stdout.write(`[Tool]: Reading files ${JSON.stringify(toolCall.args.files.map(f => f.path).join(", "))}\n`);
               const readResult = await fileTools.readFiles.invoke(toolCall);
               toolResults.push(readResult);
               break;
           }

           case "listFiles": {
              process.stdout.write(`[Tool]: Listing files\n`);
              const listResult = await fileTools.listFiles.invoke(toolCall);
              toolResults.push(listResult);
              break;
           }

           case "deletePaths": {
              process.stdout.write(`[Tool]: Deleting ${JSON.stringify(toolCall.args.paths.join(", "))}\n`);
              const userInput = await rl.question("Do you want to proceed? (yes/no): ");
              if (userInput.toLowerCase() !== "yes") {
                process.stdout.write("Aborting delete.\n");
                toolResults.push(new ToolMessage({
                    content: "User aborted delete.",
                    tool_call_id: toolCall.id,
                }));
                break;
              }
              const deleteResult = await fileTools.deletePaths.invoke(toolCall);
              toolResults.push(deleteResult);
              break;
           }

           default:
            process.stdout.write(`[Tool]: Unknown tool ${toolCall.name}\n`);
            break;
            }
    }

    return {
        messages: [
            ...state.messages,
            ...toolResults
        ]
    }
}