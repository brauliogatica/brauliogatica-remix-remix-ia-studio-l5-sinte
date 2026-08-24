const fs = require('fs');
let content = fs.readFileSync('src/catalog/labSetup/definition.ts', 'utf8');

// Update Kmta1 pins
content = content.replace(
  /id: `\$\{id\}-term-pos`,\s*position: \[[^\]]+\]/,
  "id: `${id}-term-pos`, position: [-1.0, 1.6, 2.0]"
);
content = content.replace(
  /id: `\$\{id\}-term-neg`,\s*position: \[[^\]]+\]/,
  "id: `${id}-term-neg`, position: [1.0, 1.6, 2.0]"
);

fs.writeFileSync('src/catalog/labSetup/definition.ts', content);
