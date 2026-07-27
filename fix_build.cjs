const fs = require('fs');
const path = require('path');

const packages = ['contract', 'api', 'salary-cli', 'src'];

packages.forEach(pkg => {
  const pkgPath = path.join(__dirname, pkg, 'package.json');
  if (fs.existsSync(pkgPath)) {
    let content = fs.readFileSync(pkgPath, 'utf8');
    content = content.replace(/rm -rf (.\/)?dist/g, 'node -e "fs.rmSync(\'dist\', {recursive:true, force:true})"');
    content = content.replace(/cp -Rf \.\/src\/managed \.\/dist\/managed/g, 'node -e "fs.cpSync(\'./src/managed\', \'./dist/managed\', {recursive:true})"');
    content = content.replace(/cp \.\/src\/salary\.compact \.\/dist/g, 'node -e "fs.copyFileSync(\'./src/salary.compact\', \'./dist/salary.compact\')"');
    content = content.replace(/cp -R \.\.\/contract\/src\/managed dist\/contract\/src\/managed/g, 'node -e "fs.cpSync(\'../contract/src/managed\', \'dist/contract/src/managed\', {recursive:true})"');
    content = content.replace(/cp -r \.\.\/contract\/src\/managed\/salary\/keys \.\/dist\/keys/g, 'node -e "try { fs.cpSync(\'../contract/src/managed/salary/keys\', \'./dist/keys\', {recursive:true}) } catch(e){}"');
    content = content.replace(/cp -r \.\.\/contract\/src\/managed\/salary\/zkir \.\/dist\/zkir/g, 'node -e "try { fs.cpSync(\'../contract/src/managed/salary/zkir\', \'./dist/zkir\', {recursive:true}) } catch(e){}"');
    fs.writeFileSync(pkgPath, content, 'utf8');
    console.log('Fixed', pkgPath);
  }
});
