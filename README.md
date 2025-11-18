# 🚀 PR Checkout Assistant

An interactive CLI tool that helps you checkout GitHub Pull Requests and get AI-powered explanations of code changes.

## ✨ Features

- 🔍 **Interactive PR Selection** - Browse and select from all open PRs in your repository
- 🤖 **AI-Powered Explanations** - Get detailed explanations of code changes using GitHub Copilot/Claude AI
- 📊 **Diff Analysis** - View what files changed and see detailed diffs
- 🎨 **Beautiful CLI** - Colorful and intuitive terminal interface
- ⚡ **Fast** - Quickly checkout any PR branch with a few keystrokes

## 📋 Prerequisites

- Node.js (v18 or higher)
- Git
- A GitHub repository with pull requests
- GitHub Personal Access Token
- Anthropic API Key or GitHub Copilot Token (for AI explanations)

## 🛠️ Installation

1. Clone this repository:
```bash
git clone https://github.com/yourusername/pr-checkout-assistant.git
cd pr-checkout-assistant
```

2. Install dependencies:
```bash
npm install
```

3. Build the project:
```bash
npm run build
```

4. (Optional) Link globally to use from anywhere:
```bash
npm link
```

## 🔑 Environment Setup

Create a `.env` file in the root directory or set these environment variables:

```bash
# Required: GitHub Personal Access Token
export GITHUB_TOKEN="your_github_token_here"

# Required: AI API Key (use one of these)
export ANTHROPIC_API_KEY="your_anthropic_key_here"
# OR
export GITHUB_COPILOT_TOKEN="your_copilot_token_here"
```

### Getting Your Tokens

**GitHub Token:**
1. Go to GitHub Settings → Developer settings → Personal access tokens
2. Generate a new token (classic)
3. Select scopes: `repo` (Full control of private repositories)
4. Copy the token

**Anthropic API Key:**
1. Sign up at [Anthropic Console](https://console.anthropic.com/)
2. Generate an API key
3. Copy the key

## 🚀 Usage

Navigate to any git repository with GitHub PRs and run:

```bash
# If installed globally
pr-checkout

# Or run directly
npm start

# Or use the built version
node dist/index.js
```

### What It Does

1. **Fetches Repository Info** - Automatically detects your current repo
2. **Lists Open PRs** - Shows all open pull requests with title, author, and branch
3. **Interactive Selection** - Choose a PR using arrow keys
4. **Checks Out Branch** - Automatically switches to the PR branch
5. **Analyzes Changes** - Shows changed files and generates AI explanation
6. **Displays Results** - Beautiful formatted output with colors

## 📖 Example Output

```
🚀 PR Checkout Assistant

📡 Fetching repository information...
✓ Repository: username/repo-name

🔍 Fetching open pull requests...
✓ Found 5 open PR(s)

? Select a pull request to checkout: 
  #123 - Add user authentication (by @john) [feature/auth]
❯ #124 - Fix memory leak in parser (by @jane) [bugfix/parser]
  #125 - Update dependencies (by @bot) [chore/deps]

📝 PR #124: Fix memory leak in parser
   Author: @jane
   Branch: bugfix/parser → main
   Changes: +45 -12 (3 files)

🔄 Fetching remote branches...
✓ Remote branches fetched
🔀 Checking out branch: bugfix/parser...
✓ Checked out branch: bugfix/parser

📊 Getting diff against main...
✓ Diff retrieved
📁 Getting list of changed files...
✓ 3 file(s) changed

Changed files:
  • src/parser.ts
  • src/utils.ts
  • tests/parser.test.ts

🤖 Analyzing changes with AI...

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  📝 Code Change Explanation
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

1. Memory Leak Fix in Parser
   The changes address a memory leak by properly disposing
   of event listeners and clearing cached references...

✅ Analysis complete!
You are now on branch: bugfix/parser
PR URL: https://github.com/username/repo-name/pull/124
```

## 📁 Project Structure

```
pr-checkout-assistant/
├── src/
│   ├── index.ts       # Main CLI entry point
│   ├── git.ts         # Git operations (checkout, diff, etc.)
│   ├── github.ts      # GitHub API interactions
│   └── copilot.ts     # AI explanation service
├── dist/              # Compiled JavaScript output
├── package.json
├── tsconfig.json
└── README.md
```

## 🛠️ Development

### Available Scripts

```bash
# Run in development mode with hot reload
npm start

# Build TypeScript to JavaScript
npm run build

# Run the built version
node dist/index.js
```

### Tech Stack

- **TypeScript** - Type-safe development
- **Commander.js** - CLI framework
- **Inquirer.js** - Interactive prompts
- **Chalk** - Terminal colors
- **Simple-git** - Git operations
- **Octokit** - GitHub API client
- **Anthropic SDK** - AI explanations

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 License

ISC

## 🐛 Troubleshooting

### Error: "Failed to get git remote URL"
- Make sure you're running the command from inside a git repository
- Check that your repo has a remote named 'origin'

### Error: "GITHUB_TOKEN environment variable is not set"
- Set your GitHub token in `.env` or export it in your shell

### Error: "API key not found"
- Set either `ANTHROPIC_API_KEY` or `GITHUB_COPILOT_TOKEN`

### Error: "No open pull requests found"
- Verify your repository has open PRs on GitHub
- Check that your GitHub token has the correct permissions

## 💡 Tips

- Use arrow keys to navigate the PR list
- Press `Ctrl+C` to cancel at any time
- The tool will fetch all remote branches automatically
- Changed files are shown before the AI explanation
- Source maps are included for debugging

## 🔮 Future Enhancements

- [ ] Support for other Git providers (GitLab, Bitbucket)
- [ ] Filter PRs by author, label, or status
- [ ] Compare multiple PRs
- [ ] Export explanations to markdown
- [ ] Configure AI prompt templates
- [ ] Add PR review comments from CLI

## 👤 Author

Your Name

## 🙏 Acknowledgments

- Built with [Anthropic Claude](https://www.anthropic.com/)
- GitHub API via [Octokit](https://github.com/octokit/octokit.js)
- Terminal UI powered by [Inquirer](https://github.com/SBoudrias/Inquirer.js)

---

Made with ❤️ and ☕
