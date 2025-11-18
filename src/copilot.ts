import Anthropic from '@anthropic-ai/sdk';
import chalk from 'chalk';

// Configuration
const COPILOT_API_KEY = process.env.GITHUB_COPILOT_TOKEN || process.env.ANTHROPIC_API_KEY;
const MODEL = 'claude-3-5-sonnet-20241022';

/**
 * Sends a diff to GitHub Copilot (Claude) and gets an explanation
 * @param diffContent - The git diff content to analyze
 * @returns A promise that resolves to the explanation text
 */
async function explainDiff(diffContent: string): Promise<string> {
    if (!COPILOT_API_KEY) {
        throw new Error('API key not found. Set GITHUB_COPILOT_TOKEN or ANTHROPIC_API_KEY environment variable.');
    }

    const client = new Anthropic({
        apiKey: COPILOT_API_KEY,
    });

    const prompt = `You are a code review assistant. Analyze the following git diff and explain:
1. What changed
2. Why these changes might have been made
3. Any potential impacts or considerations

Git Diff:
${diffContent}

Provide a clear, concise explanation suitable for developers.`;

    try {
        const message = await client.messages.create({
            model: MODEL,
            max_tokens: 1024,
            messages: [
                {
                    role: 'user',
                    content: prompt,
                },
            ],
        });

        // Extract text content from the response
        const textContent = message.content.find(block => block.type === 'text');
        return textContent && 'text' in textContent ? textContent.text : 'No explanation generated.';
    } catch (error) {
        if (error instanceof Error) {
            throw new Error(`Failed to get explanation: ${error.message}`);
        }
        throw error;
    }
}

/**
 * Formats the explanation with colors for better terminal readability
 * @param explanation - The raw explanation text
 * @returns Formatted string with chalk colors
 */
function formatExplanation(explanation: string): string {
    const lines = explanation.split('\n');
    let formatted = '';

    formatted += chalk.bold.cyan('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
    formatted += chalk.bold.white('  📝 Code Change Explanation\n');
    formatted += chalk.bold.cyan('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n\n');

    for (const line of lines) {
        if (line.match(/^\d+\./)) {
            // Numbered list items
            formatted += chalk.bold.yellow(line) + '\n';
        } else if (line.match(/^[*-]\s/)) {
            // Bullet points
            formatted += chalk.green(line) + '\n';
        } else if (line.trim().length === 0) {
            // Empty lines
            formatted += '\n';
        } else if (line.match(/^#+\s/)) {
            // Headers
            formatted += chalk.bold.magenta(line) + '\n';
        } else {
            // Regular text
            formatted += chalk.white(line) + '\n';
        }
    }

    formatted += chalk.bold.cyan('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

    return formatted;
}

// Example usage
async function main() {
    const exampleDiff = `diff --git a/src/utils.ts b/src/utils.ts
index 1234567..abcdefg 100644
--- a/src/utils.ts
+++ b/src/utils.ts
@@ -1,5 +1,8 @@
 export function calculateTotal(items: number[]): number {
-  return items.reduce((sum, item) => sum + item, 0);
+  if (items.length === 0) {
+    return 0;
+  }
+  return items.reduce((sum, item) => sum + item, 0);
 }`;

    try {
        console.log(chalk.blue('Analyzing diff...'));
        const explanation = await explainDiff(exampleDiff);
        const formatted = formatExplanation(explanation);
        console.log(formatted);
    } catch (error) {
        console.error(chalk.red('Error:'), error instanceof Error ? error.message : error);
    }
}

// Export functions for use in other modules
export { explainDiff, formatExplanation };