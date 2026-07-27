const fs = require('fs');

let a1 = fs.readFileSync('api/src/index.ts', 'utf8');
a1 = a1.replace(/from '\.\.\/\.\.\/contract\/src\/index'/g, "from '../../contract/src/index.js'");
a1 = a1.replace(/from '\.\.\/\.\.\/contract\/src\/witnesses'/g, "from '../../contract/src/witnesses.js'");
a1 = a1.replace(/from '\.\/common-types'/g, "from './common-types.js'");
fs.writeFileSync('api/src/index.ts', a1);

let a2 = fs.readFileSync('api/src/common-types.ts', 'utf8');
a2 = a2.replace(/from '\.\.\/\.\.\/contract\/src\/index'/g, "from '../../contract/src/index.js'");
a2 = a2.replace(/from '\.\.\/\.\.\/contract\/src\/witnesses'/g, "from '../../contract/src/witnesses.js'");
fs.writeFileSync('api/src/common-types.ts', a2);

let c1 = fs.readFileSync('contract/src/index.ts', 'utf8');
c1 = c1.replace(/from "\.\/witnesses"/g, 'from "./witnesses.js"');
fs.writeFileSync('contract/src/index.ts', c1);

console.log("Fixed more missing .js extensions");
