const fs = require('fs');

function patchKamasa() {
  let content = fs.readFileSync('src/scene/devices/labSetup/KamasaDt830b3D.tsx', 'utf8');
  content = content.replace(
    /const simState = useStore\(s => s.simulationState\[data\.id\]\) \|\| \{\};/,
    `const simState = useStore(s => s.simulationState[data.id]) || {};
  const labBench = useStore(s => s.simulationState['lab-workbench-1']) || {};`
  );
  content = content.replace(
    /const val = simState\.measuredVoltage !== undefined \? simState\.measuredVoltage : 5\.02;/,
    "const val = labBench.buckVoltage !== undefined ? labBench.buckVoltage : 5.02;"
  );
  fs.writeFileSync('src/scene/devices/labSetup/KamasaDt830b3D.tsx', content);
}

function patchKmta() {
  let content = fs.readFileSync('src/scene/devices/labSetup/Kmta1Analog3D.tsx', 'utf8');
  content = content.replace(
    /const simState = useStore\(s => s.simulationState\[data\.id\]\) \|\| \{\};/,
    `const simState = useStore(s => s.simulationState[data.id]) || {};
  const labBench = useStore(s => s.simulationState['lab-workbench-1']) || {};`
  );
  content = content.replace(
    /const inputVoltage = simState\.measuredVoltage !== undefined \? simState\.measuredVoltage : 5\.0;/,
    "const inputVoltage = labBench.buckVoltage !== undefined ? labBench.buckVoltage : 5.0;"
  );
  fs.writeFileSync('src/scene/devices/labSetup/Kmta1Analog3D.tsx', content);
}

patchKamasa();
patchKmta();
