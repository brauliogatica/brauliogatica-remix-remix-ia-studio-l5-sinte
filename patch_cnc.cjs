const fs = require('fs');
let content = fs.readFileSync('src/scene/devices/labSetup/ProMiniCnc3D.tsx', 'utf8');

// Add simState read
content = content.replace(
  /const setHoveredPin = useStore\(s => s.setHoveredPin\);/,
  `const setHoveredPin = useStore(s => s.setHoveredPin);
  const simState = useStore(s => s.simulationState[data.id]) || {};`
);

// Add LED for stepX
content = content.replace(
  /\{(\/\* A4988 QFN Chip[\s\S]*?A4988 #1 \(X\))/m,
  `{/* LED X */}
        <mesh position={[0.2, 0.05, 0.2]}>
          <boxGeometry args={[0.04, 0.02, 0.08]} />
          <meshStandardMaterial color={simState.stepX ? "#22c55e" : "#064e3b"} emissive={simState.stepX ? "#22c55e" : "#000000"} emissiveIntensity={simState.stepX ? 1.0 : 0} />
        </mesh>
        {$1`
);

// Add LED for stepY
content = content.replace(
  /\{(\/\* A4988 QFN Chip[\s\S]*?A4988 #2 \(Y\))/m,
  `{/* LED Y */}
        <mesh position={[0.2, 0.05, 0.2]}>
          <boxGeometry args={[0.04, 0.02, 0.08]} />
          <meshStandardMaterial color={simState.stepY ? "#38bdf8" : "#0c4a6e"} emissive={simState.stepY ? "#38bdf8" : "#000000"} emissiveIntensity={simState.stepY ? 1.0 : 0} />
        </mesh>
        {$1`
);

fs.writeFileSync('src/scene/devices/labSetup/ProMiniCnc3D.tsx', content);
