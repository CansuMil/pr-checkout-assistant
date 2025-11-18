import { simpleGit, type SimpleGit } from 'simple-git';

// Function to initialize git in current directory
export function initGit(baseDir?: string): SimpleGit {
    return simpleGit(baseDir || process.cwd());
}

// Function to get current repo remote URL
// Returns the origin URL
export async function getRemoteUrl(git: SimpleGit): Promise<string> {
    const remotes = await git.getRemotes(true);
    const origin = remotes.find(remote => remote.name === 'origin');
    return origin?.refs.fetch || '';
}

// Function to fetch all remote branches
export async function fetchRemoteBranches(git: SimpleGit): Promise<void> {
    await git.fetch(['--all']);
}

// Function to checkout a specific branch by name
export async function checkoutBranch(git: SimpleGit, branchName: string): Promise<void> {
    await git.checkout(branchName);
}

// Function to get diff between current branch and target branch
// Returns the diff output as string
export async function getDiff(git: SimpleGit, targetBranch: string): Promise<string> {
    const diff = await git.diff([targetBranch]);
    return diff;
}

// Function to get list of changed files between two branches
// Returns array of file paths
export async function getChangedFiles(git: SimpleGit, baseBranch: string, targetBranch: string): Promise<string[]> {
    const diff = await git.diff(['--name-only', `${baseBranch}...${targetBranch}`]);
    return diff.split('\n').filter(file => file.trim() !== '');
}