/**
 * ATC (ABAP Test Cockpit) - Exports
 */

export {
  AdtAtc,
  type AtcSlotBox,
  type AtcSlotValue,
  type AtcStrategiesOf,
  type AtcValues,
  type AtcValuesOf,
  atcDocuments,
  type IAtcResults,
} from './AdtAtc';
export {
  AtcLog,
  type AtcLogValues,
  atcLogDocuments,
  type IAtcLogResults,
} from './AtcLog';
export {
  getCheckFailureLogs,
  getExecutionLog,
  type IGetCheckFailureLogsOptions,
} from './logs';
