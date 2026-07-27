const fs = require('fs');
const path = require('path');

function processDir(dir) {
    if (!fs.existsSync(dir)) return;
    const files = fs.readdirSync(dir);
    for (const file of files) {
        const fullPath = path.join(dir, file);
        if (fs.statSync(fullPath).isDirectory()) {
            processDir(fullPath);
        } else if (fullPath.endsWith('.ts')) {
            let content = fs.readFileSync(fullPath, 'utf8');
            // Regex to match imports like `from './something'` or `from '../../something'`
            // It avoids matching imports that already end in .js
            let modified = false;
            content = content.replace(/from\s+['"]((?:\.|\.\.)\/[^'"]+)['"]/g, (match, p1) => {
                if (!p1.endsWith('.js') && !p1.endsWith('.json')) {
                    modified = true;
                    return `from '${p1}.js'`;
                }
                return match;
            });
            if (modified) {
                fs.writeFileSync(fullPath, content, 'utf8');
                console.log('Fixed imports in', fullPath);
            }
        }
    }
}

processDir('salary-cli/src');
processDir('api/src');
processDir('contract/src');
console.log('Done fixing all extensions.');
