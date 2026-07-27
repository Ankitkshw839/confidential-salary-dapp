const fs = require('fs');
const path = require('path');
const packages = ['contract', 'api', 'salary-cli', 'src'];

packages.forEach(pkg => {
  const pkgPath = path.join(__dirname, pkg, 'package.json');
  if (fs.existsSync(pkgPath)) {
    let content = fs.readFileSync(pkgPath, 'utf8');
    content = content.replace(/node -e "fs([^"]+)"/g, 'node -e \\"fs$1\\"');
    fs.writeFileSync(pkgPath, content, 'utf8');
    console.log('Fixed quotes in', pkgPath);
  }
});
