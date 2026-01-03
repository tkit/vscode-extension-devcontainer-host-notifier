# Contributing to DevContainer Host Notifier

Thank you for your interest in contributing to DevContainer Host Notifier! We welcome contributions from the community to help improve this extension.

## How to Contribute

### Reporting Bugs

If you find a bug, please create a new issue on our [GitHub repository](https://github.com/tkit/vscode-extension-devcontainer-host-notifier/issues). Be sure to include:
- A clear description of the issue.
- Steps to reproduce the bug.
- Your OS and VS Code version.

### Platform Support Policy

Please note that the maintainer primarily uses **macOS**. Issues specific to **Windows** or **Linux** may be difficult for us to reproduce or fix directly due to lack of environment.
We highly rely on and appreciate **Pull Requests** from the community to obtain and maintain support for these platforms. If you encounter an OS-specific issue, please consider submitting a fix!

### Suggesting Enhancements

If you have an idea for a new feature or improvement, feel free to open an issue to discuss it.

### Pull Requests

1.  **Fork the repository** to your own GitHub account.
2.  **Clone the project** to your local machine.
3.  **Create a new branch** for your feature or bug fix.
    ```bash
    git checkout -b feature/my-new-feature
    ```
4.  **Make your changes** and commit them.
    - We follow the [Conventional Commits](https://www.conventionalcommits.org/) specification for commit messages (e.g., `feat: add new option`, `fix: handle error`).
5.  **Push your branch** to your fork.
6.  **Submit a Pull Request** to the main repository.

## Development Setup

1.  Install dependencies:
    ```bash
    npm install
    ```
2.  Run the extension in debug mode by pressing `F5` in VS Code.

## Release Workflow

We use **GitHub Actions** to automate releases. The workflow is triggered by pushing a **Git tag**.

### Steps to Release

1.  **Update Version**: Bump the version in `package.json`.
2.  **Update Changelog**: Add release notes to `CHANGELOG.md`.
3.  **Commit**: Commit these changes to `main` (e.g., `chore: bump version to 0.0.2`).
4.  **Create Tag**: Create a git tag matching the version (must start with `v`).
    ```bash
    git tag v0.0.2
    ```
5.  **Push**: Push the commit and the tag to GitHub.
    ```bash
    git push origin main --tags
    ```

The GitHub Action will automatically:
- Build the extension.
- Create a GitHub Release.
- Publish to the VS Code Marketplace.

## License

By contributing, you agree that your contributions will be licensed under the [MIT License](LICENSE).
