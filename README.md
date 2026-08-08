<<<<<<< HEAD
# Clinical Trial Matcher AI Engine

An intelligent clinical trial eligibility matching engine that parses unstructured eligibility criteria and deterministically matches patient profiles against clinical trials.

## Features

- **Eligibility Parser**: Structured extraction of inclusion and exclusion criteria from clinical trial descriptions.
- **Deterministic Matcher**: Rules-based evaluation engine computing match scores and detailed reasoning.
- **Contract Validation**: Schema validation using Pydantic models.
- **Mock Datasets**: Pre-built mock trial criteria and patient profiles for end-to-end testing and verification.

## Installation

```bash
python -m venv .venv
# On Windows PowerShell:
.venv\Scripts\Activate.ps1

pip install -r requirements.txt
```

## Running the Engine Demo

```bash
python ai-engine/main.py
```

## Running Tests

```bash
pytest ai-engine/tests
```
=======
# React + TypeScript + Vite

This template provides a minimal setup to get React working in Vite with HMR and some Oxlint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the Oxlint configuration

If you are developing a production application, we recommend enabling type-aware lint rules by installing `oxlint-tsgolint` and editing `.oxlintrc.json`:

```json
{
  "$schema": "./node_modules/oxlint/configuration_schema.json",
  "plugins": ["react", "typescript", "oxc"],
  "options": {
    "typeAware": true
  },
  "rules": {
    "react/rules-of-hooks": "error",
    "react/only-export-components": ["warn", { "allowConstantExport": true }]
  }
}
```

See the [Oxlint rules documentation](https://oxc.rs/docs/guide/usage/linter/rules) for the full list of rules and categories.
>>>>>>> 6336ebb (feat: Add complete frontend — Patient Form, Trial Results, Match Analysis (React + TS + Tailwind))
