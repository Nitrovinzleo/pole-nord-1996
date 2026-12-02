import fs from 'node:fs';
import path from 'node:path';

const dir = path.resolve('dist-electron');
if (fs.existsSync(dir)) {
  for (const file of fs.readdirSync(dir)) {
    if (file.endsWith('.js')) {
      const full = path.join(dir, file);
      const target = full.replace(/\.js$/, '.cjs');
      let content = fs.readFileSync(full, 'utf8');
      content = content.replace(/require\("\.\/([^"]+)"\)/g, 'require("./$1.cjs")');
      content = content.replace(/preload\.js/g, 'preload.cjs');
      fs.writeFileSync(target, content, 'utf8');
      fs.unlinkSync(full);
    }
  }
}
