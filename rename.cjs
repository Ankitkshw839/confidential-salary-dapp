const fs = require('fs');
const path = require('path');

const walkSync = function(dir, filelist) {
  let files = fs.readdirSync(dir);
  filelist = filelist || [];
  files.forEach(function(file) {
    if (fs.statSync(path.join(dir, file)).isDirectory()) {
      if (file !== 'node_modules' && file !== '.git' && file !== 'dist' && file !== 'managed') {
        filelist = walkSync(path.join(dir, file), filelist);
      }
    }
    else {
      filelist.push(path.join(dir, file));
    }
  });
  return filelist;
};

const replaceInFile = (filePath) => {
  if (filePath.endsWith('.js') || filePath.endsWith('.ts') || filePath.endsWith('.tsx') || filePath.endsWith('.json') || filePath.endsWith('.md') || filePath.endsWith('.compact') || filePath.endsWith('.html') || filePath.endsWith('.yaml') || filePath.endsWith('.yml') || filePath.endsWith('.envrc')) {
    const original = fs.readFileSync(filePath, 'utf8');
    let modified = original.replace(/bboard/g, 'salary');
    modified = modified.replace(/BBoard/g, 'Salary');
    modified = modified.replace(/Bboard/g, 'Salary');
    modified = modified.replace(/example-bboard/g, 'salary');
    
    if (original !== modified) {
      fs.writeFileSync(filePath, modified, 'utf8');
      console.log(`Updated ${filePath}`);
    }
  }
};

const files = walkSync(__dirname);
files.forEach(replaceInFile);
