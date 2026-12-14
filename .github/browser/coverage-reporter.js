import { mkdirSync, writeFileSync } from 'node:fs';
import { inventory } from './inventory.js';

const production = process.env.PUZZLETEN_BROWSER_TARGET === 'production';
const unverified = { desktop: 'unverified', mobile: 'unverified' };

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
    const pages = inventory.pages.map(page => {
      const outcomes = { ...unverified, ...this.results.get(page.route) };
      return {
        route: page.route,
        language: page.language,
        family: page.family,
        assetDependencies: page.asset_dependencies,
        functional: production ? unverified : outcomes,
        visual: 'unverified',
        productionBrowser: production ? outcomes : 'unverified',
      };
    });
    mkdirSync('test-results', { recursive: true });
    writeFileSync('test-results/browser-coverage.json', JSON.stringify({
      revision: inventory.commit_sha,
      target: production ? 'production' : 'local',
      status: result.status,
      pages,
    }, null, 2) + '\n');
  }
}
