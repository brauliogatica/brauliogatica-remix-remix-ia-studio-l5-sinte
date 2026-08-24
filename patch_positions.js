const fs = require('fs');
let content = fs.readFileSync('src/circuit.ts', 'utf8');

// Update positions for perfect stacking and layout
content = content.replace(
  /const kamasa = createKamasaDt830bInstance\('kamasa-1', \[.*\]\);/,
  "const kamasa = createKamasaDt830bInstance('kamasa-1', [4.5, 0.4, -25.0]);"
);
content = content.replace(
  /const kmta1 = createKmta1AnalogInstance\('kmta1-1', \[.*\]\);/,
  "const kmta1 = createKmta1AnalogInstance('kmta1-1', [1.5, 0.4, -25.0]);"
);
content = content.replace(
  /const proMiniCnc = createProMiniCncSetupInstance\('cnc-1', \[.*\]\);/,
  "const proMiniCnc = createProMiniCncSetupInstance('cnc-1', [0.0, 0.4, -20.5]);"
);
content = content.replace(
  /const waveshareDisplay = createWaveshareEsp32DisplayInstance\('waveshare-1', \[.*\]\);/,
  "const waveshareDisplay = createWaveshareEsp32DisplayInstance('waveshare-1', [-3.5, 0.4, -18.5]);"
);
content = content.replace(
  /const miniBb170 = createMiniBreadboard170Instance\('minibb-1', \[.*\]\);/,
  "const miniBb170 = createMiniBreadboard170Instance('minibb-1', [-1.5, 0.48, -16.5]);"
);
content = content.replace(
  /const unoR3 = createArduinoUnoR3Instance\('uno-1', \[.*\]\);/,
  "const unoR3 = createArduinoUnoR3Instance('uno-1', [2.5, 0.48, -16.5]);"
);
content = content.replace(
  /const l293dShield = createL293dMotorShieldInstance\('l293d-1', \[.*\]\);/,
  "const l293dShield = createL293dMotorShieldInstance('l293d-1', [2.5, 0.90, -16.5]); // Stacked on top of Uno!"
);

fs.writeFileSync('src/circuit.ts', content);
