import fs from "fs/promises";
import path from "path";
import { CONFIG_DIR } from "./constant.js"
import axios from "axios";

/**
 * @returns the content of the settings file as JSON Object ( creates if not exists )
 */
export async function getSettingsFile() {

    try{
        await fs.access(CONFIG_DIR);
    }catch (err){
        await fs.mkdir(CONFIG_DIR, { recursive: true });
    }

    const settingsFilePath = path.join(CONFIG_DIR, "settings.json");

    try {
        await fs.access(settingsFilePath);
        const content = await fs.readFile(settingsFilePath, "utf-8");
        return JSON.parse(content);
    } catch (error) {
        await fs.writeFile(settingsFilePath, JSON.stringify({}));
        return {};
    }
}

/**
 * Save API key to the settings file
 */
export async function saveApiKey(apiKey) {
    const settingsFilePath = path.join(CONFIG_DIR, "settings.json");

    const settingsContent = await getSettingsFile();

    await fs.writeFile(settingsFilePath, JSON.stringify({
        ...settingsContent,
        apiKey: apiKey.trim()
    }));
}


export async function getApiKey() {
    const settings = await getSettingsFile();
    const apiKey = settings.apiKey?.trim() || null;

    if(!apiKey) {
        return {
            error: "API key not found in settings file"
        }
    }

    try {
        await axios.get("https://api.groq.com/openai/v1/models", {
            headers: {
                "Authorization" : `Bearer ${apiKey}`
            }
        });

        return {
            apiKey
        }

    } catch (error) {
        const status = error.response?.status;
        if (status === 401 || status === 403) {
            return {
                error: "Invalid API key"
            };
        }

        return {
            error: error.message || "Failed to validate API key"
        };
    }


}
