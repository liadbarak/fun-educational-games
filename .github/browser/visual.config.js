import { defineConfig } from '@playwright/test';
import functional from './playwright.config.js';
import { visualThreshold } from './visual-capture.js';

export default defineConfig({
  ...functional,
  testMatch: ['visual.spec.js', 'visual-detection.spec.js'],
  // Keep touch and mobile viewport emulation while rasterizing at one device
  // pixel per CSS pixel. Fractional scaling can shift full-page raster samples.
  projects: functional.projects.map(project => ({
    ...project,
    use: { ...project.use, deviceScaleFactor: 1 },
  })),
  outputDir: 'test-results/visual',
  reporter: [
    ['list'],
    ['json', { outputFile: 'test-results/visual-summary.json' }],
  ],
  snapshotPathTemplate: '{testDir}/{testFilePath}-snapshots/{projectName}/{arg}{ext}',
  updateSnapshots: 'none',
  expect: {
    toMatchSnapshot: { threshold: visualThreshold, maxDiffPixels: 0 },
  },
});
