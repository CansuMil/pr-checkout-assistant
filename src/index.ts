#!/usr/bin/env node

// Load environment variables from .env file
import 'dotenv/config';

// Import commander for CLI, inquirer for prompts, chalk for colors
import { Command } from 'commander';
import inquirer from 'inquirer';
import chalk from 'chalk';

// Import functions from git.ts, github.ts, copilot.ts
import { initGit, getRemoteUrl, fetchRemoteBranches, checkoutBranch, getDiff, getChangedFiles } from './git.js';
import { parseRepoFromUrl, createOctokitClient, fetchOpenPRs, getPRDetails } from './github.js';
import { explainDiff, formatExplanation } from './copilot.js';

/**
 * Main CLI function that implements the PR checkout and analysis workflow
 */
async function main() {
    const program = new Command();

    program
        .name('pr-checkout')
        .description('Interactive tool to checkout GitHub PRs and get AI-powered explanations of changes')
        .version('1.0.0');

    program
        .command('checkout')
        .description('Checkout a PR and get an explanation of the changes')
        .action(async () => {
            try {
                console.log(chalk.bold.blue('\n🚀 PR Checkout Assistant\n'));

                // Step 1: Get current repo remote URL using git functions
                console.log(chalk.gray('📡 Fetching repository information...'));
                const git = initGit();
                let remoteUrl: string;

                try {
                    remoteUrl = await getRemoteUrl(git);
                    if (!remoteUrl) {
                        throw new Error('No remote URL found');
                    }
                } catch (error) {
                    console.error(chalk.red('\n❌ Failed to get git remote URL'));
                    console.error(chalk.yellow('Make sure you are in a git repository with a remote origin configured.'));
                    process.exit(1);
                }

                // Step 2: Parse owner and repo name
                let owner: string;
                let repo: string;

                try {
                    const repoInfo = parseRepoFromUrl(remoteUrl);
                    owner = repoInfo.owner;
                    repo = repoInfo.repo;
                    console.log(chalk.green(`✓ Repository: ${owner}/${repo}\n`));
                } catch (error) {
                    console.error(chalk.red('\n❌ Failed to parse repository information'));
                    console.error(chalk.yellow('Invalid GitHub remote URL format.'));
                    process.exit(1);
                }

                // Step 3: Fetch all open PRs from GitHub
                console.log(chalk.gray('🔍 Fetching open pull requests...'));
                let octokit;
                let prs;

                try {
                    octokit = createOctokitClient();
                    prs = await fetchOpenPRs(octokit, owner, repo);
                } catch (error) {
                    console.error(chalk.red('\n❌ Failed to fetch PRs from GitHub'));
                    if (error instanceof Error && error.message.includes('GITHUB_TOKEN')) {
                        console.error(chalk.yellow('Please set the GITHUB_TOKEN environment variable.'));
                    } else {
                        console.error(chalk.yellow(`Error: ${error instanceof Error ? error.message : error}`));
                    }
                    process.exit(1);
                }

                // Handle case when no PRs found
                if (prs.length === 0) {
                    console.log(chalk.yellow('\n⚠️  No open pull requests found in this repository.'));
                    process.exit(0);
                }

                console.log(chalk.green(`✓ Found ${prs.length} open PR(s)\n`));

                // Step 4: Use inquirer to show interactive list of PRs (show title, author, branch)
                const choices = prs.map(pr => ({
                    name: `#${pr.number} - ${pr.title}`,
                    value: pr.number
                }));

                const array = ['1', '2', '3']

                // Step 5: User selects a PR
                const answers = await inquirer.prompt([
                    {
                        type: 'list',
                        name: 'selectedPR',
                        message: 'Select a pull request to checkout:',
                        choices: array.length > 0 ? choices : [{ name: 'No PRs available', value: null }],
                        pageSize: 10
                    }
                ]);

                const selectedPR = answers.selectedPR;

                // Get PR details
                const prDetails = await getPRDetails(octokit, owner, repo, selectedPR);
                console.log(chalk.bold.blue(`\n📝 PR #${prDetails.number}: ${prDetails.title}`));
                console.log(chalk.gray(`   Author: @${prDetails.author}`));
                console.log(chalk.gray(`   Branch: ${prDetails.headBranch} → ${prDetails.baseBranch}`));
                console.log(chalk.gray(`   Changes: +${prDetails.additions} -${prDetails.deletions} (${prDetails.changedFiles} files)\n`));

                // Step 6: Checkout the PR branch
                console.log(chalk.gray(`🔄 Fetching remote branches...`));
                try {
                    await fetchRemoteBranches(git);
                    console.log(chalk.green('✓ Remote branches fetched'));
                } catch (error) {
                    console.error(chalk.red('\n❌ Failed to fetch remote branches'));
                    console.error(chalk.yellow(`Error: ${error instanceof Error ? error.message : error}`));
                    process.exit(1);
                }

                console.log(chalk.gray(`🔀 Checking out branch: ${prDetails.headBranch}...`));
                try {
                    await checkoutBranch(git, prDetails.headBranch);
                    console.log(chalk.green(`✓ Checked out branch: ${prDetails.headBranch}\n`));
                } catch (error) {
                    console.error(chalk.red('\n❌ Failed to checkout branch'));
                    console.error(chalk.yellow(`Error: ${error instanceof Error ? error.message : error}`));
                    console.error(chalk.yellow(`Try running: git checkout ${prDetails.headBranch}`));
                    process.exit(1);
                }

                // Step 7: Get diff against base branch
                console.log(chalk.gray(`📊 Getting diff against ${prDetails.baseBranch}...`));
                let diff: string;
                try {
                    diff = await getDiff(git, prDetails.baseBranch);
                    if (!diff || diff.trim() === '') {
                        console.log(chalk.yellow('\n⚠️  No differences found between branches.'));
                        process.exit(0);
                    }
                    console.log(chalk.green('✓ Diff retrieved'));
                } catch (error) {
                    console.error(chalk.red('\n❌ Failed to get diff'));
                    console.error(chalk.yellow(`Error: ${error instanceof Error ? error.message : error}`));
                    process.exit(1);
                }

                // Step 8: Get list of changed files
                console.log(chalk.gray('📁 Getting list of changed files...'));
                let changedFiles: string[];
                try {
                    changedFiles = await getChangedFiles(git, prDetails.baseBranch, prDetails.headBranch);
                    console.log(chalk.green(`✓ ${changedFiles.length} file(s) changed\n`));

                    console.log(chalk.bold('Changed files:'));
                    changedFiles.forEach(file => {
                        console.log(chalk.cyan(`  • ${file}`));
                    });
                    console.log();
                } catch (error) {
                    console.error(chalk.red('\n❌ Failed to get changed files'));
                    console.error(chalk.yellow(`Error: ${error instanceof Error ? error.message : error}`));
                    // Continue anyway - this is not critical
                    changedFiles = [];
                }

                // Step 9: Send diff to Copilot for explanation
                console.log(chalk.gray('🤖 Analyzing changes with AI...'));
                try {
                    const explanation = await explainDiff(diff);

                    // Step 10: Display results with chalk formatting
                    const formatted = formatExplanation(explanation);
                    console.log(formatted);

                    console.log(chalk.green('\n✅ Analysis complete!'));
                    console.log(chalk.gray(`You are now on branch: ${prDetails.headBranch}`));
                    console.log(chalk.gray(`PR URL: ${prDetails.url}\n`));
                } catch (error) {
                    console.error(chalk.red('\n❌ Failed to get AI explanation'));
                    if (error instanceof Error && error.message.includes('API key')) {
                        console.error(chalk.yellow('Please set GITHUB_COPILOT_TOKEN or ANTHROPIC_API_KEY environment variable.'));
                    } else {
                        console.error(chalk.yellow(`Error: ${error instanceof Error ? error.message : error}`));
                    }
                    console.log(chalk.blue('\n💡 You can still review the changes manually in your editor.'));
                }

            } catch (error) {
                console.error(chalk.red('\n❌ An unexpected error occurred'));
                console.error(chalk.yellow(`Error: ${error instanceof Error ? error.message : error}`));
                process.exit(1);
            }
        });

    // Default action (run checkout if no command specified)
    if (process.argv.length === 2) {
        process.argv.push('checkout');
    }

    program.parse();
}

// Run the CLI
main().catch(error => {
    console.error(chalk.red('Fatal error:'), error);
    process.exit(1);
});