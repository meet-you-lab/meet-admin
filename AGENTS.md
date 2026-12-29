# Repository Guidelines

## Project Structure & Module Organization

Meet-Admin is a Vue 3 and TypeScript application built with Vite. The `@` alias points to `src/`.

- Keep list pages in `index.vue` and forms in a sibling `components/` directory.
  See `src/views/system/user/`.
- Define typed API calls under `src/api/` using `request` from `@/utils/axios`.
  See `src/api/system/user.ts`.
- Put shared UI in `src/components/`, composables in `src/hooks/`, and Pinia stores in
  `src/stores/`. Check existing callers before changing a shared component.
- Use `src/assets/` for imported images and `public/` for files served directly.

## Build, Test, and Development Commands

Use Node.js 26+ and pnpm 11+. CI reads `.nvmrc`.

| Command | Purpose |
| --- | --- |
| `pnpm install` | Install dependencies and set up Husky hooks. |
| `pnpm dev` | Start Vite with `.env.dev`. Use `pnpm dev:test` for the test environment. |
| `pnpm lint` | Run ESLint. Apply automatic fixes with `pnpm lint:fix`. |
| `pnpm type-check` | Check Vue and TypeScript files with `vue-tsc`. |
| `pnpm build` | Type-check and build for production. |
| `pnpm preview` | Serve the built application locally. |

## Coding Style & Naming Conventions

- Follow `.editorconfig` and `eslint.config.ts`. Use two spaces, LF, single quotes, and semicolons.
  Wrap lines at 100 characters.
- Use `<script setup lang="ts">` in Vue files and `lang="tsx"` for JSX renderers.
- Name shared components like `AppTable` and export them through `src/components/index.ts`
  for auto-import. Name composables like `useReset.ts`.
- Add translated UI strings to both `src/locales/zh-CN.yaml` and `src/locales/en-US.yaml`.

## Testing Guidelines

Run `pnpm lint` and `pnpm type-check` before opening a PR. CI runs both for PRs targeting
`main` or `develop`. The repository has no automated test suite, test naming convention, or
coverage threshold. `pnpm build:test` type-checks and builds for the test environment.

Verify changed workflows in a browser. For permission changes, try accounts with and without
access. For shared layout changes, check both sidebar and top navigation.

## Commit & Pull Request Guidelines

Use `pnpm commit` for Conventional Commits. Follow the short Chinese summaries in Git history,
such as `feat(layouts): 新增顶部菜单布局`. Choose a scope manually or skip it.
When staged files belong to one module, czg may suggest a subject prefix like `[app-popup]`.
Keep subjects between 5 and 80 characters and the full header within 100 characters.

Describe the change, link relevant issues, and report checks run and any verification gaps.
Include screenshots for visible UI changes.
