import assert from 'node:assert/strict';
import test from 'node:test';
import {histogram,binName} from '../web/model.mjs';
test('inclusive lower bound, exclusive upper bound and separate charges',()=>{
  const r=histogram([[299,20,5],[300,3,4],[309,4,0],[310,1,9],[320,8,9]],300,320,10);
  assert.deepEqual(r.map(x=>x.counts),[[7,4],[1,9]]);assert.equal(binName(r[0]),'3.00–3.10');
});

import {readFileSync} from 'node:fs';
import {views,intervalIndex} from '../web/model.mjs';
const data=JSON.parse(readFileSync(new URL('../web/data/edition.json',import.meta.url)));
test('guided views open on measured peaks and respect the released mass range',()=>{
  for(const [name,edge,count] of [['psi',300,4512],['ups',925,1362],['z',8900,44],['low',300,8272]]){
    const {range,width}=views[name];
    assert.ok(range[0]>=200 && range[1]<=11000);
    const rows=histogram(data.bins,...range,width);
    const peak=rows[intervalIndex(rows,undefined,0)];
    assert.equal(peak.lo,edge);assert.equal(peak.counts[0],count);
  }
});
test('changing width keeps a selected mass, including the clipped last interval',()=>{
  const rows=histogram(data.bins,250,370,50);
  assert.equal(intervalIndex(rows,369,0),2);
  assert.equal(rows[2].hi,370);
  assert.equal(intervalIndex(rows,300,0),1);
});
