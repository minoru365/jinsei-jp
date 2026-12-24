const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const ts = require('typescript');
require.extensions['.ts'] = (module, file) => module._compile(ts.transpileModule(fs.readFileSync(file, 'utf8'), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 }, fileName: file,
}).outputText, file);
const { landscape, nextLandscapeChange } = require('../src/utils/landscape.ts');

test('every local season and time slot has artwork and switches at the boundary', () => {
  const seasons = ['winter','winter','spring','spring','spring','summer','summer','summer','autumn','autumn','autumn','winter'];
  for (const [month, season] of seasons.entries()) {
    for (const [hour, time, next] of [[0,'night',5],[5,'morning',10],[10,'day',16],[16,'evening',19],[19,'night',24]]) {
      const start = new Date(2026, month, 1, hour);
      const boundary = new Date(2026, month, 1, next);
      for (const now of [start, new Date(+boundary - 1)]) {
        assert.deepEqual(landscape(now), { season, time, today: false });
        assert.equal(+nextLandscapeChange(now), +boundary);
      }
      assert.ok(fs.statSync(require.resolve(`../assets/images/seasons/${season}-${time}.jpg`)).size > 0);
    }
  }
});
test('only the exact local day celebrates, including leap day and new year', () => {
  for (const [y,m,d,iso] of [[2028,2,29,'2028-02-29'],[2027,1,1,'2027-01-01']]) {
    const midnight = new Date(y,m-1,d);
    const before = new Date(+midnight-1);
    assert.equal(+nextLandscapeChange(before), +midnight);
    assert.equal(landscape(before,iso).today,false);
    assert.equal(landscape(midnight,iso).today,true);
    assert.equal(landscape(new Date(y,m-1,d+1),iso).today,false);
  }
});
