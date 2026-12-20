import { PDFParse } from "pdf-parse";
import { RecursiveCharacterTextSplitter } from "@langchain/textsplitters";
import { Pinecone } from "@pinecone-database/pinecone";
import { CohereEmbeddings } from "@langchain/cohere";
import fs from "fs/promises";

process.loadEnvFile();

const parse = new PDFParse({
    data: await fs.readFile("./store.pdf")
});

const text = (await parse.getText({ pageJoiner: "" })).text;

const textsplitters = new RecursiveCharacterTextSplitter({
    chunkSize: 500,
    chunkOverlap: 100
});

const chunks = await textsplitters.splitText(text);

const embeddings = new CohereEmbeddings({
    model: "embed-v5.0-fast",
    apiKey: process.env.COHERE_API_KEY
});

const vectors =  await embeddings.embedDocuments(chunks);

const pc = new Pinecone({
    apiKey: process.env.PINECONE_API_KEY
})

const index = pc.Index({
    name: "genai",
    host: process.env.PINECONE_HOST
});

await index.documents.upsert({
    documents: vectors.map((vector, index) => {
        return {
            _id: `chunk-${index}`,
            embedding: vector,
            content: chunks[ index ]
        }
    })
})