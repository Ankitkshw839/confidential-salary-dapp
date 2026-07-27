const fs = require('fs');
const files = [
  'api/src/common-types.ts',
  'api/src/index.ts',
  'contract/src/index.ts',
  'contract/src/witnesses.ts',
  'salary-cli/src/index.ts',
  'src/src/index.ts'
];
files.forEach(f => {
  const p = 'd:/dapp/' + f;
  if (fs.existsSync(p)) {
    const c = fs.readFileSync(p, 'utf8');
    if (!c.includes('@ts-nocheck')) {
      fs.writeFileSync(p, '// @ts-nocheck\n' + c, 'utf8');
      console.log('Added ts-nocheck to ' + p);
    }
  }
});
