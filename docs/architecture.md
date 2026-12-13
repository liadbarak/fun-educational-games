# Architecture map

This is a navigation aid, not a replacement for source or module documentation. Verify paths and dependencies against the current branch.

## Current structure
- The site is static HTML/CSS/JavaScript, with client-side game and utility modules in their own root directories. There is no central package build in the reviewed layout.
- Root index.html is the site hub; sitemap.xml and robots.txt govern discovery. guides/, wordsearch/, draw/ and riddles/ contain content experiences. English routes are unprefixed; de/ and es/ contain localized utility routes. A file's existence does not establish that it is published, indexed, or linked from the hub.
- Modules often separate model logic, browser controller and styles. Follow the actual pattern in the nearest module rather than forcing a new abstraction.

## Shared code and blast radius
| Path | Responsibility / review focus |
| --- | --- |
| shared/shell.js | GA4, tracking, game shell, high scores/preferences, footer, dormant ad configuration |
| shared/style.css | Common styling |
| shared/random-tools.js | Shared random utility logic |
| shared/random-tools-ui.js | Shared utility UI |
| shared/random-tools.css | Shared utility styling |
| shared/sound.js | Sound helpers |
| shared/quiz.js | Quiz helpers |
| shared/covers/ | Game cover assets |

Before changing any shared file, discover all direct and indirect consumers, including localized pages. Preserve public interfaces and existing defaults. Prefer an isolated extension or backward-compatible option. The table is not a complete dependency graph.

## Existing module guidance
Read relevant README files in cat-merge/, color-pop/, dinosaur-matching-game/, dress-up-game/, memory-matching-game/ (including art/ when relevant), random-name-picker/, random-word-generator/, riddles/, shape-slice/, sudoku/ and war-card-game/. Discover new guidance as the repository evolves. These files remain authoritative for their module-specific behavior.
- Riddles: reuse the existing bank and taxonomy, preserve stable IDs, and follow Play First, Filter Later; see [module instructions](../riddles/README.md).
- Random words and name picker: reuse utility helpers while preserving privacy and sampling behavior; see [word generator](../random-word-generator/README.md) and [name picker](../random-name-picker/README.md).
- Memory matching: preserve route, game rules, records and analytics; see [module instructions](../memory-matching-game/README.md).

## Operational boundaries
Tests are in tests/ and some module directories (including riddles/). Existing GitHub Actions are largely module/path scoped; do not assume their success implies repository-wide coverage. Future growth automation should be isolated from browser runtime and keep credentials and private analytics out of this public repository and published files. Do not infer production status from source alone.
