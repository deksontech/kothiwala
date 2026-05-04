const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const targets = [
  ['public/css/styles.css', 'public/css/styles.min.css'],
  ['public/js/main.js', 'public/js/main.min.js']
];

function minify(content) {
  return content
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/\s+/g, ' ')
    .replace(/\s*([{}:;,>+~])\s*/g, '$1')
    .trim();
}

targets.forEach(([source, output]) => {
  const sourcePath = path.join(root, source);
  const outputPath = path.join(root, output);
  if (!fs.existsSync(sourcePath)) return;
  fs.writeFileSync(outputPath, minify(fs.readFileSync(sourcePath, 'utf8')));
  console.log(`Built ${output}`);
});
