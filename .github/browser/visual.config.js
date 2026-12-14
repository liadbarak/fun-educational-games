import { defineConfig } from '@playwright/test';
import functional from './playwright.config.js';

export default defineConfig({
  ...functional,
  testMatch: ['visual.spec.js', 'visual-detection.spec.js'],
  outputDir: 'test-results/visual',
  reporter: [['list']],
  snapshotPathTemplate: '{testDir}/{testFilePath}-snapshots/{projectName}/{arg}{ext}',
  updateSnapshots: 'none',
  expect: {
    toMatchSnapshot: { threshold: 0, maxDiffPixels: 0 },
  },
});
