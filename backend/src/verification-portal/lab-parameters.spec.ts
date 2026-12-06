import { describe, expect, it } from 'vitest';
import { LabTestStatus } from '@prisma/client';
import { LAB_PARAMETER_BY_KEY, evaluateParameter, isAnalysisCompliant, parseLabNumber } from './lab-parameters.js';

const antibiotics = LAB_PARAMETER_BY_KEY.get('antibiotics')!;
const hmf = LAB_PARAMETER_BY_KEY.get('hmf')!;
const diastase = LAB_PARAMETER_BY_KEY.get('diastase')!;

describe('evaluateParameter — recherche de résidus', () => {
  // Saisies « absent » d'un bulletin, dans les trois langues de l'interface,
  // et la valeur que propose la liste du portail.
  it.each(['NOT_DETECTED', 'Non détecté', 'non detecte', 'Not detected', 'ND', 'n.d.', '0', 'غير مكتشف', 'سلبي', 'Négatif', '< 5 µg/kg', 'absent'])(
    '« %s » est lu comme non détecté',
    (value) => {
      expect(evaluateParameter(antibiotics, value)).toBe(LabTestStatus.NOT_DETECTED);
    },
  );

  it.each(['DETECTED', 'Détecté', '12 µg/kg', 'مكتشف', 'positif'])('« %s » est lu comme détecté', (value) => {
    expect(evaluateParameter(antibiotics, value)).toBe(LabTestStatus.DETECTED);
  });
});

describe('evaluateParameter — mesures chiffrées', () => {
  it('accepte la virgule décimale et l’unité recopiée', () => {
    expect(evaluateParameter(hmf, '17,2')).toBe(LabTestStatus.WITHIN_RANGE);
    expect(evaluateParameter(hmf, '17,2 mg/kg')).toBe(LabTestStatus.WITHIN_RANGE);
    expect(evaluateParameter(hmf, '< 5')).toBe(LabTestStatus.WITHIN_RANGE);
  });

  it('classe hors plage au-delà des seuils', () => {
    expect(evaluateParameter(hmf, '45')).toBe(LabTestStatus.OUT_OF_RANGE);
    expect(evaluateParameter(diastase, '6')).toBe(LabTestStatus.OUT_OF_RANGE);
  });

  it('ne compte pas une saisie illisible comme mesurée', () => {
    expect(evaluateParameter(hmf, 'abc')).toBe(LabTestStatus.NOT_APPLICABLE);
    expect(evaluateParameter(hmf, '')).toBe(LabTestStatus.NOT_APPLICABLE);
    expect(parseLabNumber('abc')).toBeNull();
  });
});

describe('isAnalysisCompliant', () => {
  it('refuse un bulletin avec un résidu détecté ou une valeur hors plage', () => {
    expect(isAnalysisCompliant([{ status: LabTestStatus.WITHIN_RANGE }, { status: LabTestStatus.NOT_DETECTED }])).toBe(true);
    expect(isAnalysisCompliant([{ status: LabTestStatus.WITHIN_RANGE }, { status: LabTestStatus.DETECTED }])).toBe(false);
    expect(isAnalysisCompliant([{ status: LabTestStatus.OUT_OF_RANGE }])).toBe(false);
  });
});
