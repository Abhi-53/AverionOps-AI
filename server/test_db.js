import fs from 'fs';
const itOps = fs.readFileSync('c:/Users/HP/Downloads/EWMPlatform/src/views/Dashboard/ITOperations.jsx', 'utf8');
const lines1 = itOps.split('\n');
console.log('--- ITOperations Assets Fields ---');
lines1.forEach((line) => {
  if (line.includes('asset.') && (line.includes('{') || line.includes('='))) {
    console.log(line.trim());
  }
});

const compConsole = fs.readFileSync('c:/Users/HP/Downloads/EWMPlatform/src/views/Dashboard/ComplianceConsole.jsx', 'utf8');
const lines2 = compConsole.split('\n');
console.log('--- ComplianceConsole Documents Fields ---');
lines2.forEach((line) => {
  if (line.includes('doc.') && (line.includes('{') || line.includes('='))) {
    console.log(line.trim());
  }
});
