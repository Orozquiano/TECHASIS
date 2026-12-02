import { operatorFlowHasEvidence, type OperatorFlowPayload } from './operator-flow.component';

/**
 * @function payload
 * @description Arma un cierre de operario para la prueba.
 * @param patch Campos que cambian respecto de un flujo vacío.
 * @returns Payload del flujo.
 */
function payload(patch: Partial<OperatorFlowPayload> = {}): OperatorFlowPayload {
  return {
    originPhotos: [],
    anomalies: '',
    hasSignature: false,
    destinationPhotos: [],
    ...patch,
  };
}

describe('operatorFlowHasEvidence', () => {
  it('no cierra el servicio cuando no hay fotos ni firma', () => {
    expect(operatorFlowHasEvidence(payload({ anomalies: 'Rayón en la puerta' }))).toBe(false);
  });

  it('permite cerrar cuando hay fotos o firma', () => {
    expect(operatorFlowHasEvidence(payload({ originPhotos: ['origen.jpg'] }))).toBe(true);
    expect(operatorFlowHasEvidence(payload({ destinationPhotos: ['destino.jpg'] }))).toBe(true);
    expect(operatorFlowHasEvidence(payload({ hasSignature: true }))).toBe(true);
  });
});
