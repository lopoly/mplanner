# CLAUDE.md - AI Assistant Guide for mplanner

This document provides guidance for AI assistants working on the mplanner repository.

## Project Overview

**Repository**: mplanner
**Status**: New project (initial setup)
**Last Updated**: 2026-01-22

### Purpose

This repository is being set up for development. The project purpose and detailed specifications should be added here once defined.

## Codebase Structure

```
mplanner/
├── CLAUDE.md          # This file - AI assistant guidance
└── .git/              # Git version control
```

*Note: Update this section as the project structure evolves.*

### Planned Structure (Template)

Typical project structures to consider:

```
mplanner/
├── src/               # Source code
│   ├── components/    # UI components (if frontend)
│   ├── services/      # Business logic services
│   ├── utils/         # Utility functions
│   └── types/         # Type definitions
├── tests/             # Test files
├── docs/              # Documentation
├── config/            # Configuration files
└── scripts/           # Build/deployment scripts
```

## Development Workflow

### Branch Strategy

- **Main branch**: Production-ready code
- **Feature branches**: Use `feature/<description>` naming
- **Bug fixes**: Use `fix/<description>` naming
- **Claude branches**: AI-assisted work uses `claude/` prefix

### Commit Guidelines

1. Write clear, descriptive commit messages
2. Use conventional commit format when possible:
   - `feat:` for new features
   - `fix:` for bug fixes
   - `docs:` for documentation changes
   - `refactor:` for code refactoring
   - `test:` for test additions/changes
   - `chore:` for maintenance tasks

3. Keep commits focused and atomic

### Code Review Process

- All changes should be reviewed before merging to main
- Ensure tests pass before requesting review
- Address review feedback promptly

## Coding Conventions

### General Principles

1. **Readability**: Write clear, self-documenting code
2. **Simplicity**: Prefer simple solutions over complex ones
3. **Consistency**: Follow established patterns in the codebase
4. **Testing**: Write tests for new functionality

### Code Style

*Add language-specific style guides here as the tech stack is defined.*

Example sections to include:
- Naming conventions (variables, functions, classes, files)
- Formatting rules (indentation, line length, etc.)
- Import organization
- Error handling patterns
- Documentation requirements

## Testing

### Test Structure

*Define testing approach here.*

Common patterns:
- Unit tests for individual functions/components
- Integration tests for service interactions
- End-to-end tests for critical user flows

### Running Tests

```bash
# Add test commands here once defined
# Example:
# npm test
# pytest
# go test ./...
```

## Build & Deployment

### Build Commands

```bash
# Add build commands here once defined
```

### Environment Setup

*Add environment setup instructions here.*

Required tools:
- [ ] Define required tools and versions

Environment variables:
- [ ] Document required environment variables

## Dependencies

*List key dependencies and their purposes here.*

### Adding Dependencies

When adding new dependencies:
1. Verify the package is actively maintained
2. Check for security vulnerabilities
3. Consider bundle size impact (for frontend)
4. Document why the dependency is needed

## Common Tasks

### Setting Up the Project

```bash
# Clone the repository
git clone <repository-url>
cd mplanner

# Install dependencies (add actual commands)
# npm install / pip install -r requirements.txt / etc.
```

### Running Locally

```bash
# Add local development commands here
```

### Debugging

*Add debugging tips and common issues here.*

## AI Assistant Guidelines

### When Working on This Repository

1. **Read before writing**: Always read relevant files before making changes
2. **Understand context**: Check related files and tests before modifications
3. **Minimal changes**: Make focused changes that address the specific task
4. **Preserve style**: Match existing code patterns and formatting
5. **Test changes**: Run tests to verify changes don't break functionality

### Things to Avoid

- Don't add unnecessary dependencies
- Don't introduce security vulnerabilities
- Don't over-engineer solutions
- Don't change unrelated code unless necessary
- Don't skip error handling for edge cases

### Common Patterns

*Add project-specific patterns here as they emerge.*

## Architecture Decisions

*Document significant architecture decisions here using ADR format:*

### ADR Template

```markdown
### ADR-001: [Decision Title]

**Status**: Proposed | Accepted | Deprecated | Superseded

**Context**: What is the issue that we're seeing that is motivating this decision?

**Decision**: What is the change that we're proposing/doing?

**Consequences**: What becomes easier or more difficult to do because of this change?
```

## Troubleshooting

### Common Issues

*Add common issues and solutions here as they're discovered.*

### Getting Help

- Check existing documentation
- Review related tests for usage examples
- Look at similar implementations in the codebase

## References

*Add links to relevant documentation, design docs, or external resources.*

---

## Changelog

| Date | Description | Author |
|------|-------------|--------|
| 2026-01-22 | Initial CLAUDE.md created | AI Assistant |

---

*This document should be updated as the project evolves. Keep it current with the actual state of the codebase.*
