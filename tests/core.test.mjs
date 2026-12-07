import test from 'node:test';
import assert from 'node:assert/strict';
import { setImmediate } from 'node:timers/promises';
import { EventBus } from '../src/eventBus.mjs';
import { TokenBucket } from '../src/tokenBucket.mjs';
import { RunningStats } from '../src/runningStats.mjs';
function fakeClock() {
 let now=0, seq=0; const tasks=new Map();
 return {now:()=>now,set:(fn,ms)=>{const id=++seq; tasks.set(id,{fn,at:now+ms}); return id;},clear:id=>tasks.delete(id),pending:()=>tasks.size,
 advance(ms){now+=ms; for(const [id,t] of [...tasks]) if(t.at<=now){tasks.delete(id);t.fn();}}};
}
test('subscribe, unsubscribe and clear',()=>{const b=new EventBus();let n=0;const off=b.on('x',()=>n++);b.emit('x',1);off();b.emit('x',2);b.on('x',()=>n++);b.clear();b.emit('x',3);assert.equal(n,1);});
test('once survives reentrant emissions',()=>{const b=new EventBus();let n=0;b.once('x',()=>{n++;b.emit('x');});b.emit('x');assert.equal(n,1);});
test('sync, async and thenable failures isolate observers',async()=>{const errors=[];const b=new EventBus(e=>errors.push(e.message));let n=0;b.on('x',()=>{throw Error('sync');});b.on('x',async()=>{throw Error('async');});b.on('x',()=>({then:(_,reject)=>reject(Error('thenable'))}));b.on('x',()=>n++);b.emit('x');await setImmediate();assert.equal(n,1);assert.deepEqual(errors.sort(),['async','sync','thenable']);});
test('error callback failures do not cause unhandled rejection',async()=>{const b=new EventBus(async()=>{throw Error('observer');});b.on('x',()=>{throw Error('listener');});b.emit('x');await setImmediate();});
test('listener mutation uses a dispatch snapshot',()=>{const b=new EventBus();const seen=[];let off=()=>{};b.on('x',()=>{off();seen.push(1);});off=b.on('x',()=>seen.push(2));b.emit('x');b.emit('x');assert.deepEqual(seen,[1,2,1]);});
test('bucket bounds immediate burst and refills in FIFO order with one timer',async()=>{const clock=fakeClock();const b=new TokenBucket({ratePerSecond:2,capacity:1,clock});await b.acquire();const order=[];const a=b.acquire().then(()=>order.push(1));const c=b.acquire().then(()=>order.push(2));assert.equal(clock.pending(),1);clock.advance(499);await Promise.resolve();assert.deepEqual(order,[]);clock.advance(1);await a;assert.deepEqual(order,[1]);clock.advance(500);await c;assert.deepEqual(order,[1,2]);assert.equal(clock.pending(),0);b.close();});
test('bucket rejects invalid limits',()=>{for(const ratePerSecond of [0,-1,NaN,Infinity])assert.throws(()=>new TokenBucket({ratePerSecond}),RangeError);assert.throws(()=>new TokenBucket({ratePerSecond:1,capacity:0}),RangeError);});
test('bounded queue and close reject pending work and cancel timer',async()=>{const clock=fakeClock();const b=new TokenBucket({ratePerSecond:1,maxQueue:1,clock});await b.acquire();const pending=b.acquire();await assert.rejects(b.acquire(),/Queue full/);const rejected=assert.rejects(pending,/closed/);b.close();await rejected;await assert.rejects(b.acquire(),/closed/);assert.equal(clock.pending(),0);b.close();});
test('refill is capped after long idle time',async()=>{const clock=fakeClock();const b=new TokenBucket({ratePerSecond:1,capacity:2,clock});clock.advance(100000);await b.acquire();await b.acquire();let done=false;const p=b.acquire().then(()=>done=true);await Promise.resolve();assert.equal(done,false);clock.advance(1000);await p;b.close();});
test('online variance matches a known sample',()=>{const s=new RunningStats();assert.deepEqual(s.snapshot(),{count:0,mean:null,sampleVariance:null});[2,4,4,4,5,5,7,9].forEach(x=>s.add(x));assert.equal(s.snapshot().mean,5);assert.equal(s.snapshot().sampleVariance,32/7);});
test('invalid and overflow input leave accumulator unchanged',()=>{const s=new RunningStats();s.add(1);const before=s.snapshot();for(const x of [NaN,Infinity,-Infinity])assert.throws(()=>s.add(x));assert.throws(()=>s.add(Number.MAX_VALUE));assert.deepEqual(s.snapshot(),before);});
test('large-offset small-variance sample remains accurate',()=>{const s=new RunningStats();[1,2,3,4,5].forEach(x=>s.add(1e12+x));assert.equal(s.snapshot().sampleVariance,2.5);});
