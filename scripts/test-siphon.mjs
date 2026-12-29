import {strict as assert} from 'node:assert';
import {plannedParts} from '../utils/partsPlan.ts';
const big = {size:128*1024*1024, resumable:true, splittable:true};
assert.equal(plannedParts(8,false,false,big),16);
for(const file of [null,{...big,size:null},{...big,size:big.size-1},{...big,resumable:false},{...big,splittable:false},{...big,splittable:undefined}])
  assert.equal(plannedParts(8,false,false,file),8);
for(const metered of [true,null,undefined]) assert.equal(plannedParts(8,false,metered,big),8);
for(const n of [1,2,4,8,16,32]) assert.equal(plannedParts(n,true,false,big),n);
console.log('Verified automatic parts, manual overrides, metered, unknown and unsupported files');
