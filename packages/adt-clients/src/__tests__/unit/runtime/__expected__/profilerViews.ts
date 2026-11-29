/**
 * The values the snapshots of `profilerViews.test.ts` held, keyed as Jest keyed
 * them (spec §6.7; helpers/expectedSnapshot.ts). Written once from the
 * received values; Jest checks, in that test, that each one serialises to the
 * stored snapshot byte for byte. Nothing rewrites this file.
 */
export const EXPECTED: Readonly<Record<string, unknown>> = {
  'each profiler view reaches its endpoint with its options hitlist with undefined 1':
    {
      ok: true,
      sent: [
        {
          url: '/sap/bc/adt/runtime/traces/abaptraces/TRACEID0123456789/hitlist',
          method: 'GET',
          timeout: 0,
          headers: {
            Accept: 'application/xml',
          },
        },
      ],
    },
  'each profiler view reaches its endpoint with its options hitlist with {"withSystemEvents":true} 1':
    {
      ok: true,
      sent: [
        {
          url: '/sap/bc/adt/runtime/traces/abaptraces/TRACEID0123456789/hitlist?withSystemEvents=true',
          method: 'GET',
          timeout: 0,
          headers: {
            Accept: 'application/xml',
          },
        },
      ],
    },
  'each profiler view reaches its endpoint with its options statements with undefined 1':
    {
      ok: true,
      sent: [
        {
          url: '/sap/bc/adt/runtime/traces/abaptraces/TRACEID0123456789/statements',
          method: 'GET',
          timeout: 0,
          headers: {
            Accept:
              'application/vnd.sap.adt.runtime.traces.abaptraces.aggcalltree+xml, application/xml',
          },
        },
      ],
    },
  'each profiler view reaches its endpoint with its options statements with {"id":3,"withDetails":true,"autoDrillDownThreshold":5,"withSystemEvents":false} 1':
    {
      ok: true,
      sent: [
        {
          url: '/sap/bc/adt/runtime/traces/abaptraces/TRACEID0123456789/statements?id=3&withDetails=true&autoDrillDownThreshold=5&withSystemEvents=false',
          method: 'GET',
          timeout: 0,
          headers: {
            Accept:
              'application/vnd.sap.adt.runtime.traces.abaptraces.aggcalltree+xml, application/xml',
          },
        },
      ],
    },
  'each profiler view reaches its endpoint with its options dbAccesses with undefined 1':
    {
      ok: true,
      sent: [
        {
          url: '/sap/bc/adt/runtime/traces/abaptraces/TRACEID0123456789/dbAccesses',
          method: 'GET',
          timeout: 0,
          headers: {
            Accept: 'application/xml',
          },
        },
      ],
    },
  'each profiler view reaches its endpoint with its options dbAccesses with {"withSystemEvents":true} 1':
    {
      ok: true,
      sent: [
        {
          url: '/sap/bc/adt/runtime/traces/abaptraces/TRACEID0123456789/dbAccesses?withSystemEvents=true',
          method: 'GET',
          timeout: 0,
          headers: {
            Accept: 'application/xml',
          },
        },
      ],
    },
};
