const fs = require('fs');
let content = fs.readFileSync('src/catalog/labSetup/definition.ts', 'utf8');

// Update Kamasa pins
content = content.replace(
  /id: `\$\{id\}-port-10a`,\s*position: \[[^\]]+\]/,
  "id: `${id}-port-10a`, position: [-0.6, 1.15, 2.2]"
);
content = content.replace(
  /id: `\$\{id\}-port-v-ohm-ma`,\s*position: \[[^\]]+\]/,
  "id: `${id}-port-v-ohm-ma`, position: [0.0, 1.15, 2.2]"
);
content = content.replace(
  /id: `\$\{id\}-port-com`,\s*position: \[[^\]]+\]/,
  "id: `${id}-port-com`, position: [0.6, 1.15, 2.2]"
);

fs.writeFileSync('src/catalog/labSetup/definition.ts', content);
