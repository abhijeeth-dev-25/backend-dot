import { tool } from "langchain";
import * as z from "zod";
import fs from "fs/promises";
import path from "path";

/**
 * Create/Update multiple files at once (create one if not existed)
 */
export const upsertFiles = tool(
    async function ({ files }) {
        await Promise.all(files.map(async file => {
            await fs.mkdir(path.dirname(file.path), { recursive: true });
            return await fs.writeFile(file.path, file.content);
        }))
        return "file created successfully";
    },
    {
        name: "upsertFiles",
        description: "Create/Update multiple files at once (create one if not exitsed)",
        schema: z.object({
            files: z.array(z.object({
                path: z.string().describe("absolute path of the file to created/Update"),
                content: z.string().describe("Content of the file to be created/update")
            }))
        })
    }
)

/**
 * List all the folder (recursively) and files in the current foler (ignore folders like node_modules)
 */
export const listFiles = tool(
    async function ({ folder }) {
        const result = [];
        async function traverse(currentFolder){
            const entries = await fs.readdir(currentFolder, { withFileTypes: true });
            for(const entry of entries){
                const fullPath = `${currentFolder}/${entry.name}`;
                if(entry.isDirectory()){
                    if(entry.name === "node_modules") continue
                    await traverse(fullPath)
                }else{
                    result.push(fullPath);
                }
            }
        }
        await traverse(folder)
        return JSON.stringify(result);
    },
    {
        name: "listFiles",
        description: " List all the folder (recursively) and files in the current folder (ignore folders like node_modules)",
        schema: z.object({
            folder: z.string().describe("absolute path of the folder to list")
        })
    }
)

/**
 * Read the content of multiple files at once
 */
export const readFiles = tool(
    async function ({files}) {
        const results = await Promise.all(files.map(async file => {
            const content = await fs.readFile(file.path, "utf-8");
            return { path: file.path, content};
        }))
        return JSON.stringify(results);
    },
    {
        name: "readFiles",
        description: "Read multiple files at once from the disk",
        schema: z.object({
            files: z.array(z.object({
                path: z.string().describe("absolute path of the file to read")
            }))
        })
    }
)

/**
 * Delete multiple files or folders at once
 */
export const deletePaths = tool(
    async function ({ paths }) {
        await Promise.all(paths.map(async (targetPath) => {
            await fs.rm(targetPath, { recursive: true, force: true });
        }));
        return "deleted successfully";
    },
    {
        name: "deletePaths",
        description: "Delete multiple files or folders (recursively) at once from the disk",
        schema: z.object({
            paths: z.array(z.string().describe("absolute path of the file or folder to delete"))
        })
    }
)