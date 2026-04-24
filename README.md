# Shift Left + Persona

## Overview

This project is a persona-driven test runner for [`shift-left-plus-ai`](https://github.com/Lahphim/shift-left-plus-ai). It reads persona definitions and prompt templates, then uses them to exercise the other project’s web app.

This is not a polished frontend or the intentionally inaccessible SPA from the original repo. Instead, it is a `persona runner` that reads `personas.json` and `prompt.js` and sends the generated interactions to another web application.

## Main Idea

- Use personas from `personas.json` to interact with the [`shift-left-plus-ai`](https://github.com/Lahphim/shift-left-plus-ai) website
- Let personas describe issues, exercise features, or perform test scenarios the way a human would
- Imitate the tone of the original README by pretending to be an "AI-powered accessibility tester" while actually acting as a bridge between personas and the web app
- Design each persona to represent different user strengths, weaknesses, and inspection skill sets so the audit covers a broader range of accessibility and usability perspectives

## Persona diversity

Each persona in `personas.json` is intentionally created to cover different testing angles and capabilities. Some personas may be more critical of layout and visual clarity, while others focus on keyboard flow, screen reader behavior, or reading comprehension. This diversity helps the audit explore multiple ways of finding issues rather than relying on a single testing style.

### Future direction

In the future, personas may also be mapped to explicit testing techniques, such as:

- screen reader simulation
- visual analysis and contrast checking
- keyboard navigation and focus order validation
- language or comprehension review

That way, the audit could choose not only which persona to use, but also which testing technique or modality is expected for that persona.

## Features

### Core Functionality
- **Persona-driven testing**: Use prefab personas and prompt templates to drive test interactions
- **Integration-ready**: Built to target `shift-left-plus-ai` as the test subject

### What this project does
- Reads persona definitions from `personas.json`
- Uses `prompt.js` to generate test prompts and instructions
- Runs `auditor.js` to simulate persona interactions against the target website
- Acts as a persona-based observer rather than a web app builder

## Tech Stack

- **Node.js**: For running test scripts
- **JavaScript**: No frontend framework required
- **Persona configuration**: Uses `personas.json` to store character profiles and behaviors

## Project Structure

```
shift-left-plus-persona/
├── auditor.js          # main persona test runner
├── package.json        # dependencies and run scripts
├── personas.json       # persona templates for testing
├── prompt.js           # prompt generator for persona interactions
├── user-journeys/      # feature descriptions and BDD-style journeys
└── README.md           # this documentation file
```

## Installation

1. Open the `shift-left-plus-ai` project in its folder first.
   ```bash
   cd ../shift-left-plus-ai
   ```
2. Install dependencies for this project:
   ```bash
   yarn install
   ```
3. To run against the target web app, start the `shift-left-plus-ai` dev server:
   ```bash
   yarn dev
   ```

## Usage

### Run the persona audit

```bash
yarn start
```

Make sure the target `shift-left-plus-ai` server is running before executing `auditor.js`, so the personas can point to the correct URL.

### Target configuration

This project supports these runtime settings:

- `TARGET_URL`: the URL of the target web app, e.g. `http://localhost:5173/`
- `TARGET_FEATURE`: a feature file name or comma-separated list of feature files from `user-journeys/` to execute
  - `about.feature` runs only that journey
  - `*.feature` runs all journeys in `user-journeys/`
  - `about.feature,home.feature` runs those two files
- `TARGET_PERSONA`: the persona ID from `personas.json` that should drive the audit, e.g. `somsri_strict_teacher`

If you set these values in `.env` or `.env.example`, the script will use them automatically. They can also be overridden by command line arguments when running `auditor.js`.

### What to expect

- `auditor.js` will use multiple persona profiles to simulate users interacting with the target website
- It may generate observations like "I do not understand this button" or "This heading does not seem clear"
- To make the test outputs more useful, customize `prompt.js` to include more specific accessibility and usability criteria

## Notes

- This project is not a web application; it is a persona-based test runner that behaves like an AI accessibility auditor
- To make it more aligned with the original app, connect `auditor.js` to results from tools like `axe-core` or `Cypress`

## License

MIT License © 2026 Somsak Arnon

This project is licensed under the MIT License - see the LICENSE file for details.

---

**Disclaimer:** This project is a bridge between persona definitions and the [`shift-left-plus-ai`](https://github.com/Lahphim/shift-left-plus-ai) website, not the same web app itself.