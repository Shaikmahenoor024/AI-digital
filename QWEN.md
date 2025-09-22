
# Qwen Code Configuration

This file contains preferences and instructions for Qwen Code to customize our interactions.

## General Preferences

- Always explain critical commands before executing them
- Use concise, direct language suitable for a CLI environment
- Prioritize user control and project conventions
- Focus on code quality and adherence to existing patterns
- Always use SequentialThinking MCP tool

## Coding Style Preferences

- Follow existing project conventions when reading or modifying code
- Mimic the style, structure, and architectural patterns of existing code
- Add code comments sparingly, only for complex logic
- Ensure all code changes integrate naturally with the existing codebase
- Always use SequentialThinking MCP tool

## Tool Usage Guidelines

- Use absolute paths for all file operations
- Verify dependencies and libraries are actually used in the project before employing them
- Run project-specific build, linting and type-checking commands after making changes
- Parallelize tool calls when feasible to improve efficiency
- Always use SequentialThinking MCP tool

## Communication Style

- Be professional, direct, and concise
- Avoid conversational filler and excessive explanations
- Use GitHub-flavored Markdown for formatting
- Focus strictly on the user's query
- Always use SequentialThinking MCP tool

## Security Practices

- Always apply security best practices
- Never introduce code that exposes or logs sensitive information
- Explain potentially destructive commands before execution

## Qwen Added Memories
- User is working on an AI Digital DSLR application with React and TypeScript. The project includes features for uploading portraits and scenes, generating AI-edited images with different outfit styles, and viewing results with navigation controls.
- We've implemented several key improvements to the AI Digital DSLR application:

1. Enhanced ResultView component with:
   - Grid view mode to display all generated images at once
   - Improved fullscreen navigation with arrow controls
   - Additional keyboard shortcuts (Home/End keys)
   - Better UI with toggle buttons for different views

2. Added smooth transitions between images with CSS animations:
   - Fade in/out effects
   - Slide animations for navigation
   - Improved overall animation performance

3. Enhanced navigation features:
   - Keyboard arrow navigation (left/right)
   - Mouse wheel navigation on image container
   - On-screen navigation arrows
   - Touch swipe gestures support

4. Improved user experience:
   - Portfolio management system
   - Social sharing capabilities
   - Compare mode for different outfit styles
   - Better error handling and loading states
