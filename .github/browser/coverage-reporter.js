import { mkdirSync, writeFileSync } from 'node:fs';
import { inventory } from './inventory.js';

export default class CoverageReporter {
  results = new Map();

  onTestEnd(test, result) {
    const route = test.annotations.find(item => item.type === 'route')?.description;
    if (route) {
      const project = test.parent.project().name;
      const outcomes = this.results.get(route) ?? {};
      outcomes[project] = result.status;
      this.results.set(route, outcomes);
    }
  }

  onEnd(result) {
    const pages = inventory.pages.map(page => ({
      route: page.route,
      language: page.language,
      family: page.family,
      assetDependencies: page.asset_dependencies,
      functional: {
        desktop: this.results.get(page.route)?.desktop ?? 'unverified',
        mobile: this.results.get(page.route)?.mobile ?? 'unverified',
      },
      visual: 'unverified',
      productionBrowser: 'unverified',
    }));
    mkdirSync('test-results', { recursive: true });
    writeFileSync('test-results/browser-coverage.json', JSON.stringify({
      revision: inventory.commit_sha,
      status: result.status,
      pages,
    }, null, 2) + '\n');
  }
}
