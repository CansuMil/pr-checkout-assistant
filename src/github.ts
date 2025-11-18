import { Octokit } from '@octokit/rest';
import { execSync } from 'child_process';

interface RepoInfo {
    owner: string;
    repo: string;
}

interface PRSummary {
    number: number;
    title: string;
    headBranch: string;
    baseBranch: string;
    author: string;
}

interface PRDetails {
    number: number;
    title: string;
    description: string;
    headBranch: string;
    baseBranch: string;
    author: string;
    changedFiles: number;
    additions: number;
    deletions: number;
    url: string;
}

/**
 * Parse owner and repo name from git remote URL
 * Handles both HTTPS and SSH formats
 */
export function parseRepoFromUrl(remoteUrl: string): RepoInfo {
    // Remove trailing .git if present
    const cleanUrl = remoteUrl.replace(/\.git$/, '').trim();

    // HTTPS format: https://github.com/owner/repo
    const httpsMatch = cleanUrl.match(/https?:\/\/github\.com\/([^\/]+)\/([^\/]+)/);
    if (httpsMatch) {
        return { owner: httpsMatch[1]!, repo: httpsMatch[2]! };
    }

    // SSH format: git@github.com:owner/repo
    const sshMatch = cleanUrl.match(/git@github\.com:([^\/]+)\/(.+)/);
    if (sshMatch) {
        return { owner: sshMatch[1]!, repo: sshMatch[2]! };
    }

    throw new Error('Invalid GitHub remote URL format');
}

/**
 * Get repository info from current git directory
 */
export function getCurrentRepo(): RepoInfo {
    try {
        const remoteUrl = execSync('git remote get-url origin', { encoding: 'utf-8' });
        return parseRepoFromUrl(remoteUrl);
    } catch (error) {
        throw new Error('Failed to get git remote URL. Are you in a git repository?');
    }
}

/**
 * Create authenticated Octokit client using GITHUB_TOKEN
 */
export function createOctokitClient(): Octokit {
    const token = process.env.GITHUB_TOKEN;

    if (!token) {
        throw new Error('GITHUB_TOKEN environment variable is not set');
    }

    return new Octokit({ auth: token });
}

/**
 * Fetch all open PRs for a repository
 */
export async function fetchOpenPRs(
    octokit: Octokit,
    owner: string,
    repo: string
): Promise<PRSummary[]> {
    const { data: pulls } = await octokit.pulls.list({
        owner,
        repo,
        state: 'open',
        sort: 'created',
        direction: 'desc',
    });

    return pulls.map((pr) => ({
        number: pr.number,
        title: pr.title,
        headBranch: pr.head.ref,
        baseBranch: pr.base.ref,
        author: pr.user?.login || 'unknown',
    }));
}

/**
 * Get detailed PR information by PR number
 */
export async function getPRDetails(
    octokit: Octokit,
    owner: string,
    repo: string,
    prNumber: number
): Promise<PRDetails> {
    const { data: pr } = await octokit.pulls.get({
        owner,
        repo,
        pull_number: prNumber,
    });

    return {
        number: pr.number,
        title: pr.title,
        description: pr.body || '',
        headBranch: pr.head.ref,
        baseBranch: pr.base.ref,
        author: pr.user?.login || 'unknown',
        changedFiles: pr.changed_files,
        additions: pr.additions,
        deletions: pr.deletions,
        url: pr.html_url,
    };
}