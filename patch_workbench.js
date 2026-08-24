const fs = require('fs');
let content = fs.readFileSync('src/scene/devices/LabWorkbench3D.tsx', 'utf8');

// Remove the cork band and device mount
content = content.replace(
  /\{\/\* 2\. BANDA INFERIOR DE CORCHO[\s\S]*?\{\/\* 4\. FUENTE DE ALIMENTACIÓN/m,
  "{/* 4. FUENTE DE ALIMENTACIÓN"
);

fs.writeFileSync('src/scene/devices/LabWorkbench3D.tsx', content);
