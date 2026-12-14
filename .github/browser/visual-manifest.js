import { createHash } from 'node:crypto';
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { inventory } from './inventory.js';

async function readImages(directory) {
  const images = {};
  for (const viewport of ['desktop', 'mobile']) {
    const folder = join(directory, viewport);
    for (const name of (await readdir(folder)).sort()) {
      if (!name.endsWith('.png')) throw new Error(`Unexpected visual file: ${name}`);
      images[`${viewport}/${name}`] = createHash('sha256')
        .update(await readFile(join(folder, name))).digest('hex');
    }
  }
  return images;
}

const mode = process.argv[2];
if (mode === 'record') {
  const folder = 'test-results/visual-candidates';
  const images = await readImages(folder);
  await writeFile(join(folder, 'candidate.json'), JSON.stringify({
    status: 'candidate',
    revision: inventory.commit_sha,
    deployedRevision: process.env.DEPLOYED_REVISION ?? null,
    runId: process.env.GITHUB_RUN_ID ?? null,
    images,
  }, null, 2) + '\n');
} else if (mode === 'verify') {
  const folder = 'visual.spec.js-snapshots';
  const approval = JSON.parse(await readFile(join(folder, 'approval.json'), 'utf8'));
  if (approval.status !== 'approved' || !approval.approvalReference ||
      !/^[a-f0-9]{40}$/.test(approval.revision) || !/^[a-f0-9]{40}$/.test(approval.deployedRevision)) {
    throw new Error('Visual references need an explicit approval record and source revision');
  }
  const images = await readImages(folder);
  if (Object.keys(images).length === 0 ||
      JSON.stringify(Object.entries(images)) !== JSON.stringify(Object.entries(approval.images).sort(([a], [b]) => a < b ? -1 : a > b ? 1 : 0))) {
    throw new Error('Checked-in visual reference images differ from the recorded approval');
  }
} else {
  throw new Error('Specify record or verify');
}
