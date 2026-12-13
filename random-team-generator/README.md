# Random Team Generator
Isolated client-side utility. Reuses shared random integer sampler and utility styles without modifying them. One nonblank trimmed line is one participant; duplicate names are distinct entries. Fisher–Yates shuffle then round-robin distribution yields team sizes differing by at most one. Limits: 2–500 participants, 2–100 teams, no empty team. No skill balancing, storage or name-valued analytics. Render names with textContent. No new ad script or dependencies.

Run node --test tests/*.test.js, then serve the site and verify mobile, keyboard, repeated generation, invalid inputs and literal HTML-like participant names. Verify canonical, sitemap and homepage link. Success metric: organic clicks to the new canonical route, not a guaranteed result.
