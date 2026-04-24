import { chromium } from 'playwright';
import { GoogleGenerativeAI } from '@google/generative-ai';
import OpenAI from 'openai';
import dotenv from 'dotenv';
import fs from 'fs/promises';
import { fileURLToPath } from 'url';
import path from 'path';
import { generateAuditorPrompt } from './prompt.js';

const __filename = fileURLToPath(import.meta.url);

dotenv.config();

const wcagLevels = {
    '1.1.1': 'A',
    '1.2.1': 'A',
    '1.2.2': 'A',
    '1.2.3': 'A',
    '1.3.1': 'A',
    '1.3.2': 'A',
    '1.3.3': 'A',
    '1.4.1': 'A',
    '1.4.2': 'A',
    '2.1.1': 'A',
    '2.1.2': 'A',
    '2.1.4': 'A',
    '2.2.1': 'A',
    '2.2.2': 'A',
    '2.3.1': 'A',
    '2.4.1': 'A',
    '2.4.2': 'A',
    '2.4.3': 'A',
    '2.4.4': 'A',
    '3.1.1': 'A',
    '3.2.1': 'A',
    '3.2.2': 'A',
    '3.3.1': 'A',
    '3.3.2': 'A',
    '4.1.1': 'A',
    '4.1.2': 'A',
    '1.2.4': 'AA',
    '1.2.5': 'AA',
    '1.3.4': 'AA',
    '1.3.5': 'AA',
    '1.4.3': 'AA',
    '1.4.4': 'AA',
    '1.4.5': 'AA',
    '1.4.10': 'AA',
    '1.4.11': 'AA',
    '1.4.12': 'AA',
    '1.4.13': 'AA',
    '2.4.5': 'AA',
    '2.4.6': 'AA',
    '2.4.7': 'AA',
    '3.1.2': 'AA',
    '3.2.3': 'AA',
    '3.2.4': 'AA',
    '3.3.3': 'AA',
    '3.3.4': 'AA',
    '4.1.3': 'AA',
    '1.2.6': 'AAA',
    '1.2.7': 'AAA',
    '1.2.8': 'AAA',
    '1.2.9': 'AAA',
    '1.3.6': 'AAA',
    '1.4.6': 'AAA',
    '1.4.7': 'AAA',
    '1.4.8': 'AAA',
    '1.4.9': 'AAA',
    '2.1.3': 'AAA',
    '2.2.3': 'AAA',
    '2.2.4': 'AAA',
    '2.2.5': 'AAA',
    '2.2.6': 'AAA',
    '2.3.2': 'AAA',
    '2.3.3': 'AAA',
    '2.4.8': 'AAA',
    '2.4.9': 'AAA',
    '2.4.10': 'AAA',
    '3.1.3': 'AAA',
    '3.1.4': 'AAA',
    '3.1.5': 'AAA',
    '3.1.6': 'AAA',
    '3.2.5': 'AAA',
    '3.2.6': 'AAA',
    '3.3.5': 'AAA',
    '3.3.6': 'AAA',
    '4.1.4': 'AAA'
};

function getWcagLevel(violation) {
    const match = violation.match(/^(\d+\.\d+\.\d+)/);
    if (match) {
        return wcagLevels[match[1]] || 'Unknown';
    }
    return 'Unknown';
}

// AI Provider Configuration
const aiProvider = process.env.AI_PROVIDER || 'gemini';
let aiClient;
let aiModelName;

if (aiProvider === 'gemini') {
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    aiModelName = process.env.GEMINI_MODEL || "gemini-2.5-flash";
    aiClient = genAI.getGenerativeModel({ model: aiModelName, generationConfig: { responseMimeType: "application/json" } });
} else if (aiProvider === 'openrouter') {
    aiClient = new OpenAI({
        apiKey: process.env.OPENROUTER_API_KEY,
        baseURL: 'https://openrouter.ai/api/v1',
    });
    aiModelName = process.env.OPENROUTER_MODEL || "openai/gpt-4o-mini";
} else {
    throw new Error(`Unsupported AI_PROVIDER: ${aiProvider}. Supported: gemini, openrouter`);
}

async function loadPersona(personaId) {
    const data = await fs.readFile('./personas.json', 'utf-8');
    const personas = JSON.parse(data);
    const persona = personas.find(p => p.id === personaId);
    if (!persona) throw new Error(`Persona ${personaId} not found`);
    return persona;
}

/**
 * Extracts a simplified DOM representation to reduce token count and focus on accessibility semantics
 */
async function extractAOM(page) {
    return await page.evaluate(() => {
        // Simple extraction: stripping scripts, styles, and focusing on semantic tags & aria attributes
        const clone = document.body.cloneNode(true);
        const elementsToRemove = clone.querySelectorAll('script, style, svg, iframe, noscript');
        elementsToRemove.forEach(el => el.remove());

        // Return a truncated HTML string (in a real scenario, this would build a proper Accessibility Tree)
        return clone.innerHTML.substring(0, 50000);
    });
}

export async function runAuditor(url, personaId, featureFilePath, maxSteps = 5) {
    console.log(`Starting Audit...
URL: ${url}
Persona: ${personaId}
Feature: ${featureFilePath}
--------------------------------------------------`);

    const persona = await loadPersona(personaId);
    let bddScenario = "No scenario provided.";
    if (featureFilePath) {
        try {
            bddScenario = await fs.readFile(featureFilePath, 'utf-8');
        } catch (err) {
            console.error(`Warning: Could not read feature file ${featureFilePath}`);
        }
    }

    const browser = await chromium.launch({ headless: true }); // Headless true for console output
    const context = await browser.newContext();
    const page = await context.newPage();

    await page.goto(url, { waitUntil: 'networkidle' });

    let lastActionContext = "Initial Load";
    let stepCount = 0;
    let result = {
        feature: path.basename(featureFilePath),
        goalAchieved: false,
        violations: new Set(),
        remedies: []
    };

    try {
        while (stepCount < maxSteps) {
            stepCount++;
            console.log(`\n--- Step ${stepCount} ---`);

            const title = await page.title();
            const domContext = await extractAOM(page);

            const prompt = generateAuditorPrompt(persona, bddScenario, page.url(), title, domContext, lastActionContext);

            console.log(`Thinking (${aiProvider.toUpperCase()} - ${aiModelName})...`);
            let responseText;
            if (aiProvider === 'gemini') {
                const result = await aiClient.generateContent(prompt);
                responseText = result.response.text();
            } else if (aiProvider === 'openrouter') {
                const response = await aiClient.chat.completions.create({
                    model: aiModelName,
                    messages: [{ role: 'user', content: prompt }],
                    response_format: { type: 'json_object' }
                });
                responseText = response.choices[0].message.content;
            }

            let actionData;
            try {
                actionData = JSON.parse(responseText);
            } catch (err) {
                console.error("Failed to parse JSON response from Gemini:", responseText);
                break;
            }

            console.log("\n[Gemini Analysis]");
            console.dir(actionData.audit_summary, { depth: null, colors: true });

            // Update report data
            if (actionData.audit_summary && actionData.audit_summary.goal_achieved) {
                result.goalAchieved = true;
            }
            if (actionData.user_journey_log) {
                actionData.user_journey_log.forEach(log => {
                    if (log.aaa_violation) {
                        result.violations.add(log.aaa_violation);
                    }
                });
            }
            if (actionData.perfectionist_remedy && actionData.perfectionist_remedy.issue) {
                result.remedies.push({
                    issue: actionData.perfectionist_remedy.issue,
                    fix: actionData.perfectionist_remedy.suggested_fix
                });
            }

            if (actionData.user_journey_log && actionData.user_journey_log.length > 0) {
                const latestLog = actionData.user_journey_log[actionData.user_journey_log.length - 1];
                console.log(`Action: ${latestLog.action}`);
                console.log(`Experience: ${latestLog.experience}`);
                console.log(`AAA Violation: ${latestLog.aaa_violation || 'None'}`);
            }

            if (actionData.perfectionist_remedy && actionData.perfectionist_remedy.issue) {
                console.log(`\n[Remedy] ${actionData.perfectionist_remedy.issue}`);
                console.log(`Suggested Fix: ${actionData.perfectionist_remedy.suggested_fix}`);
            }

            // Execute next Playwright Action based on Gemini's instruction
            const nextAction = actionData.next_playwright_action;
            if (!nextAction || nextAction.type === 'done' || actionData.audit_summary.goal_achieved) {
                console.log("\nAudit Complete or Goal Achieved.");
                break;
            }

            console.log(`\n[Executing Action] ${nextAction.type} on ${nextAction.selector || nextAction.value}`);

            lastActionContext = `${nextAction.type} on ${nextAction.selector || nextAction.value}`;

            try {
                if (nextAction.type === 'click' && nextAction.selector) {
                    await page.click(nextAction.selector, { timeout: 3000 });
                } else if (nextAction.type === 'type' && nextAction.selector && nextAction.value) {
                    await page.fill(nextAction.selector, nextAction.value, { timeout: 3000 });
                } else if (nextAction.type === 'press' && nextAction.value) {
                    await page.keyboard.press(nextAction.value);
                } else {
                    console.log("Unknown or unsupported action type.");
                    break;
                }

                // Wait for any UI changes
                await page.waitForTimeout(2000);
            } catch (err) {
                console.error(`Failed to execute Playwright action: ${err.message}`);
                lastActionContext = `Failed to ${nextAction.type}: ${err.message}`;
            }
        }
    } catch (err) {
        console.error("Auditor error:", err);
    } finally {
        await browser.close();
        console.log("Browser closed.");
        return result;
    }
}

// Allow running from command line
if (process.argv[1] === __filename) {
    (async () => {
        const url = process.env.TARGET_URL || process.argv[2] || 'http://localhost:5173/';
        const featureConfig = process.env.TARGET_FEATURE || process.argv[3] || '*.feature';
        const persona = process.env.TARGET_PERSONA || process.argv[4] || 'blind_screen_reader';
        const defaultJourneyDir = fileURLToPath(new URL('./user-journeys', import.meta.url));

        console.log(`Performing Health Check on ${url}...`);
        try {
            const response = await fetch(url);
            if (!response.ok) {
                console.error(`❌ Health Check Failed! Received status: ${response.status} ${response.statusText}`);
                return;
            }
            console.log(`✅ Health Check Passed (Status: ${response.status}). Proceeding to audit...\n`);
        } catch (err) {
            console.error(`❌ Health Check Failed! Could not connect to ${url}. Error: ${err.message}`);
            return;
        }

        try {
            let featureFiles = [];

            if (!featureConfig || featureConfig.trim() === '' || featureConfig.trim() === '*.feature') {
                // All .feature files in the directory
                const files = await fs.readdir(defaultJourneyDir);
                featureFiles = files
                    .filter(f => f.endsWith('.feature'))
                    .map(f => path.join(defaultJourneyDir, f));
            } else {
                // Comma-separated list of filenames
                const fileNames = featureConfig.split(',').map(name => name.trim());
                featureFiles = fileNames.map(name => path.join(defaultJourneyDir, name));
            }

            if (featureFiles.length === 0) {
                console.log(`No .feature files found to execute.`);
                return;
            }

            let allResults = [];
            for (const file of featureFiles) {
                console.log(`\n==================================================`);
                console.log(`Executing Journey: ${path.basename(file)}`);
                console.log(`==================================================\n`);
                
                try {
                    await fs.access(file); // Verify file exists
                    const result = await runAuditor(url, persona, file);
                    allResults.push(result);
                } catch (err) {
                    console.error(`File not found or cannot be read: ${file}`);
                }
            }

            // Generate Report
            console.log(`\n\n==================================================`);
            console.log(`AUDIT REPORT SUMMARY`);
            console.log(`==================================================\n`);

            for (const result of allResults) {
                console.log(`Feature: ${result.feature}`);
                // console.log(`- ทำ scenario จบไหม: ${result.goalAchieved ? 'ใช่' : 'ไม่'}`);
                console.log(`- ไม่ผ่าน WCAG:`);
                if (result.violations.size > 0) {
                    [...result.violations].forEach(v => console.log(`  - ${v} (Level ${getWcagLevel(v)})`));
                } else {
                    console.log(`  ไม่มี`);
                }
                console.log(`- วิธีแก้ไขและคำอธิบาย:`);
                if (result.remedies.length > 0) {
                    result.remedies.forEach((remedy, index) => {
                        console.log(`  ${index + 1}. ${remedy.issue}`);
                        console.log(`     แก้ไข: ${remedy.fix}`);
                    });
                } else {
                    console.log(`  ไม่มี`);
                }
                console.log('');
            }
        } catch (err) {
            console.error(`Error processing TARGET_FEATURE: ${err.message}`);
        }
    })();
}
