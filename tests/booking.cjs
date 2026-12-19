// Run with node tests/booking.cjs from the repository root. Use only trusted exports.
const fs = require('node:fs');
const assert = require('node:assert/strict');
const {nodes} = JSON.parse(fs.readFileSync('Clinic Assistant (Merged).json', 'utf8'));
const code = name => nodes.find(n => n.name === name).parameters.jsCode;
const rules = new Function('$','$input','DateTime',code('Check Rules'));
const race = new Function('$','$input',code('First To Book?'));
const row = {booking_id:'BK-A',status:'confirmed',chat_id:'patient-a',start_at:'2030-01-07T10:00:00+02:00'};
const other = {...row,booking_id:'BK-B',chat_id:'patient-b'};
const input = rows => ({all:()=>rows.map(json=>({json}))});
const trigger = json => () => ({first:()=>({json})});
// These branches need only comparisons with a fixed clock. No calendar arithmetic is simulated.
const clock = {now:()=>({setZone:()=>Date.parse('2030-01-01T00:00:00Z')}),fromISO:Date.parse};
const request = (action,chat_id,booking_id) => rules(trigger({action,chat_id,booking_id}),input([row,other]),clock)[0].json;
const won = (mine,rows) => race(trigger(mine),input(rows))[0].json.won;
const checks = [
 ['Missing identity rejected',request('list','').status,'rejected'],
 ['Patient schedule request rejected',request('schedule','patient-a').status,'rejected'],
 ['Patient sees only own booking',request('list','patient-a').bookings.map(b=>b.booking_id),['BK-A']],
 ['Cross-account cancellation rejected',request('cancel','patient-b','BK-A').status,'rejected'],
 ['First confirmed row wins',won(row,[row,other]),true],
 ['Later confirmed row loses',won(other,[row,other]),false],
 ['Cancelled rows ignored',won(other,[{...row,status:'cancelled'},other]),true],
 ['Empty recheck currently passes',won(row,[]),true]
];
for(const [label,actual,expected] of checks){
  assert.deepEqual(actual,expected,label);
  console.log('PASS  '+label);
}
