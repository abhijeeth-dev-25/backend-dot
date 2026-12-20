import { ChatCohere, CohereEmbeddings } from "@langchain/cohere";
import { Pinecone } from "@pinecone-database/pinecone";
import { HumanMessage, ToolMessage } from "@langchain/core/messages";

process.loadEnvFile();

const userInput = " Can I get a cash refund on a Rs. 2,000 bill? ";

const embedding = new CohereEmbeddings({
    apiKey: process.env.COHERE_API_KEY,
    model: "embed-v5.0-fast",
});

const vector = await embedding.embedQuery(userInput);

const pc = new Pinecone({
    apiKey: process.env.PINECONE_API_KEY
});

const index = pc.Index({
    name: "genai",
    host: process.env.PINECONE_HOST
});

const results = await index.documents.search({
    topK: 3,
    scoreBy: [
        {
            type: 'dense_vector',
            fields: ['embedding'],
            values: vector,
        }
    ],
    includeFields: [ 'content' ]
})

const model = new ChatCohere({
    model: "command-a-03-2025",
    apiKey: process.env.COHERE_API_KEY
})

const message = [];

message.push(new HumanMessage(userInput))

message.push(new ToolMessage({
    content: JSON.stringify(results)
}))

const aiResponse = await model.stream(message);

for await (const chunk of aiResponse) {
    process.stdout.write(chunk.text)
}
