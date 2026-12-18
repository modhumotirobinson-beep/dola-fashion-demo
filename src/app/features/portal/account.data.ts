import { DOLA } from '../../core/data/catalog';
/** [label, base inches, scales with fit preference] built from the configurable measurement template in the data file. */
export const MEASURE_DEFAULTS: [string, number, boolean][] = [
  ['Shoulder', DOLA.MEASURE.defaults['Upper Body.Shoulder'], false], ['Bust', DOLA.MEASURE.defaults['Upper Body.Bust'], true], ['Under Bust', DOLA.MEASURE.defaults['Upper Body.Under Bust'], true],
  ['Waist', DOLA.MEASURE.defaults['Upper Body.Waist'], true], ['Hip', DOLA.MEASURE.defaults['Upper Body.Hip'], true], ['Armhole', DOLA.MEASURE.defaults['Upper Body.Armhole'], false],
  ['Sleeve Length', DOLA.MEASURE.defaults['Upper Body.Sleeve Length'], false], ['Full Length', DOLA.MEASURE.defaults['Dress.Full Length'], false]
];
