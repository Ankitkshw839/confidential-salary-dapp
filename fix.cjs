const fs = require('fs');
let c = fs.readFileSync('salary-cli/src/index.ts', 'utf8');
c = c.replace(/from '\.\.\/\.\.\/api\/src\/index'/g, "from '../../api/src/index.js'");
c = c.replace(/from '\.\/midnight-wallet-provider'/g, "from './midnight-wallet-provider.js'");
c = c.replace(/from '\.\.\/\.\.\/api\/src\/utils'/g, "from '../../api/src/utils/index.js'");
c = c.replace(/from '\.\/wallet-utils'/g, "from './wallet-utils.js'");
c = c.replace(/from '\.\/generate-dust'/g, "from './generate-dust.js'");
c = c.replace(/from '\.\/config'/g, "from './config.js'");
fs.writeFileSync('salary-cli/src/index.ts', c);

let c2 = fs.readFileSync('salary-cli/src/launcher/preprod.ts', 'utf8');
c2 = c2.replace(/from '\.\.\/config'/g, "from '../config.js'");
c2 = c2.replace(/from '\.\.\/index'/g, "from '../index.js'");
fs.writeFileSync('salary-cli/src/launcher/preprod.ts', c2);

console.log("Fixed missing .js extensions");
