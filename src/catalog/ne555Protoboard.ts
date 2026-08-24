import { ComponentDef } from '../store';

export const ne555ProtoboardInstance: ComponentDef = {
  id: 'ne555-base-board',
  type: 'breadboard',
  position: [-4, 0, 0], // Left side of the scene
  pins: [], // Simplified for this macro-component for now
  metadata: {
    name: '555 Audio Synth Base',
    price: 5.50,
    description: 'Protoboard base con circuito oscilador NE555 astable para validación de audio.',
  }
};
