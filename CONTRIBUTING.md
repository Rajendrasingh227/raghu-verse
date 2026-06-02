# Contributing to Raghu Verse

Thank you for your interest in contributing to Raghu Verse! We welcome contributions from everyone. This document provides guidelines and instructions for contributing.

## Code of Conduct

Please be respectful and professional in all interactions with other contributors and maintainers.

## How to Contribute

### Reporting Bugs

Before creating a bug report, please check the issue list as you might find out that you don't need to create one. When you are creating a bug report, please include as many details as possible:

- **Use a clear and descriptive title**
- **Describe the exact steps which reproduce the problem**
- **Provide specific examples to demonstrate the steps**
- **Describe the behavior you observed after following the steps**
- **Explain which behavior you expected to see instead and why**
- **Include screenshots and animated GIFs if possible**
- **Include your environment details** (OS, browser, Node version, etc.)

### Suggesting Enhancements

Enhancement suggestions are tracked as GitHub issues. When creating an enhancement suggestion, please include:

- **A clear and descriptive title**
- **A detailed description of the suggested enhancement**
- **Step-by-step description of the suggested enhancement**
- **Examples to demonstrate the steps**
- **Why this enhancement would be useful**

### Pull Requests

- Follow the TypeScript/React style guide
- Include appropriate test cases
- Update documentation as needed
- End all files with a newline
- Avoid platform-dependent code

## Development Setup

1. Fork the repository
2. Clone your fork locally
3. Create a new branch for your feature/fix
4. Make your changes
5. Test your changes thoroughly
6. Commit with clear commit messages
7. Push to your fork
8. Create a Pull Request

## Coding Standards

### TypeScript
- Use strict mode
- Avoid `any` types
- Use meaningful variable names
- Add JSDoc comments for complex functions

### React
- Use functional components with hooks
- Keep components small and focused
- Use proper prop typing
- Avoid inline function definitions in render

### CSS/Tailwind
- Use Tailwind utility classes
- Follow the design system color palette
- Maintain responsive design
- Use consistent spacing and sizing

## Commit Messages

- Use the present tense ("Add feature" not "Added feature")
- Use the imperative mood ("Move cursor to..." not "Moves cursor to...")
- Limit the first line to 72 characters or less
- Reference issues and pull requests liberally after the first line

Example:
```
Add product comparison feature

- Implement comparison modal
- Add comparison table with specifications
- Update product detail page with compare button
- Add tests for comparison logic

Fixes #123
```

## Testing

- Write tests for new features
- Ensure all tests pass before submitting PR
- Aim for >80% code coverage
- Use descriptive test names

Run tests:
```bash
pnpm test
```

## Documentation

- Update README.md if you change functionality
- Add comments for complex logic
- Update API documentation if needed
- Include examples for new features

## Style Guide

### File Naming
- Components: PascalCase (e.g., `ProductCard.tsx`)
- Utilities: camelCase (e.g., `formatPrice.ts`)
- Pages: PascalCase (e.g., `Products.tsx`)

### Folder Structure
- Keep related files together
- Use meaningful folder names
- Avoid deep nesting

### Variable Naming
- Use descriptive names
- Avoid abbreviations
- Use camelCase for variables and functions
- Use UPPER_SNAKE_CASE for constants

## Review Process

1. At least one maintainer review is required
2. All checks must pass (tests, linting, build)
3. No conflicts with the base branch
4. Documentation is updated if needed

## Release Process

We follow semantic versioning (MAJOR.MINOR.PATCH):
- MAJOR: Breaking changes
- MINOR: New features
- PATCH: Bug fixes

## Questions?

Feel free to open an issue with the `question` label or reach out to the maintainers.

## License

By contributing to Raghu Verse, you agree that your contributions will be licensed under the MIT License.

Thank you for contributing! 🎉
