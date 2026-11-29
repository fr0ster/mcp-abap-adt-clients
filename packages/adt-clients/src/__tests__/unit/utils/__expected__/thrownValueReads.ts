/**
 * The values the snapshots of `thrownValueReads.test.ts` held, keyed as Jest keyed
 * them (spec §6.7; helpers/expectedSnapshot.ts). Written once from the
 * received values; Jest checks, in that test, that each one serialises to the
 * stored snapshot byte for byte. Nothing rewrites this file.
 */
export const EXPECTED: Readonly<Record<string, unknown>> = {
  'a thrown value is read as before class create 1': {
    'refusal-activation-fails--01-activation.json': {
      thrown: 'the input',
      logged: [
        ['debug', '[DEBUG] Creating class - URL: /sap/bc/adt/oo/classes'],
        ['debug', '[DEBUG] Creating class - Method: POST'],
        ['debug', '[DEBUG] Creating class - Headers: {}'],
        [
          'debug',
          '[DEBUG] Creating class - Body (first 500 chars): <?xml version="1.0" encoding="UTF-8"?><class:abapClass xmlns:class="http://www.sap.com/adt/oo/classes" xmlns:adtcore="http://www.sap.com/adt/core" adtcore:description="ZCL_X" adtcore:name="ZCL_X" adtcore:type="CLAS/OC" class:final="false" class:visibility="public">\n\n\n\n  <adtcore:packageRef adtcore:name="P"/>\n\n\n\n  \n\n\n\n\n\n  <class:include adtcore:name="CLAS/OC" adtcore:type="CLAS/OC" class:includeType="testclasses"/>\n\n\n\n  <class:superClassRef/>\n\n\n\n</class:abapClass>',
        ],
        ['error', '[ERROR] Create class failed - Status: 200'],
        ['error', '[ERROR] Create class failed - StatusText: Refused'],
        [
          'error',
          '[ERROR] Create class failed - Response headers: {\n  "content-type": "application/xml; charset=utf-8",\n  "content-length": "621",\n  "sap-authenticated": "true",\n  "sap-adt-saplb": "REDACTED",\n  "sap-cache-control": "+0",\n  "sap-isc-uagent": "0",\n  "x-sap-adt-profiling": "server-time=584321",\n  "sap-server": "true",\n  "sap-perf-fesrec": "586035.000000",\n  "connection": "close"\n}',
        ],
        [
          'error',
          '[ERROR] Create class failed - Response data (first 1000 chars):',
          '<?xml version="1.0" encoding="utf-8"?>\n<chkl:messages xmlns:chkl="http://www.sap.com/abapxml/checklist">\n  <chkl:properties checkExecuted="true" activationExecuted="false" generationExecuted="false"/>\n  <msg objDescr="Class ZMCP_BLD_ANSCH01, Method SAY_HELLO" type="E" line="1" href="/sap/bc/adt/oo/classes/zmcp_bld_ansch01/source/main#start=15,24;end=15,50" code="MESSAGE(GTH)" forceSupported="true">\n    <shortText>\n      <txt>Type "STRONG_BUT_NOT_A_REAL_TYPE" is unknown.</txt>\n    </shortText>\n    <atom:link href="art.syntax:GTH" rel="http://www.sap.com/adt/categories/quickfixes" xmlns:atom="http://www.w3.org/2005/Atom"/>\n  </msg>\n</chkl:messages>\n',
        ],
      ],
    },
    'refusal-application-job-catalog-absent-abap-cloud--01-object.json': {
      thrown: 'the input',
      logged: [
        ['debug', '[DEBUG] Creating class - URL: /sap/bc/adt/oo/classes'],
        ['debug', '[DEBUG] Creating class - Method: POST'],
        ['debug', '[DEBUG] Creating class - Headers: {}'],
        [
          'debug',
          '[DEBUG] Creating class - Body (first 500 chars): <?xml version="1.0" encoding="UTF-8"?><class:abapClass xmlns:class="http://www.sap.com/adt/oo/classes" xmlns:adtcore="http://www.sap.com/adt/core" adtcore:description="ZCL_X" adtcore:name="ZCL_X" adtcore:type="CLAS/OC" class:final="false" class:visibility="public">\n\n\n\n  <adtcore:packageRef adtcore:name="P"/>\n\n\n\n  \n\n\n\n\n\n  <class:include adtcore:name="CLAS/OC" adtcore:type="CLAS/OC" class:includeType="testclasses"/>\n\n\n\n  <class:superClassRef/>\n\n\n\n</class:abapClass>',
        ],
        ['error', '[ERROR] Create class failed - Status: 404'],
        ['error', '[ERROR] Create class failed - StatusText: Refused'],
        [
          'error',
          '[ERROR] Create class failed - Response headers: {\n  "content-type": "application/xml"\n}',
        ],
        [
          'error',
          '[ERROR] Create class failed - Response data (first 1000 chars):',
          '<?xml version="1.0" encoding="utf-8"?><exc:exception xmlns:exc="http://www.sap.com/abapxml/types/communicationframework"><namespace id="com.sap.adt"/><type id="ExceptionResourceNotFound"/><message lang="EN">Error while importing object ZZNOOBJ from the database</message><localizedMessage lang="EN">Error while importing object ZZNOOBJ from the database</localizedMessage><properties><entry key="T100KEY-ID">SWB_TOOL</entry><entry key="T100KEY-NO">025</entry><entry key="T100KEY-V1">ZZNOOBJ</entry></properties></exc:exception>',
        ],
      ],
    },
    'refusal-application-job-catalog-absent-abap-cloud--02-source.json': {
      thrown: 'the input',
      logged: [
        ['debug', '[DEBUG] Creating class - URL: /sap/bc/adt/oo/classes'],
        ['debug', '[DEBUG] Creating class - Method: POST'],
        ['debug', '[DEBUG] Creating class - Headers: {}'],
        [
          'debug',
          '[DEBUG] Creating class - Body (first 500 chars): <?xml version="1.0" encoding="UTF-8"?><class:abapClass xmlns:class="http://www.sap.com/adt/oo/classes" xmlns:adtcore="http://www.sap.com/adt/core" adtcore:description="ZCL_X" adtcore:name="ZCL_X" adtcore:type="CLAS/OC" class:final="false" class:visibility="public">\n\n\n\n  <adtcore:packageRef adtcore:name="P"/>\n\n\n\n  \n\n\n\n\n\n  <class:include adtcore:name="CLAS/OC" adtcore:type="CLAS/OC" class:includeType="testclasses"/>\n\n\n\n  <class:superClassRef/>\n\n\n\n</class:abapClass>',
        ],
        ['error', '[ERROR] Create class failed - Status: 404'],
        ['error', '[ERROR] Create class failed - StatusText: Refused'],
        [
          'error',
          '[ERROR] Create class failed - Response headers: {\n  "content-type": "application/xml"\n}',
        ],
        [
          'error',
          '[ERROR] Create class failed - Response data (first 1000 chars):',
          '<?xml version="1.0" encoding="utf-8"?><exc:exception xmlns:exc="http://www.sap.com/abapxml/types/communicationframework"><namespace id="com.sap.adt"/><type id="ExceptionResourceNotFound"/><message lang="EN">Inactive version for SAJC ZZNOOBJ does not exist</message><localizedMessage lang="EN">Inactive version for SAJC ZZNOOBJ does not exist</localizedMessage><properties><entry key="T100KEY-ID">SWB_TOOL</entry><entry key="T100KEY-NO">024</entry><entry key="T100KEY-V1">SAJC</entry><entry key="T100KEY-V2">ZZNOOBJ</entry></properties></exc:exception>',
        ],
      ],
    },
    'refusal-application-job-catalog-absent-s4-2025--01-object.json': {
      thrown: 'the input',
      logged: [
        ['debug', '[DEBUG] Creating class - URL: /sap/bc/adt/oo/classes'],
        ['debug', '[DEBUG] Creating class - Method: POST'],
        ['debug', '[DEBUG] Creating class - Headers: {}'],
        [
          'debug',
          '[DEBUG] Creating class - Body (first 500 chars): <?xml version="1.0" encoding="UTF-8"?><class:abapClass xmlns:class="http://www.sap.com/adt/oo/classes" xmlns:adtcore="http://www.sap.com/adt/core" adtcore:description="ZCL_X" adtcore:name="ZCL_X" adtcore:type="CLAS/OC" class:final="false" class:visibility="public">\n\n\n\n  <adtcore:packageRef adtcore:name="P"/>\n\n\n\n  \n\n\n\n\n\n  <class:include adtcore:name="CLAS/OC" adtcore:type="CLAS/OC" class:includeType="testclasses"/>\n\n\n\n  <class:superClassRef/>\n\n\n\n</class:abapClass>',
        ],
        ['error', '[ERROR] Create class failed - Status: 404'],
        ['error', '[ERROR] Create class failed - StatusText: Refused'],
        [
          'error',
          '[ERROR] Create class failed - Response headers: {\n  "content-type": "application/xml"\n}',
        ],
        [
          'error',
          '[ERROR] Create class failed - Response data (first 1000 chars):',
          '<?xml version="1.0" encoding="utf-8"?><exc:exception xmlns:exc="http://www.sap.com/abapxml/types/communicationframework"><namespace id="com.sap.adt"/><type id="ExceptionResourceNotFound"/><message lang="EN">Error while importing object ZZNOOBJ from the database</message><localizedMessage lang="EN">Error while importing object ZZNOOBJ from the database</localizedMessage><properties><entry key="T100KEY-ID">SWB_TOOL</entry><entry key="T100KEY-NO">025</entry><entry key="T100KEY-V1">ZZNOOBJ</entry></properties></exc:exception>',
        ],
      ],
    },
    'refusal-application-job-catalog-absent-s4-2025--02-source.json': {
      thrown: 'the input',
      logged: [
        ['debug', '[DEBUG] Creating class - URL: /sap/bc/adt/oo/classes'],
        ['debug', '[DEBUG] Creating class - Method: POST'],
        ['debug', '[DEBUG] Creating class - Headers: {}'],
        [
          'debug',
          '[DEBUG] Creating class - Body (first 500 chars): <?xml version="1.0" encoding="UTF-8"?><class:abapClass xmlns:class="http://www.sap.com/adt/oo/classes" xmlns:adtcore="http://www.sap.com/adt/core" adtcore:description="ZCL_X" adtcore:name="ZCL_X" adtcore:type="CLAS/OC" class:final="false" class:visibility="public">\n\n\n\n  <adtcore:packageRef adtcore:name="P"/>\n\n\n\n  \n\n\n\n\n\n  <class:include adtcore:name="CLAS/OC" adtcore:type="CLAS/OC" class:includeType="testclasses"/>\n\n\n\n  <class:superClassRef/>\n\n\n\n</class:abapClass>',
        ],
        ['error', '[ERROR] Create class failed - Status: 404'],
        ['error', '[ERROR] Create class failed - StatusText: Refused'],
        [
          'error',
          '[ERROR] Create class failed - Response headers: {\n  "content-type": "application/xml"\n}',
        ],
        [
          'error',
          '[ERROR] Create class failed - Response data (first 1000 chars):',
          '<?xml version="1.0" encoding="utf-8"?><exc:exception xmlns:exc="http://www.sap.com/abapxml/types/communicationframework"><namespace id="com.sap.adt"/><type id="ExceptionResourceNotFound"/><message lang="EN">Inactive version for SAJC ZZNOOBJ does not exist</message><localizedMessage lang="EN">Inactive version for SAJC ZZNOOBJ does not exist</localizedMessage><properties><entry key="T100KEY-ID">SWB_TOOL</entry><entry key="T100KEY-NO">024</entry><entry key="T100KEY-V1">SAJC</entry><entry key="T100KEY-V2">ZZNOOBJ</entry></properties></exc:exception>',
        ],
      ],
    },
    'refusal-application-job-template-absent-abap-cloud--01-object.json': {
      thrown: 'the input',
      logged: [
        ['debug', '[DEBUG] Creating class - URL: /sap/bc/adt/oo/classes'],
        ['debug', '[DEBUG] Creating class - Method: POST'],
        ['debug', '[DEBUG] Creating class - Headers: {}'],
        [
          'debug',
          '[DEBUG] Creating class - Body (first 500 chars): <?xml version="1.0" encoding="UTF-8"?><class:abapClass xmlns:class="http://www.sap.com/adt/oo/classes" xmlns:adtcore="http://www.sap.com/adt/core" adtcore:description="ZCL_X" adtcore:name="ZCL_X" adtcore:type="CLAS/OC" class:final="false" class:visibility="public">\n\n\n\n  <adtcore:packageRef adtcore:name="P"/>\n\n\n\n  \n\n\n\n\n\n  <class:include adtcore:name="CLAS/OC" adtcore:type="CLAS/OC" class:includeType="testclasses"/>\n\n\n\n  <class:superClassRef/>\n\n\n\n</class:abapClass>',
        ],
        ['error', '[ERROR] Create class failed - Status: 404'],
        ['error', '[ERROR] Create class failed - StatusText: Refused'],
        [
          'error',
          '[ERROR] Create class failed - Response headers: {\n  "content-type": "application/xml"\n}',
        ],
        [
          'error',
          '[ERROR] Create class failed - Response data (first 1000 chars):',
          '<?xml version="1.0" encoding="utf-8"?><exc:exception xmlns:exc="http://www.sap.com/abapxml/types/communicationframework"><namespace id="com.sap.adt"/><type id="ExceptionResourceNotFound"/><message lang="EN">Error while importing object ZZNOOBJ from the database</message><localizedMessage lang="EN">Error while importing object ZZNOOBJ from the database</localizedMessage><properties><entry key="T100KEY-ID">SWB_TOOL</entry><entry key="T100KEY-NO">025</entry><entry key="T100KEY-V1">ZZNOOBJ</entry></properties></exc:exception>',
        ],
      ],
    },
    'refusal-application-job-template-absent-abap-cloud--02-source.json': {
      thrown: 'the input',
      logged: [
        ['debug', '[DEBUG] Creating class - URL: /sap/bc/adt/oo/classes'],
        ['debug', '[DEBUG] Creating class - Method: POST'],
        ['debug', '[DEBUG] Creating class - Headers: {}'],
        [
          'debug',
          '[DEBUG] Creating class - Body (first 500 chars): <?xml version="1.0" encoding="UTF-8"?><class:abapClass xmlns:class="http://www.sap.com/adt/oo/classes" xmlns:adtcore="http://www.sap.com/adt/core" adtcore:description="ZCL_X" adtcore:name="ZCL_X" adtcore:type="CLAS/OC" class:final="false" class:visibility="public">\n\n\n\n  <adtcore:packageRef adtcore:name="P"/>\n\n\n\n  \n\n\n\n\n\n  <class:include adtcore:name="CLAS/OC" adtcore:type="CLAS/OC" class:includeType="testclasses"/>\n\n\n\n  <class:superClassRef/>\n\n\n\n</class:abapClass>',
        ],
        ['error', '[ERROR] Create class failed - Status: 404'],
        ['error', '[ERROR] Create class failed - StatusText: Refused'],
        [
          'error',
          '[ERROR] Create class failed - Response headers: {\n  "content-type": "application/xml"\n}',
        ],
        [
          'error',
          '[ERROR] Create class failed - Response data (first 1000 chars):',
          '<?xml version="1.0" encoding="utf-8"?><exc:exception xmlns:exc="http://www.sap.com/abapxml/types/communicationframework"><namespace id="com.sap.adt"/><type id="ExceptionResourceNotFound"/><message lang="EN">Inactive version for SAJT ZZNOOBJ does not exist</message><localizedMessage lang="EN">Inactive version for SAJT ZZNOOBJ does not exist</localizedMessage><properties><entry key="T100KEY-ID">SWB_TOOL</entry><entry key="T100KEY-NO">024</entry><entry key="T100KEY-V1">SAJT</entry><entry key="T100KEY-V2">ZZNOOBJ</entry></properties></exc:exception>',
        ],
      ],
    },
    'refusal-application-job-template-absent-s4-2025--01-object.json': {
      thrown: 'the input',
      logged: [
        ['debug', '[DEBUG] Creating class - URL: /sap/bc/adt/oo/classes'],
        ['debug', '[DEBUG] Creating class - Method: POST'],
        ['debug', '[DEBUG] Creating class - Headers: {}'],
        [
          'debug',
          '[DEBUG] Creating class - Body (first 500 chars): <?xml version="1.0" encoding="UTF-8"?><class:abapClass xmlns:class="http://www.sap.com/adt/oo/classes" xmlns:adtcore="http://www.sap.com/adt/core" adtcore:description="ZCL_X" adtcore:name="ZCL_X" adtcore:type="CLAS/OC" class:final="false" class:visibility="public">\n\n\n\n  <adtcore:packageRef adtcore:name="P"/>\n\n\n\n  \n\n\n\n\n\n  <class:include adtcore:name="CLAS/OC" adtcore:type="CLAS/OC" class:includeType="testclasses"/>\n\n\n\n  <class:superClassRef/>\n\n\n\n</class:abapClass>',
        ],
        ['error', '[ERROR] Create class failed - Status: 404'],
        ['error', '[ERROR] Create class failed - StatusText: Refused'],
        [
          'error',
          '[ERROR] Create class failed - Response headers: {\n  "content-type": "application/xml"\n}',
        ],
        [
          'error',
          '[ERROR] Create class failed - Response data (first 1000 chars):',
          '<?xml version="1.0" encoding="utf-8"?><exc:exception xmlns:exc="http://www.sap.com/abapxml/types/communicationframework"><namespace id="com.sap.adt"/><type id="ExceptionResourceNotFound"/><message lang="EN">Error while importing object ZZNOOBJ from the database</message><localizedMessage lang="EN">Error while importing object ZZNOOBJ from the database</localizedMessage><properties><entry key="T100KEY-ID">SWB_TOOL</entry><entry key="T100KEY-NO">025</entry><entry key="T100KEY-V1">ZZNOOBJ</entry></properties></exc:exception>',
        ],
      ],
    },
    'refusal-application-job-template-absent-s4-2025--02-source.json': {
      thrown: 'the input',
      logged: [
        ['debug', '[DEBUG] Creating class - URL: /sap/bc/adt/oo/classes'],
        ['debug', '[DEBUG] Creating class - Method: POST'],
        ['debug', '[DEBUG] Creating class - Headers: {}'],
        [
          'debug',
          '[DEBUG] Creating class - Body (first 500 chars): <?xml version="1.0" encoding="UTF-8"?><class:abapClass xmlns:class="http://www.sap.com/adt/oo/classes" xmlns:adtcore="http://www.sap.com/adt/core" adtcore:description="ZCL_X" adtcore:name="ZCL_X" adtcore:type="CLAS/OC" class:final="false" class:visibility="public">\n\n\n\n  <adtcore:packageRef adtcore:name="P"/>\n\n\n\n  \n\n\n\n\n\n  <class:include adtcore:name="CLAS/OC" adtcore:type="CLAS/OC" class:includeType="testclasses"/>\n\n\n\n  <class:superClassRef/>\n\n\n\n</class:abapClass>',
        ],
        ['error', '[ERROR] Create class failed - Status: 404'],
        ['error', '[ERROR] Create class failed - StatusText: Refused'],
        [
          'error',
          '[ERROR] Create class failed - Response headers: {\n  "content-type": "application/xml"\n}',
        ],
        [
          'error',
          '[ERROR] Create class failed - Response data (first 1000 chars):',
          '<?xml version="1.0" encoding="utf-8"?><exc:exception xmlns:exc="http://www.sap.com/abapxml/types/communicationframework"><namespace id="com.sap.adt"/><type id="ExceptionResourceNotFound"/><message lang="EN">Inactive version for SAJT ZZNOOBJ does not exist</message><localizedMessage lang="EN">Inactive version for SAJT ZZNOOBJ does not exist</localizedMessage><properties><entry key="T100KEY-ID">SWB_TOOL</entry><entry key="T100KEY-NO">024</entry><entry key="T100KEY-V1">SAJT</entry><entry key="T100KEY-V2">ZZNOOBJ</entry></properties></exc:exception>',
        ],
      ],
    },
    'refusal-application-log-absent-abap-cloud--01-object.json': {
      thrown: 'the input',
      logged: [
        ['debug', '[DEBUG] Creating class - URL: /sap/bc/adt/oo/classes'],
        ['debug', '[DEBUG] Creating class - Method: POST'],
        ['debug', '[DEBUG] Creating class - Headers: {}'],
        [
          'debug',
          '[DEBUG] Creating class - Body (first 500 chars): <?xml version="1.0" encoding="UTF-8"?><class:abapClass xmlns:class="http://www.sap.com/adt/oo/classes" xmlns:adtcore="http://www.sap.com/adt/core" adtcore:description="ZCL_X" adtcore:name="ZCL_X" adtcore:type="CLAS/OC" class:final="false" class:visibility="public">\n\n\n\n  <adtcore:packageRef adtcore:name="P"/>\n\n\n\n  \n\n\n\n\n\n  <class:include adtcore:name="CLAS/OC" adtcore:type="CLAS/OC" class:includeType="testclasses"/>\n\n\n\n  <class:superClassRef/>\n\n\n\n</class:abapClass>',
        ],
        ['error', '[ERROR] Create class failed - Status: 404'],
        ['error', '[ERROR] Create class failed - StatusText: Refused'],
        [
          'error',
          '[ERROR] Create class failed - Response headers: {\n  "content-type": "application/xml"\n}',
        ],
        [
          'error',
          '[ERROR] Create class failed - Response data (first 1000 chars):',
          '<?xml version="1.0" encoding="utf-8"?><exc:exception xmlns:exc="http://www.sap.com/abapxml/types/communicationframework"><namespace id="com.sap.adt"/><type id="ExceptionResourceNotFound"/><message lang="EN">Object directory entry was not found</message><localizedMessage lang="EN">Object directory entry was not found</localizedMessage><properties><entry key="T100KEY-ID">SEU_MANAGER</entry><entry key="T100KEY-NO">092</entry></properties></exc:exception>',
        ],
      ],
    },
    'refusal-application-log-absent-abap-cloud--02-source.json': {
      thrown: 'the input',
      logged: [
        ['debug', '[DEBUG] Creating class - URL: /sap/bc/adt/oo/classes'],
        ['debug', '[DEBUG] Creating class - Method: POST'],
        ['debug', '[DEBUG] Creating class - Headers: {}'],
        [
          'debug',
          '[DEBUG] Creating class - Body (first 500 chars): <?xml version="1.0" encoding="UTF-8"?><class:abapClass xmlns:class="http://www.sap.com/adt/oo/classes" xmlns:adtcore="http://www.sap.com/adt/core" adtcore:description="ZCL_X" adtcore:name="ZCL_X" adtcore:type="CLAS/OC" class:final="false" class:visibility="public">\n\n\n\n  <adtcore:packageRef adtcore:name="P"/>\n\n\n\n  \n\n\n\n\n\n  <class:include adtcore:name="CLAS/OC" adtcore:type="CLAS/OC" class:includeType="testclasses"/>\n\n\n\n  <class:superClassRef/>\n\n\n\n</class:abapClass>',
        ],
        ['error', '[ERROR] Create class failed - Status: 404'],
        ['error', '[ERROR] Create class failed - StatusText: Refused'],
        [
          'error',
          '[ERROR] Create class failed - Response headers: {\n  "content-type": "application/xml"\n}',
        ],
        [
          'error',
          '[ERROR] Create class failed - Response data (first 1000 chars):',
          '<?xml version="1.0" encoding="utf-8"?><exc:exception xmlns:exc="http://www.sap.com/abapxml/types/communicationframework"><namespace id="com.sap.adt"/><type id="ExceptionResourceNotFound"/><message lang="EN">Inactive version for APLO ZZNOOBJ does not exist</message><localizedMessage lang="EN">Inactive version for APLO ZZNOOBJ does not exist</localizedMessage><properties><entry key="T100KEY-ID">SWB_TOOL</entry><entry key="T100KEY-NO">024</entry><entry key="T100KEY-V1">APLO</entry><entry key="T100KEY-V2">ZZNOOBJ</entry></properties></exc:exception>',
        ],
      ],
    },
    'refusal-application-log-absent-s4-2025--01-object.json': {
      thrown: 'the input',
      logged: [
        ['debug', '[DEBUG] Creating class - URL: /sap/bc/adt/oo/classes'],
        ['debug', '[DEBUG] Creating class - Method: POST'],
        ['debug', '[DEBUG] Creating class - Headers: {}'],
        [
          'debug',
          '[DEBUG] Creating class - Body (first 500 chars): <?xml version="1.0" encoding="UTF-8"?><class:abapClass xmlns:class="http://www.sap.com/adt/oo/classes" xmlns:adtcore="http://www.sap.com/adt/core" adtcore:description="ZCL_X" adtcore:name="ZCL_X" adtcore:type="CLAS/OC" class:final="false" class:visibility="public">\n\n\n\n  <adtcore:packageRef adtcore:name="P"/>\n\n\n\n  \n\n\n\n\n\n  <class:include adtcore:name="CLAS/OC" adtcore:type="CLAS/OC" class:includeType="testclasses"/>\n\n\n\n  <class:superClassRef/>\n\n\n\n</class:abapClass>',
        ],
        ['error', '[ERROR] Create class failed - Status: 404'],
        ['error', '[ERROR] Create class failed - StatusText: Refused'],
        [
          'error',
          '[ERROR] Create class failed - Response headers: {\n  "content-type": "application/xml"\n}',
        ],
        [
          'error',
          '[ERROR] Create class failed - Response data (first 1000 chars):',
          '<?xml version="1.0" encoding="utf-8"?><exc:exception xmlns:exc="http://www.sap.com/abapxml/types/communicationframework"><namespace id="com.sap.adt"/><type id="ExceptionResourceNotFound"/><message lang="EN">Object directory entry was not found</message><localizedMessage lang="EN">Object directory entry was not found</localizedMessage><properties><entry key="T100KEY-ID">SEU_MANAGER</entry><entry key="T100KEY-NO">092</entry></properties></exc:exception>',
        ],
      ],
    },
    'refusal-application-log-absent-s4-2025--02-source.json': {
      thrown: 'the input',
      logged: [
        ['debug', '[DEBUG] Creating class - URL: /sap/bc/adt/oo/classes'],
        ['debug', '[DEBUG] Creating class - Method: POST'],
        ['debug', '[DEBUG] Creating class - Headers: {}'],
        [
          'debug',
          '[DEBUG] Creating class - Body (first 500 chars): <?xml version="1.0" encoding="UTF-8"?><class:abapClass xmlns:class="http://www.sap.com/adt/oo/classes" xmlns:adtcore="http://www.sap.com/adt/core" adtcore:description="ZCL_X" adtcore:name="ZCL_X" adtcore:type="CLAS/OC" class:final="false" class:visibility="public">\n\n\n\n  <adtcore:packageRef adtcore:name="P"/>\n\n\n\n  \n\n\n\n\n\n  <class:include adtcore:name="CLAS/OC" adtcore:type="CLAS/OC" class:includeType="testclasses"/>\n\n\n\n  <class:superClassRef/>\n\n\n\n</class:abapClass>',
        ],
        ['error', '[ERROR] Create class failed - Status: 404'],
        ['error', '[ERROR] Create class failed - StatusText: Refused'],
        [
          'error',
          '[ERROR] Create class failed - Response headers: {\n  "content-type": "application/xml"\n}',
        ],
        [
          'error',
          '[ERROR] Create class failed - Response data (first 1000 chars):',
          '<?xml version="1.0" encoding="utf-8"?><exc:exception xmlns:exc="http://www.sap.com/abapxml/types/communicationframework"><namespace id="com.sap.adt"/><type id="ExceptionResourceNotFound"/><message lang="EN">Inactive version for APLO ZZNOOBJ does not exist</message><localizedMessage lang="EN">Inactive version for APLO ZZNOOBJ does not exist</localizedMessage><properties><entry key="T100KEY-ID">SWB_TOOL</entry><entry key="T100KEY-NO">024</entry><entry key="T100KEY-V1">APLO</entry><entry key="T100KEY-V2">ZZNOOBJ</entry></properties></exc:exception>',
        ],
      ],
    },
    'refusal-application-log-name-21-abap-cloud--01-object.json': {
      thrown: 'the input',
      logged: [
        ['debug', '[DEBUG] Creating class - URL: /sap/bc/adt/oo/classes'],
        ['debug', '[DEBUG] Creating class - Method: POST'],
        ['debug', '[DEBUG] Creating class - Headers: {}'],
        [
          'debug',
          '[DEBUG] Creating class - Body (first 500 chars): <?xml version="1.0" encoding="UTF-8"?><class:abapClass xmlns:class="http://www.sap.com/adt/oo/classes" xmlns:adtcore="http://www.sap.com/adt/core" adtcore:description="ZCL_X" adtcore:name="ZCL_X" adtcore:type="CLAS/OC" class:final="false" class:visibility="public">\n\n\n\n  <adtcore:packageRef adtcore:name="P"/>\n\n\n\n  \n\n\n\n\n\n  <class:include adtcore:name="CLAS/OC" adtcore:type="CLAS/OC" class:includeType="testclasses"/>\n\n\n\n  <class:superClassRef/>\n\n\n\n</class:abapClass>',
        ],
        ['error', '[ERROR] Create class failed - Status: 500'],
        ['error', '[ERROR] Create class failed - StatusText: Refused'],
        [
          'error',
          '[ERROR] Create class failed - Response headers: {\n  "content-type": "text/html; charset=utf-8"\n}',
        ],
        [
          'error',
          '[ERROR] Create class failed - Response data (first 1000 chars):',
          '<!DOCTYPE html>\n<html><head>\n<meta http-equiv="content-type" content="text/html; charset=windows-1252" />\n<title>Application Server Error</title>\n<style>\nbody { background: #ffffff; text-align: center; width:100%; height:100%; overflow:hidden; }\n.content { display: table; position:absolute; width:100%; height:80%; }\n.valigned { display: table-cell; vertical-align: middle; }\n.lowerCenter { display: table-cell; vertical-align: bottom; }\n.footer { position: absolute; bottom: 0; left: 0; width: 100%; z-index: -1; }\n.footerLeft { float: left; margin-left: 20px; }\n.footerRight { float: right; margin-right: 20px; position: absolute; bottom: 0px; right: 0px; }\n.centerText { font-style: normal; font-family: Arial; font-size: 16px; color: #444444; z-index: 1; }\n.errorTextHeader { font-style: normal; font-family: Arial; font-size: 40px; color: #444444; margin-top:0px; margin-bottom:12px; }\n.detailText { font-style: normal; font-family: Arial; font-size: 16px; color: #444444; margin-top:0px; margi',
        ],
      ],
    },
    'refusal-application-log-name-21-abap-cloud--02-source.json': {
      thrown: 'the input',
      logged: [
        ['debug', '[DEBUG] Creating class - URL: /sap/bc/adt/oo/classes'],
        ['debug', '[DEBUG] Creating class - Method: POST'],
        ['debug', '[DEBUG] Creating class - Headers: {}'],
        [
          'debug',
          '[DEBUG] Creating class - Body (first 500 chars): <?xml version="1.0" encoding="UTF-8"?><class:abapClass xmlns:class="http://www.sap.com/adt/oo/classes" xmlns:adtcore="http://www.sap.com/adt/core" adtcore:description="ZCL_X" adtcore:name="ZCL_X" adtcore:type="CLAS/OC" class:final="false" class:visibility="public">\n\n\n\n  <adtcore:packageRef adtcore:name="P"/>\n\n\n\n  \n\n\n\n\n\n  <class:include adtcore:name="CLAS/OC" adtcore:type="CLAS/OC" class:includeType="testclasses"/>\n\n\n\n  <class:superClassRef/>\n\n\n\n</class:abapClass>',
        ],
        ['error', '[ERROR] Create class failed - Status: 500'],
        ['error', '[ERROR] Create class failed - StatusText: Refused'],
        [
          'error',
          '[ERROR] Create class failed - Response headers: {\n  "content-type": "text/html; charset=utf-8"\n}',
        ],
        [
          'error',
          '[ERROR] Create class failed - Response data (first 1000 chars):',
          '<!DOCTYPE html>\n<html><head>\n<meta http-equiv="content-type" content="text/html; charset=windows-1252" />\n<title>Application Server Error</title>\n<style>\nbody { background: #ffffff; text-align: center; width:100%; height:100%; overflow:hidden; }\n.content { display: table; position:absolute; width:100%; height:80%; }\n.valigned { display: table-cell; vertical-align: middle; }\n.lowerCenter { display: table-cell; vertical-align: bottom; }\n.footer { position: absolute; bottom: 0; left: 0; width: 100%; z-index: -1; }\n.footerLeft { float: left; margin-left: 20px; }\n.footerRight { float: right; margin-right: 20px; position: absolute; bottom: 0px; right: 0px; }\n.centerText { font-style: normal; font-family: Arial; font-size: 16px; color: #444444; z-index: 1; }\n.errorTextHeader { font-style: normal; font-family: Arial; font-size: 40px; color: #444444; margin-top:0px; margin-bottom:12px; }\n.detailText { font-style: normal; font-family: Arial; font-size: 16px; color: #444444; margin-top:0px; margi',
        ],
      ],
    },
    'refusal-check-nonexistent-object--01-checkrun.json': {
      thrown: 'the input',
      logged: [
        ['debug', '[DEBUG] Creating class - URL: /sap/bc/adt/oo/classes'],
        ['debug', '[DEBUG] Creating class - Method: POST'],
        ['debug', '[DEBUG] Creating class - Headers: {}'],
        [
          'debug',
          '[DEBUG] Creating class - Body (first 500 chars): <?xml version="1.0" encoding="UTF-8"?><class:abapClass xmlns:class="http://www.sap.com/adt/oo/classes" xmlns:adtcore="http://www.sap.com/adt/core" adtcore:description="ZCL_X" adtcore:name="ZCL_X" adtcore:type="CLAS/OC" class:final="false" class:visibility="public">\n\n\n\n  <adtcore:packageRef adtcore:name="P"/>\n\n\n\n  \n\n\n\n\n\n  <class:include adtcore:name="CLAS/OC" adtcore:type="CLAS/OC" class:includeType="testclasses"/>\n\n\n\n  <class:superClassRef/>\n\n\n\n</class:abapClass>',
        ],
        ['error', '[ERROR] Create class failed - Status: 200'],
        ['error', '[ERROR] Create class failed - StatusText: Refused'],
        [
          'error',
          '[ERROR] Create class failed - Response headers: {\n  "content-type": "application/vnd.sap.adt.checkmessages+xml; charset=utf-8",\n  "content-length": "352",\n  "sap-authenticated": "true",\n  "sap-cache-control": "+0",\n  "sap-isc-uagent": "0",\n  "sap-server": "true",\n  "sap-perf-fesrec": "30811.000000",\n  "connection": "close"\n}',
        ],
        [
          'error',
          '[ERROR] Create class failed - Response data (first 1000 chars):',
          '<?xml version="1.0" encoding="utf-8"?>\n<chkrun:checkRunReports xmlns:chkrun="http://www.sap.com/adt/checkrun">\n  <chkrun:checkReport chkrun:reporter="abapCheckRun" chkrun:triggeringUri="/sap/bc/adt/oo/classes/zmcp_bld_nope_cls99" chkrun:status="notProcessed" chkrun:statusText="Resource CLASS ZMCP_BLD_NOPE_CLS99 does not exist."/>\n</chkrun:checkRunReports>\n',
        ],
      ],
    },
    'refusal-delete-refused--01-deletion-delete.json': {
      thrown: 'the input',
      logged: [
        ['debug', '[DEBUG] Creating class - URL: /sap/bc/adt/oo/classes'],
        ['debug', '[DEBUG] Creating class - Method: POST'],
        ['debug', '[DEBUG] Creating class - Headers: {}'],
        [
          'debug',
          '[DEBUG] Creating class - Body (first 500 chars): <?xml version="1.0" encoding="UTF-8"?><class:abapClass xmlns:class="http://www.sap.com/adt/oo/classes" xmlns:adtcore="http://www.sap.com/adt/core" adtcore:description="ZCL_X" adtcore:name="ZCL_X" adtcore:type="CLAS/OC" class:final="false" class:visibility="public">\n\n\n\n  <adtcore:packageRef adtcore:name="P"/>\n\n\n\n  \n\n\n\n\n\n  <class:include adtcore:name="CLAS/OC" adtcore:type="CLAS/OC" class:includeType="testclasses"/>\n\n\n\n  <class:superClassRef/>\n\n\n\n</class:abapClass>',
        ],
        ['error', '[ERROR] Create class failed - Status: 200'],
        ['error', '[ERROR] Create class failed - StatusText: Refused'],
        [
          'error',
          '[ERROR] Create class failed - Response headers: {\n  "content-type": "application/vnd.sap.adt.deletion.response.v1+xml; charset=utf-8",\n  "content-length": "441",\n  "sap-authenticated": "true",\n  "sap-adt-saplb": "REDACTED",\n  "sap-cache-control": "+0",\n  "sap-isc-uagent": "0",\n  "x-sap-adt-profiling": "server-time=18527",\n  "sap-server": "true",\n  "sap-perf-fesrec": "20163.000000",\n  "connection": "close"\n}',
        ],
        [
          'error',
          '[ERROR] Create class failed - Response data (first 1000 chars):',
          '<?xml version="1.0" encoding="utf-8"?>\n<del:deletionResult xmlns:del="http://www.sap.com/adt/deletion">\n  <del:object del:isDeleted="false" adtcore:uri="/sap/bc/adt/oo/classes/ZMCP_BLD_ANSCH01" adtcore:type="CLAS/OC" adtcore:name="ZMCP_BLD_ANSCH01" xmlns:adtcore="http://www.sap.com/adt/core">\n    <del:message del:priority="0" del:type="E">\n      <del:text>You are already editing ZMCP_BLD_ANSCH01</del:text>\n    </del:message>\n  </del:object>\n</del:deletionResult>\n',
        ],
      ],
    },
    'refusal-deletion-check-refuses--01-deletion-check.json': {
      thrown: 'the input',
      logged: [
        ['debug', '[DEBUG] Creating class - URL: /sap/bc/adt/oo/classes'],
        ['debug', '[DEBUG] Creating class - Method: POST'],
        ['debug', '[DEBUG] Creating class - Headers: {}'],
        [
          'debug',
          '[DEBUG] Creating class - Body (first 500 chars): <?xml version="1.0" encoding="UTF-8"?><class:abapClass xmlns:class="http://www.sap.com/adt/oo/classes" xmlns:adtcore="http://www.sap.com/adt/core" adtcore:description="ZCL_X" adtcore:name="ZCL_X" adtcore:type="CLAS/OC" class:final="false" class:visibility="public">\n\n\n\n  <adtcore:packageRef adtcore:name="P"/>\n\n\n\n  \n\n\n\n\n\n  <class:include adtcore:name="CLAS/OC" adtcore:type="CLAS/OC" class:includeType="testclasses"/>\n\n\n\n  <class:superClassRef/>\n\n\n\n</class:abapClass>',
        ],
        ['error', '[ERROR] Create class failed - Status: 200'],
        ['error', '[ERROR] Create class failed - StatusText: Refused'],
        [
          'error',
          '[ERROR] Create class failed - Response headers: {\n  "content-type": "application/vnd.sap.adt.deletion.check.response.v1+xml; charset=utf-8",\n  "content-length": "749",\n  "sap-authenticated": "true",\n  "sap-cache-control": "+0",\n  "sap-isc-uagent": "0",\n  "x-sap-adt-profiling": "server-time=96475",\n  "sap-server": "true",\n  "sap-perf-fesrec": "111689.000000",\n  "connection": "close"\n}',
        ],
        [
          'error',
          '[ERROR] Create class failed - Response data (first 1000 chars):',
          '<?xml version="1.0" encoding="utf-8"?>\n<del:checkResponse xmlns:del="http://www.sap.com/adt/deletion">\n  <del:object del:externalStrongReferences="0" del:externalWeakReferences="0" del:isDeletable="false" adtcore:uri="/sap/bc/adt/oo/classes/ZMCP_BLD_ANSCH01" adtcore:type="CLAS/OC" adtcore:name="ZMCP_BLD_ANSCH01" xmlns:adtcore="http://www.sap.com/adt/core">\n    <del:lockUser>SAPUSER01</del:lockUser>\n    <del:lockingTransport>\n      <del:recording>false</del:recording>\n      <del:result/>\n      <del:lockingTransport>\n        <del:trkorr/>\n        <del:owner/>\n        <del:description/>\n      </del:lockingTransport>\n      <del:transportLayer/>\n    </del:lockingTransport>\n    <del:message del:priority="0" del:type="E">\n      <del:text>You are already editing ZMCP_BLD_ANSCH01</del:text>\n    </del:message>\n  </del:object>\n</del:checkResponse>\n',
        ],
      ],
    },
    'refusal-keyword-documentation-version-1-abap-cloud--01-topic.json': {
      thrown: 'the input',
      logged: [
        ['debug', '[DEBUG] Creating class - URL: /sap/bc/adt/oo/classes'],
        ['debug', '[DEBUG] Creating class - Method: POST'],
        ['debug', '[DEBUG] Creating class - Headers: {}'],
        [
          'debug',
          '[DEBUG] Creating class - Body (first 500 chars): <?xml version="1.0" encoding="UTF-8"?><class:abapClass xmlns:class="http://www.sap.com/adt/oo/classes" xmlns:adtcore="http://www.sap.com/adt/core" adtcore:description="ZCL_X" adtcore:name="ZCL_X" adtcore:type="CLAS/OC" class:final="false" class:visibility="public">\n\n\n\n  <adtcore:packageRef adtcore:name="P"/>\n\n\n\n  \n\n\n\n\n\n  <class:include adtcore:name="CLAS/OC" adtcore:type="CLAS/OC" class:includeType="testclasses"/>\n\n\n\n  <class:superClassRef/>\n\n\n\n</class:abapClass>',
        ],
        ['error', '[ERROR] Create class failed - Status: 500'],
        ['error', '[ERROR] Create class failed - StatusText: Refused'],
        [
          'error',
          '[ERROR] Create class failed - Response headers: {\n  "content-type": "text/html; charset=utf-8"\n}',
        ],
        [
          'error',
          '[ERROR] Create class failed - Response data (first 1000 chars):',
          '<!DOCTYPE html>\n<html><head>\n<meta http-equiv="content-type" content="text/html; charset=windows-1252" />\n<title>Application Server Error</title>\n<style>\nbody { background: #ffffff; text-align: center; width:100%; height:100%; overflow:hidden; }\n.content { display: table; position:absolute; width:100%; height:80%; }\n.valigned { display: table-cell; vertical-align: middle; }\n.lowerCenter { display: table-cell; vertical-align: bottom; }\n.footer { position: absolute; bottom: 0; left: 0; width: 100%; z-index: -1; }\n.footerLeft { float: left; margin-left: 20px; }\n.footerRight { float: right; margin-right: 20px; position: absolute; bottom: 0px; right: 0px; }\n.centerText { font-style: normal; font-family: Arial; font-size: 16px; color: #444444; z-index: 1; }\n.errorTextHeader { font-style: normal; font-family: Arial; font-size: 40px; color: #444444; margin-top:0px; margin-bottom:12px; }\n.detailText { font-style: normal; font-family: Arial; font-size: 16px; color: #444444; margin-top:0px; margi',
        ],
      ],
    },
    'refusal-keyword-documentation-version-1-s4-2025--01-topic.json': {
      thrown: 'the input',
      logged: [
        ['debug', '[DEBUG] Creating class - URL: /sap/bc/adt/oo/classes'],
        ['debug', '[DEBUG] Creating class - Method: POST'],
        ['debug', '[DEBUG] Creating class - Headers: {}'],
        [
          'debug',
          '[DEBUG] Creating class - Body (first 500 chars): <?xml version="1.0" encoding="UTF-8"?><class:abapClass xmlns:class="http://www.sap.com/adt/oo/classes" xmlns:adtcore="http://www.sap.com/adt/core" adtcore:description="ZCL_X" adtcore:name="ZCL_X" adtcore:type="CLAS/OC" class:final="false" class:visibility="public">\n\n\n\n  <adtcore:packageRef adtcore:name="P"/>\n\n\n\n  \n\n\n\n\n\n  <class:include adtcore:name="CLAS/OC" adtcore:type="CLAS/OC" class:includeType="testclasses"/>\n\n\n\n  <class:superClassRef/>\n\n\n\n</class:abapClass>',
        ],
        ['error', '[ERROR] Create class failed - Status: 500'],
        ['error', '[ERROR] Create class failed - StatusText: Refused'],
        [
          'error',
          '[ERROR] Create class failed - Response headers: {\n  "content-type": "text/html; charset=utf-8"\n}',
        ],
        [
          'error',
          '[ERROR] Create class failed - Response data (first 1000 chars):',
          '<!DOCTYPE html>\n<html><head>\n<meta http-equiv="content-type" content="text/html; charset=windows-1252" />\n<title>Application Server Error</title>\n<style>\nbody { background: #ffffff; text-align: center; width:100%; height:100%; overflow:hidden; }\n.content { display: table; position:absolute; width:100%; height:80%; }\n.valigned { display: table-cell; vertical-align: middle; }\n.lowerCenter { display: table-cell; vertical-align: bottom; }\n.footer { position: absolute; bottom: 0; left: 0; width: 100%; z-index: -1; }\n.footerLeft { float: left; margin-left: 20px; }\n.footerRight { float: right; margin-right: 20px; position: absolute; bottom: 0px; right: 0px; }\n.centerText { font-style: normal; font-family: Arial; font-size: 16px; color: #444444; z-index: 1; }\n.errorTextHeader { font-style: normal; font-family: Arial; font-size: 40px; color: #444444; margin-top:0px; margin-bottom:12px; }\n.detailText { font-style: normal; font-family: Arial; font-size: 16px; color: #444444; margin-top:0px; margi',
        ],
      ],
    },
    'refusal-lock-held-by-other--01-lock.json': {
      thrown: 'the input',
      logged: [
        ['debug', '[DEBUG] Creating class - URL: /sap/bc/adt/oo/classes'],
        ['debug', '[DEBUG] Creating class - Method: POST'],
        ['debug', '[DEBUG] Creating class - Headers: {}'],
        [
          'debug',
          '[DEBUG] Creating class - Body (first 500 chars): <?xml version="1.0" encoding="UTF-8"?><class:abapClass xmlns:class="http://www.sap.com/adt/oo/classes" xmlns:adtcore="http://www.sap.com/adt/core" adtcore:description="ZCL_X" adtcore:name="ZCL_X" adtcore:type="CLAS/OC" class:final="false" class:visibility="public">\n\n\n\n  <adtcore:packageRef adtcore:name="P"/>\n\n\n\n  \n\n\n\n\n\n  <class:include adtcore:name="CLAS/OC" adtcore:type="CLAS/OC" class:includeType="testclasses"/>\n\n\n\n  <class:superClassRef/>\n\n\n\n</class:abapClass>',
        ],
        ['error', '[ERROR] Create class failed - Status: 403'],
        ['error', '[ERROR] Create class failed - StatusText: Refused'],
        [
          'error',
          '[ERROR] Create class failed - Response headers: {\n  "content-type": "application/xml",\n  "content-length": "632",\n  "sap-authenticated": "true",\n  "sap-adt-saplb": "REDACTED",\n  "sap-cache-control": "+0",\n  "sap-isc-uagent": "0",\n  "x-sap-adt-profiling": "server-time=65626",\n  "sap-server": "true",\n  "sap-perf-fesrec": "67335.000000",\n  "connection": "close"\n}',
        ],
        [
          'error',
          '[ERROR] Create class failed - Response data (first 1000 chars):',
          '<?xml version="1.0" encoding="utf-8"?>\n<exc:exception xmlns:exc="http://www.sap.com/abapxml/types/communicationframework">\n  <namespace id="com.sap.adt"/>\n  <type id="ExceptionResourceNoAccess"/>\n  <message lang="EN">User SAPUSER01 is currently editing ZMCP_BLD_ANSCH01</message>\n  <localizedMessage lang="EN">User SAPUSER01 is currently editing ZMCP_BLD_ANSCH01</localizedMessage>\n  <properties>\n    <entry key="LONGTEXT">&lt;HTML&gt;&lt;HEAD&gt;&lt;TITLE&gt;Conversion of SAPscript Text EU510 to HTML&lt;/TITLE&gt;&lt;META http-equiv="Content-Type" content="text/html; charset=utf-8"&gt;&lt;/HEAD&gt;&lt;BODY&gt;&lt;P&gt;&lt;STRONG&gt;User SAPUSER01 is currently editing ZMCP_BLD_ANSCH01&lt;/STRONG&gt;&lt;/P&gt;&lt;P&gt;Message No. EU510&lt;/P&gt;&lt;P&gt;&lt;STRONG&gt;Diagnosis&lt;/STRONG&gt;&lt;/P&gt;&lt;P&gt;You attempted to change a Workbench object.&lt;/P&gt;&lt;P&gt;&lt;STRONG&gt;System Response&lt;/STRONG&gt;&lt;/P&gt;&lt;P&gt;This object is currently being edited by another user and i',
        ],
      ],
    },
    'refusal-object-not-found--01-read-source.json': {
      thrown: 'the input',
      logged: [
        ['debug', '[DEBUG] Creating class - URL: /sap/bc/adt/oo/classes'],
        ['debug', '[DEBUG] Creating class - Method: POST'],
        ['debug', '[DEBUG] Creating class - Headers: {}'],
        [
          'debug',
          '[DEBUG] Creating class - Body (first 500 chars): <?xml version="1.0" encoding="UTF-8"?><class:abapClass xmlns:class="http://www.sap.com/adt/oo/classes" xmlns:adtcore="http://www.sap.com/adt/core" adtcore:description="ZCL_X" adtcore:name="ZCL_X" adtcore:type="CLAS/OC" class:final="false" class:visibility="public">\n\n\n\n  <adtcore:packageRef adtcore:name="P"/>\n\n\n\n  \n\n\n\n\n\n  <class:include adtcore:name="CLAS/OC" adtcore:type="CLAS/OC" class:includeType="testclasses"/>\n\n\n\n  <class:superClassRef/>\n\n\n\n</class:abapClass>',
        ],
        ['error', '[ERROR] Create class failed - Status: 404'],
        ['error', '[ERROR] Create class failed - StatusText: Refused'],
        [
          'error',
          '[ERROR] Create class failed - Response headers: {\n  "content-type": "application/xml",\n  "content-length": "573",\n  "sap-authenticated": "true",\n  "sap-cache-control": "+0",\n  "sap-isc-uagent": "0",\n  "sap-server": "true",\n  "sap-perf-fesrec": "70662.000000",\n  "connection": "close"\n}',
        ],
        [
          'error',
          '[ERROR] Create class failed - Response data (first 1000 chars):',
          '<?xml version="1.0" encoding="utf-8"?>\n<exc:exception xmlns:exc="http://www.sap.com/abapxml/types/communicationframework">\n  <namespace id="com.sap.adt"/>\n  <type id="ExceptionResourceNotFound"/>\n  <message lang="EN">Resource CLASS ZMCP_BLD_NOPE_CLS99 does not exist.</message>\n  <localizedMessage lang="EN">Resource CLASS ZMCP_BLD_NOPE_CLS99 does not exist.</localizedMessage>\n  <properties>\n    <entry key="T100KEY-ID">SADT_RESOURCE</entry>\n    <entry key="T100KEY-NO">002</entry>\n    <entry key="T100KEY-V1">CLASS</entry>\n    <entry key="T100KEY-V2">ZMCP_BLD_NOPE_CLS99</entry>\n  </properties>\n</exc:exception>\n',
        ],
      ],
    },
    'refusal-package-not-found-contents-empty--01-nodestructure.json': {
      thrown: 'the input',
      logged: [
        ['debug', '[DEBUG] Creating class - URL: /sap/bc/adt/oo/classes'],
        ['debug', '[DEBUG] Creating class - Method: POST'],
        ['debug', '[DEBUG] Creating class - Headers: {}'],
        [
          'debug',
          '[DEBUG] Creating class - Body (first 500 chars): <?xml version="1.0" encoding="UTF-8"?><class:abapClass xmlns:class="http://www.sap.com/adt/oo/classes" xmlns:adtcore="http://www.sap.com/adt/core" adtcore:description="ZCL_X" adtcore:name="ZCL_X" adtcore:type="CLAS/OC" class:final="false" class:visibility="public">\n\n\n\n  <adtcore:packageRef adtcore:name="P"/>\n\n\n\n  \n\n\n\n\n\n  <class:include adtcore:name="CLAS/OC" adtcore:type="CLAS/OC" class:includeType="testclasses"/>\n\n\n\n  <class:superClassRef/>\n\n\n\n</class:abapClass>',
        ],
        ['error', '[ERROR] Create class failed - Status: 200'],
        ['error', '[ERROR] Create class failed - StatusText: Refused'],
        [
          'error',
          '[ERROR] Create class failed - Response headers: {\n  "content-length": "0",\n  "sap-authenticated": "true",\n  "sap-cache-control": "+0",\n  "sap-isc-uagent": "0",\n  "sap-server": "true",\n  "sap-perf-fesrec": "34082.000000",\n  "connection": "close"\n}',
        ],
        [
          'error',
          '[ERROR] Create class failed - Response data (first 1000 chars):',
          '',
        ],
      ],
    },
    'refusal-package-not-found-hierarchy-direct--01-nodestructure.json': {
      thrown: 'the input',
      logged: [
        ['debug', '[DEBUG] Creating class - URL: /sap/bc/adt/oo/classes'],
        ['debug', '[DEBUG] Creating class - Method: POST'],
        ['debug', '[DEBUG] Creating class - Headers: {}'],
        [
          'debug',
          '[DEBUG] Creating class - Body (first 500 chars): <?xml version="1.0" encoding="UTF-8"?><class:abapClass xmlns:class="http://www.sap.com/adt/oo/classes" xmlns:adtcore="http://www.sap.com/adt/core" adtcore:description="ZCL_X" adtcore:name="ZCL_X" adtcore:type="CLAS/OC" class:final="false" class:visibility="public">\n\n\n\n  <adtcore:packageRef adtcore:name="P"/>\n\n\n\n  \n\n\n\n\n\n  <class:include adtcore:name="CLAS/OC" adtcore:type="CLAS/OC" class:includeType="testclasses"/>\n\n\n\n  <class:superClassRef/>\n\n\n\n</class:abapClass>',
        ],
        ['error', '[ERROR] Create class failed - Status: 200'],
        ['error', '[ERROR] Create class failed - StatusText: Refused'],
        [
          'error',
          '[ERROR] Create class failed - Response headers: {\n  "content-length": "0",\n  "sap-authenticated": "true",\n  "sap-cache-control": "+0",\n  "sap-isc-uagent": "0",\n  "sap-server": "true",\n  "sap-perf-fesrec": "39801.000000",\n  "connection": "close"\n}',
        ],
        [
          'error',
          '[ERROR] Create class failed - Response data (first 1000 chars):',
          '',
        ],
      ],
    },
    'refusal-package-not-found-objectslist-empty--01-nodestructure.json': {
      thrown: 'the input',
      logged: [
        ['debug', '[DEBUG] Creating class - URL: /sap/bc/adt/oo/classes'],
        ['debug', '[DEBUG] Creating class - Method: POST'],
        ['debug', '[DEBUG] Creating class - Headers: {}'],
        [
          'debug',
          '[DEBUG] Creating class - Body (first 500 chars): <?xml version="1.0" encoding="UTF-8"?><class:abapClass xmlns:class="http://www.sap.com/adt/oo/classes" xmlns:adtcore="http://www.sap.com/adt/core" adtcore:description="ZCL_X" adtcore:name="ZCL_X" adtcore:type="CLAS/OC" class:final="false" class:visibility="public">\n\n\n\n  <adtcore:packageRef adtcore:name="P"/>\n\n\n\n  \n\n\n\n\n\n  <class:include adtcore:name="CLAS/OC" adtcore:type="CLAS/OC" class:includeType="testclasses"/>\n\n\n\n  <class:superClassRef/>\n\n\n\n</class:abapClass>',
        ],
        ['error', '[ERROR] Create class failed - Status: 200'],
        ['error', '[ERROR] Create class failed - StatusText: Refused'],
        [
          'error',
          '[ERROR] Create class failed - Response headers: {\n  "content-length": "0",\n  "sap-authenticated": "true",\n  "sap-cache-control": "+0",\n  "sap-isc-uagent": "0",\n  "sap-server": "true",\n  "sap-perf-fesrec": "40205.000000",\n  "connection": "close"\n}',
        ],
        [
          'error',
          '[ERROR] Create class failed - Response data (first 1000 chars):',
          '',
        ],
      ],
    },
    'refusal-package-not-found-tree--01-packages-zmcpbldnopkg9x.json': {
      thrown: 'the input',
      logged: [
        ['debug', '[DEBUG] Creating class - URL: /sap/bc/adt/oo/classes'],
        ['debug', '[DEBUG] Creating class - Method: POST'],
        ['debug', '[DEBUG] Creating class - Headers: {}'],
        [
          'debug',
          '[DEBUG] Creating class - Body (first 500 chars): <?xml version="1.0" encoding="UTF-8"?><class:abapClass xmlns:class="http://www.sap.com/adt/oo/classes" xmlns:adtcore="http://www.sap.com/adt/core" adtcore:description="ZCL_X" adtcore:name="ZCL_X" adtcore:type="CLAS/OC" class:final="false" class:visibility="public">\n\n\n\n  <adtcore:packageRef adtcore:name="P"/>\n\n\n\n  \n\n\n\n\n\n  <class:include adtcore:name="CLAS/OC" adtcore:type="CLAS/OC" class:includeType="testclasses"/>\n\n\n\n  <class:superClassRef/>\n\n\n\n</class:abapClass>',
        ],
        ['error', '[ERROR] Create class failed - Status: 404'],
        ['error', '[ERROR] Create class failed - StatusText: Refused'],
        [
          'error',
          '[ERROR] Create class failed - Response headers: {\n  "content-type": "application/xml",\n  "content-length": "554",\n  "sap-authenticated": "true",\n  "sap-cache-control": "+0",\n  "sap-isc-uagent": "0",\n  "sap-server": "true",\n  "sap-perf-fesrec": "51179.000000",\n  "connection": "close"\n}',
        ],
        [
          'error',
          '[ERROR] Create class failed - Response data (first 1000 chars):',
          '<?xml version="1.0" encoding="utf-8"?>\n<exc:exception xmlns:exc="http://www.sap.com/abapxml/types/communicationframework">\n  <namespace id="com.sap.adt"/>\n  <type id="ExceptionResourceNotFound"/>\n  <message lang="EN">Error while importing object ZMCP_BLD_NOPKG9X from the database</message>\n  <localizedMessage lang="EN">Error while importing object ZMCP_BLD_NOPKG9X from the database</localizedMessage>\n  <properties>\n    <entry key="T100KEY-ID">SWB_TOOL</entry>\n    <entry key="T100KEY-NO">025</entry>\n    <entry key="T100KEY-V1">ZMCP_BLD_NOPKG9X</entry>\n  </properties>\n</exc:exception>\n',
        ],
      ],
    },
    'refusal-syntax-check--01-checkrun.json': {
      thrown: 'the input',
      logged: [
        ['debug', '[DEBUG] Creating class - URL: /sap/bc/adt/oo/classes'],
        ['debug', '[DEBUG] Creating class - Method: POST'],
        ['debug', '[DEBUG] Creating class - Headers: {}'],
        [
          'debug',
          '[DEBUG] Creating class - Body (first 500 chars): <?xml version="1.0" encoding="UTF-8"?><class:abapClass xmlns:class="http://www.sap.com/adt/oo/classes" xmlns:adtcore="http://www.sap.com/adt/core" adtcore:description="ZCL_X" adtcore:name="ZCL_X" adtcore:type="CLAS/OC" class:final="false" class:visibility="public">\n\n\n\n  <adtcore:packageRef adtcore:name="P"/>\n\n\n\n  \n\n\n\n\n\n  <class:include adtcore:name="CLAS/OC" adtcore:type="CLAS/OC" class:includeType="testclasses"/>\n\n\n\n  <class:superClassRef/>\n\n\n\n</class:abapClass>',
        ],
        ['error', '[ERROR] Create class failed - Status: 200'],
        ['error', '[ERROR] Create class failed - StatusText: Refused'],
        [
          'error',
          '[ERROR] Create class failed - Response headers: {\n  "content-type": "application/vnd.sap.adt.checkmessages+xml; charset=utf-8",\n  "content-length": "781",\n  "sap-authenticated": "true",\n  "sap-adt-saplb": "REDACTED",\n  "sap-cache-control": "+0",\n  "sap-isc-uagent": "0",\n  "x-sap-adt-profiling": "server-time=95399",\n  "sap-server": "true",\n  "sap-perf-fesrec": "96989.000000",\n  "connection": "close"\n}',
        ],
        [
          'error',
          '[ERROR] Create class failed - Response data (first 1000 chars):',
          '<?xml version="1.0" encoding="utf-8"?>\n<chkrun:checkRunReports xmlns:chkrun="http://www.sap.com/adt/checkrun">\n  <chkrun:checkReport chkrun:reporter="abapCheckRun" chkrun:triggeringUri="/sap/bc/adt/oo/classes/zmcp_bld_ansch01" chkrun:status="processed" chkrun:statusText="Object ZMCP_BLD_ANSCH01 has been checked">\n    <chkrun:checkMessageList>\n      <chkrun:checkMessage chkrun:uri="/sap/bc/adt/oo/classes/zmcp_bld_ansch01/source/main#start=15,24;end=15,50" chkrun:type="E" chkrun:shortText="Type &quot;STRONG_BUT_NOT_A_REAL_TYPE&quot; is unknown." chkrun:code="MESSAGE(GTH)">\n        <atom:link href="art.syntax:GTH" rel="http://www.sap.com/adt/categories/quickfixes" xmlns:atom="http://www.w3.org/2005/Atom"/>\n      </chkrun:checkMessage>\n    </chkrun:checkMessageList>\n  </chkrun:checkReport>\n</chkrun:checkRunReports>\n',
        ],
      ],
    },
    'refusal-table-settings-no-description-s4-2025--01-update.json': {
      thrown: 'the input',
      logged: [
        ['debug', '[DEBUG] Creating class - URL: /sap/bc/adt/oo/classes'],
        ['debug', '[DEBUG] Creating class - Method: POST'],
        ['debug', '[DEBUG] Creating class - Headers: {}'],
        [
          'debug',
          '[DEBUG] Creating class - Body (first 500 chars): <?xml version="1.0" encoding="UTF-8"?><class:abapClass xmlns:class="http://www.sap.com/adt/oo/classes" xmlns:adtcore="http://www.sap.com/adt/core" adtcore:description="ZCL_X" adtcore:name="ZCL_X" adtcore:type="CLAS/OC" class:final="false" class:visibility="public">\n\n\n\n  <adtcore:packageRef adtcore:name="P"/>\n\n\n\n  \n\n\n\n\n\n  <class:include adtcore:name="CLAS/OC" adtcore:type="CLAS/OC" class:includeType="testclasses"/>\n\n\n\n  <class:superClassRef/>\n\n\n\n</class:abapClass>',
        ],
        ['error', '[ERROR] Create class failed - Status: 400'],
        ['error', '[ERROR] Create class failed - StatusText: Refused'],
        ['error', '[ERROR] Create class failed - Response headers: {}'],
        [
          'error',
          '[ERROR] Create class failed - Response data (first 1000 chars):',
          '<?xml version="1.0" encoding="utf-8"?><exc:exception xmlns:exc="http://www.sap.com/abapxml/types/communicationframework"><namespace id="com.sap.adt"/><type id="ExceptionInvalidData"/><message lang="EN">The description is missing for ZMCP_TS_8C74</message><localizedMessage lang="EN">The description is missing for ZMCP_TS_8C74</localizedMessage><properties><entry key="T100KEY-ID">SWB_TOOL</entry><entry key="T100KEY-NO">019</entry><entry key="T100KEY-V1">ZMCP_TS_8C74</entry><entry key="LONGTEXT">&lt;HTML&gt;&lt;HEAD&gt;&lt;TITLE&gt;Conversion of SAPscript Text SWB_TOOL019 to HTML&lt;/TITLE&gt;&lt;META http-equiv="Content-Type" content="text/html; charset=utf-8"&gt;&lt;/HEAD&gt;&lt;BODY&gt;&lt;P&gt;&lt;STRONG&gt;The description is missing for ZMCP_TS_8C74&lt;/STRONG&gt;&lt;/P&gt;&lt;P&gt;Message No. SWB_TOOL019&lt;/P&gt;&lt;P&gt;&lt;STRONG&gt;Procedure&lt;/STRONG&gt;&lt;/P&gt;&lt;P&gt;Open in ADT the Properties view with CTRL+3 to maintain the&lt;/P&gt;&lt;P&gt;description.&lt;/P&gt;&lt;/B',
        ],
      ],
    },
    'refusal-text-heading-key-unknown-s4-2025--01-update.json': {
      thrown: 'the input',
      logged: [
        ['debug', '[DEBUG] Creating class - URL: /sap/bc/adt/oo/classes'],
        ['debug', '[DEBUG] Creating class - Method: POST'],
        ['debug', '[DEBUG] Creating class - Headers: {}'],
        [
          'debug',
          '[DEBUG] Creating class - Body (first 500 chars): <?xml version="1.0" encoding="UTF-8"?><class:abapClass xmlns:class="http://www.sap.com/adt/oo/classes" xmlns:adtcore="http://www.sap.com/adt/core" adtcore:description="ZCL_X" adtcore:name="ZCL_X" adtcore:type="CLAS/OC" class:final="false" class:visibility="public">\n\n\n\n  <adtcore:packageRef adtcore:name="P"/>\n\n\n\n  \n\n\n\n\n\n  <class:include adtcore:name="CLAS/OC" adtcore:type="CLAS/OC" class:includeType="testclasses"/>\n\n\n\n  <class:superClassRef/>\n\n\n\n</class:abapClass>',
        ],
        ['error', '[ERROR] Create class failed - Status: 406'],
        ['error', '[ERROR] Create class failed - StatusText: Refused'],
        [
          'error',
          '[ERROR] Create class failed - Response headers: {\n  "content-type": "application/xml"\n}',
        ],
        [
          'error',
          '[ERROR] Create class failed - Response data (first 1000 chars):',
          '<?xml version="1.0" encoding="utf-8"?><exc:exception xmlns:exc="http://www.sap.com/abapxml/types/communicationframework"><namespace id="com.sap.adt"/><type id="ExceptionResourceNotAcceptable"/><message lang="EN">Invalid key COLUMNHEADER_5 defined</message><localizedMessage lang="EN">Invalid key COLUMNHEADER_5 defined</localizedMessage><properties><entry key="T100KEY-ID">SEDX_ADT</entry><entry key="T100KEY-NO">101</entry><entry key="T100KEY-V1">COLUMNHEADER_5</entry></properties></exc:exception>',
        ],
      ],
    },
    'refusal-text-selection-key-too-long-s4-2025--01-update.json': {
      thrown: 'the input',
      logged: [
        ['debug', '[DEBUG] Creating class - URL: /sap/bc/adt/oo/classes'],
        ['debug', '[DEBUG] Creating class - Method: POST'],
        ['debug', '[DEBUG] Creating class - Headers: {}'],
        [
          'debug',
          '[DEBUG] Creating class - Body (first 500 chars): <?xml version="1.0" encoding="UTF-8"?><class:abapClass xmlns:class="http://www.sap.com/adt/oo/classes" xmlns:adtcore="http://www.sap.com/adt/core" adtcore:description="ZCL_X" adtcore:name="ZCL_X" adtcore:type="CLAS/OC" class:final="false" class:visibility="public">\n\n\n\n  <adtcore:packageRef adtcore:name="P"/>\n\n\n\n  \n\n\n\n\n\n  <class:include adtcore:name="CLAS/OC" adtcore:type="CLAS/OC" class:includeType="testclasses"/>\n\n\n\n  <class:superClassRef/>\n\n\n\n</class:abapClass>',
        ],
        ['error', '[ERROR] Create class failed - Status: 406'],
        ['error', '[ERROR] Create class failed - StatusText: Refused'],
        [
          'error',
          '[ERROR] Create class failed - Response headers: {\n  "content-type": "application/xml"\n}',
        ],
        [
          'error',
          '[ERROR] Create class failed - Response data (first 1000 chars):',
          '<?xml version="1.0" encoding="utf-8"?><exc:exception xmlns:exc="http://www.sap.com/abapxml/types/communicationframework"><namespace id="com.sap.adt"/><type id="ExceptionResourceNotAcceptable"/><message lang="EN">Key P_ABCDEFGH exceeds 8 characters</message><localizedMessage lang="EN">Key P_ABCDEFGH exceeds 8 characters</localizedMessage><properties><entry key="T100KEY-ID">SEDX_ADT</entry><entry key="T100KEY-NO">102</entry><entry key="T100KEY-V1">P_ABCDEFGH</entry><entry key="T100KEY-V2">8</entry></properties></exc:exception>',
        ],
      ],
    },
    'refusal-text-selection-too-long-s4-2025--01-update.json': {
      thrown: 'the input',
      logged: [
        ['debug', '[DEBUG] Creating class - URL: /sap/bc/adt/oo/classes'],
        ['debug', '[DEBUG] Creating class - Method: POST'],
        ['debug', '[DEBUG] Creating class - Headers: {}'],
        [
          'debug',
          '[DEBUG] Creating class - Body (first 500 chars): <?xml version="1.0" encoding="UTF-8"?><class:abapClass xmlns:class="http://www.sap.com/adt/oo/classes" xmlns:adtcore="http://www.sap.com/adt/core" adtcore:description="ZCL_X" adtcore:name="ZCL_X" adtcore:type="CLAS/OC" class:final="false" class:visibility="public">\n\n\n\n  <adtcore:packageRef adtcore:name="P"/>\n\n\n\n  \n\n\n\n\n\n  <class:include adtcore:name="CLAS/OC" adtcore:type="CLAS/OC" class:includeType="testclasses"/>\n\n\n\n  <class:superClassRef/>\n\n\n\n</class:abapClass>',
        ],
        ['error', '[ERROR] Create class failed - Status: 406'],
        ['error', '[ERROR] Create class failed - StatusText: Refused'],
        [
          'error',
          '[ERROR] Create class failed - Response headers: {\n  "content-type": "application/xml"\n}',
        ],
        [
          'error',
          '[ERROR] Create class failed - Response data (first 1000 chars):',
          '<?xml version="1.0" encoding="utf-8"?><exc:exception xmlns:exc="http://www.sap.com/abapxml/types/communicationframework"><namespace id="com.sap.adt"/><type id="ExceptionResourceNotAcceptable"/><message lang="EN">Length of text symbol P_FLAG exceeds 30 characters</message><localizedMessage lang="EN">Length of text symbol P_FLAG exceeds 30 characters</localizedMessage><properties><entry key="T100KEY-ID">SEDX_ADT</entry><entry key="T100KEY-NO">110</entry><entry key="T100KEY-V1">P_FLAG</entry><entry key="T100KEY-V2">30</entry></properties></exc:exception>',
        ],
      ],
    },
    'refusal-text-symbol-key-four-chars-s4-2025--01-update.json': {
      thrown: 'the input',
      logged: [
        ['debug', '[DEBUG] Creating class - URL: /sap/bc/adt/oo/classes'],
        ['debug', '[DEBUG] Creating class - Method: POST'],
        ['debug', '[DEBUG] Creating class - Headers: {}'],
        [
          'debug',
          '[DEBUG] Creating class - Body (first 500 chars): <?xml version="1.0" encoding="UTF-8"?><class:abapClass xmlns:class="http://www.sap.com/adt/oo/classes" xmlns:adtcore="http://www.sap.com/adt/core" adtcore:description="ZCL_X" adtcore:name="ZCL_X" adtcore:type="CLAS/OC" class:final="false" class:visibility="public">\n\n\n\n  <adtcore:packageRef adtcore:name="P"/>\n\n\n\n  \n\n\n\n\n\n  <class:include adtcore:name="CLAS/OC" adtcore:type="CLAS/OC" class:includeType="testclasses"/>\n\n\n\n  <class:superClassRef/>\n\n\n\n</class:abapClass>',
        ],
        ['error', '[ERROR] Create class failed - Status: 406'],
        ['error', '[ERROR] Create class failed - StatusText: Refused'],
        [
          'error',
          '[ERROR] Create class failed - Response headers: {\n  "content-type": "application/xml"\n}',
        ],
        [
          'error',
          '[ERROR] Create class failed - Response data (first 1000 chars):',
          '<?xml version="1.0" encoding="utf-8"?><exc:exception xmlns:exc="http://www.sap.com/abapxml/types/communicationframework"><namespace id="com.sap.adt"/><type id="ExceptionResourceNotAcceptable"/><message lang="EN">Cannot parse the source code, due to invalid syntax</message><localizedMessage lang="EN">Cannot parse the source code, due to invalid syntax</localizedMessage><properties><entry key="T100KEY-ID">SEDX_ADT</entry><entry key="T100KEY-NO">106</entry></properties></exc:exception>',
        ],
      ],
    },
    'refusal-unittest-run-failing--01-abapunit-runs.json': {
      thrown: 'the input',
      logged: [
        ['debug', '[DEBUG] Creating class - URL: /sap/bc/adt/oo/classes'],
        ['debug', '[DEBUG] Creating class - Method: POST'],
        ['debug', '[DEBUG] Creating class - Headers: {}'],
        [
          'debug',
          '[DEBUG] Creating class - Body (first 500 chars): <?xml version="1.0" encoding="UTF-8"?><class:abapClass xmlns:class="http://www.sap.com/adt/oo/classes" xmlns:adtcore="http://www.sap.com/adt/core" adtcore:description="ZCL_X" adtcore:name="ZCL_X" adtcore:type="CLAS/OC" class:final="false" class:visibility="public">\n\n\n\n  <adtcore:packageRef adtcore:name="P"/>\n\n\n\n  \n\n\n\n\n\n  <class:include adtcore:name="CLAS/OC" adtcore:type="CLAS/OC" class:includeType="testclasses"/>\n\n\n\n  <class:superClassRef/>\n\n\n\n</class:abapClass>',
        ],
        ['error', '[ERROR] Create class failed - Status: 201'],
        ['error', '[ERROR] Create class failed - StatusText: Refused'],
        [
          'error',
          '[ERROR] Create class failed - Response headers: {\n  "content-length": "0",\n  "sap-authenticated": "true",\n  "sap-adt-saplb": "REDACTED",\n  "location": "/sap/bc/adt/abapunit/runs/FA53C505DD7B1FD1ABB859F1193D5D44",\n  "sap-cache-control": "+0",\n  "sap-isc-uagent": "0",\n  "x-sap-adt-profiling": "server-time=320388",\n  "sap-server": "true",\n  "sap-perf-fesrec": "322192.000000",\n  "connection": "close"\n}',
        ],
        [
          'error',
          '[ERROR] Create class failed - Response data (first 1000 chars):',
          '',
        ],
      ],
    },
    'refusal-unittest-run-failing--02-runs-fa53c505dd7b1fd1abb859f1193d5d44.json':
      {
        thrown: 'the input',
        logged: [
          ['debug', '[DEBUG] Creating class - URL: /sap/bc/adt/oo/classes'],
          ['debug', '[DEBUG] Creating class - Method: POST'],
          ['debug', '[DEBUG] Creating class - Headers: {}'],
          [
            'debug',
            '[DEBUG] Creating class - Body (first 500 chars): <?xml version="1.0" encoding="UTF-8"?><class:abapClass xmlns:class="http://www.sap.com/adt/oo/classes" xmlns:adtcore="http://www.sap.com/adt/core" adtcore:description="ZCL_X" adtcore:name="ZCL_X" adtcore:type="CLAS/OC" class:final="false" class:visibility="public">\n\n\n\n  <adtcore:packageRef adtcore:name="P"/>\n\n\n\n  \n\n\n\n\n\n  <class:include adtcore:name="CLAS/OC" adtcore:type="CLAS/OC" class:includeType="testclasses"/>\n\n\n\n  <class:superClassRef/>\n\n\n\n</class:abapClass>',
          ],
          ['error', '[ERROR] Create class failed - Status: 200'],
          ['error', '[ERROR] Create class failed - StatusText: Refused'],
          [
            'error',
            '[ERROR] Create class failed - Response headers: {\n  "content-type": "application/vnd.sap.adt.api.abapunit.run-status.v1+xml; charset=utf-8",\n  "content-length": "883",\n  "sap-authenticated": "true",\n  "sap-adt-saplb": "REDACTED",\n  "sap-cache-control": "+0",\n  "sap-isc-uagent": "0",\n  "x-sap-adt-profiling": "server-time=4058",\n  "sap-server": "true",\n  "sap-perf-fesrec": "5864.000000",\n  "connection": "close"\n}',
          ],
          [
            'error',
            '[ERROR] Create class failed - Response data (first 1000 chars):',
            '<?xml version="1.0" encoding="utf-8"?>\n<aunit:run title="LTC_PROBE" context="MCP ABAP ADT Client" xmlns:aunit="http://www.sap.com/adt/api/aunit">\n  <aunit:progress status="FINISHED" percentage="100"/>\n  <aunit:executedBy user="SAPUSER01"/>\n  <aunit:time started="2026-09-11T09:26:05Z" ended="2026-09-11T09:26:06Z"/>\n  <atom:link href="/sap/bc/adt/abapunit/results/FA53C505DD7B1FD1ABB859F1193D5D44" rel="http://www.sap.com/adt/relations/api/abapunit/run-result" type="application/vnd.sap.adt.api.junit.run-result.v1+xml" title="Run Result (JUnit Format)" xmlns:atom="http://www.w3.org/2005/Atom"/>\n  <atom:link href="/sap/bc/adt/abapunit/results/FA53C505DD7B1FD1ABB859F1193D5D44" rel="http://www.sap.com/adt/relations/api/abapunit/run-result" type="application/vnd.sap.adt.api.abapunit.run-result.v1+xml" title="Run Result (ABAP Unit Format)" xmlns:atom="http://www.w3.org/2005/Atom"/>\n</aunit:run>\n',
          ],
        ],
      },
    'refusal-unittest-run-failing--03-results-fa53c505dd7b1fd1abb859f1193d5d44.json':
      {
        thrown: 'the input',
        logged: [
          ['debug', '[DEBUG] Creating class - URL: /sap/bc/adt/oo/classes'],
          ['debug', '[DEBUG] Creating class - Method: POST'],
          ['debug', '[DEBUG] Creating class - Headers: {}'],
          [
            'debug',
            '[DEBUG] Creating class - Body (first 500 chars): <?xml version="1.0" encoding="UTF-8"?><class:abapClass xmlns:class="http://www.sap.com/adt/oo/classes" xmlns:adtcore="http://www.sap.com/adt/core" adtcore:description="ZCL_X" adtcore:name="ZCL_X" adtcore:type="CLAS/OC" class:final="false" class:visibility="public">\n\n\n\n  <adtcore:packageRef adtcore:name="P"/>\n\n\n\n  \n\n\n\n\n\n  <class:include adtcore:name="CLAS/OC" adtcore:type="CLAS/OC" class:includeType="testclasses"/>\n\n\n\n  <class:superClassRef/>\n\n\n\n</class:abapClass>',
          ],
          ['error', '[ERROR] Create class failed - Status: 200'],
          ['error', '[ERROR] Create class failed - StatusText: Refused'],
          [
            'error',
            '[ERROR] Create class failed - Response headers: {\n  "content-type": "application/vnd.sap.adt.api.abapunit.run-result.v1+xml; charset=utf-8",\n  "content-length": "527",\n  "sap-authenticated": "true",\n  "sap-adt-saplb": "REDACTED",\n  "sap-cache-control": "+0",\n  "sap-isc-uagent": "0",\n  "x-sap-adt-profiling": "server-time=76474",\n  "sap-server": "true",\n  "sap-perf-fesrec": "79423.000000",\n  "connection": "close"\n}',
          ],
          [
            'error',
            '[ERROR] Create class failed - Response data (first 1000 chars):',
            '<?xml version="1.0" encoding="utf-8"?>\n<aunit:runResult xmlns:aunit="http://www.sap.com/adt/aunit">\n  <program adtcore:uri="/sap/bc/adt/oo/classes/zmcp_bld_ut01" adtcore:type="CLAS/OC" adtcore:name="ZMCP_BLD_UT01" uriType="semantic" xmlns:adtcore="http://www.sap.com/adt/core">\n    <testClasses>\n      <testClass adtcore:uri="/sap/bc/adt/oo/classes/zmcp_bld_ut01#testclass=LTC_PROBE" adtcore:type="CLAS/OP" adtcore:name="LTC_PROBE" uriType="semantic" durationCategory="short" riskLevel="harmless">\n        <testMethods>\n          <testMethod adtcore:uri="/sap/bc/adt/oo/classes/zmcp_bld_ut01#testclass=LTC_PROBE;testmethod=TEST_METHOD" adtcore:type="CLAS/OLI" adtcore:name="TEST_METHOD" executionTime="0.13" uriType="semantic" unit="s">\n            <alerts>\n              <alert kind="failedAssertion" severity="critical">\n                <title>Critical Assertion Error: \'deliberate failure for the corpus\'</title>\n                <details>\n                  <detail text="True expected"/>\n         ',
          ],
        ],
      },
    'refusal-validation-name-taken-class--01-validation-objectname.json': {
      thrown: 'the input',
      logged: [
        ['debug', '[DEBUG] Creating class - URL: /sap/bc/adt/oo/classes'],
        ['debug', '[DEBUG] Creating class - Method: POST'],
        ['debug', '[DEBUG] Creating class - Headers: {}'],
        [
          'debug',
          '[DEBUG] Creating class - Body (first 500 chars): <?xml version="1.0" encoding="UTF-8"?><class:abapClass xmlns:class="http://www.sap.com/adt/oo/classes" xmlns:adtcore="http://www.sap.com/adt/core" adtcore:description="ZCL_X" adtcore:name="ZCL_X" adtcore:type="CLAS/OC" class:final="false" class:visibility="public">\n\n\n\n  <adtcore:packageRef adtcore:name="P"/>\n\n\n\n  \n\n\n\n\n\n  <class:include adtcore:name="CLAS/OC" adtcore:type="CLAS/OC" class:includeType="testclasses"/>\n\n\n\n  <class:superClassRef/>\n\n\n\n</class:abapClass>',
        ],
        ['error', '[ERROR] Create class failed - Status: 400'],
        ['error', '[ERROR] Create class failed - StatusText: Refused'],
        [
          'error',
          '[ERROR] Create class failed - Response headers: {\n  "content-type": "application/xml",\n  "content-length": "552",\n  "sap-authenticated": "true",\n  "sap-adt-saplb": "REDACTED",\n  "sap-cache-control": "+0",\n  "sap-isc-uagent": "0",\n  "x-sap-adt-profiling": "server-time=24175",\n  "sap-server": "true",\n  "sap-perf-fesrec": "31146.000000",\n  "connection": "close"\n}',
        ],
        [
          'error',
          '[ERROR] Create class failed - Response data (first 1000 chars):',
          '<?xml version="1.0" encoding="utf-8"?>\n<exc:exception xmlns:exc="http://www.sap.com/abapxml/types/communicationframework">\n  <namespace id="com.sap.adt"/>\n  <type id="InvalidClifName"/>\n  <message lang="EN">Class ZBP_MCP_SHR_I_ROOT already exists</message>\n  <localizedMessage lang="EN">Class ZBP_MCP_SHR_I_ROOT already exists</localizedMessage>\n  <properties>\n    <entry key="LONGTEXT"/>\n    <entry key="T100KEY-ID">OO</entry>\n    <entry key="T100KEY-NO">002</entry>\n    <entry key="T100KEY-V1">Class</entry>\n    <entry key="T100KEY-V2">ZBP_MCP_SHR_I_ROOT</entry>\n  </properties>\n</exc:exception>\n',
        ],
      ],
    },
    'refusal-validation-name-taken-ddl--01-ddl-validation.json': {
      thrown: 'the input',
      logged: [
        ['debug', '[DEBUG] Creating class - URL: /sap/bc/adt/oo/classes'],
        ['debug', '[DEBUG] Creating class - Method: POST'],
        ['debug', '[DEBUG] Creating class - Headers: {}'],
        [
          'debug',
          '[DEBUG] Creating class - Body (first 500 chars): <?xml version="1.0" encoding="UTF-8"?><class:abapClass xmlns:class="http://www.sap.com/adt/oo/classes" xmlns:adtcore="http://www.sap.com/adt/core" adtcore:description="ZCL_X" adtcore:name="ZCL_X" adtcore:type="CLAS/OC" class:final="false" class:visibility="public">\n\n\n\n  <adtcore:packageRef adtcore:name="P"/>\n\n\n\n  \n\n\n\n\n\n  <class:include adtcore:name="CLAS/OC" adtcore:type="CLAS/OC" class:includeType="testclasses"/>\n\n\n\n  <class:superClassRef/>\n\n\n\n</class:abapClass>',
        ],
        ['error', '[ERROR] Create class failed - Status: 200'],
        ['error', '[ERROR] Create class failed - StatusText: Refused'],
        [
          'error',
          '[ERROR] Create class failed - Response headers: {\n  "content-type": "application/vnd.sap.as+xml; charset=utf-8; dataname=com.sap.adt.StatusMessage",\n  "content-length": "259",\n  "sap-authenticated": "true",\n  "sap-adt-saplb": "REDACTED",\n  "sap-cache-control": "+0",\n  "sap-isc-uagent": "0",\n  "x-sap-adt-profiling": "server-time=26801",\n  "sap-server": "true",\n  "sap-perf-fesrec": "33044.000000",\n  "connection": "close"\n}',
        ],
        [
          'error',
          '[ERROR] Create class failed - Response data (first 1000 chars):',
          '<?xml version="1.0" encoding="utf-8"?>\n<asx:abap version="1.0" xmlns:asx="http://www.sap.com/abapxml">\n  <asx:values>\n    <DATA>\n      <SEVERITY>ERROR</SEVERITY>\n      <SHORT_TEXT>Data definition ZMCP_SHR_I_ROOT already exists</SHORT_TEXT>\n      <LONG_TEXT/>\n    </DATA>\n  </asx:values>\n</asx:abap>\n',
        ],
      ],
    },
    'refusal-validation-name-taken-domain--01-domains-validation.json': {
      thrown: 'the input',
      logged: [
        ['debug', '[DEBUG] Creating class - URL: /sap/bc/adt/oo/classes'],
        ['debug', '[DEBUG] Creating class - Method: POST'],
        ['debug', '[DEBUG] Creating class - Headers: {}'],
        [
          'debug',
          '[DEBUG] Creating class - Body (first 500 chars): <?xml version="1.0" encoding="UTF-8"?><class:abapClass xmlns:class="http://www.sap.com/adt/oo/classes" xmlns:adtcore="http://www.sap.com/adt/core" adtcore:description="ZCL_X" adtcore:name="ZCL_X" adtcore:type="CLAS/OC" class:final="false" class:visibility="public">\n\n\n\n  <adtcore:packageRef adtcore:name="P"/>\n\n\n\n  \n\n\n\n\n\n  <class:include adtcore:name="CLAS/OC" adtcore:type="CLAS/OC" class:includeType="testclasses"/>\n\n\n\n  <class:superClassRef/>\n\n\n\n</class:abapClass>',
        ],
        ['error', '[ERROR] Create class failed - Status: 400'],
        ['error', '[ERROR] Create class failed - StatusText: Refused'],
        [
          'error',
          '[ERROR] Create class failed - Response headers: {\n  "content-type": "application/xml",\n  "content-length": "549",\n  "sap-authenticated": "true",\n  "sap-adt-saplb": "REDACTED",\n  "sap-cache-control": "+0",\n  "sap-isc-uagent": "0",\n  "x-sap-adt-profiling": "server-time=65694",\n  "sap-server": "true",\n  "sap-perf-fesrec": "72575.000000",\n  "connection": "close"\n}',
        ],
        [
          'error',
          '[ERROR] Create class failed - Response data (first 1000 chars):',
          '<?xml version="1.0" encoding="utf-8"?>\n<exc:exception xmlns:exc="http://www.sap.com/abapxml/types/communicationframework">\n  <namespace id="com.sap.adt"/>\n  <type id="InvalidObjName"/>\n  <message lang="EN">Domain with the name MANDT already exists</message>\n  <localizedMessage lang="EN">Domain with the name MANDT already exists</localizedMessage>\n  <properties>\n    <entry key="LONGTEXT"/>\n    <entry key="T100KEY-ID">SWB_TOOL</entry>\n    <entry key="T100KEY-NO">016</entry>\n    <entry key="T100KEY-V1">Domain</entry>\n    <entry key="T100KEY-V2">MANDT</entry>\n  </properties>\n</exc:exception>\n',
        ],
      ],
    },
    'refusal-validation-name-taken-functiongroup--01-functions-validation.json':
      {
        thrown: 'the input',
        logged: [
          ['debug', '[DEBUG] Creating class - URL: /sap/bc/adt/oo/classes'],
          ['debug', '[DEBUG] Creating class - Method: POST'],
          ['debug', '[DEBUG] Creating class - Headers: {}'],
          [
            'debug',
            '[DEBUG] Creating class - Body (first 500 chars): <?xml version="1.0" encoding="UTF-8"?><class:abapClass xmlns:class="http://www.sap.com/adt/oo/classes" xmlns:adtcore="http://www.sap.com/adt/core" adtcore:description="ZCL_X" adtcore:name="ZCL_X" adtcore:type="CLAS/OC" class:final="false" class:visibility="public">\n\n\n\n  <adtcore:packageRef adtcore:name="P"/>\n\n\n\n  \n\n\n\n\n\n  <class:include adtcore:name="CLAS/OC" adtcore:type="CLAS/OC" class:includeType="testclasses"/>\n\n\n\n  <class:superClassRef/>\n\n\n\n</class:abapClass>',
          ],
          ['error', '[ERROR] Create class failed - Status: 200'],
          ['error', '[ERROR] Create class failed - StatusText: Refused'],
          [
            'error',
            '[ERROR] Create class failed - Response headers: {\n  "content-type": "application/vnd.sap.as+xml; charset=utf-8; dataname=com.sap.adt.StatusMessage",\n  "content-length": "256",\n  "sap-authenticated": "true",\n  "sap-adt-saplb": "REDACTED",\n  "sap-cache-control": "+0",\n  "sap-isc-uagent": "0",\n  "x-sap-adt-profiling": "server-time=52453",\n  "sap-server": "true",\n  "sap-perf-fesrec": "58754.000000",\n  "connection": "close"\n}',
          ],
          [
            'error',
            '[ERROR] Create class failed - Response data (first 1000 chars):',
            '<?xml version="1.0" encoding="utf-8"?>\n<asx:abap version="1.0" xmlns:asx="http://www.sap.com/abapxml">\n  <asx:values>\n    <DATA>\n      <SEVERITY>ERROR</SEVERITY>\n      <SHORT_TEXT>Function group ZMCP_SHR_FGRP already exists</SHORT_TEXT>\n      <LONG_TEXT/>\n    </DATA>\n  </asx:values>\n</asx:abap>\n',
          ],
        ],
      },
    'refusal-validation-name-taken-table--01-tables-validation.json': {
      thrown: 'the input',
      logged: [
        ['debug', '[DEBUG] Creating class - URL: /sap/bc/adt/oo/classes'],
        ['debug', '[DEBUG] Creating class - Method: POST'],
        ['debug', '[DEBUG] Creating class - Headers: {}'],
        [
          'debug',
          '[DEBUG] Creating class - Body (first 500 chars): <?xml version="1.0" encoding="UTF-8"?><class:abapClass xmlns:class="http://www.sap.com/adt/oo/classes" xmlns:adtcore="http://www.sap.com/adt/core" adtcore:description="ZCL_X" adtcore:name="ZCL_X" adtcore:type="CLAS/OC" class:final="false" class:visibility="public">\n\n\n\n  <adtcore:packageRef adtcore:name="P"/>\n\n\n\n  \n\n\n\n\n\n  <class:include adtcore:name="CLAS/OC" adtcore:type="CLAS/OC" class:includeType="testclasses"/>\n\n\n\n  <class:superClassRef/>\n\n\n\n</class:abapClass>',
        ],
        ['error', '[ERROR] Create class failed - Status: 400'],
        ['error', '[ERROR] Create class failed - StatusText: Refused'],
        [
          'error',
          '[ERROR] Create class failed - Response headers: {\n  "content-type": "application/xml",\n  "content-length": "600",\n  "sap-authenticated": "true",\n  "sap-adt-saplb": "REDACTED",\n  "sap-cache-control": "+0",\n  "sap-isc-uagent": "0",\n  "x-sap-adt-profiling": "server-time=44799",\n  "sap-server": "true",\n  "sap-perf-fesrec": "51188.000000",\n  "connection": "close"\n}',
        ],
        [
          'error',
          '[ERROR] Create class failed - Response data (first 1000 chars):',
          '<?xml version="1.0" encoding="utf-8"?>\n<exc:exception xmlns:exc="http://www.sap.com/abapxml/types/communicationframework">\n  <namespace id="com.sap.adt"/>\n  <type id="InvalidObjName"/>\n  <message lang="EN">Database Table with the name ZMCP_SHR_RTABL already exists</message>\n  <localizedMessage lang="EN">Database Table with the name ZMCP_SHR_RTABL already exists</localizedMessage>\n  <properties>\n    <entry key="LONGTEXT"/>\n    <entry key="T100KEY-ID">SWB_TOOL</entry>\n    <entry key="T100KEY-NO">016</entry>\n    <entry key="T100KEY-V1">Database Table</entry>\n    <entry key="T100KEY-V2">ZMCP_SHR_RTABL</entry>\n  </properties>\n</exc:exception>\n',
        ],
      ],
    },
    'refusal-write-not-locked--01-update-source.json': {
      thrown: 'the input',
      logged: [
        ['debug', '[DEBUG] Creating class - URL: /sap/bc/adt/oo/classes'],
        ['debug', '[DEBUG] Creating class - Method: POST'],
        ['debug', '[DEBUG] Creating class - Headers: {}'],
        [
          'debug',
          '[DEBUG] Creating class - Body (first 500 chars): <?xml version="1.0" encoding="UTF-8"?><class:abapClass xmlns:class="http://www.sap.com/adt/oo/classes" xmlns:adtcore="http://www.sap.com/adt/core" adtcore:description="ZCL_X" adtcore:name="ZCL_X" adtcore:type="CLAS/OC" class:final="false" class:visibility="public">\n\n\n\n  <adtcore:packageRef adtcore:name="P"/>\n\n\n\n  \n\n\n\n\n\n  <class:include adtcore:name="CLAS/OC" adtcore:type="CLAS/OC" class:includeType="testclasses"/>\n\n\n\n  <class:superClassRef/>\n\n\n\n</class:abapClass>',
        ],
        ['error', '[ERROR] Create class failed - Status: 423'],
        ['error', '[ERROR] Create class failed - StatusText: Refused'],
        [
          'error',
          '[ERROR] Create class failed - Response headers: {\n  "content-type": "application/xml",\n  "content-length": "707",\n  "sap-authenticated": "true",\n  "sap-adt-saplb": "REDACTED",\n  "sap-cache-control": "+0",\n  "sap-isc-uagent": "0",\n  "x-sap-adt-profiling": "server-time=16029",\n  "sap-server": "true",\n  "sap-perf-fesrec": "17751.000000",\n  "connection": "close"\n}',
        ],
        [
          'error',
          '[ERROR] Create class failed - Response data (first 1000 chars):',
          '<?xml version="1.0" encoding="utf-8"?>\n<exc:exception xmlns:exc="http://www.sap.com/abapxml/types/communicationframework">\n  <namespace id="com.sap.adt"/>\n  <type id="ExceptionResourceInvalidLockHandle"/>\n  <message lang="EN">Resource CLASS ZMCP_BLD_ANSCH01 is not locked (invalid lock handle: ZZ_INVALID_LOCK_HANDLE_0001)</message>\n  <localizedMessage lang="EN">Resource CLASS ZMCP_BLD_ANSCH01 is not locked (invalid lock handle: ZZ_INVALID_LOCK_HANDLE_0001)</localizedMessage>\n  <properties>\n    <entry key="T100KEY-ID">SADT_RESOURCE</entry>\n    <entry key="T100KEY-NO">026</entry>\n    <entry key="T100KEY-V1">CLASS</entry>\n    <entry key="T100KEY-V2">ZMCP_BLD_ANSCH01</entry>\n    <entry key="T100KEY-V3">ZZ_INVALID_LOCK_HANDLE_0001</entry>\n    <entry key="LONGTEXT">&lt;HTML&gt;&lt;HEAD&gt;&lt;TITLE&gt;Conversion of SAPscript Text EU510 to HTML&lt;/TITLE&gt;&lt;META http-equiv="Content-Type" content="text/html; charset=utf-8"&gt;&lt;/HEAD&gt;&lt;BODY&gt;&lt;P&gt;&lt;STRONG&gt;User SAPUSER01 is',
        ],
      ],
    },
    'an Error with a response': {
      thrown: 'the input',
      logged: [
        ['debug', '[DEBUG] Creating class - URL: /sap/bc/adt/oo/classes'],
        ['debug', '[DEBUG] Creating class - Method: POST'],
        ['debug', '[DEBUG] Creating class - Headers: {}'],
        [
          'debug',
          '[DEBUG] Creating class - Body (first 500 chars): <?xml version="1.0" encoding="UTF-8"?><class:abapClass xmlns:class="http://www.sap.com/adt/oo/classes" xmlns:adtcore="http://www.sap.com/adt/core" adtcore:description="ZCL_X" adtcore:name="ZCL_X" adtcore:type="CLAS/OC" class:final="false" class:visibility="public">\n\n\n\n  <adtcore:packageRef adtcore:name="P"/>\n\n\n\n  \n\n\n\n\n\n  <class:include adtcore:name="CLAS/OC" adtcore:type="CLAS/OC" class:includeType="testclasses"/>\n\n\n\n  <class:superClassRef/>\n\n\n\n</class:abapClass>',
        ],
        ['error', '[ERROR] Create class failed - Status: 415'],
        [
          'error',
          '[ERROR] Create class failed - StatusText: Unsupported Media Type',
        ],
        [
          'error',
          '[ERROR] Create class failed - Response headers: {\n  "content-type": "text/plain"\n}',
        ],
        [
          'error',
          '[ERROR] Create class failed - Response data (first 1000 chars):',
          'Supported Media Types: application/xml, text/plain',
        ],
      ],
    },
    'an inherited response': {
      thrown: 'the input',
      logged: [
        ['debug', '[DEBUG] Creating class - URL: /sap/bc/adt/oo/classes'],
        ['debug', '[DEBUG] Creating class - Method: POST'],
        ['debug', '[DEBUG] Creating class - Headers: {}'],
        [
          'debug',
          '[DEBUG] Creating class - Body (first 500 chars): <?xml version="1.0" encoding="UTF-8"?><class:abapClass xmlns:class="http://www.sap.com/adt/oo/classes" xmlns:adtcore="http://www.sap.com/adt/core" adtcore:description="ZCL_X" adtcore:name="ZCL_X" adtcore:type="CLAS/OC" class:final="false" class:visibility="public">\n\n\n\n  <adtcore:packageRef adtcore:name="P"/>\n\n\n\n  \n\n\n\n\n\n  <class:include adtcore:name="CLAS/OC" adtcore:type="CLAS/OC" class:includeType="testclasses"/>\n\n\n\n  <class:superClassRef/>\n\n\n\n</class:abapClass>',
        ],
        ['error', '[ERROR] Create class failed - Status: 415'],
        [
          'error',
          '[ERROR] Create class failed - StatusText: Unsupported Media Type',
        ],
        [
          'error',
          '[ERROR] Create class failed - Response headers: {\n  "content-type": "text/plain"\n}',
        ],
        [
          'error',
          '[ERROR] Create class failed - Response data (first 1000 chars):',
          'Supported Media Types: application/xml, text/plain',
        ],
      ],
    },
    'a getter response': {
      thrown: 'the input',
      logged: [
        ['debug', '[DEBUG] Creating class - URL: /sap/bc/adt/oo/classes'],
        ['debug', '[DEBUG] Creating class - Method: POST'],
        ['debug', '[DEBUG] Creating class - Headers: {}'],
        [
          'debug',
          '[DEBUG] Creating class - Body (first 500 chars): <?xml version="1.0" encoding="UTF-8"?><class:abapClass xmlns:class="http://www.sap.com/adt/oo/classes" xmlns:adtcore="http://www.sap.com/adt/core" adtcore:description="ZCL_X" adtcore:name="ZCL_X" adtcore:type="CLAS/OC" class:final="false" class:visibility="public">\n\n\n\n  <adtcore:packageRef adtcore:name="P"/>\n\n\n\n  \n\n\n\n\n\n  <class:include adtcore:name="CLAS/OC" adtcore:type="CLAS/OC" class:includeType="testclasses"/>\n\n\n\n  <class:superClassRef/>\n\n\n\n</class:abapClass>',
        ],
        ['error', '[ERROR] Create class failed - Status: 403'],
        [
          'error',
          '[ERROR] Create class failed - StatusText: Unsupported Media Type',
        ],
        [
          'error',
          '[ERROR] Create class failed - Response headers: {\n  "content-type": "text/plain"\n}',
        ],
        [
          'error',
          '[ERROR] Create class failed - Response data (first 1000 chars):',
          'Supported Media Types: application/xml, text/plain',
        ],
      ],
    },
    'a status of its own': {
      thrown: 'the input',
      logged: [
        ['debug', '[DEBUG] Creating class - URL: /sap/bc/adt/oo/classes'],
        ['debug', '[DEBUG] Creating class - Method: POST'],
        ['debug', '[DEBUG] Creating class - Headers: {}'],
        [
          'debug',
          '[DEBUG] Creating class - Body (first 500 chars): <?xml version="1.0" encoding="UTF-8"?><class:abapClass xmlns:class="http://www.sap.com/adt/oo/classes" xmlns:adtcore="http://www.sap.com/adt/core" adtcore:description="ZCL_X" adtcore:name="ZCL_X" adtcore:type="CLAS/OC" class:final="false" class:visibility="public">\n\n\n\n  <adtcore:packageRef adtcore:name="P"/>\n\n\n\n  \n\n\n\n\n\n  <class:include adtcore:name="CLAS/OC" adtcore:type="CLAS/OC" class:includeType="testclasses"/>\n\n\n\n  <class:superClassRef/>\n\n\n\n</class:abapClass>',
        ],
      ],
    },
    'a string': {
      thrown: 'the input',
      logged: [
        ['debug', '[DEBUG] Creating class - URL: /sap/bc/adt/oo/classes'],
        ['debug', '[DEBUG] Creating class - Method: POST'],
        ['debug', '[DEBUG] Creating class - Headers: {}'],
        [
          'debug',
          '[DEBUG] Creating class - Body (first 500 chars): <?xml version="1.0" encoding="UTF-8"?><class:abapClass xmlns:class="http://www.sap.com/adt/oo/classes" xmlns:adtcore="http://www.sap.com/adt/core" adtcore:description="ZCL_X" adtcore:name="ZCL_X" adtcore:type="CLAS/OC" class:final="false" class:visibility="public">\n\n\n\n  <adtcore:packageRef adtcore:name="P"/>\n\n\n\n  \n\n\n\n\n\n  <class:include adtcore:name="CLAS/OC" adtcore:type="CLAS/OC" class:includeType="testclasses"/>\n\n\n\n  <class:superClassRef/>\n\n\n\n</class:abapClass>',
        ],
      ],
    },
    'a number': {
      thrown: 'the input',
      logged: [
        ['debug', '[DEBUG] Creating class - URL: /sap/bc/adt/oo/classes'],
        ['debug', '[DEBUG] Creating class - Method: POST'],
        ['debug', '[DEBUG] Creating class - Headers: {}'],
        [
          'debug',
          '[DEBUG] Creating class - Body (first 500 chars): <?xml version="1.0" encoding="UTF-8"?><class:abapClass xmlns:class="http://www.sap.com/adt/oo/classes" xmlns:adtcore="http://www.sap.com/adt/core" adtcore:description="ZCL_X" adtcore:name="ZCL_X" adtcore:type="CLAS/OC" class:final="false" class:visibility="public">\n\n\n\n  <adtcore:packageRef adtcore:name="P"/>\n\n\n\n  \n\n\n\n\n\n  <class:include adtcore:name="CLAS/OC" adtcore:type="CLAS/OC" class:includeType="testclasses"/>\n\n\n\n  <class:superClassRef/>\n\n\n\n</class:abapClass>',
        ],
      ],
    },
    true: {
      thrown: 'the input',
      logged: [
        ['debug', '[DEBUG] Creating class - URL: /sap/bc/adt/oo/classes'],
        ['debug', '[DEBUG] Creating class - Method: POST'],
        ['debug', '[DEBUG] Creating class - Headers: {}'],
        [
          'debug',
          '[DEBUG] Creating class - Body (first 500 chars): <?xml version="1.0" encoding="UTF-8"?><class:abapClass xmlns:class="http://www.sap.com/adt/oo/classes" xmlns:adtcore="http://www.sap.com/adt/core" adtcore:description="ZCL_X" adtcore:name="ZCL_X" adtcore:type="CLAS/OC" class:final="false" class:visibility="public">\n\n\n\n  <adtcore:packageRef adtcore:name="P"/>\n\n\n\n  \n\n\n\n\n\n  <class:include adtcore:name="CLAS/OC" adtcore:type="CLAS/OC" class:includeType="testclasses"/>\n\n\n\n  <class:superClassRef/>\n\n\n\n</class:abapClass>',
        ],
      ],
    },
    undefined: {
      thrown: 'the input',
      logged: [
        ['debug', '[DEBUG] Creating class - URL: /sap/bc/adt/oo/classes'],
        ['debug', '[DEBUG] Creating class - Method: POST'],
        ['debug', '[DEBUG] Creating class - Headers: {}'],
        [
          'debug',
          '[DEBUG] Creating class - Body (first 500 chars): <?xml version="1.0" encoding="UTF-8"?><class:abapClass xmlns:class="http://www.sap.com/adt/oo/classes" xmlns:adtcore="http://www.sap.com/adt/core" adtcore:description="ZCL_X" adtcore:name="ZCL_X" adtcore:type="CLAS/OC" class:final="false" class:visibility="public">\n\n\n\n  <adtcore:packageRef adtcore:name="P"/>\n\n\n\n  \n\n\n\n\n\n  <class:include adtcore:name="CLAS/OC" adtcore:type="CLAS/OC" class:includeType="testclasses"/>\n\n\n\n  <class:superClassRef/>\n\n\n\n</class:abapClass>',
        ],
      ],
    },
    null: {
      thrown: 'the input',
      logged: [
        ['debug', '[DEBUG] Creating class - URL: /sap/bc/adt/oo/classes'],
        ['debug', '[DEBUG] Creating class - Method: POST'],
        ['debug', '[DEBUG] Creating class - Headers: {}'],
        [
          'debug',
          '[DEBUG] Creating class - Body (first 500 chars): <?xml version="1.0" encoding="UTF-8"?><class:abapClass xmlns:class="http://www.sap.com/adt/oo/classes" xmlns:adtcore="http://www.sap.com/adt/core" adtcore:description="ZCL_X" adtcore:name="ZCL_X" adtcore:type="CLAS/OC" class:final="false" class:visibility="public">\n\n\n\n  <adtcore:packageRef adtcore:name="P"/>\n\n\n\n  \n\n\n\n\n\n  <class:include adtcore:name="CLAS/OC" adtcore:type="CLAS/OC" class:includeType="testclasses"/>\n\n\n\n  <class:superClassRef/>\n\n\n\n</class:abapClass>',
        ],
      ],
    },
  },
  'a thrown value is read as before enhancement create 1': {
    'refusal-activation-fails--01-activation.json': {
      thrown: 'the input',
      logged: [
        [
          'debug',
          '[DEBUG] Creating enhancement - URL: /sap/bc/adt/enhancements/enhoxhh',
        ],
        ['debug', '[DEBUG] Creating enhancement - Method: POST'],
        ['debug', '[DEBUG] Creating enhancement - Headers: {}'],
        [
          'debug',
          '[DEBUG] Creating enhancement - Body (first 500 chars): <?xml version="1.0" encoding="UTF-8"?>\n<enho:enhancement xmlns:enho="http://www.sap.com/adt/enhancements/enho" xmlns:adtcore="http://www.sap.com/adt/core" xmlns:enhcore="http://www.sap.com/abapsource/enhancementscore"\n adtcore:description="ZE"\n adtcore:name="ZE"\n adtcore:type="ENHO/XHH">\n <adtcore:packageRef adtcore:name="P"/>\n <enho:contentCommon enho:toolType="HOOK_IMPL" enho:adjustmentStatus="" enho:upgradeFlag="false"/><enho:contentSpecific><enho:hookTechnology enho:nextId="2"><enho:enhanced',
        ],
        ['error', '[ERROR] Create enhancement failed - Status: 200'],
        ['error', '[ERROR] Create enhancement failed - StatusText: Refused'],
        [
          'error',
          '[ERROR] Create enhancement failed - Response headers: {\n  "content-type": "application/xml; charset=utf-8",\n  "content-length": "621",\n  "sap-authenticated": "true",\n  "sap-adt-saplb": "REDACTED",\n  "sap-cache-control": "+0",\n  "sap-isc-uagent": "0",\n  "x-sap-adt-profiling": "server-time=584321",\n  "sap-server": "true",\n  "sap-perf-fesrec": "586035.000000",\n  "connection": "close"\n}',
        ],
        [
          'error',
          '[ERROR] Create enhancement failed - Response data (first 1000 chars):',
          '<?xml version="1.0" encoding="utf-8"?>\n<chkl:messages xmlns:chkl="http://www.sap.com/abapxml/checklist">\n  <chkl:properties checkExecuted="true" activationExecuted="false" generationExecuted="false"/>\n  <msg objDescr="Class ZMCP_BLD_ANSCH01, Method SAY_HELLO" type="E" line="1" href="/sap/bc/adt/oo/classes/zmcp_bld_ansch01/source/main#start=15,24;end=15,50" code="MESSAGE(GTH)" forceSupported="true">\n    <shortText>\n      <txt>Type "STRONG_BUT_NOT_A_REAL_TYPE" is unknown.</txt>\n    </shortText>\n    <atom:link href="art.syntax:GTH" rel="http://www.sap.com/adt/categories/quickfixes" xmlns:atom="http://www.w3.org/2005/Atom"/>\n  </msg>\n</chkl:messages>\n',
        ],
      ],
    },
    'refusal-application-job-catalog-absent-abap-cloud--01-object.json': {
      thrown: 'the input',
      logged: [
        [
          'debug',
          '[DEBUG] Creating enhancement - URL: /sap/bc/adt/enhancements/enhoxhh',
        ],
        ['debug', '[DEBUG] Creating enhancement - Method: POST'],
        ['debug', '[DEBUG] Creating enhancement - Headers: {}'],
        [
          'debug',
          '[DEBUG] Creating enhancement - Body (first 500 chars): <?xml version="1.0" encoding="UTF-8"?>\n<enho:enhancement xmlns:enho="http://www.sap.com/adt/enhancements/enho" xmlns:adtcore="http://www.sap.com/adt/core" xmlns:enhcore="http://www.sap.com/abapsource/enhancementscore"\n adtcore:description="ZE"\n adtcore:name="ZE"\n adtcore:type="ENHO/XHH">\n <adtcore:packageRef adtcore:name="P"/>\n <enho:contentCommon enho:toolType="HOOK_IMPL" enho:adjustmentStatus="" enho:upgradeFlag="false"/><enho:contentSpecific><enho:hookTechnology enho:nextId="2"><enho:enhanced',
        ],
        ['error', '[ERROR] Create enhancement failed - Status: 404'],
        ['error', '[ERROR] Create enhancement failed - StatusText: Refused'],
        [
          'error',
          '[ERROR] Create enhancement failed - Response headers: {\n  "content-type": "application/xml"\n}',
        ],
        [
          'error',
          '[ERROR] Create enhancement failed - Response data (first 1000 chars):',
          '<?xml version="1.0" encoding="utf-8"?><exc:exception xmlns:exc="http://www.sap.com/abapxml/types/communicationframework"><namespace id="com.sap.adt"/><type id="ExceptionResourceNotFound"/><message lang="EN">Error while importing object ZZNOOBJ from the database</message><localizedMessage lang="EN">Error while importing object ZZNOOBJ from the database</localizedMessage><properties><entry key="T100KEY-ID">SWB_TOOL</entry><entry key="T100KEY-NO">025</entry><entry key="T100KEY-V1">ZZNOOBJ</entry></properties></exc:exception>',
        ],
      ],
    },
    'refusal-application-job-catalog-absent-abap-cloud--02-source.json': {
      thrown: 'the input',
      logged: [
        [
          'debug',
          '[DEBUG] Creating enhancement - URL: /sap/bc/adt/enhancements/enhoxhh',
        ],
        ['debug', '[DEBUG] Creating enhancement - Method: POST'],
        ['debug', '[DEBUG] Creating enhancement - Headers: {}'],
        [
          'debug',
          '[DEBUG] Creating enhancement - Body (first 500 chars): <?xml version="1.0" encoding="UTF-8"?>\n<enho:enhancement xmlns:enho="http://www.sap.com/adt/enhancements/enho" xmlns:adtcore="http://www.sap.com/adt/core" xmlns:enhcore="http://www.sap.com/abapsource/enhancementscore"\n adtcore:description="ZE"\n adtcore:name="ZE"\n adtcore:type="ENHO/XHH">\n <adtcore:packageRef adtcore:name="P"/>\n <enho:contentCommon enho:toolType="HOOK_IMPL" enho:adjustmentStatus="" enho:upgradeFlag="false"/><enho:contentSpecific><enho:hookTechnology enho:nextId="2"><enho:enhanced',
        ],
        ['error', '[ERROR] Create enhancement failed - Status: 404'],
        ['error', '[ERROR] Create enhancement failed - StatusText: Refused'],
        [
          'error',
          '[ERROR] Create enhancement failed - Response headers: {\n  "content-type": "application/xml"\n}',
        ],
        [
          'error',
          '[ERROR] Create enhancement failed - Response data (first 1000 chars):',
          '<?xml version="1.0" encoding="utf-8"?><exc:exception xmlns:exc="http://www.sap.com/abapxml/types/communicationframework"><namespace id="com.sap.adt"/><type id="ExceptionResourceNotFound"/><message lang="EN">Inactive version for SAJC ZZNOOBJ does not exist</message><localizedMessage lang="EN">Inactive version for SAJC ZZNOOBJ does not exist</localizedMessage><properties><entry key="T100KEY-ID">SWB_TOOL</entry><entry key="T100KEY-NO">024</entry><entry key="T100KEY-V1">SAJC</entry><entry key="T100KEY-V2">ZZNOOBJ</entry></properties></exc:exception>',
        ],
      ],
    },
    'refusal-application-job-catalog-absent-s4-2025--01-object.json': {
      thrown: 'the input',
      logged: [
        [
          'debug',
          '[DEBUG] Creating enhancement - URL: /sap/bc/adt/enhancements/enhoxhh',
        ],
        ['debug', '[DEBUG] Creating enhancement - Method: POST'],
        ['debug', '[DEBUG] Creating enhancement - Headers: {}'],
        [
          'debug',
          '[DEBUG] Creating enhancement - Body (first 500 chars): <?xml version="1.0" encoding="UTF-8"?>\n<enho:enhancement xmlns:enho="http://www.sap.com/adt/enhancements/enho" xmlns:adtcore="http://www.sap.com/adt/core" xmlns:enhcore="http://www.sap.com/abapsource/enhancementscore"\n adtcore:description="ZE"\n adtcore:name="ZE"\n adtcore:type="ENHO/XHH">\n <adtcore:packageRef adtcore:name="P"/>\n <enho:contentCommon enho:toolType="HOOK_IMPL" enho:adjustmentStatus="" enho:upgradeFlag="false"/><enho:contentSpecific><enho:hookTechnology enho:nextId="2"><enho:enhanced',
        ],
        ['error', '[ERROR] Create enhancement failed - Status: 404'],
        ['error', '[ERROR] Create enhancement failed - StatusText: Refused'],
        [
          'error',
          '[ERROR] Create enhancement failed - Response headers: {\n  "content-type": "application/xml"\n}',
        ],
        [
          'error',
          '[ERROR] Create enhancement failed - Response data (first 1000 chars):',
          '<?xml version="1.0" encoding="utf-8"?><exc:exception xmlns:exc="http://www.sap.com/abapxml/types/communicationframework"><namespace id="com.sap.adt"/><type id="ExceptionResourceNotFound"/><message lang="EN">Error while importing object ZZNOOBJ from the database</message><localizedMessage lang="EN">Error while importing object ZZNOOBJ from the database</localizedMessage><properties><entry key="T100KEY-ID">SWB_TOOL</entry><entry key="T100KEY-NO">025</entry><entry key="T100KEY-V1">ZZNOOBJ</entry></properties></exc:exception>',
        ],
      ],
    },
    'refusal-application-job-catalog-absent-s4-2025--02-source.json': {
      thrown: 'the input',
      logged: [
        [
          'debug',
          '[DEBUG] Creating enhancement - URL: /sap/bc/adt/enhancements/enhoxhh',
        ],
        ['debug', '[DEBUG] Creating enhancement - Method: POST'],
        ['debug', '[DEBUG] Creating enhancement - Headers: {}'],
        [
          'debug',
          '[DEBUG] Creating enhancement - Body (first 500 chars): <?xml version="1.0" encoding="UTF-8"?>\n<enho:enhancement xmlns:enho="http://www.sap.com/adt/enhancements/enho" xmlns:adtcore="http://www.sap.com/adt/core" xmlns:enhcore="http://www.sap.com/abapsource/enhancementscore"\n adtcore:description="ZE"\n adtcore:name="ZE"\n adtcore:type="ENHO/XHH">\n <adtcore:packageRef adtcore:name="P"/>\n <enho:contentCommon enho:toolType="HOOK_IMPL" enho:adjustmentStatus="" enho:upgradeFlag="false"/><enho:contentSpecific><enho:hookTechnology enho:nextId="2"><enho:enhanced',
        ],
        ['error', '[ERROR] Create enhancement failed - Status: 404'],
        ['error', '[ERROR] Create enhancement failed - StatusText: Refused'],
        [
          'error',
          '[ERROR] Create enhancement failed - Response headers: {\n  "content-type": "application/xml"\n}',
        ],
        [
          'error',
          '[ERROR] Create enhancement failed - Response data (first 1000 chars):',
          '<?xml version="1.0" encoding="utf-8"?><exc:exception xmlns:exc="http://www.sap.com/abapxml/types/communicationframework"><namespace id="com.sap.adt"/><type id="ExceptionResourceNotFound"/><message lang="EN">Inactive version for SAJC ZZNOOBJ does not exist</message><localizedMessage lang="EN">Inactive version for SAJC ZZNOOBJ does not exist</localizedMessage><properties><entry key="T100KEY-ID">SWB_TOOL</entry><entry key="T100KEY-NO">024</entry><entry key="T100KEY-V1">SAJC</entry><entry key="T100KEY-V2">ZZNOOBJ</entry></properties></exc:exception>',
        ],
      ],
    },
    'refusal-application-job-template-absent-abap-cloud--01-object.json': {
      thrown: 'the input',
      logged: [
        [
          'debug',
          '[DEBUG] Creating enhancement - URL: /sap/bc/adt/enhancements/enhoxhh',
        ],
        ['debug', '[DEBUG] Creating enhancement - Method: POST'],
        ['debug', '[DEBUG] Creating enhancement - Headers: {}'],
        [
          'debug',
          '[DEBUG] Creating enhancement - Body (first 500 chars): <?xml version="1.0" encoding="UTF-8"?>\n<enho:enhancement xmlns:enho="http://www.sap.com/adt/enhancements/enho" xmlns:adtcore="http://www.sap.com/adt/core" xmlns:enhcore="http://www.sap.com/abapsource/enhancementscore"\n adtcore:description="ZE"\n adtcore:name="ZE"\n adtcore:type="ENHO/XHH">\n <adtcore:packageRef adtcore:name="P"/>\n <enho:contentCommon enho:toolType="HOOK_IMPL" enho:adjustmentStatus="" enho:upgradeFlag="false"/><enho:contentSpecific><enho:hookTechnology enho:nextId="2"><enho:enhanced',
        ],
        ['error', '[ERROR] Create enhancement failed - Status: 404'],
        ['error', '[ERROR] Create enhancement failed - StatusText: Refused'],
        [
          'error',
          '[ERROR] Create enhancement failed - Response headers: {\n  "content-type": "application/xml"\n}',
        ],
        [
          'error',
          '[ERROR] Create enhancement failed - Response data (first 1000 chars):',
          '<?xml version="1.0" encoding="utf-8"?><exc:exception xmlns:exc="http://www.sap.com/abapxml/types/communicationframework"><namespace id="com.sap.adt"/><type id="ExceptionResourceNotFound"/><message lang="EN">Error while importing object ZZNOOBJ from the database</message><localizedMessage lang="EN">Error while importing object ZZNOOBJ from the database</localizedMessage><properties><entry key="T100KEY-ID">SWB_TOOL</entry><entry key="T100KEY-NO">025</entry><entry key="T100KEY-V1">ZZNOOBJ</entry></properties></exc:exception>',
        ],
      ],
    },
    'refusal-application-job-template-absent-abap-cloud--02-source.json': {
      thrown: 'the input',
      logged: [
        [
          'debug',
          '[DEBUG] Creating enhancement - URL: /sap/bc/adt/enhancements/enhoxhh',
        ],
        ['debug', '[DEBUG] Creating enhancement - Method: POST'],
        ['debug', '[DEBUG] Creating enhancement - Headers: {}'],
        [
          'debug',
          '[DEBUG] Creating enhancement - Body (first 500 chars): <?xml version="1.0" encoding="UTF-8"?>\n<enho:enhancement xmlns:enho="http://www.sap.com/adt/enhancements/enho" xmlns:adtcore="http://www.sap.com/adt/core" xmlns:enhcore="http://www.sap.com/abapsource/enhancementscore"\n adtcore:description="ZE"\n adtcore:name="ZE"\n adtcore:type="ENHO/XHH">\n <adtcore:packageRef adtcore:name="P"/>\n <enho:contentCommon enho:toolType="HOOK_IMPL" enho:adjustmentStatus="" enho:upgradeFlag="false"/><enho:contentSpecific><enho:hookTechnology enho:nextId="2"><enho:enhanced',
        ],
        ['error', '[ERROR] Create enhancement failed - Status: 404'],
        ['error', '[ERROR] Create enhancement failed - StatusText: Refused'],
        [
          'error',
          '[ERROR] Create enhancement failed - Response headers: {\n  "content-type": "application/xml"\n}',
        ],
        [
          'error',
          '[ERROR] Create enhancement failed - Response data (first 1000 chars):',
          '<?xml version="1.0" encoding="utf-8"?><exc:exception xmlns:exc="http://www.sap.com/abapxml/types/communicationframework"><namespace id="com.sap.adt"/><type id="ExceptionResourceNotFound"/><message lang="EN">Inactive version for SAJT ZZNOOBJ does not exist</message><localizedMessage lang="EN">Inactive version for SAJT ZZNOOBJ does not exist</localizedMessage><properties><entry key="T100KEY-ID">SWB_TOOL</entry><entry key="T100KEY-NO">024</entry><entry key="T100KEY-V1">SAJT</entry><entry key="T100KEY-V2">ZZNOOBJ</entry></properties></exc:exception>',
        ],
      ],
    },
    'refusal-application-job-template-absent-s4-2025--01-object.json': {
      thrown: 'the input',
      logged: [
        [
          'debug',
          '[DEBUG] Creating enhancement - URL: /sap/bc/adt/enhancements/enhoxhh',
        ],
        ['debug', '[DEBUG] Creating enhancement - Method: POST'],
        ['debug', '[DEBUG] Creating enhancement - Headers: {}'],
        [
          'debug',
          '[DEBUG] Creating enhancement - Body (first 500 chars): <?xml version="1.0" encoding="UTF-8"?>\n<enho:enhancement xmlns:enho="http://www.sap.com/adt/enhancements/enho" xmlns:adtcore="http://www.sap.com/adt/core" xmlns:enhcore="http://www.sap.com/abapsource/enhancementscore"\n adtcore:description="ZE"\n adtcore:name="ZE"\n adtcore:type="ENHO/XHH">\n <adtcore:packageRef adtcore:name="P"/>\n <enho:contentCommon enho:toolType="HOOK_IMPL" enho:adjustmentStatus="" enho:upgradeFlag="false"/><enho:contentSpecific><enho:hookTechnology enho:nextId="2"><enho:enhanced',
        ],
        ['error', '[ERROR] Create enhancement failed - Status: 404'],
        ['error', '[ERROR] Create enhancement failed - StatusText: Refused'],
        [
          'error',
          '[ERROR] Create enhancement failed - Response headers: {\n  "content-type": "application/xml"\n}',
        ],
        [
          'error',
          '[ERROR] Create enhancement failed - Response data (first 1000 chars):',
          '<?xml version="1.0" encoding="utf-8"?><exc:exception xmlns:exc="http://www.sap.com/abapxml/types/communicationframework"><namespace id="com.sap.adt"/><type id="ExceptionResourceNotFound"/><message lang="EN">Error while importing object ZZNOOBJ from the database</message><localizedMessage lang="EN">Error while importing object ZZNOOBJ from the database</localizedMessage><properties><entry key="T100KEY-ID">SWB_TOOL</entry><entry key="T100KEY-NO">025</entry><entry key="T100KEY-V1">ZZNOOBJ</entry></properties></exc:exception>',
        ],
      ],
    },
    'refusal-application-job-template-absent-s4-2025--02-source.json': {
      thrown: 'the input',
      logged: [
        [
          'debug',
          '[DEBUG] Creating enhancement - URL: /sap/bc/adt/enhancements/enhoxhh',
        ],
        ['debug', '[DEBUG] Creating enhancement - Method: POST'],
        ['debug', '[DEBUG] Creating enhancement - Headers: {}'],
        [
          'debug',
          '[DEBUG] Creating enhancement - Body (first 500 chars): <?xml version="1.0" encoding="UTF-8"?>\n<enho:enhancement xmlns:enho="http://www.sap.com/adt/enhancements/enho" xmlns:adtcore="http://www.sap.com/adt/core" xmlns:enhcore="http://www.sap.com/abapsource/enhancementscore"\n adtcore:description="ZE"\n adtcore:name="ZE"\n adtcore:type="ENHO/XHH">\n <adtcore:packageRef adtcore:name="P"/>\n <enho:contentCommon enho:toolType="HOOK_IMPL" enho:adjustmentStatus="" enho:upgradeFlag="false"/><enho:contentSpecific><enho:hookTechnology enho:nextId="2"><enho:enhanced',
        ],
        ['error', '[ERROR] Create enhancement failed - Status: 404'],
        ['error', '[ERROR] Create enhancement failed - StatusText: Refused'],
        [
          'error',
          '[ERROR] Create enhancement failed - Response headers: {\n  "content-type": "application/xml"\n}',
        ],
        [
          'error',
          '[ERROR] Create enhancement failed - Response data (first 1000 chars):',
          '<?xml version="1.0" encoding="utf-8"?><exc:exception xmlns:exc="http://www.sap.com/abapxml/types/communicationframework"><namespace id="com.sap.adt"/><type id="ExceptionResourceNotFound"/><message lang="EN">Inactive version for SAJT ZZNOOBJ does not exist</message><localizedMessage lang="EN">Inactive version for SAJT ZZNOOBJ does not exist</localizedMessage><properties><entry key="T100KEY-ID">SWB_TOOL</entry><entry key="T100KEY-NO">024</entry><entry key="T100KEY-V1">SAJT</entry><entry key="T100KEY-V2">ZZNOOBJ</entry></properties></exc:exception>',
        ],
      ],
    },
    'refusal-application-log-absent-abap-cloud--01-object.json': {
      thrown: 'the input',
      logged: [
        [
          'debug',
          '[DEBUG] Creating enhancement - URL: /sap/bc/adt/enhancements/enhoxhh',
        ],
        ['debug', '[DEBUG] Creating enhancement - Method: POST'],
        ['debug', '[DEBUG] Creating enhancement - Headers: {}'],
        [
          'debug',
          '[DEBUG] Creating enhancement - Body (first 500 chars): <?xml version="1.0" encoding="UTF-8"?>\n<enho:enhancement xmlns:enho="http://www.sap.com/adt/enhancements/enho" xmlns:adtcore="http://www.sap.com/adt/core" xmlns:enhcore="http://www.sap.com/abapsource/enhancementscore"\n adtcore:description="ZE"\n adtcore:name="ZE"\n adtcore:type="ENHO/XHH">\n <adtcore:packageRef adtcore:name="P"/>\n <enho:contentCommon enho:toolType="HOOK_IMPL" enho:adjustmentStatus="" enho:upgradeFlag="false"/><enho:contentSpecific><enho:hookTechnology enho:nextId="2"><enho:enhanced',
        ],
        ['error', '[ERROR] Create enhancement failed - Status: 404'],
        ['error', '[ERROR] Create enhancement failed - StatusText: Refused'],
        [
          'error',
          '[ERROR] Create enhancement failed - Response headers: {\n  "content-type": "application/xml"\n}',
        ],
        [
          'error',
          '[ERROR] Create enhancement failed - Response data (first 1000 chars):',
          '<?xml version="1.0" encoding="utf-8"?><exc:exception xmlns:exc="http://www.sap.com/abapxml/types/communicationframework"><namespace id="com.sap.adt"/><type id="ExceptionResourceNotFound"/><message lang="EN">Object directory entry was not found</message><localizedMessage lang="EN">Object directory entry was not found</localizedMessage><properties><entry key="T100KEY-ID">SEU_MANAGER</entry><entry key="T100KEY-NO">092</entry></properties></exc:exception>',
        ],
      ],
    },
    'refusal-application-log-absent-abap-cloud--02-source.json': {
      thrown: 'the input',
      logged: [
        [
          'debug',
          '[DEBUG] Creating enhancement - URL: /sap/bc/adt/enhancements/enhoxhh',
        ],
        ['debug', '[DEBUG] Creating enhancement - Method: POST'],
        ['debug', '[DEBUG] Creating enhancement - Headers: {}'],
        [
          'debug',
          '[DEBUG] Creating enhancement - Body (first 500 chars): <?xml version="1.0" encoding="UTF-8"?>\n<enho:enhancement xmlns:enho="http://www.sap.com/adt/enhancements/enho" xmlns:adtcore="http://www.sap.com/adt/core" xmlns:enhcore="http://www.sap.com/abapsource/enhancementscore"\n adtcore:description="ZE"\n adtcore:name="ZE"\n adtcore:type="ENHO/XHH">\n <adtcore:packageRef adtcore:name="P"/>\n <enho:contentCommon enho:toolType="HOOK_IMPL" enho:adjustmentStatus="" enho:upgradeFlag="false"/><enho:contentSpecific><enho:hookTechnology enho:nextId="2"><enho:enhanced',
        ],
        ['error', '[ERROR] Create enhancement failed - Status: 404'],
        ['error', '[ERROR] Create enhancement failed - StatusText: Refused'],
        [
          'error',
          '[ERROR] Create enhancement failed - Response headers: {\n  "content-type": "application/xml"\n}',
        ],
        [
          'error',
          '[ERROR] Create enhancement failed - Response data (first 1000 chars):',
          '<?xml version="1.0" encoding="utf-8"?><exc:exception xmlns:exc="http://www.sap.com/abapxml/types/communicationframework"><namespace id="com.sap.adt"/><type id="ExceptionResourceNotFound"/><message lang="EN">Inactive version for APLO ZZNOOBJ does not exist</message><localizedMessage lang="EN">Inactive version for APLO ZZNOOBJ does not exist</localizedMessage><properties><entry key="T100KEY-ID">SWB_TOOL</entry><entry key="T100KEY-NO">024</entry><entry key="T100KEY-V1">APLO</entry><entry key="T100KEY-V2">ZZNOOBJ</entry></properties></exc:exception>',
        ],
      ],
    },
    'refusal-application-log-absent-s4-2025--01-object.json': {
      thrown: 'the input',
      logged: [
        [
          'debug',
          '[DEBUG] Creating enhancement - URL: /sap/bc/adt/enhancements/enhoxhh',
        ],
        ['debug', '[DEBUG] Creating enhancement - Method: POST'],
        ['debug', '[DEBUG] Creating enhancement - Headers: {}'],
        [
          'debug',
          '[DEBUG] Creating enhancement - Body (first 500 chars): <?xml version="1.0" encoding="UTF-8"?>\n<enho:enhancement xmlns:enho="http://www.sap.com/adt/enhancements/enho" xmlns:adtcore="http://www.sap.com/adt/core" xmlns:enhcore="http://www.sap.com/abapsource/enhancementscore"\n adtcore:description="ZE"\n adtcore:name="ZE"\n adtcore:type="ENHO/XHH">\n <adtcore:packageRef adtcore:name="P"/>\n <enho:contentCommon enho:toolType="HOOK_IMPL" enho:adjustmentStatus="" enho:upgradeFlag="false"/><enho:contentSpecific><enho:hookTechnology enho:nextId="2"><enho:enhanced',
        ],
        ['error', '[ERROR] Create enhancement failed - Status: 404'],
        ['error', '[ERROR] Create enhancement failed - StatusText: Refused'],
        [
          'error',
          '[ERROR] Create enhancement failed - Response headers: {\n  "content-type": "application/xml"\n}',
        ],
        [
          'error',
          '[ERROR] Create enhancement failed - Response data (first 1000 chars):',
          '<?xml version="1.0" encoding="utf-8"?><exc:exception xmlns:exc="http://www.sap.com/abapxml/types/communicationframework"><namespace id="com.sap.adt"/><type id="ExceptionResourceNotFound"/><message lang="EN">Object directory entry was not found</message><localizedMessage lang="EN">Object directory entry was not found</localizedMessage><properties><entry key="T100KEY-ID">SEU_MANAGER</entry><entry key="T100KEY-NO">092</entry></properties></exc:exception>',
        ],
      ],
    },
    'refusal-application-log-absent-s4-2025--02-source.json': {
      thrown: 'the input',
      logged: [
        [
          'debug',
          '[DEBUG] Creating enhancement - URL: /sap/bc/adt/enhancements/enhoxhh',
        ],
        ['debug', '[DEBUG] Creating enhancement - Method: POST'],
        ['debug', '[DEBUG] Creating enhancement - Headers: {}'],
        [
          'debug',
          '[DEBUG] Creating enhancement - Body (first 500 chars): <?xml version="1.0" encoding="UTF-8"?>\n<enho:enhancement xmlns:enho="http://www.sap.com/adt/enhancements/enho" xmlns:adtcore="http://www.sap.com/adt/core" xmlns:enhcore="http://www.sap.com/abapsource/enhancementscore"\n adtcore:description="ZE"\n adtcore:name="ZE"\n adtcore:type="ENHO/XHH">\n <adtcore:packageRef adtcore:name="P"/>\n <enho:contentCommon enho:toolType="HOOK_IMPL" enho:adjustmentStatus="" enho:upgradeFlag="false"/><enho:contentSpecific><enho:hookTechnology enho:nextId="2"><enho:enhanced',
        ],
        ['error', '[ERROR] Create enhancement failed - Status: 404'],
        ['error', '[ERROR] Create enhancement failed - StatusText: Refused'],
        [
          'error',
          '[ERROR] Create enhancement failed - Response headers: {\n  "content-type": "application/xml"\n}',
        ],
        [
          'error',
          '[ERROR] Create enhancement failed - Response data (first 1000 chars):',
          '<?xml version="1.0" encoding="utf-8"?><exc:exception xmlns:exc="http://www.sap.com/abapxml/types/communicationframework"><namespace id="com.sap.adt"/><type id="ExceptionResourceNotFound"/><message lang="EN">Inactive version for APLO ZZNOOBJ does not exist</message><localizedMessage lang="EN">Inactive version for APLO ZZNOOBJ does not exist</localizedMessage><properties><entry key="T100KEY-ID">SWB_TOOL</entry><entry key="T100KEY-NO">024</entry><entry key="T100KEY-V1">APLO</entry><entry key="T100KEY-V2">ZZNOOBJ</entry></properties></exc:exception>',
        ],
      ],
    },
    'refusal-application-log-name-21-abap-cloud--01-object.json': {
      thrown: 'the input',
      logged: [
        [
          'debug',
          '[DEBUG] Creating enhancement - URL: /sap/bc/adt/enhancements/enhoxhh',
        ],
        ['debug', '[DEBUG] Creating enhancement - Method: POST'],
        ['debug', '[DEBUG] Creating enhancement - Headers: {}'],
        [
          'debug',
          '[DEBUG] Creating enhancement - Body (first 500 chars): <?xml version="1.0" encoding="UTF-8"?>\n<enho:enhancement xmlns:enho="http://www.sap.com/adt/enhancements/enho" xmlns:adtcore="http://www.sap.com/adt/core" xmlns:enhcore="http://www.sap.com/abapsource/enhancementscore"\n adtcore:description="ZE"\n adtcore:name="ZE"\n adtcore:type="ENHO/XHH">\n <adtcore:packageRef adtcore:name="P"/>\n <enho:contentCommon enho:toolType="HOOK_IMPL" enho:adjustmentStatus="" enho:upgradeFlag="false"/><enho:contentSpecific><enho:hookTechnology enho:nextId="2"><enho:enhanced',
        ],
        ['error', '[ERROR] Create enhancement failed - Status: 500'],
        ['error', '[ERROR] Create enhancement failed - StatusText: Refused'],
        [
          'error',
          '[ERROR] Create enhancement failed - Response headers: {\n  "content-type": "text/html; charset=utf-8"\n}',
        ],
        [
          'error',
          '[ERROR] Create enhancement failed - Response data (first 1000 chars):',
          '<!DOCTYPE html>\n<html><head>\n<meta http-equiv="content-type" content="text/html; charset=windows-1252" />\n<title>Application Server Error</title>\n<style>\nbody { background: #ffffff; text-align: center; width:100%; height:100%; overflow:hidden; }\n.content { display: table; position:absolute; width:100%; height:80%; }\n.valigned { display: table-cell; vertical-align: middle; }\n.lowerCenter { display: table-cell; vertical-align: bottom; }\n.footer { position: absolute; bottom: 0; left: 0; width: 100%; z-index: -1; }\n.footerLeft { float: left; margin-left: 20px; }\n.footerRight { float: right; margin-right: 20px; position: absolute; bottom: 0px; right: 0px; }\n.centerText { font-style: normal; font-family: Arial; font-size: 16px; color: #444444; z-index: 1; }\n.errorTextHeader { font-style: normal; font-family: Arial; font-size: 40px; color: #444444; margin-top:0px; margin-bottom:12px; }\n.detailText { font-style: normal; font-family: Arial; font-size: 16px; color: #444444; margin-top:0px; margi',
        ],
      ],
    },
    'refusal-application-log-name-21-abap-cloud--02-source.json': {
      thrown: 'the input',
      logged: [
        [
          'debug',
          '[DEBUG] Creating enhancement - URL: /sap/bc/adt/enhancements/enhoxhh',
        ],
        ['debug', '[DEBUG] Creating enhancement - Method: POST'],
        ['debug', '[DEBUG] Creating enhancement - Headers: {}'],
        [
          'debug',
          '[DEBUG] Creating enhancement - Body (first 500 chars): <?xml version="1.0" encoding="UTF-8"?>\n<enho:enhancement xmlns:enho="http://www.sap.com/adt/enhancements/enho" xmlns:adtcore="http://www.sap.com/adt/core" xmlns:enhcore="http://www.sap.com/abapsource/enhancementscore"\n adtcore:description="ZE"\n adtcore:name="ZE"\n adtcore:type="ENHO/XHH">\n <adtcore:packageRef adtcore:name="P"/>\n <enho:contentCommon enho:toolType="HOOK_IMPL" enho:adjustmentStatus="" enho:upgradeFlag="false"/><enho:contentSpecific><enho:hookTechnology enho:nextId="2"><enho:enhanced',
        ],
        ['error', '[ERROR] Create enhancement failed - Status: 500'],
        ['error', '[ERROR] Create enhancement failed - StatusText: Refused'],
        [
          'error',
          '[ERROR] Create enhancement failed - Response headers: {\n  "content-type": "text/html; charset=utf-8"\n}',
        ],
        [
          'error',
          '[ERROR] Create enhancement failed - Response data (first 1000 chars):',
          '<!DOCTYPE html>\n<html><head>\n<meta http-equiv="content-type" content="text/html; charset=windows-1252" />\n<title>Application Server Error</title>\n<style>\nbody { background: #ffffff; text-align: center; width:100%; height:100%; overflow:hidden; }\n.content { display: table; position:absolute; width:100%; height:80%; }\n.valigned { display: table-cell; vertical-align: middle; }\n.lowerCenter { display: table-cell; vertical-align: bottom; }\n.footer { position: absolute; bottom: 0; left: 0; width: 100%; z-index: -1; }\n.footerLeft { float: left; margin-left: 20px; }\n.footerRight { float: right; margin-right: 20px; position: absolute; bottom: 0px; right: 0px; }\n.centerText { font-style: normal; font-family: Arial; font-size: 16px; color: #444444; z-index: 1; }\n.errorTextHeader { font-style: normal; font-family: Arial; font-size: 40px; color: #444444; margin-top:0px; margin-bottom:12px; }\n.detailText { font-style: normal; font-family: Arial; font-size: 16px; color: #444444; margin-top:0px; margi',
        ],
      ],
    },
    'refusal-check-nonexistent-object--01-checkrun.json': {
      thrown: 'the input',
      logged: [
        [
          'debug',
          '[DEBUG] Creating enhancement - URL: /sap/bc/adt/enhancements/enhoxhh',
        ],
        ['debug', '[DEBUG] Creating enhancement - Method: POST'],
        ['debug', '[DEBUG] Creating enhancement - Headers: {}'],
        [
          'debug',
          '[DEBUG] Creating enhancement - Body (first 500 chars): <?xml version="1.0" encoding="UTF-8"?>\n<enho:enhancement xmlns:enho="http://www.sap.com/adt/enhancements/enho" xmlns:adtcore="http://www.sap.com/adt/core" xmlns:enhcore="http://www.sap.com/abapsource/enhancementscore"\n adtcore:description="ZE"\n adtcore:name="ZE"\n adtcore:type="ENHO/XHH">\n <adtcore:packageRef adtcore:name="P"/>\n <enho:contentCommon enho:toolType="HOOK_IMPL" enho:adjustmentStatus="" enho:upgradeFlag="false"/><enho:contentSpecific><enho:hookTechnology enho:nextId="2"><enho:enhanced',
        ],
        ['error', '[ERROR] Create enhancement failed - Status: 200'],
        ['error', '[ERROR] Create enhancement failed - StatusText: Refused'],
        [
          'error',
          '[ERROR] Create enhancement failed - Response headers: {\n  "content-type": "application/vnd.sap.adt.checkmessages+xml; charset=utf-8",\n  "content-length": "352",\n  "sap-authenticated": "true",\n  "sap-cache-control": "+0",\n  "sap-isc-uagent": "0",\n  "sap-server": "true",\n  "sap-perf-fesrec": "30811.000000",\n  "connection": "close"\n}',
        ],
        [
          'error',
          '[ERROR] Create enhancement failed - Response data (first 1000 chars):',
          '<?xml version="1.0" encoding="utf-8"?>\n<chkrun:checkRunReports xmlns:chkrun="http://www.sap.com/adt/checkrun">\n  <chkrun:checkReport chkrun:reporter="abapCheckRun" chkrun:triggeringUri="/sap/bc/adt/oo/classes/zmcp_bld_nope_cls99" chkrun:status="notProcessed" chkrun:statusText="Resource CLASS ZMCP_BLD_NOPE_CLS99 does not exist."/>\n</chkrun:checkRunReports>\n',
        ],
      ],
    },
    'refusal-delete-refused--01-deletion-delete.json': {
      thrown: 'the input',
      logged: [
        [
          'debug',
          '[DEBUG] Creating enhancement - URL: /sap/bc/adt/enhancements/enhoxhh',
        ],
        ['debug', '[DEBUG] Creating enhancement - Method: POST'],
        ['debug', '[DEBUG] Creating enhancement - Headers: {}'],
        [
          'debug',
          '[DEBUG] Creating enhancement - Body (first 500 chars): <?xml version="1.0" encoding="UTF-8"?>\n<enho:enhancement xmlns:enho="http://www.sap.com/adt/enhancements/enho" xmlns:adtcore="http://www.sap.com/adt/core" xmlns:enhcore="http://www.sap.com/abapsource/enhancementscore"\n adtcore:description="ZE"\n adtcore:name="ZE"\n adtcore:type="ENHO/XHH">\n <adtcore:packageRef adtcore:name="P"/>\n <enho:contentCommon enho:toolType="HOOK_IMPL" enho:adjustmentStatus="" enho:upgradeFlag="false"/><enho:contentSpecific><enho:hookTechnology enho:nextId="2"><enho:enhanced',
        ],
        ['error', '[ERROR] Create enhancement failed - Status: 200'],
        ['error', '[ERROR] Create enhancement failed - StatusText: Refused'],
        [
          'error',
          '[ERROR] Create enhancement failed - Response headers: {\n  "content-type": "application/vnd.sap.adt.deletion.response.v1+xml; charset=utf-8",\n  "content-length": "441",\n  "sap-authenticated": "true",\n  "sap-adt-saplb": "REDACTED",\n  "sap-cache-control": "+0",\n  "sap-isc-uagent": "0",\n  "x-sap-adt-profiling": "server-time=18527",\n  "sap-server": "true",\n  "sap-perf-fesrec": "20163.000000",\n  "connection": "close"\n}',
        ],
        [
          'error',
          '[ERROR] Create enhancement failed - Response data (first 1000 chars):',
          '<?xml version="1.0" encoding="utf-8"?>\n<del:deletionResult xmlns:del="http://www.sap.com/adt/deletion">\n  <del:object del:isDeleted="false" adtcore:uri="/sap/bc/adt/oo/classes/ZMCP_BLD_ANSCH01" adtcore:type="CLAS/OC" adtcore:name="ZMCP_BLD_ANSCH01" xmlns:adtcore="http://www.sap.com/adt/core">\n    <del:message del:priority="0" del:type="E">\n      <del:text>You are already editing ZMCP_BLD_ANSCH01</del:text>\n    </del:message>\n  </del:object>\n</del:deletionResult>\n',
        ],
      ],
    },
    'refusal-deletion-check-refuses--01-deletion-check.json': {
      thrown: 'the input',
      logged: [
        [
          'debug',
          '[DEBUG] Creating enhancement - URL: /sap/bc/adt/enhancements/enhoxhh',
        ],
        ['debug', '[DEBUG] Creating enhancement - Method: POST'],
        ['debug', '[DEBUG] Creating enhancement - Headers: {}'],
        [
          'debug',
          '[DEBUG] Creating enhancement - Body (first 500 chars): <?xml version="1.0" encoding="UTF-8"?>\n<enho:enhancement xmlns:enho="http://www.sap.com/adt/enhancements/enho" xmlns:adtcore="http://www.sap.com/adt/core" xmlns:enhcore="http://www.sap.com/abapsource/enhancementscore"\n adtcore:description="ZE"\n adtcore:name="ZE"\n adtcore:type="ENHO/XHH">\n <adtcore:packageRef adtcore:name="P"/>\n <enho:contentCommon enho:toolType="HOOK_IMPL" enho:adjustmentStatus="" enho:upgradeFlag="false"/><enho:contentSpecific><enho:hookTechnology enho:nextId="2"><enho:enhanced',
        ],
        ['error', '[ERROR] Create enhancement failed - Status: 200'],
        ['error', '[ERROR] Create enhancement failed - StatusText: Refused'],
        [
          'error',
          '[ERROR] Create enhancement failed - Response headers: {\n  "content-type": "application/vnd.sap.adt.deletion.check.response.v1+xml; charset=utf-8",\n  "content-length": "749",\n  "sap-authenticated": "true",\n  "sap-cache-control": "+0",\n  "sap-isc-uagent": "0",\n  "x-sap-adt-profiling": "server-time=96475",\n  "sap-server": "true",\n  "sap-perf-fesrec": "111689.000000",\n  "connection": "close"\n}',
        ],
        [
          'error',
          '[ERROR] Create enhancement failed - Response data (first 1000 chars):',
          '<?xml version="1.0" encoding="utf-8"?>\n<del:checkResponse xmlns:del="http://www.sap.com/adt/deletion">\n  <del:object del:externalStrongReferences="0" del:externalWeakReferences="0" del:isDeletable="false" adtcore:uri="/sap/bc/adt/oo/classes/ZMCP_BLD_ANSCH01" adtcore:type="CLAS/OC" adtcore:name="ZMCP_BLD_ANSCH01" xmlns:adtcore="http://www.sap.com/adt/core">\n    <del:lockUser>SAPUSER01</del:lockUser>\n    <del:lockingTransport>\n      <del:recording>false</del:recording>\n      <del:result/>\n      <del:lockingTransport>\n        <del:trkorr/>\n        <del:owner/>\n        <del:description/>\n      </del:lockingTransport>\n      <del:transportLayer/>\n    </del:lockingTransport>\n    <del:message del:priority="0" del:type="E">\n      <del:text>You are already editing ZMCP_BLD_ANSCH01</del:text>\n    </del:message>\n  </del:object>\n</del:checkResponse>\n',
        ],
      ],
    },
    'refusal-keyword-documentation-version-1-abap-cloud--01-topic.json': {
      thrown: 'the input',
      logged: [
        [
          'debug',
          '[DEBUG] Creating enhancement - URL: /sap/bc/adt/enhancements/enhoxhh',
        ],
        ['debug', '[DEBUG] Creating enhancement - Method: POST'],
        ['debug', '[DEBUG] Creating enhancement - Headers: {}'],
        [
          'debug',
          '[DEBUG] Creating enhancement - Body (first 500 chars): <?xml version="1.0" encoding="UTF-8"?>\n<enho:enhancement xmlns:enho="http://www.sap.com/adt/enhancements/enho" xmlns:adtcore="http://www.sap.com/adt/core" xmlns:enhcore="http://www.sap.com/abapsource/enhancementscore"\n adtcore:description="ZE"\n adtcore:name="ZE"\n adtcore:type="ENHO/XHH">\n <adtcore:packageRef adtcore:name="P"/>\n <enho:contentCommon enho:toolType="HOOK_IMPL" enho:adjustmentStatus="" enho:upgradeFlag="false"/><enho:contentSpecific><enho:hookTechnology enho:nextId="2"><enho:enhanced',
        ],
        ['error', '[ERROR] Create enhancement failed - Status: 500'],
        ['error', '[ERROR] Create enhancement failed - StatusText: Refused'],
        [
          'error',
          '[ERROR] Create enhancement failed - Response headers: {\n  "content-type": "text/html; charset=utf-8"\n}',
        ],
        [
          'error',
          '[ERROR] Create enhancement failed - Response data (first 1000 chars):',
          '<!DOCTYPE html>\n<html><head>\n<meta http-equiv="content-type" content="text/html; charset=windows-1252" />\n<title>Application Server Error</title>\n<style>\nbody { background: #ffffff; text-align: center; width:100%; height:100%; overflow:hidden; }\n.content { display: table; position:absolute; width:100%; height:80%; }\n.valigned { display: table-cell; vertical-align: middle; }\n.lowerCenter { display: table-cell; vertical-align: bottom; }\n.footer { position: absolute; bottom: 0; left: 0; width: 100%; z-index: -1; }\n.footerLeft { float: left; margin-left: 20px; }\n.footerRight { float: right; margin-right: 20px; position: absolute; bottom: 0px; right: 0px; }\n.centerText { font-style: normal; font-family: Arial; font-size: 16px; color: #444444; z-index: 1; }\n.errorTextHeader { font-style: normal; font-family: Arial; font-size: 40px; color: #444444; margin-top:0px; margin-bottom:12px; }\n.detailText { font-style: normal; font-family: Arial; font-size: 16px; color: #444444; margin-top:0px; margi',
        ],
      ],
    },
    'refusal-keyword-documentation-version-1-s4-2025--01-topic.json': {
      thrown: 'the input',
      logged: [
        [
          'debug',
          '[DEBUG] Creating enhancement - URL: /sap/bc/adt/enhancements/enhoxhh',
        ],
        ['debug', '[DEBUG] Creating enhancement - Method: POST'],
        ['debug', '[DEBUG] Creating enhancement - Headers: {}'],
        [
          'debug',
          '[DEBUG] Creating enhancement - Body (first 500 chars): <?xml version="1.0" encoding="UTF-8"?>\n<enho:enhancement xmlns:enho="http://www.sap.com/adt/enhancements/enho" xmlns:adtcore="http://www.sap.com/adt/core" xmlns:enhcore="http://www.sap.com/abapsource/enhancementscore"\n adtcore:description="ZE"\n adtcore:name="ZE"\n adtcore:type="ENHO/XHH">\n <adtcore:packageRef adtcore:name="P"/>\n <enho:contentCommon enho:toolType="HOOK_IMPL" enho:adjustmentStatus="" enho:upgradeFlag="false"/><enho:contentSpecific><enho:hookTechnology enho:nextId="2"><enho:enhanced',
        ],
        ['error', '[ERROR] Create enhancement failed - Status: 500'],
        ['error', '[ERROR] Create enhancement failed - StatusText: Refused'],
        [
          'error',
          '[ERROR] Create enhancement failed - Response headers: {\n  "content-type": "text/html; charset=utf-8"\n}',
        ],
        [
          'error',
          '[ERROR] Create enhancement failed - Response data (first 1000 chars):',
          '<!DOCTYPE html>\n<html><head>\n<meta http-equiv="content-type" content="text/html; charset=windows-1252" />\n<title>Application Server Error</title>\n<style>\nbody { background: #ffffff; text-align: center; width:100%; height:100%; overflow:hidden; }\n.content { display: table; position:absolute; width:100%; height:80%; }\n.valigned { display: table-cell; vertical-align: middle; }\n.lowerCenter { display: table-cell; vertical-align: bottom; }\n.footer { position: absolute; bottom: 0; left: 0; width: 100%; z-index: -1; }\n.footerLeft { float: left; margin-left: 20px; }\n.footerRight { float: right; margin-right: 20px; position: absolute; bottom: 0px; right: 0px; }\n.centerText { font-style: normal; font-family: Arial; font-size: 16px; color: #444444; z-index: 1; }\n.errorTextHeader { font-style: normal; font-family: Arial; font-size: 40px; color: #444444; margin-top:0px; margin-bottom:12px; }\n.detailText { font-style: normal; font-family: Arial; font-size: 16px; color: #444444; margin-top:0px; margi',
        ],
      ],
    },
    'refusal-lock-held-by-other--01-lock.json': {
      thrown: 'the input',
      logged: [
        [
          'debug',
          '[DEBUG] Creating enhancement - URL: /sap/bc/adt/enhancements/enhoxhh',
        ],
        ['debug', '[DEBUG] Creating enhancement - Method: POST'],
        ['debug', '[DEBUG] Creating enhancement - Headers: {}'],
        [
          'debug',
          '[DEBUG] Creating enhancement - Body (first 500 chars): <?xml version="1.0" encoding="UTF-8"?>\n<enho:enhancement xmlns:enho="http://www.sap.com/adt/enhancements/enho" xmlns:adtcore="http://www.sap.com/adt/core" xmlns:enhcore="http://www.sap.com/abapsource/enhancementscore"\n adtcore:description="ZE"\n adtcore:name="ZE"\n adtcore:type="ENHO/XHH">\n <adtcore:packageRef adtcore:name="P"/>\n <enho:contentCommon enho:toolType="HOOK_IMPL" enho:adjustmentStatus="" enho:upgradeFlag="false"/><enho:contentSpecific><enho:hookTechnology enho:nextId="2"><enho:enhanced',
        ],
        ['error', '[ERROR] Create enhancement failed - Status: 403'],
        ['error', '[ERROR] Create enhancement failed - StatusText: Refused'],
        [
          'error',
          '[ERROR] Create enhancement failed - Response headers: {\n  "content-type": "application/xml",\n  "content-length": "632",\n  "sap-authenticated": "true",\n  "sap-adt-saplb": "REDACTED",\n  "sap-cache-control": "+0",\n  "sap-isc-uagent": "0",\n  "x-sap-adt-profiling": "server-time=65626",\n  "sap-server": "true",\n  "sap-perf-fesrec": "67335.000000",\n  "connection": "close"\n}',
        ],
        [
          'error',
          '[ERROR] Create enhancement failed - Response data (first 1000 chars):',
          '<?xml version="1.0" encoding="utf-8"?>\n<exc:exception xmlns:exc="http://www.sap.com/abapxml/types/communicationframework">\n  <namespace id="com.sap.adt"/>\n  <type id="ExceptionResourceNoAccess"/>\n  <message lang="EN">User SAPUSER01 is currently editing ZMCP_BLD_ANSCH01</message>\n  <localizedMessage lang="EN">User SAPUSER01 is currently editing ZMCP_BLD_ANSCH01</localizedMessage>\n  <properties>\n    <entry key="LONGTEXT">&lt;HTML&gt;&lt;HEAD&gt;&lt;TITLE&gt;Conversion of SAPscript Text EU510 to HTML&lt;/TITLE&gt;&lt;META http-equiv="Content-Type" content="text/html; charset=utf-8"&gt;&lt;/HEAD&gt;&lt;BODY&gt;&lt;P&gt;&lt;STRONG&gt;User SAPUSER01 is currently editing ZMCP_BLD_ANSCH01&lt;/STRONG&gt;&lt;/P&gt;&lt;P&gt;Message No. EU510&lt;/P&gt;&lt;P&gt;&lt;STRONG&gt;Diagnosis&lt;/STRONG&gt;&lt;/P&gt;&lt;P&gt;You attempted to change a Workbench object.&lt;/P&gt;&lt;P&gt;&lt;STRONG&gt;System Response&lt;/STRONG&gt;&lt;/P&gt;&lt;P&gt;This object is currently being edited by another user and i',
        ],
      ],
    },
    'refusal-object-not-found--01-read-source.json': {
      thrown: 'the input',
      logged: [
        [
          'debug',
          '[DEBUG] Creating enhancement - URL: /sap/bc/adt/enhancements/enhoxhh',
        ],
        ['debug', '[DEBUG] Creating enhancement - Method: POST'],
        ['debug', '[DEBUG] Creating enhancement - Headers: {}'],
        [
          'debug',
          '[DEBUG] Creating enhancement - Body (first 500 chars): <?xml version="1.0" encoding="UTF-8"?>\n<enho:enhancement xmlns:enho="http://www.sap.com/adt/enhancements/enho" xmlns:adtcore="http://www.sap.com/adt/core" xmlns:enhcore="http://www.sap.com/abapsource/enhancementscore"\n adtcore:description="ZE"\n adtcore:name="ZE"\n adtcore:type="ENHO/XHH">\n <adtcore:packageRef adtcore:name="P"/>\n <enho:contentCommon enho:toolType="HOOK_IMPL" enho:adjustmentStatus="" enho:upgradeFlag="false"/><enho:contentSpecific><enho:hookTechnology enho:nextId="2"><enho:enhanced',
        ],
        ['error', '[ERROR] Create enhancement failed - Status: 404'],
        ['error', '[ERROR] Create enhancement failed - StatusText: Refused'],
        [
          'error',
          '[ERROR] Create enhancement failed - Response headers: {\n  "content-type": "application/xml",\n  "content-length": "573",\n  "sap-authenticated": "true",\n  "sap-cache-control": "+0",\n  "sap-isc-uagent": "0",\n  "sap-server": "true",\n  "sap-perf-fesrec": "70662.000000",\n  "connection": "close"\n}',
        ],
        [
          'error',
          '[ERROR] Create enhancement failed - Response data (first 1000 chars):',
          '<?xml version="1.0" encoding="utf-8"?>\n<exc:exception xmlns:exc="http://www.sap.com/abapxml/types/communicationframework">\n  <namespace id="com.sap.adt"/>\n  <type id="ExceptionResourceNotFound"/>\n  <message lang="EN">Resource CLASS ZMCP_BLD_NOPE_CLS99 does not exist.</message>\n  <localizedMessage lang="EN">Resource CLASS ZMCP_BLD_NOPE_CLS99 does not exist.</localizedMessage>\n  <properties>\n    <entry key="T100KEY-ID">SADT_RESOURCE</entry>\n    <entry key="T100KEY-NO">002</entry>\n    <entry key="T100KEY-V1">CLASS</entry>\n    <entry key="T100KEY-V2">ZMCP_BLD_NOPE_CLS99</entry>\n  </properties>\n</exc:exception>\n',
        ],
      ],
    },
    'refusal-package-not-found-contents-empty--01-nodestructure.json': {
      thrown: 'the input',
      logged: [
        [
          'debug',
          '[DEBUG] Creating enhancement - URL: /sap/bc/adt/enhancements/enhoxhh',
        ],
        ['debug', '[DEBUG] Creating enhancement - Method: POST'],
        ['debug', '[DEBUG] Creating enhancement - Headers: {}'],
        [
          'debug',
          '[DEBUG] Creating enhancement - Body (first 500 chars): <?xml version="1.0" encoding="UTF-8"?>\n<enho:enhancement xmlns:enho="http://www.sap.com/adt/enhancements/enho" xmlns:adtcore="http://www.sap.com/adt/core" xmlns:enhcore="http://www.sap.com/abapsource/enhancementscore"\n adtcore:description="ZE"\n adtcore:name="ZE"\n adtcore:type="ENHO/XHH">\n <adtcore:packageRef adtcore:name="P"/>\n <enho:contentCommon enho:toolType="HOOK_IMPL" enho:adjustmentStatus="" enho:upgradeFlag="false"/><enho:contentSpecific><enho:hookTechnology enho:nextId="2"><enho:enhanced',
        ],
        ['error', '[ERROR] Create enhancement failed - Status: 200'],
        ['error', '[ERROR] Create enhancement failed - StatusText: Refused'],
        [
          'error',
          '[ERROR] Create enhancement failed - Response headers: {\n  "content-length": "0",\n  "sap-authenticated": "true",\n  "sap-cache-control": "+0",\n  "sap-isc-uagent": "0",\n  "sap-server": "true",\n  "sap-perf-fesrec": "34082.000000",\n  "connection": "close"\n}',
        ],
        [
          'error',
          '[ERROR] Create enhancement failed - Response data (first 1000 chars):',
          '',
        ],
      ],
    },
    'refusal-package-not-found-hierarchy-direct--01-nodestructure.json': {
      thrown: 'the input',
      logged: [
        [
          'debug',
          '[DEBUG] Creating enhancement - URL: /sap/bc/adt/enhancements/enhoxhh',
        ],
        ['debug', '[DEBUG] Creating enhancement - Method: POST'],
        ['debug', '[DEBUG] Creating enhancement - Headers: {}'],
        [
          'debug',
          '[DEBUG] Creating enhancement - Body (first 500 chars): <?xml version="1.0" encoding="UTF-8"?>\n<enho:enhancement xmlns:enho="http://www.sap.com/adt/enhancements/enho" xmlns:adtcore="http://www.sap.com/adt/core" xmlns:enhcore="http://www.sap.com/abapsource/enhancementscore"\n adtcore:description="ZE"\n adtcore:name="ZE"\n adtcore:type="ENHO/XHH">\n <adtcore:packageRef adtcore:name="P"/>\n <enho:contentCommon enho:toolType="HOOK_IMPL" enho:adjustmentStatus="" enho:upgradeFlag="false"/><enho:contentSpecific><enho:hookTechnology enho:nextId="2"><enho:enhanced',
        ],
        ['error', '[ERROR] Create enhancement failed - Status: 200'],
        ['error', '[ERROR] Create enhancement failed - StatusText: Refused'],
        [
          'error',
          '[ERROR] Create enhancement failed - Response headers: {\n  "content-length": "0",\n  "sap-authenticated": "true",\n  "sap-cache-control": "+0",\n  "sap-isc-uagent": "0",\n  "sap-server": "true",\n  "sap-perf-fesrec": "39801.000000",\n  "connection": "close"\n}',
        ],
        [
          'error',
          '[ERROR] Create enhancement failed - Response data (first 1000 chars):',
          '',
        ],
      ],
    },
    'refusal-package-not-found-objectslist-empty--01-nodestructure.json': {
      thrown: 'the input',
      logged: [
        [
          'debug',
          '[DEBUG] Creating enhancement - URL: /sap/bc/adt/enhancements/enhoxhh',
        ],
        ['debug', '[DEBUG] Creating enhancement - Method: POST'],
        ['debug', '[DEBUG] Creating enhancement - Headers: {}'],
        [
          'debug',
          '[DEBUG] Creating enhancement - Body (first 500 chars): <?xml version="1.0" encoding="UTF-8"?>\n<enho:enhancement xmlns:enho="http://www.sap.com/adt/enhancements/enho" xmlns:adtcore="http://www.sap.com/adt/core" xmlns:enhcore="http://www.sap.com/abapsource/enhancementscore"\n adtcore:description="ZE"\n adtcore:name="ZE"\n adtcore:type="ENHO/XHH">\n <adtcore:packageRef adtcore:name="P"/>\n <enho:contentCommon enho:toolType="HOOK_IMPL" enho:adjustmentStatus="" enho:upgradeFlag="false"/><enho:contentSpecific><enho:hookTechnology enho:nextId="2"><enho:enhanced',
        ],
        ['error', '[ERROR] Create enhancement failed - Status: 200'],
        ['error', '[ERROR] Create enhancement failed - StatusText: Refused'],
        [
          'error',
          '[ERROR] Create enhancement failed - Response headers: {\n  "content-length": "0",\n  "sap-authenticated": "true",\n  "sap-cache-control": "+0",\n  "sap-isc-uagent": "0",\n  "sap-server": "true",\n  "sap-perf-fesrec": "40205.000000",\n  "connection": "close"\n}',
        ],
        [
          'error',
          '[ERROR] Create enhancement failed - Response data (first 1000 chars):',
          '',
        ],
      ],
    },
    'refusal-package-not-found-tree--01-packages-zmcpbldnopkg9x.json': {
      thrown: 'the input',
      logged: [
        [
          'debug',
          '[DEBUG] Creating enhancement - URL: /sap/bc/adt/enhancements/enhoxhh',
        ],
        ['debug', '[DEBUG] Creating enhancement - Method: POST'],
        ['debug', '[DEBUG] Creating enhancement - Headers: {}'],
        [
          'debug',
          '[DEBUG] Creating enhancement - Body (first 500 chars): <?xml version="1.0" encoding="UTF-8"?>\n<enho:enhancement xmlns:enho="http://www.sap.com/adt/enhancements/enho" xmlns:adtcore="http://www.sap.com/adt/core" xmlns:enhcore="http://www.sap.com/abapsource/enhancementscore"\n adtcore:description="ZE"\n adtcore:name="ZE"\n adtcore:type="ENHO/XHH">\n <adtcore:packageRef adtcore:name="P"/>\n <enho:contentCommon enho:toolType="HOOK_IMPL" enho:adjustmentStatus="" enho:upgradeFlag="false"/><enho:contentSpecific><enho:hookTechnology enho:nextId="2"><enho:enhanced',
        ],
        ['error', '[ERROR] Create enhancement failed - Status: 404'],
        ['error', '[ERROR] Create enhancement failed - StatusText: Refused'],
        [
          'error',
          '[ERROR] Create enhancement failed - Response headers: {\n  "content-type": "application/xml",\n  "content-length": "554",\n  "sap-authenticated": "true",\n  "sap-cache-control": "+0",\n  "sap-isc-uagent": "0",\n  "sap-server": "true",\n  "sap-perf-fesrec": "51179.000000",\n  "connection": "close"\n}',
        ],
        [
          'error',
          '[ERROR] Create enhancement failed - Response data (first 1000 chars):',
          '<?xml version="1.0" encoding="utf-8"?>\n<exc:exception xmlns:exc="http://www.sap.com/abapxml/types/communicationframework">\n  <namespace id="com.sap.adt"/>\n  <type id="ExceptionResourceNotFound"/>\n  <message lang="EN">Error while importing object ZMCP_BLD_NOPKG9X from the database</message>\n  <localizedMessage lang="EN">Error while importing object ZMCP_BLD_NOPKG9X from the database</localizedMessage>\n  <properties>\n    <entry key="T100KEY-ID">SWB_TOOL</entry>\n    <entry key="T100KEY-NO">025</entry>\n    <entry key="T100KEY-V1">ZMCP_BLD_NOPKG9X</entry>\n  </properties>\n</exc:exception>\n',
        ],
      ],
    },
    'refusal-syntax-check--01-checkrun.json': {
      thrown: 'the input',
      logged: [
        [
          'debug',
          '[DEBUG] Creating enhancement - URL: /sap/bc/adt/enhancements/enhoxhh',
        ],
        ['debug', '[DEBUG] Creating enhancement - Method: POST'],
        ['debug', '[DEBUG] Creating enhancement - Headers: {}'],
        [
          'debug',
          '[DEBUG] Creating enhancement - Body (first 500 chars): <?xml version="1.0" encoding="UTF-8"?>\n<enho:enhancement xmlns:enho="http://www.sap.com/adt/enhancements/enho" xmlns:adtcore="http://www.sap.com/adt/core" xmlns:enhcore="http://www.sap.com/abapsource/enhancementscore"\n adtcore:description="ZE"\n adtcore:name="ZE"\n adtcore:type="ENHO/XHH">\n <adtcore:packageRef adtcore:name="P"/>\n <enho:contentCommon enho:toolType="HOOK_IMPL" enho:adjustmentStatus="" enho:upgradeFlag="false"/><enho:contentSpecific><enho:hookTechnology enho:nextId="2"><enho:enhanced',
        ],
        ['error', '[ERROR] Create enhancement failed - Status: 200'],
        ['error', '[ERROR] Create enhancement failed - StatusText: Refused'],
        [
          'error',
          '[ERROR] Create enhancement failed - Response headers: {\n  "content-type": "application/vnd.sap.adt.checkmessages+xml; charset=utf-8",\n  "content-length": "781",\n  "sap-authenticated": "true",\n  "sap-adt-saplb": "REDACTED",\n  "sap-cache-control": "+0",\n  "sap-isc-uagent": "0",\n  "x-sap-adt-profiling": "server-time=95399",\n  "sap-server": "true",\n  "sap-perf-fesrec": "96989.000000",\n  "connection": "close"\n}',
        ],
        [
          'error',
          '[ERROR] Create enhancement failed - Response data (first 1000 chars):',
          '<?xml version="1.0" encoding="utf-8"?>\n<chkrun:checkRunReports xmlns:chkrun="http://www.sap.com/adt/checkrun">\n  <chkrun:checkReport chkrun:reporter="abapCheckRun" chkrun:triggeringUri="/sap/bc/adt/oo/classes/zmcp_bld_ansch01" chkrun:status="processed" chkrun:statusText="Object ZMCP_BLD_ANSCH01 has been checked">\n    <chkrun:checkMessageList>\n      <chkrun:checkMessage chkrun:uri="/sap/bc/adt/oo/classes/zmcp_bld_ansch01/source/main#start=15,24;end=15,50" chkrun:type="E" chkrun:shortText="Type &quot;STRONG_BUT_NOT_A_REAL_TYPE&quot; is unknown." chkrun:code="MESSAGE(GTH)">\n        <atom:link href="art.syntax:GTH" rel="http://www.sap.com/adt/categories/quickfixes" xmlns:atom="http://www.w3.org/2005/Atom"/>\n      </chkrun:checkMessage>\n    </chkrun:checkMessageList>\n  </chkrun:checkReport>\n</chkrun:checkRunReports>\n',
        ],
      ],
    },
    'refusal-table-settings-no-description-s4-2025--01-update.json': {
      thrown: 'the input',
      logged: [
        [
          'debug',
          '[DEBUG] Creating enhancement - URL: /sap/bc/adt/enhancements/enhoxhh',
        ],
        ['debug', '[DEBUG] Creating enhancement - Method: POST'],
        ['debug', '[DEBUG] Creating enhancement - Headers: {}'],
        [
          'debug',
          '[DEBUG] Creating enhancement - Body (first 500 chars): <?xml version="1.0" encoding="UTF-8"?>\n<enho:enhancement xmlns:enho="http://www.sap.com/adt/enhancements/enho" xmlns:adtcore="http://www.sap.com/adt/core" xmlns:enhcore="http://www.sap.com/abapsource/enhancementscore"\n adtcore:description="ZE"\n adtcore:name="ZE"\n adtcore:type="ENHO/XHH">\n <adtcore:packageRef adtcore:name="P"/>\n <enho:contentCommon enho:toolType="HOOK_IMPL" enho:adjustmentStatus="" enho:upgradeFlag="false"/><enho:contentSpecific><enho:hookTechnology enho:nextId="2"><enho:enhanced',
        ],
        ['error', '[ERROR] Create enhancement failed - Status: 400'],
        ['error', '[ERROR] Create enhancement failed - StatusText: Refused'],
        ['error', '[ERROR] Create enhancement failed - Response headers: {}'],
        [
          'error',
          '[ERROR] Create enhancement failed - Response data (first 1000 chars):',
          '<?xml version="1.0" encoding="utf-8"?><exc:exception xmlns:exc="http://www.sap.com/abapxml/types/communicationframework"><namespace id="com.sap.adt"/><type id="ExceptionInvalidData"/><message lang="EN">The description is missing for ZMCP_TS_8C74</message><localizedMessage lang="EN">The description is missing for ZMCP_TS_8C74</localizedMessage><properties><entry key="T100KEY-ID">SWB_TOOL</entry><entry key="T100KEY-NO">019</entry><entry key="T100KEY-V1">ZMCP_TS_8C74</entry><entry key="LONGTEXT">&lt;HTML&gt;&lt;HEAD&gt;&lt;TITLE&gt;Conversion of SAPscript Text SWB_TOOL019 to HTML&lt;/TITLE&gt;&lt;META http-equiv="Content-Type" content="text/html; charset=utf-8"&gt;&lt;/HEAD&gt;&lt;BODY&gt;&lt;P&gt;&lt;STRONG&gt;The description is missing for ZMCP_TS_8C74&lt;/STRONG&gt;&lt;/P&gt;&lt;P&gt;Message No. SWB_TOOL019&lt;/P&gt;&lt;P&gt;&lt;STRONG&gt;Procedure&lt;/STRONG&gt;&lt;/P&gt;&lt;P&gt;Open in ADT the Properties view with CTRL+3 to maintain the&lt;/P&gt;&lt;P&gt;description.&lt;/P&gt;&lt;/B',
        ],
      ],
    },
    'refusal-text-heading-key-unknown-s4-2025--01-update.json': {
      thrown: 'the input',
      logged: [
        [
          'debug',
          '[DEBUG] Creating enhancement - URL: /sap/bc/adt/enhancements/enhoxhh',
        ],
        ['debug', '[DEBUG] Creating enhancement - Method: POST'],
        ['debug', '[DEBUG] Creating enhancement - Headers: {}'],
        [
          'debug',
          '[DEBUG] Creating enhancement - Body (first 500 chars): <?xml version="1.0" encoding="UTF-8"?>\n<enho:enhancement xmlns:enho="http://www.sap.com/adt/enhancements/enho" xmlns:adtcore="http://www.sap.com/adt/core" xmlns:enhcore="http://www.sap.com/abapsource/enhancementscore"\n adtcore:description="ZE"\n adtcore:name="ZE"\n adtcore:type="ENHO/XHH">\n <adtcore:packageRef adtcore:name="P"/>\n <enho:contentCommon enho:toolType="HOOK_IMPL" enho:adjustmentStatus="" enho:upgradeFlag="false"/><enho:contentSpecific><enho:hookTechnology enho:nextId="2"><enho:enhanced',
        ],
        ['error', '[ERROR] Create enhancement failed - Status: 406'],
        ['error', '[ERROR] Create enhancement failed - StatusText: Refused'],
        [
          'error',
          '[ERROR] Create enhancement failed - Response headers: {\n  "content-type": "application/xml"\n}',
        ],
        [
          'error',
          '[ERROR] Create enhancement failed - Response data (first 1000 chars):',
          '<?xml version="1.0" encoding="utf-8"?><exc:exception xmlns:exc="http://www.sap.com/abapxml/types/communicationframework"><namespace id="com.sap.adt"/><type id="ExceptionResourceNotAcceptable"/><message lang="EN">Invalid key COLUMNHEADER_5 defined</message><localizedMessage lang="EN">Invalid key COLUMNHEADER_5 defined</localizedMessage><properties><entry key="T100KEY-ID">SEDX_ADT</entry><entry key="T100KEY-NO">101</entry><entry key="T100KEY-V1">COLUMNHEADER_5</entry></properties></exc:exception>',
        ],
      ],
    },
    'refusal-text-selection-key-too-long-s4-2025--01-update.json': {
      thrown: 'the input',
      logged: [
        [
          'debug',
          '[DEBUG] Creating enhancement - URL: /sap/bc/adt/enhancements/enhoxhh',
        ],
        ['debug', '[DEBUG] Creating enhancement - Method: POST'],
        ['debug', '[DEBUG] Creating enhancement - Headers: {}'],
        [
          'debug',
          '[DEBUG] Creating enhancement - Body (first 500 chars): <?xml version="1.0" encoding="UTF-8"?>\n<enho:enhancement xmlns:enho="http://www.sap.com/adt/enhancements/enho" xmlns:adtcore="http://www.sap.com/adt/core" xmlns:enhcore="http://www.sap.com/abapsource/enhancementscore"\n adtcore:description="ZE"\n adtcore:name="ZE"\n adtcore:type="ENHO/XHH">\n <adtcore:packageRef adtcore:name="P"/>\n <enho:contentCommon enho:toolType="HOOK_IMPL" enho:adjustmentStatus="" enho:upgradeFlag="false"/><enho:contentSpecific><enho:hookTechnology enho:nextId="2"><enho:enhanced',
        ],
        ['error', '[ERROR] Create enhancement failed - Status: 406'],
        ['error', '[ERROR] Create enhancement failed - StatusText: Refused'],
        [
          'error',
          '[ERROR] Create enhancement failed - Response headers: {\n  "content-type": "application/xml"\n}',
        ],
        [
          'error',
          '[ERROR] Create enhancement failed - Response data (first 1000 chars):',
          '<?xml version="1.0" encoding="utf-8"?><exc:exception xmlns:exc="http://www.sap.com/abapxml/types/communicationframework"><namespace id="com.sap.adt"/><type id="ExceptionResourceNotAcceptable"/><message lang="EN">Key P_ABCDEFGH exceeds 8 characters</message><localizedMessage lang="EN">Key P_ABCDEFGH exceeds 8 characters</localizedMessage><properties><entry key="T100KEY-ID">SEDX_ADT</entry><entry key="T100KEY-NO">102</entry><entry key="T100KEY-V1">P_ABCDEFGH</entry><entry key="T100KEY-V2">8</entry></properties></exc:exception>',
        ],
      ],
    },
    'refusal-text-selection-too-long-s4-2025--01-update.json': {
      thrown: 'the input',
      logged: [
        [
          'debug',
          '[DEBUG] Creating enhancement - URL: /sap/bc/adt/enhancements/enhoxhh',
        ],
        ['debug', '[DEBUG] Creating enhancement - Method: POST'],
        ['debug', '[DEBUG] Creating enhancement - Headers: {}'],
        [
          'debug',
          '[DEBUG] Creating enhancement - Body (first 500 chars): <?xml version="1.0" encoding="UTF-8"?>\n<enho:enhancement xmlns:enho="http://www.sap.com/adt/enhancements/enho" xmlns:adtcore="http://www.sap.com/adt/core" xmlns:enhcore="http://www.sap.com/abapsource/enhancementscore"\n adtcore:description="ZE"\n adtcore:name="ZE"\n adtcore:type="ENHO/XHH">\n <adtcore:packageRef adtcore:name="P"/>\n <enho:contentCommon enho:toolType="HOOK_IMPL" enho:adjustmentStatus="" enho:upgradeFlag="false"/><enho:contentSpecific><enho:hookTechnology enho:nextId="2"><enho:enhanced',
        ],
        ['error', '[ERROR] Create enhancement failed - Status: 406'],
        ['error', '[ERROR] Create enhancement failed - StatusText: Refused'],
        [
          'error',
          '[ERROR] Create enhancement failed - Response headers: {\n  "content-type": "application/xml"\n}',
        ],
        [
          'error',
          '[ERROR] Create enhancement failed - Response data (first 1000 chars):',
          '<?xml version="1.0" encoding="utf-8"?><exc:exception xmlns:exc="http://www.sap.com/abapxml/types/communicationframework"><namespace id="com.sap.adt"/><type id="ExceptionResourceNotAcceptable"/><message lang="EN">Length of text symbol P_FLAG exceeds 30 characters</message><localizedMessage lang="EN">Length of text symbol P_FLAG exceeds 30 characters</localizedMessage><properties><entry key="T100KEY-ID">SEDX_ADT</entry><entry key="T100KEY-NO">110</entry><entry key="T100KEY-V1">P_FLAG</entry><entry key="T100KEY-V2">30</entry></properties></exc:exception>',
        ],
      ],
    },
    'refusal-text-symbol-key-four-chars-s4-2025--01-update.json': {
      thrown: 'the input',
      logged: [
        [
          'debug',
          '[DEBUG] Creating enhancement - URL: /sap/bc/adt/enhancements/enhoxhh',
        ],
        ['debug', '[DEBUG] Creating enhancement - Method: POST'],
        ['debug', '[DEBUG] Creating enhancement - Headers: {}'],
        [
          'debug',
          '[DEBUG] Creating enhancement - Body (first 500 chars): <?xml version="1.0" encoding="UTF-8"?>\n<enho:enhancement xmlns:enho="http://www.sap.com/adt/enhancements/enho" xmlns:adtcore="http://www.sap.com/adt/core" xmlns:enhcore="http://www.sap.com/abapsource/enhancementscore"\n adtcore:description="ZE"\n adtcore:name="ZE"\n adtcore:type="ENHO/XHH">\n <adtcore:packageRef adtcore:name="P"/>\n <enho:contentCommon enho:toolType="HOOK_IMPL" enho:adjustmentStatus="" enho:upgradeFlag="false"/><enho:contentSpecific><enho:hookTechnology enho:nextId="2"><enho:enhanced',
        ],
        ['error', '[ERROR] Create enhancement failed - Status: 406'],
        ['error', '[ERROR] Create enhancement failed - StatusText: Refused'],
        [
          'error',
          '[ERROR] Create enhancement failed - Response headers: {\n  "content-type": "application/xml"\n}',
        ],
        [
          'error',
          '[ERROR] Create enhancement failed - Response data (first 1000 chars):',
          '<?xml version="1.0" encoding="utf-8"?><exc:exception xmlns:exc="http://www.sap.com/abapxml/types/communicationframework"><namespace id="com.sap.adt"/><type id="ExceptionResourceNotAcceptable"/><message lang="EN">Cannot parse the source code, due to invalid syntax</message><localizedMessage lang="EN">Cannot parse the source code, due to invalid syntax</localizedMessage><properties><entry key="T100KEY-ID">SEDX_ADT</entry><entry key="T100KEY-NO">106</entry></properties></exc:exception>',
        ],
      ],
    },
    'refusal-unittest-run-failing--01-abapunit-runs.json': {
      thrown: 'the input',
      logged: [
        [
          'debug',
          '[DEBUG] Creating enhancement - URL: /sap/bc/adt/enhancements/enhoxhh',
        ],
        ['debug', '[DEBUG] Creating enhancement - Method: POST'],
        ['debug', '[DEBUG] Creating enhancement - Headers: {}'],
        [
          'debug',
          '[DEBUG] Creating enhancement - Body (first 500 chars): <?xml version="1.0" encoding="UTF-8"?>\n<enho:enhancement xmlns:enho="http://www.sap.com/adt/enhancements/enho" xmlns:adtcore="http://www.sap.com/adt/core" xmlns:enhcore="http://www.sap.com/abapsource/enhancementscore"\n adtcore:description="ZE"\n adtcore:name="ZE"\n adtcore:type="ENHO/XHH">\n <adtcore:packageRef adtcore:name="P"/>\n <enho:contentCommon enho:toolType="HOOK_IMPL" enho:adjustmentStatus="" enho:upgradeFlag="false"/><enho:contentSpecific><enho:hookTechnology enho:nextId="2"><enho:enhanced',
        ],
        ['error', '[ERROR] Create enhancement failed - Status: 201'],
        ['error', '[ERROR] Create enhancement failed - StatusText: Refused'],
        [
          'error',
          '[ERROR] Create enhancement failed - Response headers: {\n  "content-length": "0",\n  "sap-authenticated": "true",\n  "sap-adt-saplb": "REDACTED",\n  "location": "/sap/bc/adt/abapunit/runs/FA53C505DD7B1FD1ABB859F1193D5D44",\n  "sap-cache-control": "+0",\n  "sap-isc-uagent": "0",\n  "x-sap-adt-profiling": "server-time=320388",\n  "sap-server": "true",\n  "sap-perf-fesrec": "322192.000000",\n  "connection": "close"\n}',
        ],
        [
          'error',
          '[ERROR] Create enhancement failed - Response data (first 1000 chars):',
          '',
        ],
      ],
    },
    'refusal-unittest-run-failing--02-runs-fa53c505dd7b1fd1abb859f1193d5d44.json':
      {
        thrown: 'the input',
        logged: [
          [
            'debug',
            '[DEBUG] Creating enhancement - URL: /sap/bc/adt/enhancements/enhoxhh',
          ],
          ['debug', '[DEBUG] Creating enhancement - Method: POST'],
          ['debug', '[DEBUG] Creating enhancement - Headers: {}'],
          [
            'debug',
            '[DEBUG] Creating enhancement - Body (first 500 chars): <?xml version="1.0" encoding="UTF-8"?>\n<enho:enhancement xmlns:enho="http://www.sap.com/adt/enhancements/enho" xmlns:adtcore="http://www.sap.com/adt/core" xmlns:enhcore="http://www.sap.com/abapsource/enhancementscore"\n adtcore:description="ZE"\n adtcore:name="ZE"\n adtcore:type="ENHO/XHH">\n <adtcore:packageRef adtcore:name="P"/>\n <enho:contentCommon enho:toolType="HOOK_IMPL" enho:adjustmentStatus="" enho:upgradeFlag="false"/><enho:contentSpecific><enho:hookTechnology enho:nextId="2"><enho:enhanced',
          ],
          ['error', '[ERROR] Create enhancement failed - Status: 200'],
          ['error', '[ERROR] Create enhancement failed - StatusText: Refused'],
          [
            'error',
            '[ERROR] Create enhancement failed - Response headers: {\n  "content-type": "application/vnd.sap.adt.api.abapunit.run-status.v1+xml; charset=utf-8",\n  "content-length": "883",\n  "sap-authenticated": "true",\n  "sap-adt-saplb": "REDACTED",\n  "sap-cache-control": "+0",\n  "sap-isc-uagent": "0",\n  "x-sap-adt-profiling": "server-time=4058",\n  "sap-server": "true",\n  "sap-perf-fesrec": "5864.000000",\n  "connection": "close"\n}',
          ],
          [
            'error',
            '[ERROR] Create enhancement failed - Response data (first 1000 chars):',
            '<?xml version="1.0" encoding="utf-8"?>\n<aunit:run title="LTC_PROBE" context="MCP ABAP ADT Client" xmlns:aunit="http://www.sap.com/adt/api/aunit">\n  <aunit:progress status="FINISHED" percentage="100"/>\n  <aunit:executedBy user="SAPUSER01"/>\n  <aunit:time started="2026-09-11T09:26:05Z" ended="2026-09-11T09:26:06Z"/>\n  <atom:link href="/sap/bc/adt/abapunit/results/FA53C505DD7B1FD1ABB859F1193D5D44" rel="http://www.sap.com/adt/relations/api/abapunit/run-result" type="application/vnd.sap.adt.api.junit.run-result.v1+xml" title="Run Result (JUnit Format)" xmlns:atom="http://www.w3.org/2005/Atom"/>\n  <atom:link href="/sap/bc/adt/abapunit/results/FA53C505DD7B1FD1ABB859F1193D5D44" rel="http://www.sap.com/adt/relations/api/abapunit/run-result" type="application/vnd.sap.adt.api.abapunit.run-result.v1+xml" title="Run Result (ABAP Unit Format)" xmlns:atom="http://www.w3.org/2005/Atom"/>\n</aunit:run>\n',
          ],
        ],
      },
    'refusal-unittest-run-failing--03-results-fa53c505dd7b1fd1abb859f1193d5d44.json':
      {
        thrown: 'the input',
        logged: [
          [
            'debug',
            '[DEBUG] Creating enhancement - URL: /sap/bc/adt/enhancements/enhoxhh',
          ],
          ['debug', '[DEBUG] Creating enhancement - Method: POST'],
          ['debug', '[DEBUG] Creating enhancement - Headers: {}'],
          [
            'debug',
            '[DEBUG] Creating enhancement - Body (first 500 chars): <?xml version="1.0" encoding="UTF-8"?>\n<enho:enhancement xmlns:enho="http://www.sap.com/adt/enhancements/enho" xmlns:adtcore="http://www.sap.com/adt/core" xmlns:enhcore="http://www.sap.com/abapsource/enhancementscore"\n adtcore:description="ZE"\n adtcore:name="ZE"\n adtcore:type="ENHO/XHH">\n <adtcore:packageRef adtcore:name="P"/>\n <enho:contentCommon enho:toolType="HOOK_IMPL" enho:adjustmentStatus="" enho:upgradeFlag="false"/><enho:contentSpecific><enho:hookTechnology enho:nextId="2"><enho:enhanced',
          ],
          ['error', '[ERROR] Create enhancement failed - Status: 200'],
          ['error', '[ERROR] Create enhancement failed - StatusText: Refused'],
          [
            'error',
            '[ERROR] Create enhancement failed - Response headers: {\n  "content-type": "application/vnd.sap.adt.api.abapunit.run-result.v1+xml; charset=utf-8",\n  "content-length": "527",\n  "sap-authenticated": "true",\n  "sap-adt-saplb": "REDACTED",\n  "sap-cache-control": "+0",\n  "sap-isc-uagent": "0",\n  "x-sap-adt-profiling": "server-time=76474",\n  "sap-server": "true",\n  "sap-perf-fesrec": "79423.000000",\n  "connection": "close"\n}',
          ],
          [
            'error',
            '[ERROR] Create enhancement failed - Response data (first 1000 chars):',
            '<?xml version="1.0" encoding="utf-8"?>\n<aunit:runResult xmlns:aunit="http://www.sap.com/adt/aunit">\n  <program adtcore:uri="/sap/bc/adt/oo/classes/zmcp_bld_ut01" adtcore:type="CLAS/OC" adtcore:name="ZMCP_BLD_UT01" uriType="semantic" xmlns:adtcore="http://www.sap.com/adt/core">\n    <testClasses>\n      <testClass adtcore:uri="/sap/bc/adt/oo/classes/zmcp_bld_ut01#testclass=LTC_PROBE" adtcore:type="CLAS/OP" adtcore:name="LTC_PROBE" uriType="semantic" durationCategory="short" riskLevel="harmless">\n        <testMethods>\n          <testMethod adtcore:uri="/sap/bc/adt/oo/classes/zmcp_bld_ut01#testclass=LTC_PROBE;testmethod=TEST_METHOD" adtcore:type="CLAS/OLI" adtcore:name="TEST_METHOD" executionTime="0.13" uriType="semantic" unit="s">\n            <alerts>\n              <alert kind="failedAssertion" severity="critical">\n                <title>Critical Assertion Error: \'deliberate failure for the corpus\'</title>\n                <details>\n                  <detail text="True expected"/>\n         ',
          ],
        ],
      },
    'refusal-validation-name-taken-class--01-validation-objectname.json': {
      thrown: 'the input',
      logged: [
        [
          'debug',
          '[DEBUG] Creating enhancement - URL: /sap/bc/adt/enhancements/enhoxhh',
        ],
        ['debug', '[DEBUG] Creating enhancement - Method: POST'],
        ['debug', '[DEBUG] Creating enhancement - Headers: {}'],
        [
          'debug',
          '[DEBUG] Creating enhancement - Body (first 500 chars): <?xml version="1.0" encoding="UTF-8"?>\n<enho:enhancement xmlns:enho="http://www.sap.com/adt/enhancements/enho" xmlns:adtcore="http://www.sap.com/adt/core" xmlns:enhcore="http://www.sap.com/abapsource/enhancementscore"\n adtcore:description="ZE"\n adtcore:name="ZE"\n adtcore:type="ENHO/XHH">\n <adtcore:packageRef adtcore:name="P"/>\n <enho:contentCommon enho:toolType="HOOK_IMPL" enho:adjustmentStatus="" enho:upgradeFlag="false"/><enho:contentSpecific><enho:hookTechnology enho:nextId="2"><enho:enhanced',
        ],
        ['error', '[ERROR] Create enhancement failed - Status: 400'],
        ['error', '[ERROR] Create enhancement failed - StatusText: Refused'],
        [
          'error',
          '[ERROR] Create enhancement failed - Response headers: {\n  "content-type": "application/xml",\n  "content-length": "552",\n  "sap-authenticated": "true",\n  "sap-adt-saplb": "REDACTED",\n  "sap-cache-control": "+0",\n  "sap-isc-uagent": "0",\n  "x-sap-adt-profiling": "server-time=24175",\n  "sap-server": "true",\n  "sap-perf-fesrec": "31146.000000",\n  "connection": "close"\n}',
        ],
        [
          'error',
          '[ERROR] Create enhancement failed - Response data (first 1000 chars):',
          '<?xml version="1.0" encoding="utf-8"?>\n<exc:exception xmlns:exc="http://www.sap.com/abapxml/types/communicationframework">\n  <namespace id="com.sap.adt"/>\n  <type id="InvalidClifName"/>\n  <message lang="EN">Class ZBP_MCP_SHR_I_ROOT already exists</message>\n  <localizedMessage lang="EN">Class ZBP_MCP_SHR_I_ROOT already exists</localizedMessage>\n  <properties>\n    <entry key="LONGTEXT"/>\n    <entry key="T100KEY-ID">OO</entry>\n    <entry key="T100KEY-NO">002</entry>\n    <entry key="T100KEY-V1">Class</entry>\n    <entry key="T100KEY-V2">ZBP_MCP_SHR_I_ROOT</entry>\n  </properties>\n</exc:exception>\n',
        ],
      ],
    },
    'refusal-validation-name-taken-ddl--01-ddl-validation.json': {
      thrown: 'the input',
      logged: [
        [
          'debug',
          '[DEBUG] Creating enhancement - URL: /sap/bc/adt/enhancements/enhoxhh',
        ],
        ['debug', '[DEBUG] Creating enhancement - Method: POST'],
        ['debug', '[DEBUG] Creating enhancement - Headers: {}'],
        [
          'debug',
          '[DEBUG] Creating enhancement - Body (first 500 chars): <?xml version="1.0" encoding="UTF-8"?>\n<enho:enhancement xmlns:enho="http://www.sap.com/adt/enhancements/enho" xmlns:adtcore="http://www.sap.com/adt/core" xmlns:enhcore="http://www.sap.com/abapsource/enhancementscore"\n adtcore:description="ZE"\n adtcore:name="ZE"\n adtcore:type="ENHO/XHH">\n <adtcore:packageRef adtcore:name="P"/>\n <enho:contentCommon enho:toolType="HOOK_IMPL" enho:adjustmentStatus="" enho:upgradeFlag="false"/><enho:contentSpecific><enho:hookTechnology enho:nextId="2"><enho:enhanced',
        ],
        ['error', '[ERROR] Create enhancement failed - Status: 200'],
        ['error', '[ERROR] Create enhancement failed - StatusText: Refused'],
        [
          'error',
          '[ERROR] Create enhancement failed - Response headers: {\n  "content-type": "application/vnd.sap.as+xml; charset=utf-8; dataname=com.sap.adt.StatusMessage",\n  "content-length": "259",\n  "sap-authenticated": "true",\n  "sap-adt-saplb": "REDACTED",\n  "sap-cache-control": "+0",\n  "sap-isc-uagent": "0",\n  "x-sap-adt-profiling": "server-time=26801",\n  "sap-server": "true",\n  "sap-perf-fesrec": "33044.000000",\n  "connection": "close"\n}',
        ],
        [
          'error',
          '[ERROR] Create enhancement failed - Response data (first 1000 chars):',
          '<?xml version="1.0" encoding="utf-8"?>\n<asx:abap version="1.0" xmlns:asx="http://www.sap.com/abapxml">\n  <asx:values>\n    <DATA>\n      <SEVERITY>ERROR</SEVERITY>\n      <SHORT_TEXT>Data definition ZMCP_SHR_I_ROOT already exists</SHORT_TEXT>\n      <LONG_TEXT/>\n    </DATA>\n  </asx:values>\n</asx:abap>\n',
        ],
      ],
    },
    'refusal-validation-name-taken-domain--01-domains-validation.json': {
      thrown: 'the input',
      logged: [
        [
          'debug',
          '[DEBUG] Creating enhancement - URL: /sap/bc/adt/enhancements/enhoxhh',
        ],
        ['debug', '[DEBUG] Creating enhancement - Method: POST'],
        ['debug', '[DEBUG] Creating enhancement - Headers: {}'],
        [
          'debug',
          '[DEBUG] Creating enhancement - Body (first 500 chars): <?xml version="1.0" encoding="UTF-8"?>\n<enho:enhancement xmlns:enho="http://www.sap.com/adt/enhancements/enho" xmlns:adtcore="http://www.sap.com/adt/core" xmlns:enhcore="http://www.sap.com/abapsource/enhancementscore"\n adtcore:description="ZE"\n adtcore:name="ZE"\n adtcore:type="ENHO/XHH">\n <adtcore:packageRef adtcore:name="P"/>\n <enho:contentCommon enho:toolType="HOOK_IMPL" enho:adjustmentStatus="" enho:upgradeFlag="false"/><enho:contentSpecific><enho:hookTechnology enho:nextId="2"><enho:enhanced',
        ],
        ['error', '[ERROR] Create enhancement failed - Status: 400'],
        ['error', '[ERROR] Create enhancement failed - StatusText: Refused'],
        [
          'error',
          '[ERROR] Create enhancement failed - Response headers: {\n  "content-type": "application/xml",\n  "content-length": "549",\n  "sap-authenticated": "true",\n  "sap-adt-saplb": "REDACTED",\n  "sap-cache-control": "+0",\n  "sap-isc-uagent": "0",\n  "x-sap-adt-profiling": "server-time=65694",\n  "sap-server": "true",\n  "sap-perf-fesrec": "72575.000000",\n  "connection": "close"\n}',
        ],
        [
          'error',
          '[ERROR] Create enhancement failed - Response data (first 1000 chars):',
          '<?xml version="1.0" encoding="utf-8"?>\n<exc:exception xmlns:exc="http://www.sap.com/abapxml/types/communicationframework">\n  <namespace id="com.sap.adt"/>\n  <type id="InvalidObjName"/>\n  <message lang="EN">Domain with the name MANDT already exists</message>\n  <localizedMessage lang="EN">Domain with the name MANDT already exists</localizedMessage>\n  <properties>\n    <entry key="LONGTEXT"/>\n    <entry key="T100KEY-ID">SWB_TOOL</entry>\n    <entry key="T100KEY-NO">016</entry>\n    <entry key="T100KEY-V1">Domain</entry>\n    <entry key="T100KEY-V2">MANDT</entry>\n  </properties>\n</exc:exception>\n',
        ],
      ],
    },
    'refusal-validation-name-taken-functiongroup--01-functions-validation.json':
      {
        thrown: 'the input',
        logged: [
          [
            'debug',
            '[DEBUG] Creating enhancement - URL: /sap/bc/adt/enhancements/enhoxhh',
          ],
          ['debug', '[DEBUG] Creating enhancement - Method: POST'],
          ['debug', '[DEBUG] Creating enhancement - Headers: {}'],
          [
            'debug',
            '[DEBUG] Creating enhancement - Body (first 500 chars): <?xml version="1.0" encoding="UTF-8"?>\n<enho:enhancement xmlns:enho="http://www.sap.com/adt/enhancements/enho" xmlns:adtcore="http://www.sap.com/adt/core" xmlns:enhcore="http://www.sap.com/abapsource/enhancementscore"\n adtcore:description="ZE"\n adtcore:name="ZE"\n adtcore:type="ENHO/XHH">\n <adtcore:packageRef adtcore:name="P"/>\n <enho:contentCommon enho:toolType="HOOK_IMPL" enho:adjustmentStatus="" enho:upgradeFlag="false"/><enho:contentSpecific><enho:hookTechnology enho:nextId="2"><enho:enhanced',
          ],
          ['error', '[ERROR] Create enhancement failed - Status: 200'],
          ['error', '[ERROR] Create enhancement failed - StatusText: Refused'],
          [
            'error',
            '[ERROR] Create enhancement failed - Response headers: {\n  "content-type": "application/vnd.sap.as+xml; charset=utf-8; dataname=com.sap.adt.StatusMessage",\n  "content-length": "256",\n  "sap-authenticated": "true",\n  "sap-adt-saplb": "REDACTED",\n  "sap-cache-control": "+0",\n  "sap-isc-uagent": "0",\n  "x-sap-adt-profiling": "server-time=52453",\n  "sap-server": "true",\n  "sap-perf-fesrec": "58754.000000",\n  "connection": "close"\n}',
          ],
          [
            'error',
            '[ERROR] Create enhancement failed - Response data (first 1000 chars):',
            '<?xml version="1.0" encoding="utf-8"?>\n<asx:abap version="1.0" xmlns:asx="http://www.sap.com/abapxml">\n  <asx:values>\n    <DATA>\n      <SEVERITY>ERROR</SEVERITY>\n      <SHORT_TEXT>Function group ZMCP_SHR_FGRP already exists</SHORT_TEXT>\n      <LONG_TEXT/>\n    </DATA>\n  </asx:values>\n</asx:abap>\n',
          ],
        ],
      },
    'refusal-validation-name-taken-table--01-tables-validation.json': {
      thrown: 'the input',
      logged: [
        [
          'debug',
          '[DEBUG] Creating enhancement - URL: /sap/bc/adt/enhancements/enhoxhh',
        ],
        ['debug', '[DEBUG] Creating enhancement - Method: POST'],
        ['debug', '[DEBUG] Creating enhancement - Headers: {}'],
        [
          'debug',
          '[DEBUG] Creating enhancement - Body (first 500 chars): <?xml version="1.0" encoding="UTF-8"?>\n<enho:enhancement xmlns:enho="http://www.sap.com/adt/enhancements/enho" xmlns:adtcore="http://www.sap.com/adt/core" xmlns:enhcore="http://www.sap.com/abapsource/enhancementscore"\n adtcore:description="ZE"\n adtcore:name="ZE"\n adtcore:type="ENHO/XHH">\n <adtcore:packageRef adtcore:name="P"/>\n <enho:contentCommon enho:toolType="HOOK_IMPL" enho:adjustmentStatus="" enho:upgradeFlag="false"/><enho:contentSpecific><enho:hookTechnology enho:nextId="2"><enho:enhanced',
        ],
        ['error', '[ERROR] Create enhancement failed - Status: 400'],
        ['error', '[ERROR] Create enhancement failed - StatusText: Refused'],
        [
          'error',
          '[ERROR] Create enhancement failed - Response headers: {\n  "content-type": "application/xml",\n  "content-length": "600",\n  "sap-authenticated": "true",\n  "sap-adt-saplb": "REDACTED",\n  "sap-cache-control": "+0",\n  "sap-isc-uagent": "0",\n  "x-sap-adt-profiling": "server-time=44799",\n  "sap-server": "true",\n  "sap-perf-fesrec": "51188.000000",\n  "connection": "close"\n}',
        ],
        [
          'error',
          '[ERROR] Create enhancement failed - Response data (first 1000 chars):',
          '<?xml version="1.0" encoding="utf-8"?>\n<exc:exception xmlns:exc="http://www.sap.com/abapxml/types/communicationframework">\n  <namespace id="com.sap.adt"/>\n  <type id="InvalidObjName"/>\n  <message lang="EN">Database Table with the name ZMCP_SHR_RTABL already exists</message>\n  <localizedMessage lang="EN">Database Table with the name ZMCP_SHR_RTABL already exists</localizedMessage>\n  <properties>\n    <entry key="LONGTEXT"/>\n    <entry key="T100KEY-ID">SWB_TOOL</entry>\n    <entry key="T100KEY-NO">016</entry>\n    <entry key="T100KEY-V1">Database Table</entry>\n    <entry key="T100KEY-V2">ZMCP_SHR_RTABL</entry>\n  </properties>\n</exc:exception>\n',
        ],
      ],
    },
    'refusal-write-not-locked--01-update-source.json': {
      thrown: 'the input',
      logged: [
        [
          'debug',
          '[DEBUG] Creating enhancement - URL: /sap/bc/adt/enhancements/enhoxhh',
        ],
        ['debug', '[DEBUG] Creating enhancement - Method: POST'],
        ['debug', '[DEBUG] Creating enhancement - Headers: {}'],
        [
          'debug',
          '[DEBUG] Creating enhancement - Body (first 500 chars): <?xml version="1.0" encoding="UTF-8"?>\n<enho:enhancement xmlns:enho="http://www.sap.com/adt/enhancements/enho" xmlns:adtcore="http://www.sap.com/adt/core" xmlns:enhcore="http://www.sap.com/abapsource/enhancementscore"\n adtcore:description="ZE"\n adtcore:name="ZE"\n adtcore:type="ENHO/XHH">\n <adtcore:packageRef adtcore:name="P"/>\n <enho:contentCommon enho:toolType="HOOK_IMPL" enho:adjustmentStatus="" enho:upgradeFlag="false"/><enho:contentSpecific><enho:hookTechnology enho:nextId="2"><enho:enhanced',
        ],
        ['error', '[ERROR] Create enhancement failed - Status: 423'],
        ['error', '[ERROR] Create enhancement failed - StatusText: Refused'],
        [
          'error',
          '[ERROR] Create enhancement failed - Response headers: {\n  "content-type": "application/xml",\n  "content-length": "707",\n  "sap-authenticated": "true",\n  "sap-adt-saplb": "REDACTED",\n  "sap-cache-control": "+0",\n  "sap-isc-uagent": "0",\n  "x-sap-adt-profiling": "server-time=16029",\n  "sap-server": "true",\n  "sap-perf-fesrec": "17751.000000",\n  "connection": "close"\n}',
        ],
        [
          'error',
          '[ERROR] Create enhancement failed - Response data (first 1000 chars):',
          '<?xml version="1.0" encoding="utf-8"?>\n<exc:exception xmlns:exc="http://www.sap.com/abapxml/types/communicationframework">\n  <namespace id="com.sap.adt"/>\n  <type id="ExceptionResourceInvalidLockHandle"/>\n  <message lang="EN">Resource CLASS ZMCP_BLD_ANSCH01 is not locked (invalid lock handle: ZZ_INVALID_LOCK_HANDLE_0001)</message>\n  <localizedMessage lang="EN">Resource CLASS ZMCP_BLD_ANSCH01 is not locked (invalid lock handle: ZZ_INVALID_LOCK_HANDLE_0001)</localizedMessage>\n  <properties>\n    <entry key="T100KEY-ID">SADT_RESOURCE</entry>\n    <entry key="T100KEY-NO">026</entry>\n    <entry key="T100KEY-V1">CLASS</entry>\n    <entry key="T100KEY-V2">ZMCP_BLD_ANSCH01</entry>\n    <entry key="T100KEY-V3">ZZ_INVALID_LOCK_HANDLE_0001</entry>\n    <entry key="LONGTEXT">&lt;HTML&gt;&lt;HEAD&gt;&lt;TITLE&gt;Conversion of SAPscript Text EU510 to HTML&lt;/TITLE&gt;&lt;META http-equiv="Content-Type" content="text/html; charset=utf-8"&gt;&lt;/HEAD&gt;&lt;BODY&gt;&lt;P&gt;&lt;STRONG&gt;User SAPUSER01 is',
        ],
      ],
    },
    'an Error with a response': {
      thrown: 'the input',
      logged: [
        [
          'debug',
          '[DEBUG] Creating enhancement - URL: /sap/bc/adt/enhancements/enhoxhh',
        ],
        ['debug', '[DEBUG] Creating enhancement - Method: POST'],
        ['debug', '[DEBUG] Creating enhancement - Headers: {}'],
        [
          'debug',
          '[DEBUG] Creating enhancement - Body (first 500 chars): <?xml version="1.0" encoding="UTF-8"?>\n<enho:enhancement xmlns:enho="http://www.sap.com/adt/enhancements/enho" xmlns:adtcore="http://www.sap.com/adt/core" xmlns:enhcore="http://www.sap.com/abapsource/enhancementscore"\n adtcore:description="ZE"\n adtcore:name="ZE"\n adtcore:type="ENHO/XHH">\n <adtcore:packageRef adtcore:name="P"/>\n <enho:contentCommon enho:toolType="HOOK_IMPL" enho:adjustmentStatus="" enho:upgradeFlag="false"/><enho:contentSpecific><enho:hookTechnology enho:nextId="2"><enho:enhanced',
        ],
        ['error', '[ERROR] Create enhancement failed - Status: 415'],
        [
          'error',
          '[ERROR] Create enhancement failed - StatusText: Unsupported Media Type',
        ],
        [
          'error',
          '[ERROR] Create enhancement failed - Response headers: {\n  "content-type": "text/plain"\n}',
        ],
        [
          'error',
          '[ERROR] Create enhancement failed - Response data (first 1000 chars):',
          'Supported Media Types: application/xml, text/plain',
        ],
      ],
    },
    'an inherited response': {
      thrown: 'the input',
      logged: [
        [
          'debug',
          '[DEBUG] Creating enhancement - URL: /sap/bc/adt/enhancements/enhoxhh',
        ],
        ['debug', '[DEBUG] Creating enhancement - Method: POST'],
        ['debug', '[DEBUG] Creating enhancement - Headers: {}'],
        [
          'debug',
          '[DEBUG] Creating enhancement - Body (first 500 chars): <?xml version="1.0" encoding="UTF-8"?>\n<enho:enhancement xmlns:enho="http://www.sap.com/adt/enhancements/enho" xmlns:adtcore="http://www.sap.com/adt/core" xmlns:enhcore="http://www.sap.com/abapsource/enhancementscore"\n adtcore:description="ZE"\n adtcore:name="ZE"\n adtcore:type="ENHO/XHH">\n <adtcore:packageRef adtcore:name="P"/>\n <enho:contentCommon enho:toolType="HOOK_IMPL" enho:adjustmentStatus="" enho:upgradeFlag="false"/><enho:contentSpecific><enho:hookTechnology enho:nextId="2"><enho:enhanced',
        ],
        ['error', '[ERROR] Create enhancement failed - Status: 415'],
        [
          'error',
          '[ERROR] Create enhancement failed - StatusText: Unsupported Media Type',
        ],
        [
          'error',
          '[ERROR] Create enhancement failed - Response headers: {\n  "content-type": "text/plain"\n}',
        ],
        [
          'error',
          '[ERROR] Create enhancement failed - Response data (first 1000 chars):',
          'Supported Media Types: application/xml, text/plain',
        ],
      ],
    },
    'a getter response': {
      thrown: 'the input',
      logged: [
        [
          'debug',
          '[DEBUG] Creating enhancement - URL: /sap/bc/adt/enhancements/enhoxhh',
        ],
        ['debug', '[DEBUG] Creating enhancement - Method: POST'],
        ['debug', '[DEBUG] Creating enhancement - Headers: {}'],
        [
          'debug',
          '[DEBUG] Creating enhancement - Body (first 500 chars): <?xml version="1.0" encoding="UTF-8"?>\n<enho:enhancement xmlns:enho="http://www.sap.com/adt/enhancements/enho" xmlns:adtcore="http://www.sap.com/adt/core" xmlns:enhcore="http://www.sap.com/abapsource/enhancementscore"\n adtcore:description="ZE"\n adtcore:name="ZE"\n adtcore:type="ENHO/XHH">\n <adtcore:packageRef adtcore:name="P"/>\n <enho:contentCommon enho:toolType="HOOK_IMPL" enho:adjustmentStatus="" enho:upgradeFlag="false"/><enho:contentSpecific><enho:hookTechnology enho:nextId="2"><enho:enhanced',
        ],
        ['error', '[ERROR] Create enhancement failed - Status: 403'],
        [
          'error',
          '[ERROR] Create enhancement failed - StatusText: Unsupported Media Type',
        ],
        [
          'error',
          '[ERROR] Create enhancement failed - Response headers: {\n  "content-type": "text/plain"\n}',
        ],
        [
          'error',
          '[ERROR] Create enhancement failed - Response data (first 1000 chars):',
          'Supported Media Types: application/xml, text/plain',
        ],
      ],
    },
    'a status of its own': {
      thrown: 'the input',
      logged: [
        [
          'debug',
          '[DEBUG] Creating enhancement - URL: /sap/bc/adt/enhancements/enhoxhh',
        ],
        ['debug', '[DEBUG] Creating enhancement - Method: POST'],
        ['debug', '[DEBUG] Creating enhancement - Headers: {}'],
        [
          'debug',
          '[DEBUG] Creating enhancement - Body (first 500 chars): <?xml version="1.0" encoding="UTF-8"?>\n<enho:enhancement xmlns:enho="http://www.sap.com/adt/enhancements/enho" xmlns:adtcore="http://www.sap.com/adt/core" xmlns:enhcore="http://www.sap.com/abapsource/enhancementscore"\n adtcore:description="ZE"\n adtcore:name="ZE"\n adtcore:type="ENHO/XHH">\n <adtcore:packageRef adtcore:name="P"/>\n <enho:contentCommon enho:toolType="HOOK_IMPL" enho:adjustmentStatus="" enho:upgradeFlag="false"/><enho:contentSpecific><enho:hookTechnology enho:nextId="2"><enho:enhanced',
        ],
      ],
    },
    'a string': {
      thrown: 'the input',
      logged: [
        [
          'debug',
          '[DEBUG] Creating enhancement - URL: /sap/bc/adt/enhancements/enhoxhh',
        ],
        ['debug', '[DEBUG] Creating enhancement - Method: POST'],
        ['debug', '[DEBUG] Creating enhancement - Headers: {}'],
        [
          'debug',
          '[DEBUG] Creating enhancement - Body (first 500 chars): <?xml version="1.0" encoding="UTF-8"?>\n<enho:enhancement xmlns:enho="http://www.sap.com/adt/enhancements/enho" xmlns:adtcore="http://www.sap.com/adt/core" xmlns:enhcore="http://www.sap.com/abapsource/enhancementscore"\n adtcore:description="ZE"\n adtcore:name="ZE"\n adtcore:type="ENHO/XHH">\n <adtcore:packageRef adtcore:name="P"/>\n <enho:contentCommon enho:toolType="HOOK_IMPL" enho:adjustmentStatus="" enho:upgradeFlag="false"/><enho:contentSpecific><enho:hookTechnology enho:nextId="2"><enho:enhanced',
        ],
      ],
    },
    'a number': {
      thrown: 'the input',
      logged: [
        [
          'debug',
          '[DEBUG] Creating enhancement - URL: /sap/bc/adt/enhancements/enhoxhh',
        ],
        ['debug', '[DEBUG] Creating enhancement - Method: POST'],
        ['debug', '[DEBUG] Creating enhancement - Headers: {}'],
        [
          'debug',
          '[DEBUG] Creating enhancement - Body (first 500 chars): <?xml version="1.0" encoding="UTF-8"?>\n<enho:enhancement xmlns:enho="http://www.sap.com/adt/enhancements/enho" xmlns:adtcore="http://www.sap.com/adt/core" xmlns:enhcore="http://www.sap.com/abapsource/enhancementscore"\n adtcore:description="ZE"\n adtcore:name="ZE"\n adtcore:type="ENHO/XHH">\n <adtcore:packageRef adtcore:name="P"/>\n <enho:contentCommon enho:toolType="HOOK_IMPL" enho:adjustmentStatus="" enho:upgradeFlag="false"/><enho:contentSpecific><enho:hookTechnology enho:nextId="2"><enho:enhanced',
        ],
      ],
    },
    true: {
      thrown: 'the input',
      logged: [
        [
          'debug',
          '[DEBUG] Creating enhancement - URL: /sap/bc/adt/enhancements/enhoxhh',
        ],
        ['debug', '[DEBUG] Creating enhancement - Method: POST'],
        ['debug', '[DEBUG] Creating enhancement - Headers: {}'],
        [
          'debug',
          '[DEBUG] Creating enhancement - Body (first 500 chars): <?xml version="1.0" encoding="UTF-8"?>\n<enho:enhancement xmlns:enho="http://www.sap.com/adt/enhancements/enho" xmlns:adtcore="http://www.sap.com/adt/core" xmlns:enhcore="http://www.sap.com/abapsource/enhancementscore"\n adtcore:description="ZE"\n adtcore:name="ZE"\n adtcore:type="ENHO/XHH">\n <adtcore:packageRef adtcore:name="P"/>\n <enho:contentCommon enho:toolType="HOOK_IMPL" enho:adjustmentStatus="" enho:upgradeFlag="false"/><enho:contentSpecific><enho:hookTechnology enho:nextId="2"><enho:enhanced',
        ],
      ],
    },
    undefined: {
      thrown: 'the input',
      logged: [
        [
          'debug',
          '[DEBUG] Creating enhancement - URL: /sap/bc/adt/enhancements/enhoxhh',
        ],
        ['debug', '[DEBUG] Creating enhancement - Method: POST'],
        ['debug', '[DEBUG] Creating enhancement - Headers: {}'],
        [
          'debug',
          '[DEBUG] Creating enhancement - Body (first 500 chars): <?xml version="1.0" encoding="UTF-8"?>\n<enho:enhancement xmlns:enho="http://www.sap.com/adt/enhancements/enho" xmlns:adtcore="http://www.sap.com/adt/core" xmlns:enhcore="http://www.sap.com/abapsource/enhancementscore"\n adtcore:description="ZE"\n adtcore:name="ZE"\n adtcore:type="ENHO/XHH">\n <adtcore:packageRef adtcore:name="P"/>\n <enho:contentCommon enho:toolType="HOOK_IMPL" enho:adjustmentStatus="" enho:upgradeFlag="false"/><enho:contentSpecific><enho:hookTechnology enho:nextId="2"><enho:enhanced',
        ],
      ],
    },
    null: {
      thrown: 'the input',
      logged: [
        [
          'debug',
          '[DEBUG] Creating enhancement - URL: /sap/bc/adt/enhancements/enhoxhh',
        ],
        ['debug', '[DEBUG] Creating enhancement - Method: POST'],
        ['debug', '[DEBUG] Creating enhancement - Headers: {}'],
        [
          'debug',
          '[DEBUG] Creating enhancement - Body (first 500 chars): <?xml version="1.0" encoding="UTF-8"?>\n<enho:enhancement xmlns:enho="http://www.sap.com/adt/enhancements/enho" xmlns:adtcore="http://www.sap.com/adt/core" xmlns:enhcore="http://www.sap.com/abapsource/enhancementscore"\n adtcore:description="ZE"\n adtcore:name="ZE"\n adtcore:type="ENHO/XHH">\n <adtcore:packageRef adtcore:name="P"/>\n <enho:contentCommon enho:toolType="HOOK_IMPL" enho:adjustmentStatus="" enho:upgradeFlag="false"/><enho:contentSpecific><enho:hookTechnology enho:nextId="2"><enho:enhanced',
        ],
      ],
    },
  },
  'a thrown value is read as before enhancement update 1': {
    'refusal-activation-fails--01-activation.json': {
      thrown: 'the input',
      logged: [
        [
          'debug',
          '[DEBUG] Updating enhancement - URL: /sap/bc/adt/enhancements/enhoxhh/ze/source/main?lockHandle=L',
        ],
        ['debug', '[DEBUG] Updating enhancement - Method: PUT'],
        ['debug', '[DEBUG] Updating enhancement - Headers: {}'],
        ['debug', '[DEBUG] Updating enhancement - Source code length: 1'],
        ['error', '[ERROR] Update enhancement failed - Status: 200'],
        ['error', '[ERROR] Update enhancement failed - StatusText: Refused'],
        [
          'error',
          '[ERROR] Update enhancement failed - Response headers: {\n  "content-type": "application/xml; charset=utf-8",\n  "content-length": "621",\n  "sap-authenticated": "true",\n  "sap-adt-saplb": "REDACTED",\n  "sap-cache-control": "+0",\n  "sap-isc-uagent": "0",\n  "x-sap-adt-profiling": "server-time=584321",\n  "sap-server": "true",\n  "sap-perf-fesrec": "586035.000000",\n  "connection": "close"\n}',
        ],
        [
          'error',
          '[ERROR] Update enhancement failed - Response data (first 1000 chars):',
          '<?xml version="1.0" encoding="utf-8"?>\n<chkl:messages xmlns:chkl="http://www.sap.com/abapxml/checklist">\n  <chkl:properties checkExecuted="true" activationExecuted="false" generationExecuted="false"/>\n  <msg objDescr="Class ZMCP_BLD_ANSCH01, Method SAY_HELLO" type="E" line="1" href="/sap/bc/adt/oo/classes/zmcp_bld_ansch01/source/main#start=15,24;end=15,50" code="MESSAGE(GTH)" forceSupported="true">\n    <shortText>\n      <txt>Type "STRONG_BUT_NOT_A_REAL_TYPE" is unknown.</txt>\n    </shortText>\n    <atom:link href="art.syntax:GTH" rel="http://www.sap.com/adt/categories/quickfixes" xmlns:atom="http://www.w3.org/2005/Atom"/>\n  </msg>\n</chkl:messages>\n',
        ],
      ],
    },
    'refusal-application-job-catalog-absent-abap-cloud--01-object.json': {
      thrown: 'the input',
      logged: [
        [
          'debug',
          '[DEBUG] Updating enhancement - URL: /sap/bc/adt/enhancements/enhoxhh/ze/source/main?lockHandle=L',
        ],
        ['debug', '[DEBUG] Updating enhancement - Method: PUT'],
        ['debug', '[DEBUG] Updating enhancement - Headers: {}'],
        ['debug', '[DEBUG] Updating enhancement - Source code length: 1'],
        ['error', '[ERROR] Update enhancement failed - Status: 404'],
        ['error', '[ERROR] Update enhancement failed - StatusText: Refused'],
        [
          'error',
          '[ERROR] Update enhancement failed - Response headers: {\n  "content-type": "application/xml"\n}',
        ],
        [
          'error',
          '[ERROR] Update enhancement failed - Response data (first 1000 chars):',
          '<?xml version="1.0" encoding="utf-8"?><exc:exception xmlns:exc="http://www.sap.com/abapxml/types/communicationframework"><namespace id="com.sap.adt"/><type id="ExceptionResourceNotFound"/><message lang="EN">Error while importing object ZZNOOBJ from the database</message><localizedMessage lang="EN">Error while importing object ZZNOOBJ from the database</localizedMessage><properties><entry key="T100KEY-ID">SWB_TOOL</entry><entry key="T100KEY-NO">025</entry><entry key="T100KEY-V1">ZZNOOBJ</entry></properties></exc:exception>',
        ],
      ],
    },
    'refusal-application-job-catalog-absent-abap-cloud--02-source.json': {
      thrown: 'the input',
      logged: [
        [
          'debug',
          '[DEBUG] Updating enhancement - URL: /sap/bc/adt/enhancements/enhoxhh/ze/source/main?lockHandle=L',
        ],
        ['debug', '[DEBUG] Updating enhancement - Method: PUT'],
        ['debug', '[DEBUG] Updating enhancement - Headers: {}'],
        ['debug', '[DEBUG] Updating enhancement - Source code length: 1'],
        ['error', '[ERROR] Update enhancement failed - Status: 404'],
        ['error', '[ERROR] Update enhancement failed - StatusText: Refused'],
        [
          'error',
          '[ERROR] Update enhancement failed - Response headers: {\n  "content-type": "application/xml"\n}',
        ],
        [
          'error',
          '[ERROR] Update enhancement failed - Response data (first 1000 chars):',
          '<?xml version="1.0" encoding="utf-8"?><exc:exception xmlns:exc="http://www.sap.com/abapxml/types/communicationframework"><namespace id="com.sap.adt"/><type id="ExceptionResourceNotFound"/><message lang="EN">Inactive version for SAJC ZZNOOBJ does not exist</message><localizedMessage lang="EN">Inactive version for SAJC ZZNOOBJ does not exist</localizedMessage><properties><entry key="T100KEY-ID">SWB_TOOL</entry><entry key="T100KEY-NO">024</entry><entry key="T100KEY-V1">SAJC</entry><entry key="T100KEY-V2">ZZNOOBJ</entry></properties></exc:exception>',
        ],
      ],
    },
    'refusal-application-job-catalog-absent-s4-2025--01-object.json': {
      thrown: 'the input',
      logged: [
        [
          'debug',
          '[DEBUG] Updating enhancement - URL: /sap/bc/adt/enhancements/enhoxhh/ze/source/main?lockHandle=L',
        ],
        ['debug', '[DEBUG] Updating enhancement - Method: PUT'],
        ['debug', '[DEBUG] Updating enhancement - Headers: {}'],
        ['debug', '[DEBUG] Updating enhancement - Source code length: 1'],
        ['error', '[ERROR] Update enhancement failed - Status: 404'],
        ['error', '[ERROR] Update enhancement failed - StatusText: Refused'],
        [
          'error',
          '[ERROR] Update enhancement failed - Response headers: {\n  "content-type": "application/xml"\n}',
        ],
        [
          'error',
          '[ERROR] Update enhancement failed - Response data (first 1000 chars):',
          '<?xml version="1.0" encoding="utf-8"?><exc:exception xmlns:exc="http://www.sap.com/abapxml/types/communicationframework"><namespace id="com.sap.adt"/><type id="ExceptionResourceNotFound"/><message lang="EN">Error while importing object ZZNOOBJ from the database</message><localizedMessage lang="EN">Error while importing object ZZNOOBJ from the database</localizedMessage><properties><entry key="T100KEY-ID">SWB_TOOL</entry><entry key="T100KEY-NO">025</entry><entry key="T100KEY-V1">ZZNOOBJ</entry></properties></exc:exception>',
        ],
      ],
    },
    'refusal-application-job-catalog-absent-s4-2025--02-source.json': {
      thrown: 'the input',
      logged: [
        [
          'debug',
          '[DEBUG] Updating enhancement - URL: /sap/bc/adt/enhancements/enhoxhh/ze/source/main?lockHandle=L',
        ],
        ['debug', '[DEBUG] Updating enhancement - Method: PUT'],
        ['debug', '[DEBUG] Updating enhancement - Headers: {}'],
        ['debug', '[DEBUG] Updating enhancement - Source code length: 1'],
        ['error', '[ERROR] Update enhancement failed - Status: 404'],
        ['error', '[ERROR] Update enhancement failed - StatusText: Refused'],
        [
          'error',
          '[ERROR] Update enhancement failed - Response headers: {\n  "content-type": "application/xml"\n}',
        ],
        [
          'error',
          '[ERROR] Update enhancement failed - Response data (first 1000 chars):',
          '<?xml version="1.0" encoding="utf-8"?><exc:exception xmlns:exc="http://www.sap.com/abapxml/types/communicationframework"><namespace id="com.sap.adt"/><type id="ExceptionResourceNotFound"/><message lang="EN">Inactive version for SAJC ZZNOOBJ does not exist</message><localizedMessage lang="EN">Inactive version for SAJC ZZNOOBJ does not exist</localizedMessage><properties><entry key="T100KEY-ID">SWB_TOOL</entry><entry key="T100KEY-NO">024</entry><entry key="T100KEY-V1">SAJC</entry><entry key="T100KEY-V2">ZZNOOBJ</entry></properties></exc:exception>',
        ],
      ],
    },
    'refusal-application-job-template-absent-abap-cloud--01-object.json': {
      thrown: 'the input',
      logged: [
        [
          'debug',
          '[DEBUG] Updating enhancement - URL: /sap/bc/adt/enhancements/enhoxhh/ze/source/main?lockHandle=L',
        ],
        ['debug', '[DEBUG] Updating enhancement - Method: PUT'],
        ['debug', '[DEBUG] Updating enhancement - Headers: {}'],
        ['debug', '[DEBUG] Updating enhancement - Source code length: 1'],
        ['error', '[ERROR] Update enhancement failed - Status: 404'],
        ['error', '[ERROR] Update enhancement failed - StatusText: Refused'],
        [
          'error',
          '[ERROR] Update enhancement failed - Response headers: {\n  "content-type": "application/xml"\n}',
        ],
        [
          'error',
          '[ERROR] Update enhancement failed - Response data (first 1000 chars):',
          '<?xml version="1.0" encoding="utf-8"?><exc:exception xmlns:exc="http://www.sap.com/abapxml/types/communicationframework"><namespace id="com.sap.adt"/><type id="ExceptionResourceNotFound"/><message lang="EN">Error while importing object ZZNOOBJ from the database</message><localizedMessage lang="EN">Error while importing object ZZNOOBJ from the database</localizedMessage><properties><entry key="T100KEY-ID">SWB_TOOL</entry><entry key="T100KEY-NO">025</entry><entry key="T100KEY-V1">ZZNOOBJ</entry></properties></exc:exception>',
        ],
      ],
    },
    'refusal-application-job-template-absent-abap-cloud--02-source.json': {
      thrown: 'the input',
      logged: [
        [
          'debug',
          '[DEBUG] Updating enhancement - URL: /sap/bc/adt/enhancements/enhoxhh/ze/source/main?lockHandle=L',
        ],
        ['debug', '[DEBUG] Updating enhancement - Method: PUT'],
        ['debug', '[DEBUG] Updating enhancement - Headers: {}'],
        ['debug', '[DEBUG] Updating enhancement - Source code length: 1'],
        ['error', '[ERROR] Update enhancement failed - Status: 404'],
        ['error', '[ERROR] Update enhancement failed - StatusText: Refused'],
        [
          'error',
          '[ERROR] Update enhancement failed - Response headers: {\n  "content-type": "application/xml"\n}',
        ],
        [
          'error',
          '[ERROR] Update enhancement failed - Response data (first 1000 chars):',
          '<?xml version="1.0" encoding="utf-8"?><exc:exception xmlns:exc="http://www.sap.com/abapxml/types/communicationframework"><namespace id="com.sap.adt"/><type id="ExceptionResourceNotFound"/><message lang="EN">Inactive version for SAJT ZZNOOBJ does not exist</message><localizedMessage lang="EN">Inactive version for SAJT ZZNOOBJ does not exist</localizedMessage><properties><entry key="T100KEY-ID">SWB_TOOL</entry><entry key="T100KEY-NO">024</entry><entry key="T100KEY-V1">SAJT</entry><entry key="T100KEY-V2">ZZNOOBJ</entry></properties></exc:exception>',
        ],
      ],
    },
    'refusal-application-job-template-absent-s4-2025--01-object.json': {
      thrown: 'the input',
      logged: [
        [
          'debug',
          '[DEBUG] Updating enhancement - URL: /sap/bc/adt/enhancements/enhoxhh/ze/source/main?lockHandle=L',
        ],
        ['debug', '[DEBUG] Updating enhancement - Method: PUT'],
        ['debug', '[DEBUG] Updating enhancement - Headers: {}'],
        ['debug', '[DEBUG] Updating enhancement - Source code length: 1'],
        ['error', '[ERROR] Update enhancement failed - Status: 404'],
        ['error', '[ERROR] Update enhancement failed - StatusText: Refused'],
        [
          'error',
          '[ERROR] Update enhancement failed - Response headers: {\n  "content-type": "application/xml"\n}',
        ],
        [
          'error',
          '[ERROR] Update enhancement failed - Response data (first 1000 chars):',
          '<?xml version="1.0" encoding="utf-8"?><exc:exception xmlns:exc="http://www.sap.com/abapxml/types/communicationframework"><namespace id="com.sap.adt"/><type id="ExceptionResourceNotFound"/><message lang="EN">Error while importing object ZZNOOBJ from the database</message><localizedMessage lang="EN">Error while importing object ZZNOOBJ from the database</localizedMessage><properties><entry key="T100KEY-ID">SWB_TOOL</entry><entry key="T100KEY-NO">025</entry><entry key="T100KEY-V1">ZZNOOBJ</entry></properties></exc:exception>',
        ],
      ],
    },
    'refusal-application-job-template-absent-s4-2025--02-source.json': {
      thrown: 'the input',
      logged: [
        [
          'debug',
          '[DEBUG] Updating enhancement - URL: /sap/bc/adt/enhancements/enhoxhh/ze/source/main?lockHandle=L',
        ],
        ['debug', '[DEBUG] Updating enhancement - Method: PUT'],
        ['debug', '[DEBUG] Updating enhancement - Headers: {}'],
        ['debug', '[DEBUG] Updating enhancement - Source code length: 1'],
        ['error', '[ERROR] Update enhancement failed - Status: 404'],
        ['error', '[ERROR] Update enhancement failed - StatusText: Refused'],
        [
          'error',
          '[ERROR] Update enhancement failed - Response headers: {\n  "content-type": "application/xml"\n}',
        ],
        [
          'error',
          '[ERROR] Update enhancement failed - Response data (first 1000 chars):',
          '<?xml version="1.0" encoding="utf-8"?><exc:exception xmlns:exc="http://www.sap.com/abapxml/types/communicationframework"><namespace id="com.sap.adt"/><type id="ExceptionResourceNotFound"/><message lang="EN">Inactive version for SAJT ZZNOOBJ does not exist</message><localizedMessage lang="EN">Inactive version for SAJT ZZNOOBJ does not exist</localizedMessage><properties><entry key="T100KEY-ID">SWB_TOOL</entry><entry key="T100KEY-NO">024</entry><entry key="T100KEY-V1">SAJT</entry><entry key="T100KEY-V2">ZZNOOBJ</entry></properties></exc:exception>',
        ],
      ],
    },
    'refusal-application-log-absent-abap-cloud--01-object.json': {
      thrown: 'the input',
      logged: [
        [
          'debug',
          '[DEBUG] Updating enhancement - URL: /sap/bc/adt/enhancements/enhoxhh/ze/source/main?lockHandle=L',
        ],
        ['debug', '[DEBUG] Updating enhancement - Method: PUT'],
        ['debug', '[DEBUG] Updating enhancement - Headers: {}'],
        ['debug', '[DEBUG] Updating enhancement - Source code length: 1'],
        ['error', '[ERROR] Update enhancement failed - Status: 404'],
        ['error', '[ERROR] Update enhancement failed - StatusText: Refused'],
        [
          'error',
          '[ERROR] Update enhancement failed - Response headers: {\n  "content-type": "application/xml"\n}',
        ],
        [
          'error',
          '[ERROR] Update enhancement failed - Response data (first 1000 chars):',
          '<?xml version="1.0" encoding="utf-8"?><exc:exception xmlns:exc="http://www.sap.com/abapxml/types/communicationframework"><namespace id="com.sap.adt"/><type id="ExceptionResourceNotFound"/><message lang="EN">Object directory entry was not found</message><localizedMessage lang="EN">Object directory entry was not found</localizedMessage><properties><entry key="T100KEY-ID">SEU_MANAGER</entry><entry key="T100KEY-NO">092</entry></properties></exc:exception>',
        ],
      ],
    },
    'refusal-application-log-absent-abap-cloud--02-source.json': {
      thrown: 'the input',
      logged: [
        [
          'debug',
          '[DEBUG] Updating enhancement - URL: /sap/bc/adt/enhancements/enhoxhh/ze/source/main?lockHandle=L',
        ],
        ['debug', '[DEBUG] Updating enhancement - Method: PUT'],
        ['debug', '[DEBUG] Updating enhancement - Headers: {}'],
        ['debug', '[DEBUG] Updating enhancement - Source code length: 1'],
        ['error', '[ERROR] Update enhancement failed - Status: 404'],
        ['error', '[ERROR] Update enhancement failed - StatusText: Refused'],
        [
          'error',
          '[ERROR] Update enhancement failed - Response headers: {\n  "content-type": "application/xml"\n}',
        ],
        [
          'error',
          '[ERROR] Update enhancement failed - Response data (first 1000 chars):',
          '<?xml version="1.0" encoding="utf-8"?><exc:exception xmlns:exc="http://www.sap.com/abapxml/types/communicationframework"><namespace id="com.sap.adt"/><type id="ExceptionResourceNotFound"/><message lang="EN">Inactive version for APLO ZZNOOBJ does not exist</message><localizedMessage lang="EN">Inactive version for APLO ZZNOOBJ does not exist</localizedMessage><properties><entry key="T100KEY-ID">SWB_TOOL</entry><entry key="T100KEY-NO">024</entry><entry key="T100KEY-V1">APLO</entry><entry key="T100KEY-V2">ZZNOOBJ</entry></properties></exc:exception>',
        ],
      ],
    },
    'refusal-application-log-absent-s4-2025--01-object.json': {
      thrown: 'the input',
      logged: [
        [
          'debug',
          '[DEBUG] Updating enhancement - URL: /sap/bc/adt/enhancements/enhoxhh/ze/source/main?lockHandle=L',
        ],
        ['debug', '[DEBUG] Updating enhancement - Method: PUT'],
        ['debug', '[DEBUG] Updating enhancement - Headers: {}'],
        ['debug', '[DEBUG] Updating enhancement - Source code length: 1'],
        ['error', '[ERROR] Update enhancement failed - Status: 404'],
        ['error', '[ERROR] Update enhancement failed - StatusText: Refused'],
        [
          'error',
          '[ERROR] Update enhancement failed - Response headers: {\n  "content-type": "application/xml"\n}',
        ],
        [
          'error',
          '[ERROR] Update enhancement failed - Response data (first 1000 chars):',
          '<?xml version="1.0" encoding="utf-8"?><exc:exception xmlns:exc="http://www.sap.com/abapxml/types/communicationframework"><namespace id="com.sap.adt"/><type id="ExceptionResourceNotFound"/><message lang="EN">Object directory entry was not found</message><localizedMessage lang="EN">Object directory entry was not found</localizedMessage><properties><entry key="T100KEY-ID">SEU_MANAGER</entry><entry key="T100KEY-NO">092</entry></properties></exc:exception>',
        ],
      ],
    },
    'refusal-application-log-absent-s4-2025--02-source.json': {
      thrown: 'the input',
      logged: [
        [
          'debug',
          '[DEBUG] Updating enhancement - URL: /sap/bc/adt/enhancements/enhoxhh/ze/source/main?lockHandle=L',
        ],
        ['debug', '[DEBUG] Updating enhancement - Method: PUT'],
        ['debug', '[DEBUG] Updating enhancement - Headers: {}'],
        ['debug', '[DEBUG] Updating enhancement - Source code length: 1'],
        ['error', '[ERROR] Update enhancement failed - Status: 404'],
        ['error', '[ERROR] Update enhancement failed - StatusText: Refused'],
        [
          'error',
          '[ERROR] Update enhancement failed - Response headers: {\n  "content-type": "application/xml"\n}',
        ],
        [
          'error',
          '[ERROR] Update enhancement failed - Response data (first 1000 chars):',
          '<?xml version="1.0" encoding="utf-8"?><exc:exception xmlns:exc="http://www.sap.com/abapxml/types/communicationframework"><namespace id="com.sap.adt"/><type id="ExceptionResourceNotFound"/><message lang="EN">Inactive version for APLO ZZNOOBJ does not exist</message><localizedMessage lang="EN">Inactive version for APLO ZZNOOBJ does not exist</localizedMessage><properties><entry key="T100KEY-ID">SWB_TOOL</entry><entry key="T100KEY-NO">024</entry><entry key="T100KEY-V1">APLO</entry><entry key="T100KEY-V2">ZZNOOBJ</entry></properties></exc:exception>',
        ],
      ],
    },
    'refusal-application-log-name-21-abap-cloud--01-object.json': {
      thrown: 'the input',
      logged: [
        [
          'debug',
          '[DEBUG] Updating enhancement - URL: /sap/bc/adt/enhancements/enhoxhh/ze/source/main?lockHandle=L',
        ],
        ['debug', '[DEBUG] Updating enhancement - Method: PUT'],
        ['debug', '[DEBUG] Updating enhancement - Headers: {}'],
        ['debug', '[DEBUG] Updating enhancement - Source code length: 1'],
        ['error', '[ERROR] Update enhancement failed - Status: 500'],
        ['error', '[ERROR] Update enhancement failed - StatusText: Refused'],
        [
          'error',
          '[ERROR] Update enhancement failed - Response headers: {\n  "content-type": "text/html; charset=utf-8"\n}',
        ],
        [
          'error',
          '[ERROR] Update enhancement failed - Response data (first 1000 chars):',
          '<!DOCTYPE html>\n<html><head>\n<meta http-equiv="content-type" content="text/html; charset=windows-1252" />\n<title>Application Server Error</title>\n<style>\nbody { background: #ffffff; text-align: center; width:100%; height:100%; overflow:hidden; }\n.content { display: table; position:absolute; width:100%; height:80%; }\n.valigned { display: table-cell; vertical-align: middle; }\n.lowerCenter { display: table-cell; vertical-align: bottom; }\n.footer { position: absolute; bottom: 0; left: 0; width: 100%; z-index: -1; }\n.footerLeft { float: left; margin-left: 20px; }\n.footerRight { float: right; margin-right: 20px; position: absolute; bottom: 0px; right: 0px; }\n.centerText { font-style: normal; font-family: Arial; font-size: 16px; color: #444444; z-index: 1; }\n.errorTextHeader { font-style: normal; font-family: Arial; font-size: 40px; color: #444444; margin-top:0px; margin-bottom:12px; }\n.detailText { font-style: normal; font-family: Arial; font-size: 16px; color: #444444; margin-top:0px; margi',
        ],
      ],
    },
    'refusal-application-log-name-21-abap-cloud--02-source.json': {
      thrown: 'the input',
      logged: [
        [
          'debug',
          '[DEBUG] Updating enhancement - URL: /sap/bc/adt/enhancements/enhoxhh/ze/source/main?lockHandle=L',
        ],
        ['debug', '[DEBUG] Updating enhancement - Method: PUT'],
        ['debug', '[DEBUG] Updating enhancement - Headers: {}'],
        ['debug', '[DEBUG] Updating enhancement - Source code length: 1'],
        ['error', '[ERROR] Update enhancement failed - Status: 500'],
        ['error', '[ERROR] Update enhancement failed - StatusText: Refused'],
        [
          'error',
          '[ERROR] Update enhancement failed - Response headers: {\n  "content-type": "text/html; charset=utf-8"\n}',
        ],
        [
          'error',
          '[ERROR] Update enhancement failed - Response data (first 1000 chars):',
          '<!DOCTYPE html>\n<html><head>\n<meta http-equiv="content-type" content="text/html; charset=windows-1252" />\n<title>Application Server Error</title>\n<style>\nbody { background: #ffffff; text-align: center; width:100%; height:100%; overflow:hidden; }\n.content { display: table; position:absolute; width:100%; height:80%; }\n.valigned { display: table-cell; vertical-align: middle; }\n.lowerCenter { display: table-cell; vertical-align: bottom; }\n.footer { position: absolute; bottom: 0; left: 0; width: 100%; z-index: -1; }\n.footerLeft { float: left; margin-left: 20px; }\n.footerRight { float: right; margin-right: 20px; position: absolute; bottom: 0px; right: 0px; }\n.centerText { font-style: normal; font-family: Arial; font-size: 16px; color: #444444; z-index: 1; }\n.errorTextHeader { font-style: normal; font-family: Arial; font-size: 40px; color: #444444; margin-top:0px; margin-bottom:12px; }\n.detailText { font-style: normal; font-family: Arial; font-size: 16px; color: #444444; margin-top:0px; margi',
        ],
      ],
    },
    'refusal-check-nonexistent-object--01-checkrun.json': {
      thrown: 'the input',
      logged: [
        [
          'debug',
          '[DEBUG] Updating enhancement - URL: /sap/bc/adt/enhancements/enhoxhh/ze/source/main?lockHandle=L',
        ],
        ['debug', '[DEBUG] Updating enhancement - Method: PUT'],
        ['debug', '[DEBUG] Updating enhancement - Headers: {}'],
        ['debug', '[DEBUG] Updating enhancement - Source code length: 1'],
        ['error', '[ERROR] Update enhancement failed - Status: 200'],
        ['error', '[ERROR] Update enhancement failed - StatusText: Refused'],
        [
          'error',
          '[ERROR] Update enhancement failed - Response headers: {\n  "content-type": "application/vnd.sap.adt.checkmessages+xml; charset=utf-8",\n  "content-length": "352",\n  "sap-authenticated": "true",\n  "sap-cache-control": "+0",\n  "sap-isc-uagent": "0",\n  "sap-server": "true",\n  "sap-perf-fesrec": "30811.000000",\n  "connection": "close"\n}',
        ],
        [
          'error',
          '[ERROR] Update enhancement failed - Response data (first 1000 chars):',
          '<?xml version="1.0" encoding="utf-8"?>\n<chkrun:checkRunReports xmlns:chkrun="http://www.sap.com/adt/checkrun">\n  <chkrun:checkReport chkrun:reporter="abapCheckRun" chkrun:triggeringUri="/sap/bc/adt/oo/classes/zmcp_bld_nope_cls99" chkrun:status="notProcessed" chkrun:statusText="Resource CLASS ZMCP_BLD_NOPE_CLS99 does not exist."/>\n</chkrun:checkRunReports>\n',
        ],
      ],
    },
    'refusal-delete-refused--01-deletion-delete.json': {
      thrown: 'the input',
      logged: [
        [
          'debug',
          '[DEBUG] Updating enhancement - URL: /sap/bc/adt/enhancements/enhoxhh/ze/source/main?lockHandle=L',
        ],
        ['debug', '[DEBUG] Updating enhancement - Method: PUT'],
        ['debug', '[DEBUG] Updating enhancement - Headers: {}'],
        ['debug', '[DEBUG] Updating enhancement - Source code length: 1'],
        ['error', '[ERROR] Update enhancement failed - Status: 200'],
        ['error', '[ERROR] Update enhancement failed - StatusText: Refused'],
        [
          'error',
          '[ERROR] Update enhancement failed - Response headers: {\n  "content-type": "application/vnd.sap.adt.deletion.response.v1+xml; charset=utf-8",\n  "content-length": "441",\n  "sap-authenticated": "true",\n  "sap-adt-saplb": "REDACTED",\n  "sap-cache-control": "+0",\n  "sap-isc-uagent": "0",\n  "x-sap-adt-profiling": "server-time=18527",\n  "sap-server": "true",\n  "sap-perf-fesrec": "20163.000000",\n  "connection": "close"\n}',
        ],
        [
          'error',
          '[ERROR] Update enhancement failed - Response data (first 1000 chars):',
          '<?xml version="1.0" encoding="utf-8"?>\n<del:deletionResult xmlns:del="http://www.sap.com/adt/deletion">\n  <del:object del:isDeleted="false" adtcore:uri="/sap/bc/adt/oo/classes/ZMCP_BLD_ANSCH01" adtcore:type="CLAS/OC" adtcore:name="ZMCP_BLD_ANSCH01" xmlns:adtcore="http://www.sap.com/adt/core">\n    <del:message del:priority="0" del:type="E">\n      <del:text>You are already editing ZMCP_BLD_ANSCH01</del:text>\n    </del:message>\n  </del:object>\n</del:deletionResult>\n',
        ],
      ],
    },
    'refusal-deletion-check-refuses--01-deletion-check.json': {
      thrown: 'the input',
      logged: [
        [
          'debug',
          '[DEBUG] Updating enhancement - URL: /sap/bc/adt/enhancements/enhoxhh/ze/source/main?lockHandle=L',
        ],
        ['debug', '[DEBUG] Updating enhancement - Method: PUT'],
        ['debug', '[DEBUG] Updating enhancement - Headers: {}'],
        ['debug', '[DEBUG] Updating enhancement - Source code length: 1'],
        ['error', '[ERROR] Update enhancement failed - Status: 200'],
        ['error', '[ERROR] Update enhancement failed - StatusText: Refused'],
        [
          'error',
          '[ERROR] Update enhancement failed - Response headers: {\n  "content-type": "application/vnd.sap.adt.deletion.check.response.v1+xml; charset=utf-8",\n  "content-length": "749",\n  "sap-authenticated": "true",\n  "sap-cache-control": "+0",\n  "sap-isc-uagent": "0",\n  "x-sap-adt-profiling": "server-time=96475",\n  "sap-server": "true",\n  "sap-perf-fesrec": "111689.000000",\n  "connection": "close"\n}',
        ],
        [
          'error',
          '[ERROR] Update enhancement failed - Response data (first 1000 chars):',
          '<?xml version="1.0" encoding="utf-8"?>\n<del:checkResponse xmlns:del="http://www.sap.com/adt/deletion">\n  <del:object del:externalStrongReferences="0" del:externalWeakReferences="0" del:isDeletable="false" adtcore:uri="/sap/bc/adt/oo/classes/ZMCP_BLD_ANSCH01" adtcore:type="CLAS/OC" adtcore:name="ZMCP_BLD_ANSCH01" xmlns:adtcore="http://www.sap.com/adt/core">\n    <del:lockUser>SAPUSER01</del:lockUser>\n    <del:lockingTransport>\n      <del:recording>false</del:recording>\n      <del:result/>\n      <del:lockingTransport>\n        <del:trkorr/>\n        <del:owner/>\n        <del:description/>\n      </del:lockingTransport>\n      <del:transportLayer/>\n    </del:lockingTransport>\n    <del:message del:priority="0" del:type="E">\n      <del:text>You are already editing ZMCP_BLD_ANSCH01</del:text>\n    </del:message>\n  </del:object>\n</del:checkResponse>\n',
        ],
      ],
    },
    'refusal-keyword-documentation-version-1-abap-cloud--01-topic.json': {
      thrown: 'the input',
      logged: [
        [
          'debug',
          '[DEBUG] Updating enhancement - URL: /sap/bc/adt/enhancements/enhoxhh/ze/source/main?lockHandle=L',
        ],
        ['debug', '[DEBUG] Updating enhancement - Method: PUT'],
        ['debug', '[DEBUG] Updating enhancement - Headers: {}'],
        ['debug', '[DEBUG] Updating enhancement - Source code length: 1'],
        ['error', '[ERROR] Update enhancement failed - Status: 500'],
        ['error', '[ERROR] Update enhancement failed - StatusText: Refused'],
        [
          'error',
          '[ERROR] Update enhancement failed - Response headers: {\n  "content-type": "text/html; charset=utf-8"\n}',
        ],
        [
          'error',
          '[ERROR] Update enhancement failed - Response data (first 1000 chars):',
          '<!DOCTYPE html>\n<html><head>\n<meta http-equiv="content-type" content="text/html; charset=windows-1252" />\n<title>Application Server Error</title>\n<style>\nbody { background: #ffffff; text-align: center; width:100%; height:100%; overflow:hidden; }\n.content { display: table; position:absolute; width:100%; height:80%; }\n.valigned { display: table-cell; vertical-align: middle; }\n.lowerCenter { display: table-cell; vertical-align: bottom; }\n.footer { position: absolute; bottom: 0; left: 0; width: 100%; z-index: -1; }\n.footerLeft { float: left; margin-left: 20px; }\n.footerRight { float: right; margin-right: 20px; position: absolute; bottom: 0px; right: 0px; }\n.centerText { font-style: normal; font-family: Arial; font-size: 16px; color: #444444; z-index: 1; }\n.errorTextHeader { font-style: normal; font-family: Arial; font-size: 40px; color: #444444; margin-top:0px; margin-bottom:12px; }\n.detailText { font-style: normal; font-family: Arial; font-size: 16px; color: #444444; margin-top:0px; margi',
        ],
      ],
    },
    'refusal-keyword-documentation-version-1-s4-2025--01-topic.json': {
      thrown: 'the input',
      logged: [
        [
          'debug',
          '[DEBUG] Updating enhancement - URL: /sap/bc/adt/enhancements/enhoxhh/ze/source/main?lockHandle=L',
        ],
        ['debug', '[DEBUG] Updating enhancement - Method: PUT'],
        ['debug', '[DEBUG] Updating enhancement - Headers: {}'],
        ['debug', '[DEBUG] Updating enhancement - Source code length: 1'],
        ['error', '[ERROR] Update enhancement failed - Status: 500'],
        ['error', '[ERROR] Update enhancement failed - StatusText: Refused'],
        [
          'error',
          '[ERROR] Update enhancement failed - Response headers: {\n  "content-type": "text/html; charset=utf-8"\n}',
        ],
        [
          'error',
          '[ERROR] Update enhancement failed - Response data (first 1000 chars):',
          '<!DOCTYPE html>\n<html><head>\n<meta http-equiv="content-type" content="text/html; charset=windows-1252" />\n<title>Application Server Error</title>\n<style>\nbody { background: #ffffff; text-align: center; width:100%; height:100%; overflow:hidden; }\n.content { display: table; position:absolute; width:100%; height:80%; }\n.valigned { display: table-cell; vertical-align: middle; }\n.lowerCenter { display: table-cell; vertical-align: bottom; }\n.footer { position: absolute; bottom: 0; left: 0; width: 100%; z-index: -1; }\n.footerLeft { float: left; margin-left: 20px; }\n.footerRight { float: right; margin-right: 20px; position: absolute; bottom: 0px; right: 0px; }\n.centerText { font-style: normal; font-family: Arial; font-size: 16px; color: #444444; z-index: 1; }\n.errorTextHeader { font-style: normal; font-family: Arial; font-size: 40px; color: #444444; margin-top:0px; margin-bottom:12px; }\n.detailText { font-style: normal; font-family: Arial; font-size: 16px; color: #444444; margin-top:0px; margi',
        ],
      ],
    },
    'refusal-lock-held-by-other--01-lock.json': {
      thrown: 'the input',
      logged: [
        [
          'debug',
          '[DEBUG] Updating enhancement - URL: /sap/bc/adt/enhancements/enhoxhh/ze/source/main?lockHandle=L',
        ],
        ['debug', '[DEBUG] Updating enhancement - Method: PUT'],
        ['debug', '[DEBUG] Updating enhancement - Headers: {}'],
        ['debug', '[DEBUG] Updating enhancement - Source code length: 1'],
        ['error', '[ERROR] Update enhancement failed - Status: 403'],
        ['error', '[ERROR] Update enhancement failed - StatusText: Refused'],
        [
          'error',
          '[ERROR] Update enhancement failed - Response headers: {\n  "content-type": "application/xml",\n  "content-length": "632",\n  "sap-authenticated": "true",\n  "sap-adt-saplb": "REDACTED",\n  "sap-cache-control": "+0",\n  "sap-isc-uagent": "0",\n  "x-sap-adt-profiling": "server-time=65626",\n  "sap-server": "true",\n  "sap-perf-fesrec": "67335.000000",\n  "connection": "close"\n}',
        ],
        [
          'error',
          '[ERROR] Update enhancement failed - Response data (first 1000 chars):',
          '<?xml version="1.0" encoding="utf-8"?>\n<exc:exception xmlns:exc="http://www.sap.com/abapxml/types/communicationframework">\n  <namespace id="com.sap.adt"/>\n  <type id="ExceptionResourceNoAccess"/>\n  <message lang="EN">User SAPUSER01 is currently editing ZMCP_BLD_ANSCH01</message>\n  <localizedMessage lang="EN">User SAPUSER01 is currently editing ZMCP_BLD_ANSCH01</localizedMessage>\n  <properties>\n    <entry key="LONGTEXT">&lt;HTML&gt;&lt;HEAD&gt;&lt;TITLE&gt;Conversion of SAPscript Text EU510 to HTML&lt;/TITLE&gt;&lt;META http-equiv="Content-Type" content="text/html; charset=utf-8"&gt;&lt;/HEAD&gt;&lt;BODY&gt;&lt;P&gt;&lt;STRONG&gt;User SAPUSER01 is currently editing ZMCP_BLD_ANSCH01&lt;/STRONG&gt;&lt;/P&gt;&lt;P&gt;Message No. EU510&lt;/P&gt;&lt;P&gt;&lt;STRONG&gt;Diagnosis&lt;/STRONG&gt;&lt;/P&gt;&lt;P&gt;You attempted to change a Workbench object.&lt;/P&gt;&lt;P&gt;&lt;STRONG&gt;System Response&lt;/STRONG&gt;&lt;/P&gt;&lt;P&gt;This object is currently being edited by another user and i',
        ],
      ],
    },
    'refusal-object-not-found--01-read-source.json': {
      thrown: 'the input',
      logged: [
        [
          'debug',
          '[DEBUG] Updating enhancement - URL: /sap/bc/adt/enhancements/enhoxhh/ze/source/main?lockHandle=L',
        ],
        ['debug', '[DEBUG] Updating enhancement - Method: PUT'],
        ['debug', '[DEBUG] Updating enhancement - Headers: {}'],
        ['debug', '[DEBUG] Updating enhancement - Source code length: 1'],
        ['error', '[ERROR] Update enhancement failed - Status: 404'],
        ['error', '[ERROR] Update enhancement failed - StatusText: Refused'],
        [
          'error',
          '[ERROR] Update enhancement failed - Response headers: {\n  "content-type": "application/xml",\n  "content-length": "573",\n  "sap-authenticated": "true",\n  "sap-cache-control": "+0",\n  "sap-isc-uagent": "0",\n  "sap-server": "true",\n  "sap-perf-fesrec": "70662.000000",\n  "connection": "close"\n}',
        ],
        [
          'error',
          '[ERROR] Update enhancement failed - Response data (first 1000 chars):',
          '<?xml version="1.0" encoding="utf-8"?>\n<exc:exception xmlns:exc="http://www.sap.com/abapxml/types/communicationframework">\n  <namespace id="com.sap.adt"/>\n  <type id="ExceptionResourceNotFound"/>\n  <message lang="EN">Resource CLASS ZMCP_BLD_NOPE_CLS99 does not exist.</message>\n  <localizedMessage lang="EN">Resource CLASS ZMCP_BLD_NOPE_CLS99 does not exist.</localizedMessage>\n  <properties>\n    <entry key="T100KEY-ID">SADT_RESOURCE</entry>\n    <entry key="T100KEY-NO">002</entry>\n    <entry key="T100KEY-V1">CLASS</entry>\n    <entry key="T100KEY-V2">ZMCP_BLD_NOPE_CLS99</entry>\n  </properties>\n</exc:exception>\n',
        ],
      ],
    },
    'refusal-package-not-found-contents-empty--01-nodestructure.json': {
      thrown: 'the input',
      logged: [
        [
          'debug',
          '[DEBUG] Updating enhancement - URL: /sap/bc/adt/enhancements/enhoxhh/ze/source/main?lockHandle=L',
        ],
        ['debug', '[DEBUG] Updating enhancement - Method: PUT'],
        ['debug', '[DEBUG] Updating enhancement - Headers: {}'],
        ['debug', '[DEBUG] Updating enhancement - Source code length: 1'],
        ['error', '[ERROR] Update enhancement failed - Status: 200'],
        ['error', '[ERROR] Update enhancement failed - StatusText: Refused'],
        [
          'error',
          '[ERROR] Update enhancement failed - Response headers: {\n  "content-length": "0",\n  "sap-authenticated": "true",\n  "sap-cache-control": "+0",\n  "sap-isc-uagent": "0",\n  "sap-server": "true",\n  "sap-perf-fesrec": "34082.000000",\n  "connection": "close"\n}',
        ],
        [
          'error',
          '[ERROR] Update enhancement failed - Response data (first 1000 chars):',
          '',
        ],
      ],
    },
    'refusal-package-not-found-hierarchy-direct--01-nodestructure.json': {
      thrown: 'the input',
      logged: [
        [
          'debug',
          '[DEBUG] Updating enhancement - URL: /sap/bc/adt/enhancements/enhoxhh/ze/source/main?lockHandle=L',
        ],
        ['debug', '[DEBUG] Updating enhancement - Method: PUT'],
        ['debug', '[DEBUG] Updating enhancement - Headers: {}'],
        ['debug', '[DEBUG] Updating enhancement - Source code length: 1'],
        ['error', '[ERROR] Update enhancement failed - Status: 200'],
        ['error', '[ERROR] Update enhancement failed - StatusText: Refused'],
        [
          'error',
          '[ERROR] Update enhancement failed - Response headers: {\n  "content-length": "0",\n  "sap-authenticated": "true",\n  "sap-cache-control": "+0",\n  "sap-isc-uagent": "0",\n  "sap-server": "true",\n  "sap-perf-fesrec": "39801.000000",\n  "connection": "close"\n}',
        ],
        [
          'error',
          '[ERROR] Update enhancement failed - Response data (first 1000 chars):',
          '',
        ],
      ],
    },
    'refusal-package-not-found-objectslist-empty--01-nodestructure.json': {
      thrown: 'the input',
      logged: [
        [
          'debug',
          '[DEBUG] Updating enhancement - URL: /sap/bc/adt/enhancements/enhoxhh/ze/source/main?lockHandle=L',
        ],
        ['debug', '[DEBUG] Updating enhancement - Method: PUT'],
        ['debug', '[DEBUG] Updating enhancement - Headers: {}'],
        ['debug', '[DEBUG] Updating enhancement - Source code length: 1'],
        ['error', '[ERROR] Update enhancement failed - Status: 200'],
        ['error', '[ERROR] Update enhancement failed - StatusText: Refused'],
        [
          'error',
          '[ERROR] Update enhancement failed - Response headers: {\n  "content-length": "0",\n  "sap-authenticated": "true",\n  "sap-cache-control": "+0",\n  "sap-isc-uagent": "0",\n  "sap-server": "true",\n  "sap-perf-fesrec": "40205.000000",\n  "connection": "close"\n}',
        ],
        [
          'error',
          '[ERROR] Update enhancement failed - Response data (first 1000 chars):',
          '',
        ],
      ],
    },
    'refusal-package-not-found-tree--01-packages-zmcpbldnopkg9x.json': {
      thrown: 'the input',
      logged: [
        [
          'debug',
          '[DEBUG] Updating enhancement - URL: /sap/bc/adt/enhancements/enhoxhh/ze/source/main?lockHandle=L',
        ],
        ['debug', '[DEBUG] Updating enhancement - Method: PUT'],
        ['debug', '[DEBUG] Updating enhancement - Headers: {}'],
        ['debug', '[DEBUG] Updating enhancement - Source code length: 1'],
        ['error', '[ERROR] Update enhancement failed - Status: 404'],
        ['error', '[ERROR] Update enhancement failed - StatusText: Refused'],
        [
          'error',
          '[ERROR] Update enhancement failed - Response headers: {\n  "content-type": "application/xml",\n  "content-length": "554",\n  "sap-authenticated": "true",\n  "sap-cache-control": "+0",\n  "sap-isc-uagent": "0",\n  "sap-server": "true",\n  "sap-perf-fesrec": "51179.000000",\n  "connection": "close"\n}',
        ],
        [
          'error',
          '[ERROR] Update enhancement failed - Response data (first 1000 chars):',
          '<?xml version="1.0" encoding="utf-8"?>\n<exc:exception xmlns:exc="http://www.sap.com/abapxml/types/communicationframework">\n  <namespace id="com.sap.adt"/>\n  <type id="ExceptionResourceNotFound"/>\n  <message lang="EN">Error while importing object ZMCP_BLD_NOPKG9X from the database</message>\n  <localizedMessage lang="EN">Error while importing object ZMCP_BLD_NOPKG9X from the database</localizedMessage>\n  <properties>\n    <entry key="T100KEY-ID">SWB_TOOL</entry>\n    <entry key="T100KEY-NO">025</entry>\n    <entry key="T100KEY-V1">ZMCP_BLD_NOPKG9X</entry>\n  </properties>\n</exc:exception>\n',
        ],
      ],
    },
    'refusal-syntax-check--01-checkrun.json': {
      thrown: 'the input',
      logged: [
        [
          'debug',
          '[DEBUG] Updating enhancement - URL: /sap/bc/adt/enhancements/enhoxhh/ze/source/main?lockHandle=L',
        ],
        ['debug', '[DEBUG] Updating enhancement - Method: PUT'],
        ['debug', '[DEBUG] Updating enhancement - Headers: {}'],
        ['debug', '[DEBUG] Updating enhancement - Source code length: 1'],
        ['error', '[ERROR] Update enhancement failed - Status: 200'],
        ['error', '[ERROR] Update enhancement failed - StatusText: Refused'],
        [
          'error',
          '[ERROR] Update enhancement failed - Response headers: {\n  "content-type": "application/vnd.sap.adt.checkmessages+xml; charset=utf-8",\n  "content-length": "781",\n  "sap-authenticated": "true",\n  "sap-adt-saplb": "REDACTED",\n  "sap-cache-control": "+0",\n  "sap-isc-uagent": "0",\n  "x-sap-adt-profiling": "server-time=95399",\n  "sap-server": "true",\n  "sap-perf-fesrec": "96989.000000",\n  "connection": "close"\n}',
        ],
        [
          'error',
          '[ERROR] Update enhancement failed - Response data (first 1000 chars):',
          '<?xml version="1.0" encoding="utf-8"?>\n<chkrun:checkRunReports xmlns:chkrun="http://www.sap.com/adt/checkrun">\n  <chkrun:checkReport chkrun:reporter="abapCheckRun" chkrun:triggeringUri="/sap/bc/adt/oo/classes/zmcp_bld_ansch01" chkrun:status="processed" chkrun:statusText="Object ZMCP_BLD_ANSCH01 has been checked">\n    <chkrun:checkMessageList>\n      <chkrun:checkMessage chkrun:uri="/sap/bc/adt/oo/classes/zmcp_bld_ansch01/source/main#start=15,24;end=15,50" chkrun:type="E" chkrun:shortText="Type &quot;STRONG_BUT_NOT_A_REAL_TYPE&quot; is unknown." chkrun:code="MESSAGE(GTH)">\n        <atom:link href="art.syntax:GTH" rel="http://www.sap.com/adt/categories/quickfixes" xmlns:atom="http://www.w3.org/2005/Atom"/>\n      </chkrun:checkMessage>\n    </chkrun:checkMessageList>\n  </chkrun:checkReport>\n</chkrun:checkRunReports>\n',
        ],
      ],
    },
    'refusal-table-settings-no-description-s4-2025--01-update.json': {
      thrown: 'the input',
      logged: [
        [
          'debug',
          '[DEBUG] Updating enhancement - URL: /sap/bc/adt/enhancements/enhoxhh/ze/source/main?lockHandle=L',
        ],
        ['debug', '[DEBUG] Updating enhancement - Method: PUT'],
        ['debug', '[DEBUG] Updating enhancement - Headers: {}'],
        ['debug', '[DEBUG] Updating enhancement - Source code length: 1'],
        ['error', '[ERROR] Update enhancement failed - Status: 400'],
        ['error', '[ERROR] Update enhancement failed - StatusText: Refused'],
        ['error', '[ERROR] Update enhancement failed - Response headers: {}'],
        [
          'error',
          '[ERROR] Update enhancement failed - Response data (first 1000 chars):',
          '<?xml version="1.0" encoding="utf-8"?><exc:exception xmlns:exc="http://www.sap.com/abapxml/types/communicationframework"><namespace id="com.sap.adt"/><type id="ExceptionInvalidData"/><message lang="EN">The description is missing for ZMCP_TS_8C74</message><localizedMessage lang="EN">The description is missing for ZMCP_TS_8C74</localizedMessage><properties><entry key="T100KEY-ID">SWB_TOOL</entry><entry key="T100KEY-NO">019</entry><entry key="T100KEY-V1">ZMCP_TS_8C74</entry><entry key="LONGTEXT">&lt;HTML&gt;&lt;HEAD&gt;&lt;TITLE&gt;Conversion of SAPscript Text SWB_TOOL019 to HTML&lt;/TITLE&gt;&lt;META http-equiv="Content-Type" content="text/html; charset=utf-8"&gt;&lt;/HEAD&gt;&lt;BODY&gt;&lt;P&gt;&lt;STRONG&gt;The description is missing for ZMCP_TS_8C74&lt;/STRONG&gt;&lt;/P&gt;&lt;P&gt;Message No. SWB_TOOL019&lt;/P&gt;&lt;P&gt;&lt;STRONG&gt;Procedure&lt;/STRONG&gt;&lt;/P&gt;&lt;P&gt;Open in ADT the Properties view with CTRL+3 to maintain the&lt;/P&gt;&lt;P&gt;description.&lt;/P&gt;&lt;/B',
        ],
      ],
    },
    'refusal-text-heading-key-unknown-s4-2025--01-update.json': {
      thrown: 'the input',
      logged: [
        [
          'debug',
          '[DEBUG] Updating enhancement - URL: /sap/bc/adt/enhancements/enhoxhh/ze/source/main?lockHandle=L',
        ],
        ['debug', '[DEBUG] Updating enhancement - Method: PUT'],
        ['debug', '[DEBUG] Updating enhancement - Headers: {}'],
        ['debug', '[DEBUG] Updating enhancement - Source code length: 1'],
        ['error', '[ERROR] Update enhancement failed - Status: 406'],
        ['error', '[ERROR] Update enhancement failed - StatusText: Refused'],
        [
          'error',
          '[ERROR] Update enhancement failed - Response headers: {\n  "content-type": "application/xml"\n}',
        ],
        [
          'error',
          '[ERROR] Update enhancement failed - Response data (first 1000 chars):',
          '<?xml version="1.0" encoding="utf-8"?><exc:exception xmlns:exc="http://www.sap.com/abapxml/types/communicationframework"><namespace id="com.sap.adt"/><type id="ExceptionResourceNotAcceptable"/><message lang="EN">Invalid key COLUMNHEADER_5 defined</message><localizedMessage lang="EN">Invalid key COLUMNHEADER_5 defined</localizedMessage><properties><entry key="T100KEY-ID">SEDX_ADT</entry><entry key="T100KEY-NO">101</entry><entry key="T100KEY-V1">COLUMNHEADER_5</entry></properties></exc:exception>',
        ],
      ],
    },
    'refusal-text-selection-key-too-long-s4-2025--01-update.json': {
      thrown: 'the input',
      logged: [
        [
          'debug',
          '[DEBUG] Updating enhancement - URL: /sap/bc/adt/enhancements/enhoxhh/ze/source/main?lockHandle=L',
        ],
        ['debug', '[DEBUG] Updating enhancement - Method: PUT'],
        ['debug', '[DEBUG] Updating enhancement - Headers: {}'],
        ['debug', '[DEBUG] Updating enhancement - Source code length: 1'],
        ['error', '[ERROR] Update enhancement failed - Status: 406'],
        ['error', '[ERROR] Update enhancement failed - StatusText: Refused'],
        [
          'error',
          '[ERROR] Update enhancement failed - Response headers: {\n  "content-type": "application/xml"\n}',
        ],
        [
          'error',
          '[ERROR] Update enhancement failed - Response data (first 1000 chars):',
          '<?xml version="1.0" encoding="utf-8"?><exc:exception xmlns:exc="http://www.sap.com/abapxml/types/communicationframework"><namespace id="com.sap.adt"/><type id="ExceptionResourceNotAcceptable"/><message lang="EN">Key P_ABCDEFGH exceeds 8 characters</message><localizedMessage lang="EN">Key P_ABCDEFGH exceeds 8 characters</localizedMessage><properties><entry key="T100KEY-ID">SEDX_ADT</entry><entry key="T100KEY-NO">102</entry><entry key="T100KEY-V1">P_ABCDEFGH</entry><entry key="T100KEY-V2">8</entry></properties></exc:exception>',
        ],
      ],
    },
    'refusal-text-selection-too-long-s4-2025--01-update.json': {
      thrown: 'the input',
      logged: [
        [
          'debug',
          '[DEBUG] Updating enhancement - URL: /sap/bc/adt/enhancements/enhoxhh/ze/source/main?lockHandle=L',
        ],
        ['debug', '[DEBUG] Updating enhancement - Method: PUT'],
        ['debug', '[DEBUG] Updating enhancement - Headers: {}'],
        ['debug', '[DEBUG] Updating enhancement - Source code length: 1'],
        ['error', '[ERROR] Update enhancement failed - Status: 406'],
        ['error', '[ERROR] Update enhancement failed - StatusText: Refused'],
        [
          'error',
          '[ERROR] Update enhancement failed - Response headers: {\n  "content-type": "application/xml"\n}',
        ],
        [
          'error',
          '[ERROR] Update enhancement failed - Response data (first 1000 chars):',
          '<?xml version="1.0" encoding="utf-8"?><exc:exception xmlns:exc="http://www.sap.com/abapxml/types/communicationframework"><namespace id="com.sap.adt"/><type id="ExceptionResourceNotAcceptable"/><message lang="EN">Length of text symbol P_FLAG exceeds 30 characters</message><localizedMessage lang="EN">Length of text symbol P_FLAG exceeds 30 characters</localizedMessage><properties><entry key="T100KEY-ID">SEDX_ADT</entry><entry key="T100KEY-NO">110</entry><entry key="T100KEY-V1">P_FLAG</entry><entry key="T100KEY-V2">30</entry></properties></exc:exception>',
        ],
      ],
    },
    'refusal-text-symbol-key-four-chars-s4-2025--01-update.json': {
      thrown: 'the input',
      logged: [
        [
          'debug',
          '[DEBUG] Updating enhancement - URL: /sap/bc/adt/enhancements/enhoxhh/ze/source/main?lockHandle=L',
        ],
        ['debug', '[DEBUG] Updating enhancement - Method: PUT'],
        ['debug', '[DEBUG] Updating enhancement - Headers: {}'],
        ['debug', '[DEBUG] Updating enhancement - Source code length: 1'],
        ['error', '[ERROR] Update enhancement failed - Status: 406'],
        ['error', '[ERROR] Update enhancement failed - StatusText: Refused'],
        [
          'error',
          '[ERROR] Update enhancement failed - Response headers: {\n  "content-type": "application/xml"\n}',
        ],
        [
          'error',
          '[ERROR] Update enhancement failed - Response data (first 1000 chars):',
          '<?xml version="1.0" encoding="utf-8"?><exc:exception xmlns:exc="http://www.sap.com/abapxml/types/communicationframework"><namespace id="com.sap.adt"/><type id="ExceptionResourceNotAcceptable"/><message lang="EN">Cannot parse the source code, due to invalid syntax</message><localizedMessage lang="EN">Cannot parse the source code, due to invalid syntax</localizedMessage><properties><entry key="T100KEY-ID">SEDX_ADT</entry><entry key="T100KEY-NO">106</entry></properties></exc:exception>',
        ],
      ],
    },
    'refusal-unittest-run-failing--01-abapunit-runs.json': {
      thrown: 'the input',
      logged: [
        [
          'debug',
          '[DEBUG] Updating enhancement - URL: /sap/bc/adt/enhancements/enhoxhh/ze/source/main?lockHandle=L',
        ],
        ['debug', '[DEBUG] Updating enhancement - Method: PUT'],
        ['debug', '[DEBUG] Updating enhancement - Headers: {}'],
        ['debug', '[DEBUG] Updating enhancement - Source code length: 1'],
        ['error', '[ERROR] Update enhancement failed - Status: 201'],
        ['error', '[ERROR] Update enhancement failed - StatusText: Refused'],
        [
          'error',
          '[ERROR] Update enhancement failed - Response headers: {\n  "content-length": "0",\n  "sap-authenticated": "true",\n  "sap-adt-saplb": "REDACTED",\n  "location": "/sap/bc/adt/abapunit/runs/FA53C505DD7B1FD1ABB859F1193D5D44",\n  "sap-cache-control": "+0",\n  "sap-isc-uagent": "0",\n  "x-sap-adt-profiling": "server-time=320388",\n  "sap-server": "true",\n  "sap-perf-fesrec": "322192.000000",\n  "connection": "close"\n}',
        ],
        [
          'error',
          '[ERROR] Update enhancement failed - Response data (first 1000 chars):',
          '',
        ],
      ],
    },
    'refusal-unittest-run-failing--02-runs-fa53c505dd7b1fd1abb859f1193d5d44.json':
      {
        thrown: 'the input',
        logged: [
          [
            'debug',
            '[DEBUG] Updating enhancement - URL: /sap/bc/adt/enhancements/enhoxhh/ze/source/main?lockHandle=L',
          ],
          ['debug', '[DEBUG] Updating enhancement - Method: PUT'],
          ['debug', '[DEBUG] Updating enhancement - Headers: {}'],
          ['debug', '[DEBUG] Updating enhancement - Source code length: 1'],
          ['error', '[ERROR] Update enhancement failed - Status: 200'],
          ['error', '[ERROR] Update enhancement failed - StatusText: Refused'],
          [
            'error',
            '[ERROR] Update enhancement failed - Response headers: {\n  "content-type": "application/vnd.sap.adt.api.abapunit.run-status.v1+xml; charset=utf-8",\n  "content-length": "883",\n  "sap-authenticated": "true",\n  "sap-adt-saplb": "REDACTED",\n  "sap-cache-control": "+0",\n  "sap-isc-uagent": "0",\n  "x-sap-adt-profiling": "server-time=4058",\n  "sap-server": "true",\n  "sap-perf-fesrec": "5864.000000",\n  "connection": "close"\n}',
          ],
          [
            'error',
            '[ERROR] Update enhancement failed - Response data (first 1000 chars):',
            '<?xml version="1.0" encoding="utf-8"?>\n<aunit:run title="LTC_PROBE" context="MCP ABAP ADT Client" xmlns:aunit="http://www.sap.com/adt/api/aunit">\n  <aunit:progress status="FINISHED" percentage="100"/>\n  <aunit:executedBy user="SAPUSER01"/>\n  <aunit:time started="2026-09-11T09:26:05Z" ended="2026-09-11T09:26:06Z"/>\n  <atom:link href="/sap/bc/adt/abapunit/results/FA53C505DD7B1FD1ABB859F1193D5D44" rel="http://www.sap.com/adt/relations/api/abapunit/run-result" type="application/vnd.sap.adt.api.junit.run-result.v1+xml" title="Run Result (JUnit Format)" xmlns:atom="http://www.w3.org/2005/Atom"/>\n  <atom:link href="/sap/bc/adt/abapunit/results/FA53C505DD7B1FD1ABB859F1193D5D44" rel="http://www.sap.com/adt/relations/api/abapunit/run-result" type="application/vnd.sap.adt.api.abapunit.run-result.v1+xml" title="Run Result (ABAP Unit Format)" xmlns:atom="http://www.w3.org/2005/Atom"/>\n</aunit:run>\n',
          ],
        ],
      },
    'refusal-unittest-run-failing--03-results-fa53c505dd7b1fd1abb859f1193d5d44.json':
      {
        thrown: 'the input',
        logged: [
          [
            'debug',
            '[DEBUG] Updating enhancement - URL: /sap/bc/adt/enhancements/enhoxhh/ze/source/main?lockHandle=L',
          ],
          ['debug', '[DEBUG] Updating enhancement - Method: PUT'],
          ['debug', '[DEBUG] Updating enhancement - Headers: {}'],
          ['debug', '[DEBUG] Updating enhancement - Source code length: 1'],
          ['error', '[ERROR] Update enhancement failed - Status: 200'],
          ['error', '[ERROR] Update enhancement failed - StatusText: Refused'],
          [
            'error',
            '[ERROR] Update enhancement failed - Response headers: {\n  "content-type": "application/vnd.sap.adt.api.abapunit.run-result.v1+xml; charset=utf-8",\n  "content-length": "527",\n  "sap-authenticated": "true",\n  "sap-adt-saplb": "REDACTED",\n  "sap-cache-control": "+0",\n  "sap-isc-uagent": "0",\n  "x-sap-adt-profiling": "server-time=76474",\n  "sap-server": "true",\n  "sap-perf-fesrec": "79423.000000",\n  "connection": "close"\n}',
          ],
          [
            'error',
            '[ERROR] Update enhancement failed - Response data (first 1000 chars):',
            '<?xml version="1.0" encoding="utf-8"?>\n<aunit:runResult xmlns:aunit="http://www.sap.com/adt/aunit">\n  <program adtcore:uri="/sap/bc/adt/oo/classes/zmcp_bld_ut01" adtcore:type="CLAS/OC" adtcore:name="ZMCP_BLD_UT01" uriType="semantic" xmlns:adtcore="http://www.sap.com/adt/core">\n    <testClasses>\n      <testClass adtcore:uri="/sap/bc/adt/oo/classes/zmcp_bld_ut01#testclass=LTC_PROBE" adtcore:type="CLAS/OP" adtcore:name="LTC_PROBE" uriType="semantic" durationCategory="short" riskLevel="harmless">\n        <testMethods>\n          <testMethod adtcore:uri="/sap/bc/adt/oo/classes/zmcp_bld_ut01#testclass=LTC_PROBE;testmethod=TEST_METHOD" adtcore:type="CLAS/OLI" adtcore:name="TEST_METHOD" executionTime="0.13" uriType="semantic" unit="s">\n            <alerts>\n              <alert kind="failedAssertion" severity="critical">\n                <title>Critical Assertion Error: \'deliberate failure for the corpus\'</title>\n                <details>\n                  <detail text="True expected"/>\n         ',
          ],
        ],
      },
    'refusal-validation-name-taken-class--01-validation-objectname.json': {
      thrown: 'the input',
      logged: [
        [
          'debug',
          '[DEBUG] Updating enhancement - URL: /sap/bc/adt/enhancements/enhoxhh/ze/source/main?lockHandle=L',
        ],
        ['debug', '[DEBUG] Updating enhancement - Method: PUT'],
        ['debug', '[DEBUG] Updating enhancement - Headers: {}'],
        ['debug', '[DEBUG] Updating enhancement - Source code length: 1'],
        ['error', '[ERROR] Update enhancement failed - Status: 400'],
        ['error', '[ERROR] Update enhancement failed - StatusText: Refused'],
        [
          'error',
          '[ERROR] Update enhancement failed - Response headers: {\n  "content-type": "application/xml",\n  "content-length": "552",\n  "sap-authenticated": "true",\n  "sap-adt-saplb": "REDACTED",\n  "sap-cache-control": "+0",\n  "sap-isc-uagent": "0",\n  "x-sap-adt-profiling": "server-time=24175",\n  "sap-server": "true",\n  "sap-perf-fesrec": "31146.000000",\n  "connection": "close"\n}',
        ],
        [
          'error',
          '[ERROR] Update enhancement failed - Response data (first 1000 chars):',
          '<?xml version="1.0" encoding="utf-8"?>\n<exc:exception xmlns:exc="http://www.sap.com/abapxml/types/communicationframework">\n  <namespace id="com.sap.adt"/>\n  <type id="InvalidClifName"/>\n  <message lang="EN">Class ZBP_MCP_SHR_I_ROOT already exists</message>\n  <localizedMessage lang="EN">Class ZBP_MCP_SHR_I_ROOT already exists</localizedMessage>\n  <properties>\n    <entry key="LONGTEXT"/>\n    <entry key="T100KEY-ID">OO</entry>\n    <entry key="T100KEY-NO">002</entry>\n    <entry key="T100KEY-V1">Class</entry>\n    <entry key="T100KEY-V2">ZBP_MCP_SHR_I_ROOT</entry>\n  </properties>\n</exc:exception>\n',
        ],
      ],
    },
    'refusal-validation-name-taken-ddl--01-ddl-validation.json': {
      thrown: 'the input',
      logged: [
        [
          'debug',
          '[DEBUG] Updating enhancement - URL: /sap/bc/adt/enhancements/enhoxhh/ze/source/main?lockHandle=L',
        ],
        ['debug', '[DEBUG] Updating enhancement - Method: PUT'],
        ['debug', '[DEBUG] Updating enhancement - Headers: {}'],
        ['debug', '[DEBUG] Updating enhancement - Source code length: 1'],
        ['error', '[ERROR] Update enhancement failed - Status: 200'],
        ['error', '[ERROR] Update enhancement failed - StatusText: Refused'],
        [
          'error',
          '[ERROR] Update enhancement failed - Response headers: {\n  "content-type": "application/vnd.sap.as+xml; charset=utf-8; dataname=com.sap.adt.StatusMessage",\n  "content-length": "259",\n  "sap-authenticated": "true",\n  "sap-adt-saplb": "REDACTED",\n  "sap-cache-control": "+0",\n  "sap-isc-uagent": "0",\n  "x-sap-adt-profiling": "server-time=26801",\n  "sap-server": "true",\n  "sap-perf-fesrec": "33044.000000",\n  "connection": "close"\n}',
        ],
        [
          'error',
          '[ERROR] Update enhancement failed - Response data (first 1000 chars):',
          '<?xml version="1.0" encoding="utf-8"?>\n<asx:abap version="1.0" xmlns:asx="http://www.sap.com/abapxml">\n  <asx:values>\n    <DATA>\n      <SEVERITY>ERROR</SEVERITY>\n      <SHORT_TEXT>Data definition ZMCP_SHR_I_ROOT already exists</SHORT_TEXT>\n      <LONG_TEXT/>\n    </DATA>\n  </asx:values>\n</asx:abap>\n',
        ],
      ],
    },
    'refusal-validation-name-taken-domain--01-domains-validation.json': {
      thrown: 'the input',
      logged: [
        [
          'debug',
          '[DEBUG] Updating enhancement - URL: /sap/bc/adt/enhancements/enhoxhh/ze/source/main?lockHandle=L',
        ],
        ['debug', '[DEBUG] Updating enhancement - Method: PUT'],
        ['debug', '[DEBUG] Updating enhancement - Headers: {}'],
        ['debug', '[DEBUG] Updating enhancement - Source code length: 1'],
        ['error', '[ERROR] Update enhancement failed - Status: 400'],
        ['error', '[ERROR] Update enhancement failed - StatusText: Refused'],
        [
          'error',
          '[ERROR] Update enhancement failed - Response headers: {\n  "content-type": "application/xml",\n  "content-length": "549",\n  "sap-authenticated": "true",\n  "sap-adt-saplb": "REDACTED",\n  "sap-cache-control": "+0",\n  "sap-isc-uagent": "0",\n  "x-sap-adt-profiling": "server-time=65694",\n  "sap-server": "true",\n  "sap-perf-fesrec": "72575.000000",\n  "connection": "close"\n}',
        ],
        [
          'error',
          '[ERROR] Update enhancement failed - Response data (first 1000 chars):',
          '<?xml version="1.0" encoding="utf-8"?>\n<exc:exception xmlns:exc="http://www.sap.com/abapxml/types/communicationframework">\n  <namespace id="com.sap.adt"/>\n  <type id="InvalidObjName"/>\n  <message lang="EN">Domain with the name MANDT already exists</message>\n  <localizedMessage lang="EN">Domain with the name MANDT already exists</localizedMessage>\n  <properties>\n    <entry key="LONGTEXT"/>\n    <entry key="T100KEY-ID">SWB_TOOL</entry>\n    <entry key="T100KEY-NO">016</entry>\n    <entry key="T100KEY-V1">Domain</entry>\n    <entry key="T100KEY-V2">MANDT</entry>\n  </properties>\n</exc:exception>\n',
        ],
      ],
    },
    'refusal-validation-name-taken-functiongroup--01-functions-validation.json':
      {
        thrown: 'the input',
        logged: [
          [
            'debug',
            '[DEBUG] Updating enhancement - URL: /sap/bc/adt/enhancements/enhoxhh/ze/source/main?lockHandle=L',
          ],
          ['debug', '[DEBUG] Updating enhancement - Method: PUT'],
          ['debug', '[DEBUG] Updating enhancement - Headers: {}'],
          ['debug', '[DEBUG] Updating enhancement - Source code length: 1'],
          ['error', '[ERROR] Update enhancement failed - Status: 200'],
          ['error', '[ERROR] Update enhancement failed - StatusText: Refused'],
          [
            'error',
            '[ERROR] Update enhancement failed - Response headers: {\n  "content-type": "application/vnd.sap.as+xml; charset=utf-8; dataname=com.sap.adt.StatusMessage",\n  "content-length": "256",\n  "sap-authenticated": "true",\n  "sap-adt-saplb": "REDACTED",\n  "sap-cache-control": "+0",\n  "sap-isc-uagent": "0",\n  "x-sap-adt-profiling": "server-time=52453",\n  "sap-server": "true",\n  "sap-perf-fesrec": "58754.000000",\n  "connection": "close"\n}',
          ],
          [
            'error',
            '[ERROR] Update enhancement failed - Response data (first 1000 chars):',
            '<?xml version="1.0" encoding="utf-8"?>\n<asx:abap version="1.0" xmlns:asx="http://www.sap.com/abapxml">\n  <asx:values>\n    <DATA>\n      <SEVERITY>ERROR</SEVERITY>\n      <SHORT_TEXT>Function group ZMCP_SHR_FGRP already exists</SHORT_TEXT>\n      <LONG_TEXT/>\n    </DATA>\n  </asx:values>\n</asx:abap>\n',
          ],
        ],
      },
    'refusal-validation-name-taken-table--01-tables-validation.json': {
      thrown: 'the input',
      logged: [
        [
          'debug',
          '[DEBUG] Updating enhancement - URL: /sap/bc/adt/enhancements/enhoxhh/ze/source/main?lockHandle=L',
        ],
        ['debug', '[DEBUG] Updating enhancement - Method: PUT'],
        ['debug', '[DEBUG] Updating enhancement - Headers: {}'],
        ['debug', '[DEBUG] Updating enhancement - Source code length: 1'],
        ['error', '[ERROR] Update enhancement failed - Status: 400'],
        ['error', '[ERROR] Update enhancement failed - StatusText: Refused'],
        [
          'error',
          '[ERROR] Update enhancement failed - Response headers: {\n  "content-type": "application/xml",\n  "content-length": "600",\n  "sap-authenticated": "true",\n  "sap-adt-saplb": "REDACTED",\n  "sap-cache-control": "+0",\n  "sap-isc-uagent": "0",\n  "x-sap-adt-profiling": "server-time=44799",\n  "sap-server": "true",\n  "sap-perf-fesrec": "51188.000000",\n  "connection": "close"\n}',
        ],
        [
          'error',
          '[ERROR] Update enhancement failed - Response data (first 1000 chars):',
          '<?xml version="1.0" encoding="utf-8"?>\n<exc:exception xmlns:exc="http://www.sap.com/abapxml/types/communicationframework">\n  <namespace id="com.sap.adt"/>\n  <type id="InvalidObjName"/>\n  <message lang="EN">Database Table with the name ZMCP_SHR_RTABL already exists</message>\n  <localizedMessage lang="EN">Database Table with the name ZMCP_SHR_RTABL already exists</localizedMessage>\n  <properties>\n    <entry key="LONGTEXT"/>\n    <entry key="T100KEY-ID">SWB_TOOL</entry>\n    <entry key="T100KEY-NO">016</entry>\n    <entry key="T100KEY-V1">Database Table</entry>\n    <entry key="T100KEY-V2">ZMCP_SHR_RTABL</entry>\n  </properties>\n</exc:exception>\n',
        ],
      ],
    },
    'refusal-write-not-locked--01-update-source.json': {
      thrown: 'the input',
      logged: [
        [
          'debug',
          '[DEBUG] Updating enhancement - URL: /sap/bc/adt/enhancements/enhoxhh/ze/source/main?lockHandle=L',
        ],
        ['debug', '[DEBUG] Updating enhancement - Method: PUT'],
        ['debug', '[DEBUG] Updating enhancement - Headers: {}'],
        ['debug', '[DEBUG] Updating enhancement - Source code length: 1'],
        ['error', '[ERROR] Update enhancement failed - Status: 423'],
        ['error', '[ERROR] Update enhancement failed - StatusText: Refused'],
        [
          'error',
          '[ERROR] Update enhancement failed - Response headers: {\n  "content-type": "application/xml",\n  "content-length": "707",\n  "sap-authenticated": "true",\n  "sap-adt-saplb": "REDACTED",\n  "sap-cache-control": "+0",\n  "sap-isc-uagent": "0",\n  "x-sap-adt-profiling": "server-time=16029",\n  "sap-server": "true",\n  "sap-perf-fesrec": "17751.000000",\n  "connection": "close"\n}',
        ],
        [
          'error',
          '[ERROR] Update enhancement failed - Response data (first 1000 chars):',
          '<?xml version="1.0" encoding="utf-8"?>\n<exc:exception xmlns:exc="http://www.sap.com/abapxml/types/communicationframework">\n  <namespace id="com.sap.adt"/>\n  <type id="ExceptionResourceInvalidLockHandle"/>\n  <message lang="EN">Resource CLASS ZMCP_BLD_ANSCH01 is not locked (invalid lock handle: ZZ_INVALID_LOCK_HANDLE_0001)</message>\n  <localizedMessage lang="EN">Resource CLASS ZMCP_BLD_ANSCH01 is not locked (invalid lock handle: ZZ_INVALID_LOCK_HANDLE_0001)</localizedMessage>\n  <properties>\n    <entry key="T100KEY-ID">SADT_RESOURCE</entry>\n    <entry key="T100KEY-NO">026</entry>\n    <entry key="T100KEY-V1">CLASS</entry>\n    <entry key="T100KEY-V2">ZMCP_BLD_ANSCH01</entry>\n    <entry key="T100KEY-V3">ZZ_INVALID_LOCK_HANDLE_0001</entry>\n    <entry key="LONGTEXT">&lt;HTML&gt;&lt;HEAD&gt;&lt;TITLE&gt;Conversion of SAPscript Text EU510 to HTML&lt;/TITLE&gt;&lt;META http-equiv="Content-Type" content="text/html; charset=utf-8"&gt;&lt;/HEAD&gt;&lt;BODY&gt;&lt;P&gt;&lt;STRONG&gt;User SAPUSER01 is',
        ],
      ],
    },
    'an Error with a response': {
      thrown: 'the input',
      logged: [
        [
          'debug',
          '[DEBUG] Updating enhancement - URL: /sap/bc/adt/enhancements/enhoxhh/ze/source/main?lockHandle=L',
        ],
        ['debug', '[DEBUG] Updating enhancement - Method: PUT'],
        ['debug', '[DEBUG] Updating enhancement - Headers: {}'],
        ['debug', '[DEBUG] Updating enhancement - Source code length: 1'],
        ['error', '[ERROR] Update enhancement failed - Status: 415'],
        [
          'error',
          '[ERROR] Update enhancement failed - StatusText: Unsupported Media Type',
        ],
        [
          'error',
          '[ERROR] Update enhancement failed - Response headers: {\n  "content-type": "text/plain"\n}',
        ],
        [
          'error',
          '[ERROR] Update enhancement failed - Response data (first 1000 chars):',
          'Supported Media Types: application/xml, text/plain',
        ],
      ],
    },
    'an inherited response': {
      thrown: 'the input',
      logged: [
        [
          'debug',
          '[DEBUG] Updating enhancement - URL: /sap/bc/adt/enhancements/enhoxhh/ze/source/main?lockHandle=L',
        ],
        ['debug', '[DEBUG] Updating enhancement - Method: PUT'],
        ['debug', '[DEBUG] Updating enhancement - Headers: {}'],
        ['debug', '[DEBUG] Updating enhancement - Source code length: 1'],
        ['error', '[ERROR] Update enhancement failed - Status: 415'],
        [
          'error',
          '[ERROR] Update enhancement failed - StatusText: Unsupported Media Type',
        ],
        [
          'error',
          '[ERROR] Update enhancement failed - Response headers: {\n  "content-type": "text/plain"\n}',
        ],
        [
          'error',
          '[ERROR] Update enhancement failed - Response data (first 1000 chars):',
          'Supported Media Types: application/xml, text/plain',
        ],
      ],
    },
    'a getter response': {
      thrown: 'the input',
      logged: [
        [
          'debug',
          '[DEBUG] Updating enhancement - URL: /sap/bc/adt/enhancements/enhoxhh/ze/source/main?lockHandle=L',
        ],
        ['debug', '[DEBUG] Updating enhancement - Method: PUT'],
        ['debug', '[DEBUG] Updating enhancement - Headers: {}'],
        ['debug', '[DEBUG] Updating enhancement - Source code length: 1'],
        ['error', '[ERROR] Update enhancement failed - Status: 403'],
        [
          'error',
          '[ERROR] Update enhancement failed - StatusText: Unsupported Media Type',
        ],
        [
          'error',
          '[ERROR] Update enhancement failed - Response headers: {\n  "content-type": "text/plain"\n}',
        ],
        [
          'error',
          '[ERROR] Update enhancement failed - Response data (first 1000 chars):',
          'Supported Media Types: application/xml, text/plain',
        ],
      ],
    },
    'a status of its own': {
      thrown: 'the input',
      logged: [
        [
          'debug',
          '[DEBUG] Updating enhancement - URL: /sap/bc/adt/enhancements/enhoxhh/ze/source/main?lockHandle=L',
        ],
        ['debug', '[DEBUG] Updating enhancement - Method: PUT'],
        ['debug', '[DEBUG] Updating enhancement - Headers: {}'],
        ['debug', '[DEBUG] Updating enhancement - Source code length: 1'],
      ],
    },
    'a string': {
      thrown: 'the input',
      logged: [
        [
          'debug',
          '[DEBUG] Updating enhancement - URL: /sap/bc/adt/enhancements/enhoxhh/ze/source/main?lockHandle=L',
        ],
        ['debug', '[DEBUG] Updating enhancement - Method: PUT'],
        ['debug', '[DEBUG] Updating enhancement - Headers: {}'],
        ['debug', '[DEBUG] Updating enhancement - Source code length: 1'],
      ],
    },
    'a number': {
      thrown: 'the input',
      logged: [
        [
          'debug',
          '[DEBUG] Updating enhancement - URL: /sap/bc/adt/enhancements/enhoxhh/ze/source/main?lockHandle=L',
        ],
        ['debug', '[DEBUG] Updating enhancement - Method: PUT'],
        ['debug', '[DEBUG] Updating enhancement - Headers: {}'],
        ['debug', '[DEBUG] Updating enhancement - Source code length: 1'],
      ],
    },
    true: {
      thrown: 'the input',
      logged: [
        [
          'debug',
          '[DEBUG] Updating enhancement - URL: /sap/bc/adt/enhancements/enhoxhh/ze/source/main?lockHandle=L',
        ],
        ['debug', '[DEBUG] Updating enhancement - Method: PUT'],
        ['debug', '[DEBUG] Updating enhancement - Headers: {}'],
        ['debug', '[DEBUG] Updating enhancement - Source code length: 1'],
      ],
    },
    undefined: {
      thrown: 'the input',
      logged: [
        [
          'debug',
          '[DEBUG] Updating enhancement - URL: /sap/bc/adt/enhancements/enhoxhh/ze/source/main?lockHandle=L',
        ],
        ['debug', '[DEBUG] Updating enhancement - Method: PUT'],
        ['debug', '[DEBUG] Updating enhancement - Headers: {}'],
        ['debug', '[DEBUG] Updating enhancement - Source code length: 1'],
      ],
    },
    null: {
      thrown: 'the input',
      logged: [
        [
          'debug',
          '[DEBUG] Updating enhancement - URL: /sap/bc/adt/enhancements/enhoxhh/ze/source/main?lockHandle=L',
        ],
        ['debug', '[DEBUG] Updating enhancement - Method: PUT'],
        ['debug', '[DEBUG] Updating enhancement - Headers: {}'],
        ['debug', '[DEBUG] Updating enhancement - Source code length: 1'],
      ],
    },
  },
  'a thrown value is read as before function group create 1': {
    'refusal-activation-fails--01-activation.json': {
      thrown: 'the input',
      logged: [
        [
          'debug',
          '[FunctionGroup create] systemContext:',
          {
            finalMasterSystem: undefined,
            finalResponsible: undefined,
            willIncludeMasterSystem: false,
            willIncludeResponsible: false,
            masterSystemAttr: '(not included)',
            responsibleAttr: '(not included)',
          },
        ],
        [
          'debug',
          '[DEBUG] Creating FunctionGroup - URL: /sap/bc/adt/functions/groups',
        ],
        ['debug', '[DEBUG] Creating FunctionGroup - Method: POST'],
        ['debug', '[DEBUG] Creating FunctionGroup - Headers: {}'],
        [
          'debug',
          '[DEBUG] Creating FunctionGroup - Body (first 500 chars): <?xml version="1.0" encoding="UTF-8"?>\n<group:abapFunctionGroup xmlns:group="http://www.sap.com/adt/functions/groups" xmlns:adtcore="http://www.sap.com/adt/core" adtcore:description="d" adtcore:name="ZFG" adtcore:type="FUGR/F">\n  <adtcore:packageRef adtcore:name="P"/>\n</group:abapFunctionGroup>',
        ],
        ['error', '[ERROR] Create FunctionGroup failed - Status: 200'],
        ['error', '[ERROR] Create FunctionGroup failed - StatusText: Refused'],
        [
          'error',
          '[ERROR] Create FunctionGroup failed - Response headers: {\n  "content-type": "application/xml; charset=utf-8",\n  "content-length": "621",\n  "sap-authenticated": "true",\n  "sap-adt-saplb": "REDACTED",\n  "sap-cache-control": "+0",\n  "sap-isc-uagent": "0",\n  "x-sap-adt-profiling": "server-time=584321",\n  "sap-server": "true",\n  "sap-perf-fesrec": "586035.000000",\n  "connection": "close"\n}',
        ],
        [
          'error',
          '[ERROR] Create FunctionGroup failed - Response data (first 1000 chars):',
          '<?xml version="1.0" encoding="utf-8"?>\n<chkl:messages xmlns:chkl="http://www.sap.com/abapxml/checklist">\n  <chkl:properties checkExecuted="true" activationExecuted="false" generationExecuted="false"/>\n  <msg objDescr="Class ZMCP_BLD_ANSCH01, Method SAY_HELLO" type="E" line="1" href="/sap/bc/adt/oo/classes/zmcp_bld_ansch01/source/main#start=15,24;end=15,50" code="MESSAGE(GTH)" forceSupported="true">\n    <shortText>\n      <txt>Type "STRONG_BUT_NOT_A_REAL_TYPE" is unknown.</txt>\n    </shortText>\n    <atom:link href="art.syntax:GTH" rel="http://www.sap.com/adt/categories/quickfixes" xmlns:atom="http://www.w3.org/2005/Atom"/>\n  </msg>\n</chkl:messages>\n',
        ],
      ],
    },
    'refusal-application-job-catalog-absent-abap-cloud--01-object.json': {
      thrown: 'the input',
      logged: [
        [
          'debug',
          '[FunctionGroup create] systemContext:',
          {
            finalMasterSystem: undefined,
            finalResponsible: undefined,
            willIncludeMasterSystem: false,
            willIncludeResponsible: false,
            masterSystemAttr: '(not included)',
            responsibleAttr: '(not included)',
          },
        ],
        [
          'debug',
          '[DEBUG] Creating FunctionGroup - URL: /sap/bc/adt/functions/groups',
        ],
        ['debug', '[DEBUG] Creating FunctionGroup - Method: POST'],
        ['debug', '[DEBUG] Creating FunctionGroup - Headers: {}'],
        [
          'debug',
          '[DEBUG] Creating FunctionGroup - Body (first 500 chars): <?xml version="1.0" encoding="UTF-8"?>\n<group:abapFunctionGroup xmlns:group="http://www.sap.com/adt/functions/groups" xmlns:adtcore="http://www.sap.com/adt/core" adtcore:description="d" adtcore:name="ZFG" adtcore:type="FUGR/F">\n  <adtcore:packageRef adtcore:name="P"/>\n</group:abapFunctionGroup>',
        ],
        ['error', '[ERROR] Create FunctionGroup failed - Status: 404'],
        ['error', '[ERROR] Create FunctionGroup failed - StatusText: Refused'],
        [
          'error',
          '[ERROR] Create FunctionGroup failed - Response headers: {\n  "content-type": "application/xml"\n}',
        ],
        [
          'error',
          '[ERROR] Create FunctionGroup failed - Response data (first 1000 chars):',
          '<?xml version="1.0" encoding="utf-8"?><exc:exception xmlns:exc="http://www.sap.com/abapxml/types/communicationframework"><namespace id="com.sap.adt"/><type id="ExceptionResourceNotFound"/><message lang="EN">Error while importing object ZZNOOBJ from the database</message><localizedMessage lang="EN">Error while importing object ZZNOOBJ from the database</localizedMessage><properties><entry key="T100KEY-ID">SWB_TOOL</entry><entry key="T100KEY-NO">025</entry><entry key="T100KEY-V1">ZZNOOBJ</entry></properties></exc:exception>',
        ],
      ],
    },
    'refusal-application-job-catalog-absent-abap-cloud--02-source.json': {
      thrown: 'the input',
      logged: [
        [
          'debug',
          '[FunctionGroup create] systemContext:',
          {
            finalMasterSystem: undefined,
            finalResponsible: undefined,
            willIncludeMasterSystem: false,
            willIncludeResponsible: false,
            masterSystemAttr: '(not included)',
            responsibleAttr: '(not included)',
          },
        ],
        [
          'debug',
          '[DEBUG] Creating FunctionGroup - URL: /sap/bc/adt/functions/groups',
        ],
        ['debug', '[DEBUG] Creating FunctionGroup - Method: POST'],
        ['debug', '[DEBUG] Creating FunctionGroup - Headers: {}'],
        [
          'debug',
          '[DEBUG] Creating FunctionGroup - Body (first 500 chars): <?xml version="1.0" encoding="UTF-8"?>\n<group:abapFunctionGroup xmlns:group="http://www.sap.com/adt/functions/groups" xmlns:adtcore="http://www.sap.com/adt/core" adtcore:description="d" adtcore:name="ZFG" adtcore:type="FUGR/F">\n  <adtcore:packageRef adtcore:name="P"/>\n</group:abapFunctionGroup>',
        ],
        ['error', '[ERROR] Create FunctionGroup failed - Status: 404'],
        ['error', '[ERROR] Create FunctionGroup failed - StatusText: Refused'],
        [
          'error',
          '[ERROR] Create FunctionGroup failed - Response headers: {\n  "content-type": "application/xml"\n}',
        ],
        [
          'error',
          '[ERROR] Create FunctionGroup failed - Response data (first 1000 chars):',
          '<?xml version="1.0" encoding="utf-8"?><exc:exception xmlns:exc="http://www.sap.com/abapxml/types/communicationframework"><namespace id="com.sap.adt"/><type id="ExceptionResourceNotFound"/><message lang="EN">Inactive version for SAJC ZZNOOBJ does not exist</message><localizedMessage lang="EN">Inactive version for SAJC ZZNOOBJ does not exist</localizedMessage><properties><entry key="T100KEY-ID">SWB_TOOL</entry><entry key="T100KEY-NO">024</entry><entry key="T100KEY-V1">SAJC</entry><entry key="T100KEY-V2">ZZNOOBJ</entry></properties></exc:exception>',
        ],
      ],
    },
    'refusal-application-job-catalog-absent-s4-2025--01-object.json': {
      thrown: 'the input',
      logged: [
        [
          'debug',
          '[FunctionGroup create] systemContext:',
          {
            finalMasterSystem: undefined,
            finalResponsible: undefined,
            willIncludeMasterSystem: false,
            willIncludeResponsible: false,
            masterSystemAttr: '(not included)',
            responsibleAttr: '(not included)',
          },
        ],
        [
          'debug',
          '[DEBUG] Creating FunctionGroup - URL: /sap/bc/adt/functions/groups',
        ],
        ['debug', '[DEBUG] Creating FunctionGroup - Method: POST'],
        ['debug', '[DEBUG] Creating FunctionGroup - Headers: {}'],
        [
          'debug',
          '[DEBUG] Creating FunctionGroup - Body (first 500 chars): <?xml version="1.0" encoding="UTF-8"?>\n<group:abapFunctionGroup xmlns:group="http://www.sap.com/adt/functions/groups" xmlns:adtcore="http://www.sap.com/adt/core" adtcore:description="d" adtcore:name="ZFG" adtcore:type="FUGR/F">\n  <adtcore:packageRef adtcore:name="P"/>\n</group:abapFunctionGroup>',
        ],
        ['error', '[ERROR] Create FunctionGroup failed - Status: 404'],
        ['error', '[ERROR] Create FunctionGroup failed - StatusText: Refused'],
        [
          'error',
          '[ERROR] Create FunctionGroup failed - Response headers: {\n  "content-type": "application/xml"\n}',
        ],
        [
          'error',
          '[ERROR] Create FunctionGroup failed - Response data (first 1000 chars):',
          '<?xml version="1.0" encoding="utf-8"?><exc:exception xmlns:exc="http://www.sap.com/abapxml/types/communicationframework"><namespace id="com.sap.adt"/><type id="ExceptionResourceNotFound"/><message lang="EN">Error while importing object ZZNOOBJ from the database</message><localizedMessage lang="EN">Error while importing object ZZNOOBJ from the database</localizedMessage><properties><entry key="T100KEY-ID">SWB_TOOL</entry><entry key="T100KEY-NO">025</entry><entry key="T100KEY-V1">ZZNOOBJ</entry></properties></exc:exception>',
        ],
      ],
    },
    'refusal-application-job-catalog-absent-s4-2025--02-source.json': {
      thrown: 'the input',
      logged: [
        [
          'debug',
          '[FunctionGroup create] systemContext:',
          {
            finalMasterSystem: undefined,
            finalResponsible: undefined,
            willIncludeMasterSystem: false,
            willIncludeResponsible: false,
            masterSystemAttr: '(not included)',
            responsibleAttr: '(not included)',
          },
        ],
        [
          'debug',
          '[DEBUG] Creating FunctionGroup - URL: /sap/bc/adt/functions/groups',
        ],
        ['debug', '[DEBUG] Creating FunctionGroup - Method: POST'],
        ['debug', '[DEBUG] Creating FunctionGroup - Headers: {}'],
        [
          'debug',
          '[DEBUG] Creating FunctionGroup - Body (first 500 chars): <?xml version="1.0" encoding="UTF-8"?>\n<group:abapFunctionGroup xmlns:group="http://www.sap.com/adt/functions/groups" xmlns:adtcore="http://www.sap.com/adt/core" adtcore:description="d" adtcore:name="ZFG" adtcore:type="FUGR/F">\n  <adtcore:packageRef adtcore:name="P"/>\n</group:abapFunctionGroup>',
        ],
        ['error', '[ERROR] Create FunctionGroup failed - Status: 404'],
        ['error', '[ERROR] Create FunctionGroup failed - StatusText: Refused'],
        [
          'error',
          '[ERROR] Create FunctionGroup failed - Response headers: {\n  "content-type": "application/xml"\n}',
        ],
        [
          'error',
          '[ERROR] Create FunctionGroup failed - Response data (first 1000 chars):',
          '<?xml version="1.0" encoding="utf-8"?><exc:exception xmlns:exc="http://www.sap.com/abapxml/types/communicationframework"><namespace id="com.sap.adt"/><type id="ExceptionResourceNotFound"/><message lang="EN">Inactive version for SAJC ZZNOOBJ does not exist</message><localizedMessage lang="EN">Inactive version for SAJC ZZNOOBJ does not exist</localizedMessage><properties><entry key="T100KEY-ID">SWB_TOOL</entry><entry key="T100KEY-NO">024</entry><entry key="T100KEY-V1">SAJC</entry><entry key="T100KEY-V2">ZZNOOBJ</entry></properties></exc:exception>',
        ],
      ],
    },
    'refusal-application-job-template-absent-abap-cloud--01-object.json': {
      thrown: 'the input',
      logged: [
        [
          'debug',
          '[FunctionGroup create] systemContext:',
          {
            finalMasterSystem: undefined,
            finalResponsible: undefined,
            willIncludeMasterSystem: false,
            willIncludeResponsible: false,
            masterSystemAttr: '(not included)',
            responsibleAttr: '(not included)',
          },
        ],
        [
          'debug',
          '[DEBUG] Creating FunctionGroup - URL: /sap/bc/adt/functions/groups',
        ],
        ['debug', '[DEBUG] Creating FunctionGroup - Method: POST'],
        ['debug', '[DEBUG] Creating FunctionGroup - Headers: {}'],
        [
          'debug',
          '[DEBUG] Creating FunctionGroup - Body (first 500 chars): <?xml version="1.0" encoding="UTF-8"?>\n<group:abapFunctionGroup xmlns:group="http://www.sap.com/adt/functions/groups" xmlns:adtcore="http://www.sap.com/adt/core" adtcore:description="d" adtcore:name="ZFG" adtcore:type="FUGR/F">\n  <adtcore:packageRef adtcore:name="P"/>\n</group:abapFunctionGroup>',
        ],
        ['error', '[ERROR] Create FunctionGroup failed - Status: 404'],
        ['error', '[ERROR] Create FunctionGroup failed - StatusText: Refused'],
        [
          'error',
          '[ERROR] Create FunctionGroup failed - Response headers: {\n  "content-type": "application/xml"\n}',
        ],
        [
          'error',
          '[ERROR] Create FunctionGroup failed - Response data (first 1000 chars):',
          '<?xml version="1.0" encoding="utf-8"?><exc:exception xmlns:exc="http://www.sap.com/abapxml/types/communicationframework"><namespace id="com.sap.adt"/><type id="ExceptionResourceNotFound"/><message lang="EN">Error while importing object ZZNOOBJ from the database</message><localizedMessage lang="EN">Error while importing object ZZNOOBJ from the database</localizedMessage><properties><entry key="T100KEY-ID">SWB_TOOL</entry><entry key="T100KEY-NO">025</entry><entry key="T100KEY-V1">ZZNOOBJ</entry></properties></exc:exception>',
        ],
      ],
    },
    'refusal-application-job-template-absent-abap-cloud--02-source.json': {
      thrown: 'the input',
      logged: [
        [
          'debug',
          '[FunctionGroup create] systemContext:',
          {
            finalMasterSystem: undefined,
            finalResponsible: undefined,
            willIncludeMasterSystem: false,
            willIncludeResponsible: false,
            masterSystemAttr: '(not included)',
            responsibleAttr: '(not included)',
          },
        ],
        [
          'debug',
          '[DEBUG] Creating FunctionGroup - URL: /sap/bc/adt/functions/groups',
        ],
        ['debug', '[DEBUG] Creating FunctionGroup - Method: POST'],
        ['debug', '[DEBUG] Creating FunctionGroup - Headers: {}'],
        [
          'debug',
          '[DEBUG] Creating FunctionGroup - Body (first 500 chars): <?xml version="1.0" encoding="UTF-8"?>\n<group:abapFunctionGroup xmlns:group="http://www.sap.com/adt/functions/groups" xmlns:adtcore="http://www.sap.com/adt/core" adtcore:description="d" adtcore:name="ZFG" adtcore:type="FUGR/F">\n  <adtcore:packageRef adtcore:name="P"/>\n</group:abapFunctionGroup>',
        ],
        ['error', '[ERROR] Create FunctionGroup failed - Status: 404'],
        ['error', '[ERROR] Create FunctionGroup failed - StatusText: Refused'],
        [
          'error',
          '[ERROR] Create FunctionGroup failed - Response headers: {\n  "content-type": "application/xml"\n}',
        ],
        [
          'error',
          '[ERROR] Create FunctionGroup failed - Response data (first 1000 chars):',
          '<?xml version="1.0" encoding="utf-8"?><exc:exception xmlns:exc="http://www.sap.com/abapxml/types/communicationframework"><namespace id="com.sap.adt"/><type id="ExceptionResourceNotFound"/><message lang="EN">Inactive version for SAJT ZZNOOBJ does not exist</message><localizedMessage lang="EN">Inactive version for SAJT ZZNOOBJ does not exist</localizedMessage><properties><entry key="T100KEY-ID">SWB_TOOL</entry><entry key="T100KEY-NO">024</entry><entry key="T100KEY-V1">SAJT</entry><entry key="T100KEY-V2">ZZNOOBJ</entry></properties></exc:exception>',
        ],
      ],
    },
    'refusal-application-job-template-absent-s4-2025--01-object.json': {
      thrown: 'the input',
      logged: [
        [
          'debug',
          '[FunctionGroup create] systemContext:',
          {
            finalMasterSystem: undefined,
            finalResponsible: undefined,
            willIncludeMasterSystem: false,
            willIncludeResponsible: false,
            masterSystemAttr: '(not included)',
            responsibleAttr: '(not included)',
          },
        ],
        [
          'debug',
          '[DEBUG] Creating FunctionGroup - URL: /sap/bc/adt/functions/groups',
        ],
        ['debug', '[DEBUG] Creating FunctionGroup - Method: POST'],
        ['debug', '[DEBUG] Creating FunctionGroup - Headers: {}'],
        [
          'debug',
          '[DEBUG] Creating FunctionGroup - Body (first 500 chars): <?xml version="1.0" encoding="UTF-8"?>\n<group:abapFunctionGroup xmlns:group="http://www.sap.com/adt/functions/groups" xmlns:adtcore="http://www.sap.com/adt/core" adtcore:description="d" adtcore:name="ZFG" adtcore:type="FUGR/F">\n  <adtcore:packageRef adtcore:name="P"/>\n</group:abapFunctionGroup>',
        ],
        ['error', '[ERROR] Create FunctionGroup failed - Status: 404'],
        ['error', '[ERROR] Create FunctionGroup failed - StatusText: Refused'],
        [
          'error',
          '[ERROR] Create FunctionGroup failed - Response headers: {\n  "content-type": "application/xml"\n}',
        ],
        [
          'error',
          '[ERROR] Create FunctionGroup failed - Response data (first 1000 chars):',
          '<?xml version="1.0" encoding="utf-8"?><exc:exception xmlns:exc="http://www.sap.com/abapxml/types/communicationframework"><namespace id="com.sap.adt"/><type id="ExceptionResourceNotFound"/><message lang="EN">Error while importing object ZZNOOBJ from the database</message><localizedMessage lang="EN">Error while importing object ZZNOOBJ from the database</localizedMessage><properties><entry key="T100KEY-ID">SWB_TOOL</entry><entry key="T100KEY-NO">025</entry><entry key="T100KEY-V1">ZZNOOBJ</entry></properties></exc:exception>',
        ],
      ],
    },
    'refusal-application-job-template-absent-s4-2025--02-source.json': {
      thrown: 'the input',
      logged: [
        [
          'debug',
          '[FunctionGroup create] systemContext:',
          {
            finalMasterSystem: undefined,
            finalResponsible: undefined,
            willIncludeMasterSystem: false,
            willIncludeResponsible: false,
            masterSystemAttr: '(not included)',
            responsibleAttr: '(not included)',
          },
        ],
        [
          'debug',
          '[DEBUG] Creating FunctionGroup - URL: /sap/bc/adt/functions/groups',
        ],
        ['debug', '[DEBUG] Creating FunctionGroup - Method: POST'],
        ['debug', '[DEBUG] Creating FunctionGroup - Headers: {}'],
        [
          'debug',
          '[DEBUG] Creating FunctionGroup - Body (first 500 chars): <?xml version="1.0" encoding="UTF-8"?>\n<group:abapFunctionGroup xmlns:group="http://www.sap.com/adt/functions/groups" xmlns:adtcore="http://www.sap.com/adt/core" adtcore:description="d" adtcore:name="ZFG" adtcore:type="FUGR/F">\n  <adtcore:packageRef adtcore:name="P"/>\n</group:abapFunctionGroup>',
        ],
        ['error', '[ERROR] Create FunctionGroup failed - Status: 404'],
        ['error', '[ERROR] Create FunctionGroup failed - StatusText: Refused'],
        [
          'error',
          '[ERROR] Create FunctionGroup failed - Response headers: {\n  "content-type": "application/xml"\n}',
        ],
        [
          'error',
          '[ERROR] Create FunctionGroup failed - Response data (first 1000 chars):',
          '<?xml version="1.0" encoding="utf-8"?><exc:exception xmlns:exc="http://www.sap.com/abapxml/types/communicationframework"><namespace id="com.sap.adt"/><type id="ExceptionResourceNotFound"/><message lang="EN">Inactive version for SAJT ZZNOOBJ does not exist</message><localizedMessage lang="EN">Inactive version for SAJT ZZNOOBJ does not exist</localizedMessage><properties><entry key="T100KEY-ID">SWB_TOOL</entry><entry key="T100KEY-NO">024</entry><entry key="T100KEY-V1">SAJT</entry><entry key="T100KEY-V2">ZZNOOBJ</entry></properties></exc:exception>',
        ],
      ],
    },
    'refusal-application-log-absent-abap-cloud--01-object.json': {
      thrown: 'the input',
      logged: [
        [
          'debug',
          '[FunctionGroup create] systemContext:',
          {
            finalMasterSystem: undefined,
            finalResponsible: undefined,
            willIncludeMasterSystem: false,
            willIncludeResponsible: false,
            masterSystemAttr: '(not included)',
            responsibleAttr: '(not included)',
          },
        ],
        [
          'debug',
          '[DEBUG] Creating FunctionGroup - URL: /sap/bc/adt/functions/groups',
        ],
        ['debug', '[DEBUG] Creating FunctionGroup - Method: POST'],
        ['debug', '[DEBUG] Creating FunctionGroup - Headers: {}'],
        [
          'debug',
          '[DEBUG] Creating FunctionGroup - Body (first 500 chars): <?xml version="1.0" encoding="UTF-8"?>\n<group:abapFunctionGroup xmlns:group="http://www.sap.com/adt/functions/groups" xmlns:adtcore="http://www.sap.com/adt/core" adtcore:description="d" adtcore:name="ZFG" adtcore:type="FUGR/F">\n  <adtcore:packageRef adtcore:name="P"/>\n</group:abapFunctionGroup>',
        ],
        ['error', '[ERROR] Create FunctionGroup failed - Status: 404'],
        ['error', '[ERROR] Create FunctionGroup failed - StatusText: Refused'],
        [
          'error',
          '[ERROR] Create FunctionGroup failed - Response headers: {\n  "content-type": "application/xml"\n}',
        ],
        [
          'error',
          '[ERROR] Create FunctionGroup failed - Response data (first 1000 chars):',
          '<?xml version="1.0" encoding="utf-8"?><exc:exception xmlns:exc="http://www.sap.com/abapxml/types/communicationframework"><namespace id="com.sap.adt"/><type id="ExceptionResourceNotFound"/><message lang="EN">Object directory entry was not found</message><localizedMessage lang="EN">Object directory entry was not found</localizedMessage><properties><entry key="T100KEY-ID">SEU_MANAGER</entry><entry key="T100KEY-NO">092</entry></properties></exc:exception>',
        ],
      ],
    },
    'refusal-application-log-absent-abap-cloud--02-source.json': {
      thrown: 'the input',
      logged: [
        [
          'debug',
          '[FunctionGroup create] systemContext:',
          {
            finalMasterSystem: undefined,
            finalResponsible: undefined,
            willIncludeMasterSystem: false,
            willIncludeResponsible: false,
            masterSystemAttr: '(not included)',
            responsibleAttr: '(not included)',
          },
        ],
        [
          'debug',
          '[DEBUG] Creating FunctionGroup - URL: /sap/bc/adt/functions/groups',
        ],
        ['debug', '[DEBUG] Creating FunctionGroup - Method: POST'],
        ['debug', '[DEBUG] Creating FunctionGroup - Headers: {}'],
        [
          'debug',
          '[DEBUG] Creating FunctionGroup - Body (first 500 chars): <?xml version="1.0" encoding="UTF-8"?>\n<group:abapFunctionGroup xmlns:group="http://www.sap.com/adt/functions/groups" xmlns:adtcore="http://www.sap.com/adt/core" adtcore:description="d" adtcore:name="ZFG" adtcore:type="FUGR/F">\n  <adtcore:packageRef adtcore:name="P"/>\n</group:abapFunctionGroup>',
        ],
        ['error', '[ERROR] Create FunctionGroup failed - Status: 404'],
        ['error', '[ERROR] Create FunctionGroup failed - StatusText: Refused'],
        [
          'error',
          '[ERROR] Create FunctionGroup failed - Response headers: {\n  "content-type": "application/xml"\n}',
        ],
        [
          'error',
          '[ERROR] Create FunctionGroup failed - Response data (first 1000 chars):',
          '<?xml version="1.0" encoding="utf-8"?><exc:exception xmlns:exc="http://www.sap.com/abapxml/types/communicationframework"><namespace id="com.sap.adt"/><type id="ExceptionResourceNotFound"/><message lang="EN">Inactive version for APLO ZZNOOBJ does not exist</message><localizedMessage lang="EN">Inactive version for APLO ZZNOOBJ does not exist</localizedMessage><properties><entry key="T100KEY-ID">SWB_TOOL</entry><entry key="T100KEY-NO">024</entry><entry key="T100KEY-V1">APLO</entry><entry key="T100KEY-V2">ZZNOOBJ</entry></properties></exc:exception>',
        ],
      ],
    },
    'refusal-application-log-absent-s4-2025--01-object.json': {
      thrown: 'the input',
      logged: [
        [
          'debug',
          '[FunctionGroup create] systemContext:',
          {
            finalMasterSystem: undefined,
            finalResponsible: undefined,
            willIncludeMasterSystem: false,
            willIncludeResponsible: false,
            masterSystemAttr: '(not included)',
            responsibleAttr: '(not included)',
          },
        ],
        [
          'debug',
          '[DEBUG] Creating FunctionGroup - URL: /sap/bc/adt/functions/groups',
        ],
        ['debug', '[DEBUG] Creating FunctionGroup - Method: POST'],
        ['debug', '[DEBUG] Creating FunctionGroup - Headers: {}'],
        [
          'debug',
          '[DEBUG] Creating FunctionGroup - Body (first 500 chars): <?xml version="1.0" encoding="UTF-8"?>\n<group:abapFunctionGroup xmlns:group="http://www.sap.com/adt/functions/groups" xmlns:adtcore="http://www.sap.com/adt/core" adtcore:description="d" adtcore:name="ZFG" adtcore:type="FUGR/F">\n  <adtcore:packageRef adtcore:name="P"/>\n</group:abapFunctionGroup>',
        ],
        ['error', '[ERROR] Create FunctionGroup failed - Status: 404'],
        ['error', '[ERROR] Create FunctionGroup failed - StatusText: Refused'],
        [
          'error',
          '[ERROR] Create FunctionGroup failed - Response headers: {\n  "content-type": "application/xml"\n}',
        ],
        [
          'error',
          '[ERROR] Create FunctionGroup failed - Response data (first 1000 chars):',
          '<?xml version="1.0" encoding="utf-8"?><exc:exception xmlns:exc="http://www.sap.com/abapxml/types/communicationframework"><namespace id="com.sap.adt"/><type id="ExceptionResourceNotFound"/><message lang="EN">Object directory entry was not found</message><localizedMessage lang="EN">Object directory entry was not found</localizedMessage><properties><entry key="T100KEY-ID">SEU_MANAGER</entry><entry key="T100KEY-NO">092</entry></properties></exc:exception>',
        ],
      ],
    },
    'refusal-application-log-absent-s4-2025--02-source.json': {
      thrown: 'the input',
      logged: [
        [
          'debug',
          '[FunctionGroup create] systemContext:',
          {
            finalMasterSystem: undefined,
            finalResponsible: undefined,
            willIncludeMasterSystem: false,
            willIncludeResponsible: false,
            masterSystemAttr: '(not included)',
            responsibleAttr: '(not included)',
          },
        ],
        [
          'debug',
          '[DEBUG] Creating FunctionGroup - URL: /sap/bc/adt/functions/groups',
        ],
        ['debug', '[DEBUG] Creating FunctionGroup - Method: POST'],
        ['debug', '[DEBUG] Creating FunctionGroup - Headers: {}'],
        [
          'debug',
          '[DEBUG] Creating FunctionGroup - Body (first 500 chars): <?xml version="1.0" encoding="UTF-8"?>\n<group:abapFunctionGroup xmlns:group="http://www.sap.com/adt/functions/groups" xmlns:adtcore="http://www.sap.com/adt/core" adtcore:description="d" adtcore:name="ZFG" adtcore:type="FUGR/F">\n  <adtcore:packageRef adtcore:name="P"/>\n</group:abapFunctionGroup>',
        ],
        ['error', '[ERROR] Create FunctionGroup failed - Status: 404'],
        ['error', '[ERROR] Create FunctionGroup failed - StatusText: Refused'],
        [
          'error',
          '[ERROR] Create FunctionGroup failed - Response headers: {\n  "content-type": "application/xml"\n}',
        ],
        [
          'error',
          '[ERROR] Create FunctionGroup failed - Response data (first 1000 chars):',
          '<?xml version="1.0" encoding="utf-8"?><exc:exception xmlns:exc="http://www.sap.com/abapxml/types/communicationframework"><namespace id="com.sap.adt"/><type id="ExceptionResourceNotFound"/><message lang="EN">Inactive version for APLO ZZNOOBJ does not exist</message><localizedMessage lang="EN">Inactive version for APLO ZZNOOBJ does not exist</localizedMessage><properties><entry key="T100KEY-ID">SWB_TOOL</entry><entry key="T100KEY-NO">024</entry><entry key="T100KEY-V1">APLO</entry><entry key="T100KEY-V2">ZZNOOBJ</entry></properties></exc:exception>',
        ],
      ],
    },
    'refusal-application-log-name-21-abap-cloud--01-object.json': {
      thrown: 'the input',
      logged: [
        [
          'debug',
          '[FunctionGroup create] systemContext:',
          {
            finalMasterSystem: undefined,
            finalResponsible: undefined,
            willIncludeMasterSystem: false,
            willIncludeResponsible: false,
            masterSystemAttr: '(not included)',
            responsibleAttr: '(not included)',
          },
        ],
        [
          'debug',
          '[DEBUG] Creating FunctionGroup - URL: /sap/bc/adt/functions/groups',
        ],
        ['debug', '[DEBUG] Creating FunctionGroup - Method: POST'],
        ['debug', '[DEBUG] Creating FunctionGroup - Headers: {}'],
        [
          'debug',
          '[DEBUG] Creating FunctionGroup - Body (first 500 chars): <?xml version="1.0" encoding="UTF-8"?>\n<group:abapFunctionGroup xmlns:group="http://www.sap.com/adt/functions/groups" xmlns:adtcore="http://www.sap.com/adt/core" adtcore:description="d" adtcore:name="ZFG" adtcore:type="FUGR/F">\n  <adtcore:packageRef adtcore:name="P"/>\n</group:abapFunctionGroup>',
        ],
        ['error', '[ERROR] Create FunctionGroup failed - Status: 500'],
        ['error', '[ERROR] Create FunctionGroup failed - StatusText: Refused'],
        [
          'error',
          '[ERROR] Create FunctionGroup failed - Response headers: {\n  "content-type": "text/html; charset=utf-8"\n}',
        ],
        [
          'error',
          '[ERROR] Create FunctionGroup failed - Response data (first 1000 chars):',
          '<!DOCTYPE html>\n<html><head>\n<meta http-equiv="content-type" content="text/html; charset=windows-1252" />\n<title>Application Server Error</title>\n<style>\nbody { background: #ffffff; text-align: center; width:100%; height:100%; overflow:hidden; }\n.content { display: table; position:absolute; width:100%; height:80%; }\n.valigned { display: table-cell; vertical-align: middle; }\n.lowerCenter { display: table-cell; vertical-align: bottom; }\n.footer { position: absolute; bottom: 0; left: 0; width: 100%; z-index: -1; }\n.footerLeft { float: left; margin-left: 20px; }\n.footerRight { float: right; margin-right: 20px; position: absolute; bottom: 0px; right: 0px; }\n.centerText { font-style: normal; font-family: Arial; font-size: 16px; color: #444444; z-index: 1; }\n.errorTextHeader { font-style: normal; font-family: Arial; font-size: 40px; color: #444444; margin-top:0px; margin-bottom:12px; }\n.detailText { font-style: normal; font-family: Arial; font-size: 16px; color: #444444; margin-top:0px; margi',
        ],
      ],
    },
    'refusal-application-log-name-21-abap-cloud--02-source.json': {
      thrown: 'the input',
      logged: [
        [
          'debug',
          '[FunctionGroup create] systemContext:',
          {
            finalMasterSystem: undefined,
            finalResponsible: undefined,
            willIncludeMasterSystem: false,
            willIncludeResponsible: false,
            masterSystemAttr: '(not included)',
            responsibleAttr: '(not included)',
          },
        ],
        [
          'debug',
          '[DEBUG] Creating FunctionGroup - URL: /sap/bc/adt/functions/groups',
        ],
        ['debug', '[DEBUG] Creating FunctionGroup - Method: POST'],
        ['debug', '[DEBUG] Creating FunctionGroup - Headers: {}'],
        [
          'debug',
          '[DEBUG] Creating FunctionGroup - Body (first 500 chars): <?xml version="1.0" encoding="UTF-8"?>\n<group:abapFunctionGroup xmlns:group="http://www.sap.com/adt/functions/groups" xmlns:adtcore="http://www.sap.com/adt/core" adtcore:description="d" adtcore:name="ZFG" adtcore:type="FUGR/F">\n  <adtcore:packageRef adtcore:name="P"/>\n</group:abapFunctionGroup>',
        ],
        ['error', '[ERROR] Create FunctionGroup failed - Status: 500'],
        ['error', '[ERROR] Create FunctionGroup failed - StatusText: Refused'],
        [
          'error',
          '[ERROR] Create FunctionGroup failed - Response headers: {\n  "content-type": "text/html; charset=utf-8"\n}',
        ],
        [
          'error',
          '[ERROR] Create FunctionGroup failed - Response data (first 1000 chars):',
          '<!DOCTYPE html>\n<html><head>\n<meta http-equiv="content-type" content="text/html; charset=windows-1252" />\n<title>Application Server Error</title>\n<style>\nbody { background: #ffffff; text-align: center; width:100%; height:100%; overflow:hidden; }\n.content { display: table; position:absolute; width:100%; height:80%; }\n.valigned { display: table-cell; vertical-align: middle; }\n.lowerCenter { display: table-cell; vertical-align: bottom; }\n.footer { position: absolute; bottom: 0; left: 0; width: 100%; z-index: -1; }\n.footerLeft { float: left; margin-left: 20px; }\n.footerRight { float: right; margin-right: 20px; position: absolute; bottom: 0px; right: 0px; }\n.centerText { font-style: normal; font-family: Arial; font-size: 16px; color: #444444; z-index: 1; }\n.errorTextHeader { font-style: normal; font-family: Arial; font-size: 40px; color: #444444; margin-top:0px; margin-bottom:12px; }\n.detailText { font-style: normal; font-family: Arial; font-size: 16px; color: #444444; margin-top:0px; margi',
        ],
      ],
    },
    'refusal-check-nonexistent-object--01-checkrun.json': {
      thrown: 'the input',
      logged: [
        [
          'debug',
          '[FunctionGroup create] systemContext:',
          {
            finalMasterSystem: undefined,
            finalResponsible: undefined,
            willIncludeMasterSystem: false,
            willIncludeResponsible: false,
            masterSystemAttr: '(not included)',
            responsibleAttr: '(not included)',
          },
        ],
        [
          'debug',
          '[DEBUG] Creating FunctionGroup - URL: /sap/bc/adt/functions/groups',
        ],
        ['debug', '[DEBUG] Creating FunctionGroup - Method: POST'],
        ['debug', '[DEBUG] Creating FunctionGroup - Headers: {}'],
        [
          'debug',
          '[DEBUG] Creating FunctionGroup - Body (first 500 chars): <?xml version="1.0" encoding="UTF-8"?>\n<group:abapFunctionGroup xmlns:group="http://www.sap.com/adt/functions/groups" xmlns:adtcore="http://www.sap.com/adt/core" adtcore:description="d" adtcore:name="ZFG" adtcore:type="FUGR/F">\n  <adtcore:packageRef adtcore:name="P"/>\n</group:abapFunctionGroup>',
        ],
        ['error', '[ERROR] Create FunctionGroup failed - Status: 200'],
        ['error', '[ERROR] Create FunctionGroup failed - StatusText: Refused'],
        [
          'error',
          '[ERROR] Create FunctionGroup failed - Response headers: {\n  "content-type": "application/vnd.sap.adt.checkmessages+xml; charset=utf-8",\n  "content-length": "352",\n  "sap-authenticated": "true",\n  "sap-cache-control": "+0",\n  "sap-isc-uagent": "0",\n  "sap-server": "true",\n  "sap-perf-fesrec": "30811.000000",\n  "connection": "close"\n}',
        ],
        [
          'error',
          '[ERROR] Create FunctionGroup failed - Response data (first 1000 chars):',
          '<?xml version="1.0" encoding="utf-8"?>\n<chkrun:checkRunReports xmlns:chkrun="http://www.sap.com/adt/checkrun">\n  <chkrun:checkReport chkrun:reporter="abapCheckRun" chkrun:triggeringUri="/sap/bc/adt/oo/classes/zmcp_bld_nope_cls99" chkrun:status="notProcessed" chkrun:statusText="Resource CLASS ZMCP_BLD_NOPE_CLS99 does not exist."/>\n</chkrun:checkRunReports>\n',
        ],
      ],
    },
    'refusal-delete-refused--01-deletion-delete.json': {
      thrown: 'the input',
      logged: [
        [
          'debug',
          '[FunctionGroup create] systemContext:',
          {
            finalMasterSystem: undefined,
            finalResponsible: undefined,
            willIncludeMasterSystem: false,
            willIncludeResponsible: false,
            masterSystemAttr: '(not included)',
            responsibleAttr: '(not included)',
          },
        ],
        [
          'debug',
          '[DEBUG] Creating FunctionGroup - URL: /sap/bc/adt/functions/groups',
        ],
        ['debug', '[DEBUG] Creating FunctionGroup - Method: POST'],
        ['debug', '[DEBUG] Creating FunctionGroup - Headers: {}'],
        [
          'debug',
          '[DEBUG] Creating FunctionGroup - Body (first 500 chars): <?xml version="1.0" encoding="UTF-8"?>\n<group:abapFunctionGroup xmlns:group="http://www.sap.com/adt/functions/groups" xmlns:adtcore="http://www.sap.com/adt/core" adtcore:description="d" adtcore:name="ZFG" adtcore:type="FUGR/F">\n  <adtcore:packageRef adtcore:name="P"/>\n</group:abapFunctionGroup>',
        ],
        ['error', '[ERROR] Create FunctionGroup failed - Status: 200'],
        ['error', '[ERROR] Create FunctionGroup failed - StatusText: Refused'],
        [
          'error',
          '[ERROR] Create FunctionGroup failed - Response headers: {\n  "content-type": "application/vnd.sap.adt.deletion.response.v1+xml; charset=utf-8",\n  "content-length": "441",\n  "sap-authenticated": "true",\n  "sap-adt-saplb": "REDACTED",\n  "sap-cache-control": "+0",\n  "sap-isc-uagent": "0",\n  "x-sap-adt-profiling": "server-time=18527",\n  "sap-server": "true",\n  "sap-perf-fesrec": "20163.000000",\n  "connection": "close"\n}',
        ],
        [
          'error',
          '[ERROR] Create FunctionGroup failed - Response data (first 1000 chars):',
          '<?xml version="1.0" encoding="utf-8"?>\n<del:deletionResult xmlns:del="http://www.sap.com/adt/deletion">\n  <del:object del:isDeleted="false" adtcore:uri="/sap/bc/adt/oo/classes/ZMCP_BLD_ANSCH01" adtcore:type="CLAS/OC" adtcore:name="ZMCP_BLD_ANSCH01" xmlns:adtcore="http://www.sap.com/adt/core">\n    <del:message del:priority="0" del:type="E">\n      <del:text>You are already editing ZMCP_BLD_ANSCH01</del:text>\n    </del:message>\n  </del:object>\n</del:deletionResult>\n',
        ],
      ],
    },
    'refusal-deletion-check-refuses--01-deletion-check.json': {
      thrown: 'the input',
      logged: [
        [
          'debug',
          '[FunctionGroup create] systemContext:',
          {
            finalMasterSystem: undefined,
            finalResponsible: undefined,
            willIncludeMasterSystem: false,
            willIncludeResponsible: false,
            masterSystemAttr: '(not included)',
            responsibleAttr: '(not included)',
          },
        ],
        [
          'debug',
          '[DEBUG] Creating FunctionGroup - URL: /sap/bc/adt/functions/groups',
        ],
        ['debug', '[DEBUG] Creating FunctionGroup - Method: POST'],
        ['debug', '[DEBUG] Creating FunctionGroup - Headers: {}'],
        [
          'debug',
          '[DEBUG] Creating FunctionGroup - Body (first 500 chars): <?xml version="1.0" encoding="UTF-8"?>\n<group:abapFunctionGroup xmlns:group="http://www.sap.com/adt/functions/groups" xmlns:adtcore="http://www.sap.com/adt/core" adtcore:description="d" adtcore:name="ZFG" adtcore:type="FUGR/F">\n  <adtcore:packageRef adtcore:name="P"/>\n</group:abapFunctionGroup>',
        ],
        ['error', '[ERROR] Create FunctionGroup failed - Status: 200'],
        ['error', '[ERROR] Create FunctionGroup failed - StatusText: Refused'],
        [
          'error',
          '[ERROR] Create FunctionGroup failed - Response headers: {\n  "content-type": "application/vnd.sap.adt.deletion.check.response.v1+xml; charset=utf-8",\n  "content-length": "749",\n  "sap-authenticated": "true",\n  "sap-cache-control": "+0",\n  "sap-isc-uagent": "0",\n  "x-sap-adt-profiling": "server-time=96475",\n  "sap-server": "true",\n  "sap-perf-fesrec": "111689.000000",\n  "connection": "close"\n}',
        ],
        [
          'error',
          '[ERROR] Create FunctionGroup failed - Response data (first 1000 chars):',
          '<?xml version="1.0" encoding="utf-8"?>\n<del:checkResponse xmlns:del="http://www.sap.com/adt/deletion">\n  <del:object del:externalStrongReferences="0" del:externalWeakReferences="0" del:isDeletable="false" adtcore:uri="/sap/bc/adt/oo/classes/ZMCP_BLD_ANSCH01" adtcore:type="CLAS/OC" adtcore:name="ZMCP_BLD_ANSCH01" xmlns:adtcore="http://www.sap.com/adt/core">\n    <del:lockUser>SAPUSER01</del:lockUser>\n    <del:lockingTransport>\n      <del:recording>false</del:recording>\n      <del:result/>\n      <del:lockingTransport>\n        <del:trkorr/>\n        <del:owner/>\n        <del:description/>\n      </del:lockingTransport>\n      <del:transportLayer/>\n    </del:lockingTransport>\n    <del:message del:priority="0" del:type="E">\n      <del:text>You are already editing ZMCP_BLD_ANSCH01</del:text>\n    </del:message>\n  </del:object>\n</del:checkResponse>\n',
        ],
      ],
    },
    'refusal-keyword-documentation-version-1-abap-cloud--01-topic.json': {
      thrown: 'the input',
      logged: [
        [
          'debug',
          '[FunctionGroup create] systemContext:',
          {
            finalMasterSystem: undefined,
            finalResponsible: undefined,
            willIncludeMasterSystem: false,
            willIncludeResponsible: false,
            masterSystemAttr: '(not included)',
            responsibleAttr: '(not included)',
          },
        ],
        [
          'debug',
          '[DEBUG] Creating FunctionGroup - URL: /sap/bc/adt/functions/groups',
        ],
        ['debug', '[DEBUG] Creating FunctionGroup - Method: POST'],
        ['debug', '[DEBUG] Creating FunctionGroup - Headers: {}'],
        [
          'debug',
          '[DEBUG] Creating FunctionGroup - Body (first 500 chars): <?xml version="1.0" encoding="UTF-8"?>\n<group:abapFunctionGroup xmlns:group="http://www.sap.com/adt/functions/groups" xmlns:adtcore="http://www.sap.com/adt/core" adtcore:description="d" adtcore:name="ZFG" adtcore:type="FUGR/F">\n  <adtcore:packageRef adtcore:name="P"/>\n</group:abapFunctionGroup>',
        ],
        ['error', '[ERROR] Create FunctionGroup failed - Status: 500'],
        ['error', '[ERROR] Create FunctionGroup failed - StatusText: Refused'],
        [
          'error',
          '[ERROR] Create FunctionGroup failed - Response headers: {\n  "content-type": "text/html; charset=utf-8"\n}',
        ],
        [
          'error',
          '[ERROR] Create FunctionGroup failed - Response data (first 1000 chars):',
          '<!DOCTYPE html>\n<html><head>\n<meta http-equiv="content-type" content="text/html; charset=windows-1252" />\n<title>Application Server Error</title>\n<style>\nbody { background: #ffffff; text-align: center; width:100%; height:100%; overflow:hidden; }\n.content { display: table; position:absolute; width:100%; height:80%; }\n.valigned { display: table-cell; vertical-align: middle; }\n.lowerCenter { display: table-cell; vertical-align: bottom; }\n.footer { position: absolute; bottom: 0; left: 0; width: 100%; z-index: -1; }\n.footerLeft { float: left; margin-left: 20px; }\n.footerRight { float: right; margin-right: 20px; position: absolute; bottom: 0px; right: 0px; }\n.centerText { font-style: normal; font-family: Arial; font-size: 16px; color: #444444; z-index: 1; }\n.errorTextHeader { font-style: normal; font-family: Arial; font-size: 40px; color: #444444; margin-top:0px; margin-bottom:12px; }\n.detailText { font-style: normal; font-family: Arial; font-size: 16px; color: #444444; margin-top:0px; margi',
        ],
      ],
    },
    'refusal-keyword-documentation-version-1-s4-2025--01-topic.json': {
      thrown: 'the input',
      logged: [
        [
          'debug',
          '[FunctionGroup create] systemContext:',
          {
            finalMasterSystem: undefined,
            finalResponsible: undefined,
            willIncludeMasterSystem: false,
            willIncludeResponsible: false,
            masterSystemAttr: '(not included)',
            responsibleAttr: '(not included)',
          },
        ],
        [
          'debug',
          '[DEBUG] Creating FunctionGroup - URL: /sap/bc/adt/functions/groups',
        ],
        ['debug', '[DEBUG] Creating FunctionGroup - Method: POST'],
        ['debug', '[DEBUG] Creating FunctionGroup - Headers: {}'],
        [
          'debug',
          '[DEBUG] Creating FunctionGroup - Body (first 500 chars): <?xml version="1.0" encoding="UTF-8"?>\n<group:abapFunctionGroup xmlns:group="http://www.sap.com/adt/functions/groups" xmlns:adtcore="http://www.sap.com/adt/core" adtcore:description="d" adtcore:name="ZFG" adtcore:type="FUGR/F">\n  <adtcore:packageRef adtcore:name="P"/>\n</group:abapFunctionGroup>',
        ],
        ['error', '[ERROR] Create FunctionGroup failed - Status: 500'],
        ['error', '[ERROR] Create FunctionGroup failed - StatusText: Refused'],
        [
          'error',
          '[ERROR] Create FunctionGroup failed - Response headers: {\n  "content-type": "text/html; charset=utf-8"\n}',
        ],
        [
          'error',
          '[ERROR] Create FunctionGroup failed - Response data (first 1000 chars):',
          '<!DOCTYPE html>\n<html><head>\n<meta http-equiv="content-type" content="text/html; charset=windows-1252" />\n<title>Application Server Error</title>\n<style>\nbody { background: #ffffff; text-align: center; width:100%; height:100%; overflow:hidden; }\n.content { display: table; position:absolute; width:100%; height:80%; }\n.valigned { display: table-cell; vertical-align: middle; }\n.lowerCenter { display: table-cell; vertical-align: bottom; }\n.footer { position: absolute; bottom: 0; left: 0; width: 100%; z-index: -1; }\n.footerLeft { float: left; margin-left: 20px; }\n.footerRight { float: right; margin-right: 20px; position: absolute; bottom: 0px; right: 0px; }\n.centerText { font-style: normal; font-family: Arial; font-size: 16px; color: #444444; z-index: 1; }\n.errorTextHeader { font-style: normal; font-family: Arial; font-size: 40px; color: #444444; margin-top:0px; margin-bottom:12px; }\n.detailText { font-style: normal; font-family: Arial; font-size: 16px; color: #444444; margin-top:0px; margi',
        ],
      ],
    },
    'refusal-lock-held-by-other--01-lock.json': {
      thrown: 'the input',
      logged: [
        [
          'debug',
          '[FunctionGroup create] systemContext:',
          {
            finalMasterSystem: undefined,
            finalResponsible: undefined,
            willIncludeMasterSystem: false,
            willIncludeResponsible: false,
            masterSystemAttr: '(not included)',
            responsibleAttr: '(not included)',
          },
        ],
        [
          'debug',
          '[DEBUG] Creating FunctionGroup - URL: /sap/bc/adt/functions/groups',
        ],
        ['debug', '[DEBUG] Creating FunctionGroup - Method: POST'],
        ['debug', '[DEBUG] Creating FunctionGroup - Headers: {}'],
        [
          'debug',
          '[DEBUG] Creating FunctionGroup - Body (first 500 chars): <?xml version="1.0" encoding="UTF-8"?>\n<group:abapFunctionGroup xmlns:group="http://www.sap.com/adt/functions/groups" xmlns:adtcore="http://www.sap.com/adt/core" adtcore:description="d" adtcore:name="ZFG" adtcore:type="FUGR/F">\n  <adtcore:packageRef adtcore:name="P"/>\n</group:abapFunctionGroup>',
        ],
        ['error', '[ERROR] Create FunctionGroup failed - Status: 403'],
        ['error', '[ERROR] Create FunctionGroup failed - StatusText: Refused'],
        [
          'error',
          '[ERROR] Create FunctionGroup failed - Response headers: {\n  "content-type": "application/xml",\n  "content-length": "632",\n  "sap-authenticated": "true",\n  "sap-adt-saplb": "REDACTED",\n  "sap-cache-control": "+0",\n  "sap-isc-uagent": "0",\n  "x-sap-adt-profiling": "server-time=65626",\n  "sap-server": "true",\n  "sap-perf-fesrec": "67335.000000",\n  "connection": "close"\n}',
        ],
        [
          'error',
          '[ERROR] Create FunctionGroup failed - Response data (first 1000 chars):',
          '<?xml version="1.0" encoding="utf-8"?>\n<exc:exception xmlns:exc="http://www.sap.com/abapxml/types/communicationframework">\n  <namespace id="com.sap.adt"/>\n  <type id="ExceptionResourceNoAccess"/>\n  <message lang="EN">User SAPUSER01 is currently editing ZMCP_BLD_ANSCH01</message>\n  <localizedMessage lang="EN">User SAPUSER01 is currently editing ZMCP_BLD_ANSCH01</localizedMessage>\n  <properties>\n    <entry key="LONGTEXT">&lt;HTML&gt;&lt;HEAD&gt;&lt;TITLE&gt;Conversion of SAPscript Text EU510 to HTML&lt;/TITLE&gt;&lt;META http-equiv="Content-Type" content="text/html; charset=utf-8"&gt;&lt;/HEAD&gt;&lt;BODY&gt;&lt;P&gt;&lt;STRONG&gt;User SAPUSER01 is currently editing ZMCP_BLD_ANSCH01&lt;/STRONG&gt;&lt;/P&gt;&lt;P&gt;Message No. EU510&lt;/P&gt;&lt;P&gt;&lt;STRONG&gt;Diagnosis&lt;/STRONG&gt;&lt;/P&gt;&lt;P&gt;You attempted to change a Workbench object.&lt;/P&gt;&lt;P&gt;&lt;STRONG&gt;System Response&lt;/STRONG&gt;&lt;/P&gt;&lt;P&gt;This object is currently being edited by another user and i',
        ],
      ],
    },
    'refusal-object-not-found--01-read-source.json': {
      thrown: 'the input',
      logged: [
        [
          'debug',
          '[FunctionGroup create] systemContext:',
          {
            finalMasterSystem: undefined,
            finalResponsible: undefined,
            willIncludeMasterSystem: false,
            willIncludeResponsible: false,
            masterSystemAttr: '(not included)',
            responsibleAttr: '(not included)',
          },
        ],
        [
          'debug',
          '[DEBUG] Creating FunctionGroup - URL: /sap/bc/adt/functions/groups',
        ],
        ['debug', '[DEBUG] Creating FunctionGroup - Method: POST'],
        ['debug', '[DEBUG] Creating FunctionGroup - Headers: {}'],
        [
          'debug',
          '[DEBUG] Creating FunctionGroup - Body (first 500 chars): <?xml version="1.0" encoding="UTF-8"?>\n<group:abapFunctionGroup xmlns:group="http://www.sap.com/adt/functions/groups" xmlns:adtcore="http://www.sap.com/adt/core" adtcore:description="d" adtcore:name="ZFG" adtcore:type="FUGR/F">\n  <adtcore:packageRef adtcore:name="P"/>\n</group:abapFunctionGroup>',
        ],
        ['error', '[ERROR] Create FunctionGroup failed - Status: 404'],
        ['error', '[ERROR] Create FunctionGroup failed - StatusText: Refused'],
        [
          'error',
          '[ERROR] Create FunctionGroup failed - Response headers: {\n  "content-type": "application/xml",\n  "content-length": "573",\n  "sap-authenticated": "true",\n  "sap-cache-control": "+0",\n  "sap-isc-uagent": "0",\n  "sap-server": "true",\n  "sap-perf-fesrec": "70662.000000",\n  "connection": "close"\n}',
        ],
        [
          'error',
          '[ERROR] Create FunctionGroup failed - Response data (first 1000 chars):',
          '<?xml version="1.0" encoding="utf-8"?>\n<exc:exception xmlns:exc="http://www.sap.com/abapxml/types/communicationframework">\n  <namespace id="com.sap.adt"/>\n  <type id="ExceptionResourceNotFound"/>\n  <message lang="EN">Resource CLASS ZMCP_BLD_NOPE_CLS99 does not exist.</message>\n  <localizedMessage lang="EN">Resource CLASS ZMCP_BLD_NOPE_CLS99 does not exist.</localizedMessage>\n  <properties>\n    <entry key="T100KEY-ID">SADT_RESOURCE</entry>\n    <entry key="T100KEY-NO">002</entry>\n    <entry key="T100KEY-V1">CLASS</entry>\n    <entry key="T100KEY-V2">ZMCP_BLD_NOPE_CLS99</entry>\n  </properties>\n</exc:exception>\n',
        ],
      ],
    },
    'refusal-package-not-found-contents-empty--01-nodestructure.json': {
      thrown: 'the input',
      logged: [
        [
          'debug',
          '[FunctionGroup create] systemContext:',
          {
            finalMasterSystem: undefined,
            finalResponsible: undefined,
            willIncludeMasterSystem: false,
            willIncludeResponsible: false,
            masterSystemAttr: '(not included)',
            responsibleAttr: '(not included)',
          },
        ],
        [
          'debug',
          '[DEBUG] Creating FunctionGroup - URL: /sap/bc/adt/functions/groups',
        ],
        ['debug', '[DEBUG] Creating FunctionGroup - Method: POST'],
        ['debug', '[DEBUG] Creating FunctionGroup - Headers: {}'],
        [
          'debug',
          '[DEBUG] Creating FunctionGroup - Body (first 500 chars): <?xml version="1.0" encoding="UTF-8"?>\n<group:abapFunctionGroup xmlns:group="http://www.sap.com/adt/functions/groups" xmlns:adtcore="http://www.sap.com/adt/core" adtcore:description="d" adtcore:name="ZFG" adtcore:type="FUGR/F">\n  <adtcore:packageRef adtcore:name="P"/>\n</group:abapFunctionGroup>',
        ],
        ['error', '[ERROR] Create FunctionGroup failed - Status: 200'],
        ['error', '[ERROR] Create FunctionGroup failed - StatusText: Refused'],
        [
          'error',
          '[ERROR] Create FunctionGroup failed - Response headers: {\n  "content-length": "0",\n  "sap-authenticated": "true",\n  "sap-cache-control": "+0",\n  "sap-isc-uagent": "0",\n  "sap-server": "true",\n  "sap-perf-fesrec": "34082.000000",\n  "connection": "close"\n}',
        ],
        [
          'error',
          '[ERROR] Create FunctionGroup failed - Response data (first 1000 chars):',
          '',
        ],
      ],
    },
    'refusal-package-not-found-hierarchy-direct--01-nodestructure.json': {
      thrown: 'the input',
      logged: [
        [
          'debug',
          '[FunctionGroup create] systemContext:',
          {
            finalMasterSystem: undefined,
            finalResponsible: undefined,
            willIncludeMasterSystem: false,
            willIncludeResponsible: false,
            masterSystemAttr: '(not included)',
            responsibleAttr: '(not included)',
          },
        ],
        [
          'debug',
          '[DEBUG] Creating FunctionGroup - URL: /sap/bc/adt/functions/groups',
        ],
        ['debug', '[DEBUG] Creating FunctionGroup - Method: POST'],
        ['debug', '[DEBUG] Creating FunctionGroup - Headers: {}'],
        [
          'debug',
          '[DEBUG] Creating FunctionGroup - Body (first 500 chars): <?xml version="1.0" encoding="UTF-8"?>\n<group:abapFunctionGroup xmlns:group="http://www.sap.com/adt/functions/groups" xmlns:adtcore="http://www.sap.com/adt/core" adtcore:description="d" adtcore:name="ZFG" adtcore:type="FUGR/F">\n  <adtcore:packageRef adtcore:name="P"/>\n</group:abapFunctionGroup>',
        ],
        ['error', '[ERROR] Create FunctionGroup failed - Status: 200'],
        ['error', '[ERROR] Create FunctionGroup failed - StatusText: Refused'],
        [
          'error',
          '[ERROR] Create FunctionGroup failed - Response headers: {\n  "content-length": "0",\n  "sap-authenticated": "true",\n  "sap-cache-control": "+0",\n  "sap-isc-uagent": "0",\n  "sap-server": "true",\n  "sap-perf-fesrec": "39801.000000",\n  "connection": "close"\n}',
        ],
        [
          'error',
          '[ERROR] Create FunctionGroup failed - Response data (first 1000 chars):',
          '',
        ],
      ],
    },
    'refusal-package-not-found-objectslist-empty--01-nodestructure.json': {
      thrown: 'the input',
      logged: [
        [
          'debug',
          '[FunctionGroup create] systemContext:',
          {
            finalMasterSystem: undefined,
            finalResponsible: undefined,
            willIncludeMasterSystem: false,
            willIncludeResponsible: false,
            masterSystemAttr: '(not included)',
            responsibleAttr: '(not included)',
          },
        ],
        [
          'debug',
          '[DEBUG] Creating FunctionGroup - URL: /sap/bc/adt/functions/groups',
        ],
        ['debug', '[DEBUG] Creating FunctionGroup - Method: POST'],
        ['debug', '[DEBUG] Creating FunctionGroup - Headers: {}'],
        [
          'debug',
          '[DEBUG] Creating FunctionGroup - Body (first 500 chars): <?xml version="1.0" encoding="UTF-8"?>\n<group:abapFunctionGroup xmlns:group="http://www.sap.com/adt/functions/groups" xmlns:adtcore="http://www.sap.com/adt/core" adtcore:description="d" adtcore:name="ZFG" adtcore:type="FUGR/F">\n  <adtcore:packageRef adtcore:name="P"/>\n</group:abapFunctionGroup>',
        ],
        ['error', '[ERROR] Create FunctionGroup failed - Status: 200'],
        ['error', '[ERROR] Create FunctionGroup failed - StatusText: Refused'],
        [
          'error',
          '[ERROR] Create FunctionGroup failed - Response headers: {\n  "content-length": "0",\n  "sap-authenticated": "true",\n  "sap-cache-control": "+0",\n  "sap-isc-uagent": "0",\n  "sap-server": "true",\n  "sap-perf-fesrec": "40205.000000",\n  "connection": "close"\n}',
        ],
        [
          'error',
          '[ERROR] Create FunctionGroup failed - Response data (first 1000 chars):',
          '',
        ],
      ],
    },
    'refusal-package-not-found-tree--01-packages-zmcpbldnopkg9x.json': {
      thrown: 'the input',
      logged: [
        [
          'debug',
          '[FunctionGroup create] systemContext:',
          {
            finalMasterSystem: undefined,
            finalResponsible: undefined,
            willIncludeMasterSystem: false,
            willIncludeResponsible: false,
            masterSystemAttr: '(not included)',
            responsibleAttr: '(not included)',
          },
        ],
        [
          'debug',
          '[DEBUG] Creating FunctionGroup - URL: /sap/bc/adt/functions/groups',
        ],
        ['debug', '[DEBUG] Creating FunctionGroup - Method: POST'],
        ['debug', '[DEBUG] Creating FunctionGroup - Headers: {}'],
        [
          'debug',
          '[DEBUG] Creating FunctionGroup - Body (first 500 chars): <?xml version="1.0" encoding="UTF-8"?>\n<group:abapFunctionGroup xmlns:group="http://www.sap.com/adt/functions/groups" xmlns:adtcore="http://www.sap.com/adt/core" adtcore:description="d" adtcore:name="ZFG" adtcore:type="FUGR/F">\n  <adtcore:packageRef adtcore:name="P"/>\n</group:abapFunctionGroup>',
        ],
        ['error', '[ERROR] Create FunctionGroup failed - Status: 404'],
        ['error', '[ERROR] Create FunctionGroup failed - StatusText: Refused'],
        [
          'error',
          '[ERROR] Create FunctionGroup failed - Response headers: {\n  "content-type": "application/xml",\n  "content-length": "554",\n  "sap-authenticated": "true",\n  "sap-cache-control": "+0",\n  "sap-isc-uagent": "0",\n  "sap-server": "true",\n  "sap-perf-fesrec": "51179.000000",\n  "connection": "close"\n}',
        ],
        [
          'error',
          '[ERROR] Create FunctionGroup failed - Response data (first 1000 chars):',
          '<?xml version="1.0" encoding="utf-8"?>\n<exc:exception xmlns:exc="http://www.sap.com/abapxml/types/communicationframework">\n  <namespace id="com.sap.adt"/>\n  <type id="ExceptionResourceNotFound"/>\n  <message lang="EN">Error while importing object ZMCP_BLD_NOPKG9X from the database</message>\n  <localizedMessage lang="EN">Error while importing object ZMCP_BLD_NOPKG9X from the database</localizedMessage>\n  <properties>\n    <entry key="T100KEY-ID">SWB_TOOL</entry>\n    <entry key="T100KEY-NO">025</entry>\n    <entry key="T100KEY-V1">ZMCP_BLD_NOPKG9X</entry>\n  </properties>\n</exc:exception>\n',
        ],
      ],
    },
    'refusal-syntax-check--01-checkrun.json': {
      thrown: 'the input',
      logged: [
        [
          'debug',
          '[FunctionGroup create] systemContext:',
          {
            finalMasterSystem: undefined,
            finalResponsible: undefined,
            willIncludeMasterSystem: false,
            willIncludeResponsible: false,
            masterSystemAttr: '(not included)',
            responsibleAttr: '(not included)',
          },
        ],
        [
          'debug',
          '[DEBUG] Creating FunctionGroup - URL: /sap/bc/adt/functions/groups',
        ],
        ['debug', '[DEBUG] Creating FunctionGroup - Method: POST'],
        ['debug', '[DEBUG] Creating FunctionGroup - Headers: {}'],
        [
          'debug',
          '[DEBUG] Creating FunctionGroup - Body (first 500 chars): <?xml version="1.0" encoding="UTF-8"?>\n<group:abapFunctionGroup xmlns:group="http://www.sap.com/adt/functions/groups" xmlns:adtcore="http://www.sap.com/adt/core" adtcore:description="d" adtcore:name="ZFG" adtcore:type="FUGR/F">\n  <adtcore:packageRef adtcore:name="P"/>\n</group:abapFunctionGroup>',
        ],
        ['error', '[ERROR] Create FunctionGroup failed - Status: 200'],
        ['error', '[ERROR] Create FunctionGroup failed - StatusText: Refused'],
        [
          'error',
          '[ERROR] Create FunctionGroup failed - Response headers: {\n  "content-type": "application/vnd.sap.adt.checkmessages+xml; charset=utf-8",\n  "content-length": "781",\n  "sap-authenticated": "true",\n  "sap-adt-saplb": "REDACTED",\n  "sap-cache-control": "+0",\n  "sap-isc-uagent": "0",\n  "x-sap-adt-profiling": "server-time=95399",\n  "sap-server": "true",\n  "sap-perf-fesrec": "96989.000000",\n  "connection": "close"\n}',
        ],
        [
          'error',
          '[ERROR] Create FunctionGroup failed - Response data (first 1000 chars):',
          '<?xml version="1.0" encoding="utf-8"?>\n<chkrun:checkRunReports xmlns:chkrun="http://www.sap.com/adt/checkrun">\n  <chkrun:checkReport chkrun:reporter="abapCheckRun" chkrun:triggeringUri="/sap/bc/adt/oo/classes/zmcp_bld_ansch01" chkrun:status="processed" chkrun:statusText="Object ZMCP_BLD_ANSCH01 has been checked">\n    <chkrun:checkMessageList>\n      <chkrun:checkMessage chkrun:uri="/sap/bc/adt/oo/classes/zmcp_bld_ansch01/source/main#start=15,24;end=15,50" chkrun:type="E" chkrun:shortText="Type &quot;STRONG_BUT_NOT_A_REAL_TYPE&quot; is unknown." chkrun:code="MESSAGE(GTH)">\n        <atom:link href="art.syntax:GTH" rel="http://www.sap.com/adt/categories/quickfixes" xmlns:atom="http://www.w3.org/2005/Atom"/>\n      </chkrun:checkMessage>\n    </chkrun:checkMessageList>\n  </chkrun:checkReport>\n</chkrun:checkRunReports>\n',
        ],
      ],
    },
    'refusal-table-settings-no-description-s4-2025--01-update.json': {
      thrown: 'the input',
      logged: [
        [
          'debug',
          '[FunctionGroup create] systemContext:',
          {
            finalMasterSystem: undefined,
            finalResponsible: undefined,
            willIncludeMasterSystem: false,
            willIncludeResponsible: false,
            masterSystemAttr: '(not included)',
            responsibleAttr: '(not included)',
          },
        ],
        [
          'debug',
          '[DEBUG] Creating FunctionGroup - URL: /sap/bc/adt/functions/groups',
        ],
        ['debug', '[DEBUG] Creating FunctionGroup - Method: POST'],
        ['debug', '[DEBUG] Creating FunctionGroup - Headers: {}'],
        [
          'debug',
          '[DEBUG] Creating FunctionGroup - Body (first 500 chars): <?xml version="1.0" encoding="UTF-8"?>\n<group:abapFunctionGroup xmlns:group="http://www.sap.com/adt/functions/groups" xmlns:adtcore="http://www.sap.com/adt/core" adtcore:description="d" adtcore:name="ZFG" adtcore:type="FUGR/F">\n  <adtcore:packageRef adtcore:name="P"/>\n</group:abapFunctionGroup>',
        ],
        ['error', '[ERROR] Create FunctionGroup failed - Status: 400'],
        ['error', '[ERROR] Create FunctionGroup failed - StatusText: Refused'],
        ['error', '[ERROR] Create FunctionGroup failed - Response headers: {}'],
        [
          'error',
          '[ERROR] Create FunctionGroup failed - Response data (first 1000 chars):',
          '<?xml version="1.0" encoding="utf-8"?><exc:exception xmlns:exc="http://www.sap.com/abapxml/types/communicationframework"><namespace id="com.sap.adt"/><type id="ExceptionInvalidData"/><message lang="EN">The description is missing for ZMCP_TS_8C74</message><localizedMessage lang="EN">The description is missing for ZMCP_TS_8C74</localizedMessage><properties><entry key="T100KEY-ID">SWB_TOOL</entry><entry key="T100KEY-NO">019</entry><entry key="T100KEY-V1">ZMCP_TS_8C74</entry><entry key="LONGTEXT">&lt;HTML&gt;&lt;HEAD&gt;&lt;TITLE&gt;Conversion of SAPscript Text SWB_TOOL019 to HTML&lt;/TITLE&gt;&lt;META http-equiv="Content-Type" content="text/html; charset=utf-8"&gt;&lt;/HEAD&gt;&lt;BODY&gt;&lt;P&gt;&lt;STRONG&gt;The description is missing for ZMCP_TS_8C74&lt;/STRONG&gt;&lt;/P&gt;&lt;P&gt;Message No. SWB_TOOL019&lt;/P&gt;&lt;P&gt;&lt;STRONG&gt;Procedure&lt;/STRONG&gt;&lt;/P&gt;&lt;P&gt;Open in ADT the Properties view with CTRL+3 to maintain the&lt;/P&gt;&lt;P&gt;description.&lt;/P&gt;&lt;/B',
        ],
      ],
    },
    'refusal-text-heading-key-unknown-s4-2025--01-update.json': {
      thrown: 'the input',
      logged: [
        [
          'debug',
          '[FunctionGroup create] systemContext:',
          {
            finalMasterSystem: undefined,
            finalResponsible: undefined,
            willIncludeMasterSystem: false,
            willIncludeResponsible: false,
            masterSystemAttr: '(not included)',
            responsibleAttr: '(not included)',
          },
        ],
        [
          'debug',
          '[DEBUG] Creating FunctionGroup - URL: /sap/bc/adt/functions/groups',
        ],
        ['debug', '[DEBUG] Creating FunctionGroup - Method: POST'],
        ['debug', '[DEBUG] Creating FunctionGroup - Headers: {}'],
        [
          'debug',
          '[DEBUG] Creating FunctionGroup - Body (first 500 chars): <?xml version="1.0" encoding="UTF-8"?>\n<group:abapFunctionGroup xmlns:group="http://www.sap.com/adt/functions/groups" xmlns:adtcore="http://www.sap.com/adt/core" adtcore:description="d" adtcore:name="ZFG" adtcore:type="FUGR/F">\n  <adtcore:packageRef adtcore:name="P"/>\n</group:abapFunctionGroup>',
        ],
        ['error', '[ERROR] Create FunctionGroup failed - Status: 406'],
        ['error', '[ERROR] Create FunctionGroup failed - StatusText: Refused'],
        [
          'error',
          '[ERROR] Create FunctionGroup failed - Response headers: {\n  "content-type": "application/xml"\n}',
        ],
        [
          'error',
          '[ERROR] Create FunctionGroup failed - Response data (first 1000 chars):',
          '<?xml version="1.0" encoding="utf-8"?><exc:exception xmlns:exc="http://www.sap.com/abapxml/types/communicationframework"><namespace id="com.sap.adt"/><type id="ExceptionResourceNotAcceptable"/><message lang="EN">Invalid key COLUMNHEADER_5 defined</message><localizedMessage lang="EN">Invalid key COLUMNHEADER_5 defined</localizedMessage><properties><entry key="T100KEY-ID">SEDX_ADT</entry><entry key="T100KEY-NO">101</entry><entry key="T100KEY-V1">COLUMNHEADER_5</entry></properties></exc:exception>',
        ],
      ],
    },
    'refusal-text-selection-key-too-long-s4-2025--01-update.json': {
      thrown: 'the input',
      logged: [
        [
          'debug',
          '[FunctionGroup create] systemContext:',
          {
            finalMasterSystem: undefined,
            finalResponsible: undefined,
            willIncludeMasterSystem: false,
            willIncludeResponsible: false,
            masterSystemAttr: '(not included)',
            responsibleAttr: '(not included)',
          },
        ],
        [
          'debug',
          '[DEBUG] Creating FunctionGroup - URL: /sap/bc/adt/functions/groups',
        ],
        ['debug', '[DEBUG] Creating FunctionGroup - Method: POST'],
        ['debug', '[DEBUG] Creating FunctionGroup - Headers: {}'],
        [
          'debug',
          '[DEBUG] Creating FunctionGroup - Body (first 500 chars): <?xml version="1.0" encoding="UTF-8"?>\n<group:abapFunctionGroup xmlns:group="http://www.sap.com/adt/functions/groups" xmlns:adtcore="http://www.sap.com/adt/core" adtcore:description="d" adtcore:name="ZFG" adtcore:type="FUGR/F">\n  <adtcore:packageRef adtcore:name="P"/>\n</group:abapFunctionGroup>',
        ],
        ['error', '[ERROR] Create FunctionGroup failed - Status: 406'],
        ['error', '[ERROR] Create FunctionGroup failed - StatusText: Refused'],
        [
          'error',
          '[ERROR] Create FunctionGroup failed - Response headers: {\n  "content-type": "application/xml"\n}',
        ],
        [
          'error',
          '[ERROR] Create FunctionGroup failed - Response data (first 1000 chars):',
          '<?xml version="1.0" encoding="utf-8"?><exc:exception xmlns:exc="http://www.sap.com/abapxml/types/communicationframework"><namespace id="com.sap.adt"/><type id="ExceptionResourceNotAcceptable"/><message lang="EN">Key P_ABCDEFGH exceeds 8 characters</message><localizedMessage lang="EN">Key P_ABCDEFGH exceeds 8 characters</localizedMessage><properties><entry key="T100KEY-ID">SEDX_ADT</entry><entry key="T100KEY-NO">102</entry><entry key="T100KEY-V1">P_ABCDEFGH</entry><entry key="T100KEY-V2">8</entry></properties></exc:exception>',
        ],
      ],
    },
    'refusal-text-selection-too-long-s4-2025--01-update.json': {
      thrown: 'the input',
      logged: [
        [
          'debug',
          '[FunctionGroup create] systemContext:',
          {
            finalMasterSystem: undefined,
            finalResponsible: undefined,
            willIncludeMasterSystem: false,
            willIncludeResponsible: false,
            masterSystemAttr: '(not included)',
            responsibleAttr: '(not included)',
          },
        ],
        [
          'debug',
          '[DEBUG] Creating FunctionGroup - URL: /sap/bc/adt/functions/groups',
        ],
        ['debug', '[DEBUG] Creating FunctionGroup - Method: POST'],
        ['debug', '[DEBUG] Creating FunctionGroup - Headers: {}'],
        [
          'debug',
          '[DEBUG] Creating FunctionGroup - Body (first 500 chars): <?xml version="1.0" encoding="UTF-8"?>\n<group:abapFunctionGroup xmlns:group="http://www.sap.com/adt/functions/groups" xmlns:adtcore="http://www.sap.com/adt/core" adtcore:description="d" adtcore:name="ZFG" adtcore:type="FUGR/F">\n  <adtcore:packageRef adtcore:name="P"/>\n</group:abapFunctionGroup>',
        ],
        ['error', '[ERROR] Create FunctionGroup failed - Status: 406'],
        ['error', '[ERROR] Create FunctionGroup failed - StatusText: Refused'],
        [
          'error',
          '[ERROR] Create FunctionGroup failed - Response headers: {\n  "content-type": "application/xml"\n}',
        ],
        [
          'error',
          '[ERROR] Create FunctionGroup failed - Response data (first 1000 chars):',
          '<?xml version="1.0" encoding="utf-8"?><exc:exception xmlns:exc="http://www.sap.com/abapxml/types/communicationframework"><namespace id="com.sap.adt"/><type id="ExceptionResourceNotAcceptable"/><message lang="EN">Length of text symbol P_FLAG exceeds 30 characters</message><localizedMessage lang="EN">Length of text symbol P_FLAG exceeds 30 characters</localizedMessage><properties><entry key="T100KEY-ID">SEDX_ADT</entry><entry key="T100KEY-NO">110</entry><entry key="T100KEY-V1">P_FLAG</entry><entry key="T100KEY-V2">30</entry></properties></exc:exception>',
        ],
      ],
    },
    'refusal-text-symbol-key-four-chars-s4-2025--01-update.json': {
      thrown: 'the input',
      logged: [
        [
          'debug',
          '[FunctionGroup create] systemContext:',
          {
            finalMasterSystem: undefined,
            finalResponsible: undefined,
            willIncludeMasterSystem: false,
            willIncludeResponsible: false,
            masterSystemAttr: '(not included)',
            responsibleAttr: '(not included)',
          },
        ],
        [
          'debug',
          '[DEBUG] Creating FunctionGroup - URL: /sap/bc/adt/functions/groups',
        ],
        ['debug', '[DEBUG] Creating FunctionGroup - Method: POST'],
        ['debug', '[DEBUG] Creating FunctionGroup - Headers: {}'],
        [
          'debug',
          '[DEBUG] Creating FunctionGroup - Body (first 500 chars): <?xml version="1.0" encoding="UTF-8"?>\n<group:abapFunctionGroup xmlns:group="http://www.sap.com/adt/functions/groups" xmlns:adtcore="http://www.sap.com/adt/core" adtcore:description="d" adtcore:name="ZFG" adtcore:type="FUGR/F">\n  <adtcore:packageRef adtcore:name="P"/>\n</group:abapFunctionGroup>',
        ],
        ['error', '[ERROR] Create FunctionGroup failed - Status: 406'],
        ['error', '[ERROR] Create FunctionGroup failed - StatusText: Refused'],
        [
          'error',
          '[ERROR] Create FunctionGroup failed - Response headers: {\n  "content-type": "application/xml"\n}',
        ],
        [
          'error',
          '[ERROR] Create FunctionGroup failed - Response data (first 1000 chars):',
          '<?xml version="1.0" encoding="utf-8"?><exc:exception xmlns:exc="http://www.sap.com/abapxml/types/communicationframework"><namespace id="com.sap.adt"/><type id="ExceptionResourceNotAcceptable"/><message lang="EN">Cannot parse the source code, due to invalid syntax</message><localizedMessage lang="EN">Cannot parse the source code, due to invalid syntax</localizedMessage><properties><entry key="T100KEY-ID">SEDX_ADT</entry><entry key="T100KEY-NO">106</entry></properties></exc:exception>',
        ],
      ],
    },
    'refusal-unittest-run-failing--01-abapunit-runs.json': {
      thrown: 'the input',
      logged: [
        [
          'debug',
          '[FunctionGroup create] systemContext:',
          {
            finalMasterSystem: undefined,
            finalResponsible: undefined,
            willIncludeMasterSystem: false,
            willIncludeResponsible: false,
            masterSystemAttr: '(not included)',
            responsibleAttr: '(not included)',
          },
        ],
        [
          'debug',
          '[DEBUG] Creating FunctionGroup - URL: /sap/bc/adt/functions/groups',
        ],
        ['debug', '[DEBUG] Creating FunctionGroup - Method: POST'],
        ['debug', '[DEBUG] Creating FunctionGroup - Headers: {}'],
        [
          'debug',
          '[DEBUG] Creating FunctionGroup - Body (first 500 chars): <?xml version="1.0" encoding="UTF-8"?>\n<group:abapFunctionGroup xmlns:group="http://www.sap.com/adt/functions/groups" xmlns:adtcore="http://www.sap.com/adt/core" adtcore:description="d" adtcore:name="ZFG" adtcore:type="FUGR/F">\n  <adtcore:packageRef adtcore:name="P"/>\n</group:abapFunctionGroup>',
        ],
        ['error', '[ERROR] Create FunctionGroup failed - Status: 201'],
        ['error', '[ERROR] Create FunctionGroup failed - StatusText: Refused'],
        [
          'error',
          '[ERROR] Create FunctionGroup failed - Response headers: {\n  "content-length": "0",\n  "sap-authenticated": "true",\n  "sap-adt-saplb": "REDACTED",\n  "location": "/sap/bc/adt/abapunit/runs/FA53C505DD7B1FD1ABB859F1193D5D44",\n  "sap-cache-control": "+0",\n  "sap-isc-uagent": "0",\n  "x-sap-adt-profiling": "server-time=320388",\n  "sap-server": "true",\n  "sap-perf-fesrec": "322192.000000",\n  "connection": "close"\n}',
        ],
        [
          'error',
          '[ERROR] Create FunctionGroup failed - Response data (first 1000 chars):',
          '',
        ],
      ],
    },
    'refusal-unittest-run-failing--02-runs-fa53c505dd7b1fd1abb859f1193d5d44.json':
      {
        thrown: 'the input',
        logged: [
          [
            'debug',
            '[FunctionGroup create] systemContext:',
            {
              finalMasterSystem: undefined,
              finalResponsible: undefined,
              willIncludeMasterSystem: false,
              willIncludeResponsible: false,
              masterSystemAttr: '(not included)',
              responsibleAttr: '(not included)',
            },
          ],
          [
            'debug',
            '[DEBUG] Creating FunctionGroup - URL: /sap/bc/adt/functions/groups',
          ],
          ['debug', '[DEBUG] Creating FunctionGroup - Method: POST'],
          ['debug', '[DEBUG] Creating FunctionGroup - Headers: {}'],
          [
            'debug',
            '[DEBUG] Creating FunctionGroup - Body (first 500 chars): <?xml version="1.0" encoding="UTF-8"?>\n<group:abapFunctionGroup xmlns:group="http://www.sap.com/adt/functions/groups" xmlns:adtcore="http://www.sap.com/adt/core" adtcore:description="d" adtcore:name="ZFG" adtcore:type="FUGR/F">\n  <adtcore:packageRef adtcore:name="P"/>\n</group:abapFunctionGroup>',
          ],
          ['error', '[ERROR] Create FunctionGroup failed - Status: 200'],
          [
            'error',
            '[ERROR] Create FunctionGroup failed - StatusText: Refused',
          ],
          [
            'error',
            '[ERROR] Create FunctionGroup failed - Response headers: {\n  "content-type": "application/vnd.sap.adt.api.abapunit.run-status.v1+xml; charset=utf-8",\n  "content-length": "883",\n  "sap-authenticated": "true",\n  "sap-adt-saplb": "REDACTED",\n  "sap-cache-control": "+0",\n  "sap-isc-uagent": "0",\n  "x-sap-adt-profiling": "server-time=4058",\n  "sap-server": "true",\n  "sap-perf-fesrec": "5864.000000",\n  "connection": "close"\n}',
          ],
          [
            'error',
            '[ERROR] Create FunctionGroup failed - Response data (first 1000 chars):',
            '<?xml version="1.0" encoding="utf-8"?>\n<aunit:run title="LTC_PROBE" context="MCP ABAP ADT Client" xmlns:aunit="http://www.sap.com/adt/api/aunit">\n  <aunit:progress status="FINISHED" percentage="100"/>\n  <aunit:executedBy user="SAPUSER01"/>\n  <aunit:time started="2026-09-11T09:26:05Z" ended="2026-09-11T09:26:06Z"/>\n  <atom:link href="/sap/bc/adt/abapunit/results/FA53C505DD7B1FD1ABB859F1193D5D44" rel="http://www.sap.com/adt/relations/api/abapunit/run-result" type="application/vnd.sap.adt.api.junit.run-result.v1+xml" title="Run Result (JUnit Format)" xmlns:atom="http://www.w3.org/2005/Atom"/>\n  <atom:link href="/sap/bc/adt/abapunit/results/FA53C505DD7B1FD1ABB859F1193D5D44" rel="http://www.sap.com/adt/relations/api/abapunit/run-result" type="application/vnd.sap.adt.api.abapunit.run-result.v1+xml" title="Run Result (ABAP Unit Format)" xmlns:atom="http://www.w3.org/2005/Atom"/>\n</aunit:run>\n',
          ],
        ],
      },
    'refusal-unittest-run-failing--03-results-fa53c505dd7b1fd1abb859f1193d5d44.json':
      {
        thrown: 'the input',
        logged: [
          [
            'debug',
            '[FunctionGroup create] systemContext:',
            {
              finalMasterSystem: undefined,
              finalResponsible: undefined,
              willIncludeMasterSystem: false,
              willIncludeResponsible: false,
              masterSystemAttr: '(not included)',
              responsibleAttr: '(not included)',
            },
          ],
          [
            'debug',
            '[DEBUG] Creating FunctionGroup - URL: /sap/bc/adt/functions/groups',
          ],
          ['debug', '[DEBUG] Creating FunctionGroup - Method: POST'],
          ['debug', '[DEBUG] Creating FunctionGroup - Headers: {}'],
          [
            'debug',
            '[DEBUG] Creating FunctionGroup - Body (first 500 chars): <?xml version="1.0" encoding="UTF-8"?>\n<group:abapFunctionGroup xmlns:group="http://www.sap.com/adt/functions/groups" xmlns:adtcore="http://www.sap.com/adt/core" adtcore:description="d" adtcore:name="ZFG" adtcore:type="FUGR/F">\n  <adtcore:packageRef adtcore:name="P"/>\n</group:abapFunctionGroup>',
          ],
          ['error', '[ERROR] Create FunctionGroup failed - Status: 200'],
          [
            'error',
            '[ERROR] Create FunctionGroup failed - StatusText: Refused',
          ],
          [
            'error',
            '[ERROR] Create FunctionGroup failed - Response headers: {\n  "content-type": "application/vnd.sap.adt.api.abapunit.run-result.v1+xml; charset=utf-8",\n  "content-length": "527",\n  "sap-authenticated": "true",\n  "sap-adt-saplb": "REDACTED",\n  "sap-cache-control": "+0",\n  "sap-isc-uagent": "0",\n  "x-sap-adt-profiling": "server-time=76474",\n  "sap-server": "true",\n  "sap-perf-fesrec": "79423.000000",\n  "connection": "close"\n}',
          ],
          [
            'error',
            '[ERROR] Create FunctionGroup failed - Response data (first 1000 chars):',
            '<?xml version="1.0" encoding="utf-8"?>\n<aunit:runResult xmlns:aunit="http://www.sap.com/adt/aunit">\n  <program adtcore:uri="/sap/bc/adt/oo/classes/zmcp_bld_ut01" adtcore:type="CLAS/OC" adtcore:name="ZMCP_BLD_UT01" uriType="semantic" xmlns:adtcore="http://www.sap.com/adt/core">\n    <testClasses>\n      <testClass adtcore:uri="/sap/bc/adt/oo/classes/zmcp_bld_ut01#testclass=LTC_PROBE" adtcore:type="CLAS/OP" adtcore:name="LTC_PROBE" uriType="semantic" durationCategory="short" riskLevel="harmless">\n        <testMethods>\n          <testMethod adtcore:uri="/sap/bc/adt/oo/classes/zmcp_bld_ut01#testclass=LTC_PROBE;testmethod=TEST_METHOD" adtcore:type="CLAS/OLI" adtcore:name="TEST_METHOD" executionTime="0.13" uriType="semantic" unit="s">\n            <alerts>\n              <alert kind="failedAssertion" severity="critical">\n                <title>Critical Assertion Error: \'deliberate failure for the corpus\'</title>\n                <details>\n                  <detail text="True expected"/>\n         ',
          ],
        ],
      },
    'refusal-validation-name-taken-class--01-validation-objectname.json': {
      thrown: 'the input',
      logged: [
        [
          'debug',
          '[FunctionGroup create] systemContext:',
          {
            finalMasterSystem: undefined,
            finalResponsible: undefined,
            willIncludeMasterSystem: false,
            willIncludeResponsible: false,
            masterSystemAttr: '(not included)',
            responsibleAttr: '(not included)',
          },
        ],
        [
          'debug',
          '[DEBUG] Creating FunctionGroup - URL: /sap/bc/adt/functions/groups',
        ],
        ['debug', '[DEBUG] Creating FunctionGroup - Method: POST'],
        ['debug', '[DEBUG] Creating FunctionGroup - Headers: {}'],
        [
          'debug',
          '[DEBUG] Creating FunctionGroup - Body (first 500 chars): <?xml version="1.0" encoding="UTF-8"?>\n<group:abapFunctionGroup xmlns:group="http://www.sap.com/adt/functions/groups" xmlns:adtcore="http://www.sap.com/adt/core" adtcore:description="d" adtcore:name="ZFG" adtcore:type="FUGR/F">\n  <adtcore:packageRef adtcore:name="P"/>\n</group:abapFunctionGroup>',
        ],
        ['error', '[ERROR] Create FunctionGroup failed - Status: 400'],
        ['error', '[ERROR] Create FunctionGroup failed - StatusText: Refused'],
        [
          'error',
          '[ERROR] Create FunctionGroup failed - Response headers: {\n  "content-type": "application/xml",\n  "content-length": "552",\n  "sap-authenticated": "true",\n  "sap-adt-saplb": "REDACTED",\n  "sap-cache-control": "+0",\n  "sap-isc-uagent": "0",\n  "x-sap-adt-profiling": "server-time=24175",\n  "sap-server": "true",\n  "sap-perf-fesrec": "31146.000000",\n  "connection": "close"\n}',
        ],
        [
          'error',
          '[ERROR] Create FunctionGroup failed - Response data (first 1000 chars):',
          '<?xml version="1.0" encoding="utf-8"?>\n<exc:exception xmlns:exc="http://www.sap.com/abapxml/types/communicationframework">\n  <namespace id="com.sap.adt"/>\n  <type id="InvalidClifName"/>\n  <message lang="EN">Class ZBP_MCP_SHR_I_ROOT already exists</message>\n  <localizedMessage lang="EN">Class ZBP_MCP_SHR_I_ROOT already exists</localizedMessage>\n  <properties>\n    <entry key="LONGTEXT"/>\n    <entry key="T100KEY-ID">OO</entry>\n    <entry key="T100KEY-NO">002</entry>\n    <entry key="T100KEY-V1">Class</entry>\n    <entry key="T100KEY-V2">ZBP_MCP_SHR_I_ROOT</entry>\n  </properties>\n</exc:exception>\n',
        ],
      ],
    },
    'refusal-validation-name-taken-ddl--01-ddl-validation.json': {
      thrown: 'the input',
      logged: [
        [
          'debug',
          '[FunctionGroup create] systemContext:',
          {
            finalMasterSystem: undefined,
            finalResponsible: undefined,
            willIncludeMasterSystem: false,
            willIncludeResponsible: false,
            masterSystemAttr: '(not included)',
            responsibleAttr: '(not included)',
          },
        ],
        [
          'debug',
          '[DEBUG] Creating FunctionGroup - URL: /sap/bc/adt/functions/groups',
        ],
        ['debug', '[DEBUG] Creating FunctionGroup - Method: POST'],
        ['debug', '[DEBUG] Creating FunctionGroup - Headers: {}'],
        [
          'debug',
          '[DEBUG] Creating FunctionGroup - Body (first 500 chars): <?xml version="1.0" encoding="UTF-8"?>\n<group:abapFunctionGroup xmlns:group="http://www.sap.com/adt/functions/groups" xmlns:adtcore="http://www.sap.com/adt/core" adtcore:description="d" adtcore:name="ZFG" adtcore:type="FUGR/F">\n  <adtcore:packageRef adtcore:name="P"/>\n</group:abapFunctionGroup>',
        ],
        ['error', '[ERROR] Create FunctionGroup failed - Status: 200'],
        ['error', '[ERROR] Create FunctionGroup failed - StatusText: Refused'],
        [
          'error',
          '[ERROR] Create FunctionGroup failed - Response headers: {\n  "content-type": "application/vnd.sap.as+xml; charset=utf-8; dataname=com.sap.adt.StatusMessage",\n  "content-length": "259",\n  "sap-authenticated": "true",\n  "sap-adt-saplb": "REDACTED",\n  "sap-cache-control": "+0",\n  "sap-isc-uagent": "0",\n  "x-sap-adt-profiling": "server-time=26801",\n  "sap-server": "true",\n  "sap-perf-fesrec": "33044.000000",\n  "connection": "close"\n}',
        ],
        [
          'error',
          '[ERROR] Create FunctionGroup failed - Response data (first 1000 chars):',
          '<?xml version="1.0" encoding="utf-8"?>\n<asx:abap version="1.0" xmlns:asx="http://www.sap.com/abapxml">\n  <asx:values>\n    <DATA>\n      <SEVERITY>ERROR</SEVERITY>\n      <SHORT_TEXT>Data definition ZMCP_SHR_I_ROOT already exists</SHORT_TEXT>\n      <LONG_TEXT/>\n    </DATA>\n  </asx:values>\n</asx:abap>\n',
        ],
      ],
    },
    'refusal-validation-name-taken-domain--01-domains-validation.json': {
      thrown: 'the input',
      logged: [
        [
          'debug',
          '[FunctionGroup create] systemContext:',
          {
            finalMasterSystem: undefined,
            finalResponsible: undefined,
            willIncludeMasterSystem: false,
            willIncludeResponsible: false,
            masterSystemAttr: '(not included)',
            responsibleAttr: '(not included)',
          },
        ],
        [
          'debug',
          '[DEBUG] Creating FunctionGroup - URL: /sap/bc/adt/functions/groups',
        ],
        ['debug', '[DEBUG] Creating FunctionGroup - Method: POST'],
        ['debug', '[DEBUG] Creating FunctionGroup - Headers: {}'],
        [
          'debug',
          '[DEBUG] Creating FunctionGroup - Body (first 500 chars): <?xml version="1.0" encoding="UTF-8"?>\n<group:abapFunctionGroup xmlns:group="http://www.sap.com/adt/functions/groups" xmlns:adtcore="http://www.sap.com/adt/core" adtcore:description="d" adtcore:name="ZFG" adtcore:type="FUGR/F">\n  <adtcore:packageRef adtcore:name="P"/>\n</group:abapFunctionGroup>',
        ],
        ['error', '[ERROR] Create FunctionGroup failed - Status: 400'],
        ['error', '[ERROR] Create FunctionGroup failed - StatusText: Refused'],
        [
          'error',
          '[ERROR] Create FunctionGroup failed - Response headers: {\n  "content-type": "application/xml",\n  "content-length": "549",\n  "sap-authenticated": "true",\n  "sap-adt-saplb": "REDACTED",\n  "sap-cache-control": "+0",\n  "sap-isc-uagent": "0",\n  "x-sap-adt-profiling": "server-time=65694",\n  "sap-server": "true",\n  "sap-perf-fesrec": "72575.000000",\n  "connection": "close"\n}',
        ],
        [
          'error',
          '[ERROR] Create FunctionGroup failed - Response data (first 1000 chars):',
          '<?xml version="1.0" encoding="utf-8"?>\n<exc:exception xmlns:exc="http://www.sap.com/abapxml/types/communicationframework">\n  <namespace id="com.sap.adt"/>\n  <type id="InvalidObjName"/>\n  <message lang="EN">Domain with the name MANDT already exists</message>\n  <localizedMessage lang="EN">Domain with the name MANDT already exists</localizedMessage>\n  <properties>\n    <entry key="LONGTEXT"/>\n    <entry key="T100KEY-ID">SWB_TOOL</entry>\n    <entry key="T100KEY-NO">016</entry>\n    <entry key="T100KEY-V1">Domain</entry>\n    <entry key="T100KEY-V2">MANDT</entry>\n  </properties>\n</exc:exception>\n',
        ],
      ],
    },
    'refusal-validation-name-taken-functiongroup--01-functions-validation.json':
      {
        thrown: 'the input',
        logged: [
          [
            'debug',
            '[FunctionGroup create] systemContext:',
            {
              finalMasterSystem: undefined,
              finalResponsible: undefined,
              willIncludeMasterSystem: false,
              willIncludeResponsible: false,
              masterSystemAttr: '(not included)',
              responsibleAttr: '(not included)',
            },
          ],
          [
            'debug',
            '[DEBUG] Creating FunctionGroup - URL: /sap/bc/adt/functions/groups',
          ],
          ['debug', '[DEBUG] Creating FunctionGroup - Method: POST'],
          ['debug', '[DEBUG] Creating FunctionGroup - Headers: {}'],
          [
            'debug',
            '[DEBUG] Creating FunctionGroup - Body (first 500 chars): <?xml version="1.0" encoding="UTF-8"?>\n<group:abapFunctionGroup xmlns:group="http://www.sap.com/adt/functions/groups" xmlns:adtcore="http://www.sap.com/adt/core" adtcore:description="d" adtcore:name="ZFG" adtcore:type="FUGR/F">\n  <adtcore:packageRef adtcore:name="P"/>\n</group:abapFunctionGroup>',
          ],
          ['error', '[ERROR] Create FunctionGroup failed - Status: 200'],
          [
            'error',
            '[ERROR] Create FunctionGroup failed - StatusText: Refused',
          ],
          [
            'error',
            '[ERROR] Create FunctionGroup failed - Response headers: {\n  "content-type": "application/vnd.sap.as+xml; charset=utf-8; dataname=com.sap.adt.StatusMessage",\n  "content-length": "256",\n  "sap-authenticated": "true",\n  "sap-adt-saplb": "REDACTED",\n  "sap-cache-control": "+0",\n  "sap-isc-uagent": "0",\n  "x-sap-adt-profiling": "server-time=52453",\n  "sap-server": "true",\n  "sap-perf-fesrec": "58754.000000",\n  "connection": "close"\n}',
          ],
          [
            'error',
            '[ERROR] Create FunctionGroup failed - Response data (first 1000 chars):',
            '<?xml version="1.0" encoding="utf-8"?>\n<asx:abap version="1.0" xmlns:asx="http://www.sap.com/abapxml">\n  <asx:values>\n    <DATA>\n      <SEVERITY>ERROR</SEVERITY>\n      <SHORT_TEXT>Function group ZMCP_SHR_FGRP already exists</SHORT_TEXT>\n      <LONG_TEXT/>\n    </DATA>\n  </asx:values>\n</asx:abap>\n',
          ],
        ],
      },
    'refusal-validation-name-taken-table--01-tables-validation.json': {
      thrown: 'the input',
      logged: [
        [
          'debug',
          '[FunctionGroup create] systemContext:',
          {
            finalMasterSystem: undefined,
            finalResponsible: undefined,
            willIncludeMasterSystem: false,
            willIncludeResponsible: false,
            masterSystemAttr: '(not included)',
            responsibleAttr: '(not included)',
          },
        ],
        [
          'debug',
          '[DEBUG] Creating FunctionGroup - URL: /sap/bc/adt/functions/groups',
        ],
        ['debug', '[DEBUG] Creating FunctionGroup - Method: POST'],
        ['debug', '[DEBUG] Creating FunctionGroup - Headers: {}'],
        [
          'debug',
          '[DEBUG] Creating FunctionGroup - Body (first 500 chars): <?xml version="1.0" encoding="UTF-8"?>\n<group:abapFunctionGroup xmlns:group="http://www.sap.com/adt/functions/groups" xmlns:adtcore="http://www.sap.com/adt/core" adtcore:description="d" adtcore:name="ZFG" adtcore:type="FUGR/F">\n  <adtcore:packageRef adtcore:name="P"/>\n</group:abapFunctionGroup>',
        ],
        ['error', '[ERROR] Create FunctionGroup failed - Status: 400'],
        ['error', '[ERROR] Create FunctionGroup failed - StatusText: Refused'],
        [
          'error',
          '[ERROR] Create FunctionGroup failed - Response headers: {\n  "content-type": "application/xml",\n  "content-length": "600",\n  "sap-authenticated": "true",\n  "sap-adt-saplb": "REDACTED",\n  "sap-cache-control": "+0",\n  "sap-isc-uagent": "0",\n  "x-sap-adt-profiling": "server-time=44799",\n  "sap-server": "true",\n  "sap-perf-fesrec": "51188.000000",\n  "connection": "close"\n}',
        ],
        [
          'error',
          '[ERROR] Create FunctionGroup failed - Response data (first 1000 chars):',
          '<?xml version="1.0" encoding="utf-8"?>\n<exc:exception xmlns:exc="http://www.sap.com/abapxml/types/communicationframework">\n  <namespace id="com.sap.adt"/>\n  <type id="InvalidObjName"/>\n  <message lang="EN">Database Table with the name ZMCP_SHR_RTABL already exists</message>\n  <localizedMessage lang="EN">Database Table with the name ZMCP_SHR_RTABL already exists</localizedMessage>\n  <properties>\n    <entry key="LONGTEXT"/>\n    <entry key="T100KEY-ID">SWB_TOOL</entry>\n    <entry key="T100KEY-NO">016</entry>\n    <entry key="T100KEY-V1">Database Table</entry>\n    <entry key="T100KEY-V2">ZMCP_SHR_RTABL</entry>\n  </properties>\n</exc:exception>\n',
        ],
      ],
    },
    'refusal-write-not-locked--01-update-source.json': {
      thrown: 'the input',
      logged: [
        [
          'debug',
          '[FunctionGroup create] systemContext:',
          {
            finalMasterSystem: undefined,
            finalResponsible: undefined,
            willIncludeMasterSystem: false,
            willIncludeResponsible: false,
            masterSystemAttr: '(not included)',
            responsibleAttr: '(not included)',
          },
        ],
        [
          'debug',
          '[DEBUG] Creating FunctionGroup - URL: /sap/bc/adt/functions/groups',
        ],
        ['debug', '[DEBUG] Creating FunctionGroup - Method: POST'],
        ['debug', '[DEBUG] Creating FunctionGroup - Headers: {}'],
        [
          'debug',
          '[DEBUG] Creating FunctionGroup - Body (first 500 chars): <?xml version="1.0" encoding="UTF-8"?>\n<group:abapFunctionGroup xmlns:group="http://www.sap.com/adt/functions/groups" xmlns:adtcore="http://www.sap.com/adt/core" adtcore:description="d" adtcore:name="ZFG" adtcore:type="FUGR/F">\n  <adtcore:packageRef adtcore:name="P"/>\n</group:abapFunctionGroup>',
        ],
        ['error', '[ERROR] Create FunctionGroup failed - Status: 423'],
        ['error', '[ERROR] Create FunctionGroup failed - StatusText: Refused'],
        [
          'error',
          '[ERROR] Create FunctionGroup failed - Response headers: {\n  "content-type": "application/xml",\n  "content-length": "707",\n  "sap-authenticated": "true",\n  "sap-adt-saplb": "REDACTED",\n  "sap-cache-control": "+0",\n  "sap-isc-uagent": "0",\n  "x-sap-adt-profiling": "server-time=16029",\n  "sap-server": "true",\n  "sap-perf-fesrec": "17751.000000",\n  "connection": "close"\n}',
        ],
        [
          'error',
          '[ERROR] Create FunctionGroup failed - Response data (first 1000 chars):',
          '<?xml version="1.0" encoding="utf-8"?>\n<exc:exception xmlns:exc="http://www.sap.com/abapxml/types/communicationframework">\n  <namespace id="com.sap.adt"/>\n  <type id="ExceptionResourceInvalidLockHandle"/>\n  <message lang="EN">Resource CLASS ZMCP_BLD_ANSCH01 is not locked (invalid lock handle: ZZ_INVALID_LOCK_HANDLE_0001)</message>\n  <localizedMessage lang="EN">Resource CLASS ZMCP_BLD_ANSCH01 is not locked (invalid lock handle: ZZ_INVALID_LOCK_HANDLE_0001)</localizedMessage>\n  <properties>\n    <entry key="T100KEY-ID">SADT_RESOURCE</entry>\n    <entry key="T100KEY-NO">026</entry>\n    <entry key="T100KEY-V1">CLASS</entry>\n    <entry key="T100KEY-V2">ZMCP_BLD_ANSCH01</entry>\n    <entry key="T100KEY-V3">ZZ_INVALID_LOCK_HANDLE_0001</entry>\n    <entry key="LONGTEXT">&lt;HTML&gt;&lt;HEAD&gt;&lt;TITLE&gt;Conversion of SAPscript Text EU510 to HTML&lt;/TITLE&gt;&lt;META http-equiv="Content-Type" content="text/html; charset=utf-8"&gt;&lt;/HEAD&gt;&lt;BODY&gt;&lt;P&gt;&lt;STRONG&gt;User SAPUSER01 is',
        ],
      ],
    },
    'an Error with a response': {
      thrown: 'the input',
      logged: [
        [
          'debug',
          '[FunctionGroup create] systemContext:',
          {
            finalMasterSystem: undefined,
            finalResponsible: undefined,
            willIncludeMasterSystem: false,
            willIncludeResponsible: false,
            masterSystemAttr: '(not included)',
            responsibleAttr: '(not included)',
          },
        ],
        [
          'debug',
          '[DEBUG] Creating FunctionGroup - URL: /sap/bc/adt/functions/groups',
        ],
        ['debug', '[DEBUG] Creating FunctionGroup - Method: POST'],
        ['debug', '[DEBUG] Creating FunctionGroup - Headers: {}'],
        [
          'debug',
          '[DEBUG] Creating FunctionGroup - Body (first 500 chars): <?xml version="1.0" encoding="UTF-8"?>\n<group:abapFunctionGroup xmlns:group="http://www.sap.com/adt/functions/groups" xmlns:adtcore="http://www.sap.com/adt/core" adtcore:description="d" adtcore:name="ZFG" adtcore:type="FUGR/F">\n  <adtcore:packageRef adtcore:name="P"/>\n</group:abapFunctionGroup>',
        ],
        ['error', '[ERROR] Create FunctionGroup failed - Status: 415'],
        [
          'error',
          '[ERROR] Create FunctionGroup failed - StatusText: Unsupported Media Type',
        ],
        [
          'error',
          '[ERROR] Create FunctionGroup failed - Response headers: {\n  "content-type": "text/plain"\n}',
        ],
        [
          'error',
          '[ERROR] Create FunctionGroup failed - Response data (first 1000 chars):',
          'Supported Media Types: application/xml, text/plain',
        ],
      ],
    },
    'an inherited response': {
      thrown: 'the input',
      logged: [
        [
          'debug',
          '[FunctionGroup create] systemContext:',
          {
            finalMasterSystem: undefined,
            finalResponsible: undefined,
            willIncludeMasterSystem: false,
            willIncludeResponsible: false,
            masterSystemAttr: '(not included)',
            responsibleAttr: '(not included)',
          },
        ],
        [
          'debug',
          '[DEBUG] Creating FunctionGroup - URL: /sap/bc/adt/functions/groups',
        ],
        ['debug', '[DEBUG] Creating FunctionGroup - Method: POST'],
        ['debug', '[DEBUG] Creating FunctionGroup - Headers: {}'],
        [
          'debug',
          '[DEBUG] Creating FunctionGroup - Body (first 500 chars): <?xml version="1.0" encoding="UTF-8"?>\n<group:abapFunctionGroup xmlns:group="http://www.sap.com/adt/functions/groups" xmlns:adtcore="http://www.sap.com/adt/core" adtcore:description="d" adtcore:name="ZFG" adtcore:type="FUGR/F">\n  <adtcore:packageRef adtcore:name="P"/>\n</group:abapFunctionGroup>',
        ],
        ['error', '[ERROR] Create FunctionGroup failed - Status: 415'],
        [
          'error',
          '[ERROR] Create FunctionGroup failed - StatusText: Unsupported Media Type',
        ],
        [
          'error',
          '[ERROR] Create FunctionGroup failed - Response headers: {\n  "content-type": "text/plain"\n}',
        ],
        [
          'error',
          '[ERROR] Create FunctionGroup failed - Response data (first 1000 chars):',
          'Supported Media Types: application/xml, text/plain',
        ],
      ],
    },
    'a getter response': {
      thrown: 'the input',
      logged: [
        [
          'debug',
          '[FunctionGroup create] systemContext:',
          {
            finalMasterSystem: undefined,
            finalResponsible: undefined,
            willIncludeMasterSystem: false,
            willIncludeResponsible: false,
            masterSystemAttr: '(not included)',
            responsibleAttr: '(not included)',
          },
        ],
        [
          'debug',
          '[DEBUG] Creating FunctionGroup - URL: /sap/bc/adt/functions/groups',
        ],
        ['debug', '[DEBUG] Creating FunctionGroup - Method: POST'],
        ['debug', '[DEBUG] Creating FunctionGroup - Headers: {}'],
        [
          'debug',
          '[DEBUG] Creating FunctionGroup - Body (first 500 chars): <?xml version="1.0" encoding="UTF-8"?>\n<group:abapFunctionGroup xmlns:group="http://www.sap.com/adt/functions/groups" xmlns:adtcore="http://www.sap.com/adt/core" adtcore:description="d" adtcore:name="ZFG" adtcore:type="FUGR/F">\n  <adtcore:packageRef adtcore:name="P"/>\n</group:abapFunctionGroup>',
        ],
        ['error', '[ERROR] Create FunctionGroup failed - Status: 403'],
        [
          'error',
          '[ERROR] Create FunctionGroup failed - StatusText: Unsupported Media Type',
        ],
        [
          'error',
          '[ERROR] Create FunctionGroup failed - Response headers: {\n  "content-type": "text/plain"\n}',
        ],
        [
          'error',
          '[ERROR] Create FunctionGroup failed - Response data (first 1000 chars):',
          'Supported Media Types: application/xml, text/plain',
        ],
      ],
    },
    'a status of its own': {
      thrown: 'the input',
      logged: [
        [
          'debug',
          '[FunctionGroup create] systemContext:',
          {
            finalMasterSystem: undefined,
            finalResponsible: undefined,
            willIncludeMasterSystem: false,
            willIncludeResponsible: false,
            masterSystemAttr: '(not included)',
            responsibleAttr: '(not included)',
          },
        ],
        [
          'debug',
          '[DEBUG] Creating FunctionGroup - URL: /sap/bc/adt/functions/groups',
        ],
        ['debug', '[DEBUG] Creating FunctionGroup - Method: POST'],
        ['debug', '[DEBUG] Creating FunctionGroup - Headers: {}'],
        [
          'debug',
          '[DEBUG] Creating FunctionGroup - Body (first 500 chars): <?xml version="1.0" encoding="UTF-8"?>\n<group:abapFunctionGroup xmlns:group="http://www.sap.com/adt/functions/groups" xmlns:adtcore="http://www.sap.com/adt/core" adtcore:description="d" adtcore:name="ZFG" adtcore:type="FUGR/F">\n  <adtcore:packageRef adtcore:name="P"/>\n</group:abapFunctionGroup>',
        ],
      ],
    },
    'a string': {
      thrown: 'the input',
      logged: [
        [
          'debug',
          '[FunctionGroup create] systemContext:',
          {
            finalMasterSystem: undefined,
            finalResponsible: undefined,
            willIncludeMasterSystem: false,
            willIncludeResponsible: false,
            masterSystemAttr: '(not included)',
            responsibleAttr: '(not included)',
          },
        ],
        [
          'debug',
          '[DEBUG] Creating FunctionGroup - URL: /sap/bc/adt/functions/groups',
        ],
        ['debug', '[DEBUG] Creating FunctionGroup - Method: POST'],
        ['debug', '[DEBUG] Creating FunctionGroup - Headers: {}'],
        [
          'debug',
          '[DEBUG] Creating FunctionGroup - Body (first 500 chars): <?xml version="1.0" encoding="UTF-8"?>\n<group:abapFunctionGroup xmlns:group="http://www.sap.com/adt/functions/groups" xmlns:adtcore="http://www.sap.com/adt/core" adtcore:description="d" adtcore:name="ZFG" adtcore:type="FUGR/F">\n  <adtcore:packageRef adtcore:name="P"/>\n</group:abapFunctionGroup>',
        ],
      ],
    },
    'a number': {
      thrown: 'the input',
      logged: [
        [
          'debug',
          '[FunctionGroup create] systemContext:',
          {
            finalMasterSystem: undefined,
            finalResponsible: undefined,
            willIncludeMasterSystem: false,
            willIncludeResponsible: false,
            masterSystemAttr: '(not included)',
            responsibleAttr: '(not included)',
          },
        ],
        [
          'debug',
          '[DEBUG] Creating FunctionGroup - URL: /sap/bc/adt/functions/groups',
        ],
        ['debug', '[DEBUG] Creating FunctionGroup - Method: POST'],
        ['debug', '[DEBUG] Creating FunctionGroup - Headers: {}'],
        [
          'debug',
          '[DEBUG] Creating FunctionGroup - Body (first 500 chars): <?xml version="1.0" encoding="UTF-8"?>\n<group:abapFunctionGroup xmlns:group="http://www.sap.com/adt/functions/groups" xmlns:adtcore="http://www.sap.com/adt/core" adtcore:description="d" adtcore:name="ZFG" adtcore:type="FUGR/F">\n  <adtcore:packageRef adtcore:name="P"/>\n</group:abapFunctionGroup>',
        ],
      ],
    },
    true: {
      thrown: 'the input',
      logged: [
        [
          'debug',
          '[FunctionGroup create] systemContext:',
          {
            finalMasterSystem: undefined,
            finalResponsible: undefined,
            willIncludeMasterSystem: false,
            willIncludeResponsible: false,
            masterSystemAttr: '(not included)',
            responsibleAttr: '(not included)',
          },
        ],
        [
          'debug',
          '[DEBUG] Creating FunctionGroup - URL: /sap/bc/adt/functions/groups',
        ],
        ['debug', '[DEBUG] Creating FunctionGroup - Method: POST'],
        ['debug', '[DEBUG] Creating FunctionGroup - Headers: {}'],
        [
          'debug',
          '[DEBUG] Creating FunctionGroup - Body (first 500 chars): <?xml version="1.0" encoding="UTF-8"?>\n<group:abapFunctionGroup xmlns:group="http://www.sap.com/adt/functions/groups" xmlns:adtcore="http://www.sap.com/adt/core" adtcore:description="d" adtcore:name="ZFG" adtcore:type="FUGR/F">\n  <adtcore:packageRef adtcore:name="P"/>\n</group:abapFunctionGroup>',
        ],
      ],
    },
    undefined: {
      thrown: 'the input',
      logged: [
        [
          'debug',
          '[FunctionGroup create] systemContext:',
          {
            finalMasterSystem: undefined,
            finalResponsible: undefined,
            willIncludeMasterSystem: false,
            willIncludeResponsible: false,
            masterSystemAttr: '(not included)',
            responsibleAttr: '(not included)',
          },
        ],
        [
          'debug',
          '[DEBUG] Creating FunctionGroup - URL: /sap/bc/adt/functions/groups',
        ],
        ['debug', '[DEBUG] Creating FunctionGroup - Method: POST'],
        ['debug', '[DEBUG] Creating FunctionGroup - Headers: {}'],
        [
          'debug',
          '[DEBUG] Creating FunctionGroup - Body (first 500 chars): <?xml version="1.0" encoding="UTF-8"?>\n<group:abapFunctionGroup xmlns:group="http://www.sap.com/adt/functions/groups" xmlns:adtcore="http://www.sap.com/adt/core" adtcore:description="d" adtcore:name="ZFG" adtcore:type="FUGR/F">\n  <adtcore:packageRef adtcore:name="P"/>\n</group:abapFunctionGroup>',
        ],
      ],
    },
    null: {
      thrown: 'the input',
      logged: [
        [
          'debug',
          '[FunctionGroup create] systemContext:',
          {
            finalMasterSystem: undefined,
            finalResponsible: undefined,
            willIncludeMasterSystem: false,
            willIncludeResponsible: false,
            masterSystemAttr: '(not included)',
            responsibleAttr: '(not included)',
          },
        ],
        [
          'debug',
          '[DEBUG] Creating FunctionGroup - URL: /sap/bc/adt/functions/groups',
        ],
        ['debug', '[DEBUG] Creating FunctionGroup - Method: POST'],
        ['debug', '[DEBUG] Creating FunctionGroup - Headers: {}'],
        [
          'debug',
          '[DEBUG] Creating FunctionGroup - Body (first 500 chars): <?xml version="1.0" encoding="UTF-8"?>\n<group:abapFunctionGroup xmlns:group="http://www.sap.com/adt/functions/groups" xmlns:adtcore="http://www.sap.com/adt/core" adtcore:description="d" adtcore:name="ZFG" adtcore:type="FUGR/F">\n  <adtcore:packageRef adtcore:name="P"/>\n</group:abapFunctionGroup>',
        ],
      ],
    },
  },
  'a thrown value is read as before interface create 1': {
    'refusal-activation-fails--01-activation.json': {
      thrown: 'the input',
      logged: [
        ['error', '[ERROR] Create interface failed - Status: 200'],
        ['error', '[ERROR] Create interface failed - StatusText: Refused'],
        [
          'error',
          '[ERROR] Create interface failed - Response data:',
          '<?xml version="1.0" encoding="utf-8"?>\n<chkl:messages xmlns:chkl="http://www.sap.com/abapxml/checklist">\n  <chkl:properties checkExecuted="true" activationExecuted="false" generationExecuted="false"/>\n  <msg objDescr="Class ZMCP_BLD_ANSCH01, Method SAY_HELLO" type="E" line="1" href="/sap/bc/adt/oo/classes/zmcp_bld_ansch01/source/main#start=15,24;end=15,50" code="MESSAGE(GTH)" forceSupported="true">\n    <shortText>\n      <txt>Type "STRONG_BUT_NOT_A_REAL_TYPE" is unknown.</txt>\n    </shortText>\n    <atom:link href="art.syntax:GTH" rel="http://www.sap.com/adt/categories/quickfixes" xmlns:atom="http://www.w3.org/2005/Atom"/>\n  </msg>\n</chkl:messages>\n',
        ],
      ],
    },
    'refusal-application-job-catalog-absent-abap-cloud--01-object.json': {
      thrown: 'the input',
      logged: [
        ['error', '[ERROR] Create interface failed - Status: 404'],
        ['error', '[ERROR] Create interface failed - StatusText: Refused'],
        [
          'error',
          '[ERROR] Create interface failed - Response data:',
          '<?xml version="1.0" encoding="utf-8"?><exc:exception xmlns:exc="http://www.sap.com/abapxml/types/communicationframework"><namespace id="com.sap.adt"/><type id="ExceptionResourceNotFound"/><message lang="EN">Error while importing object ZZNOOBJ from the database</message><localizedMessage lang="EN">Error while importing object ZZNOOBJ from the database</localizedMessage><properties><entry key="T100KEY-ID">SWB_TOOL</entry><entry key="T100KEY-NO">025</entry><entry key="T100KEY-V1">ZZNOOBJ</entry></properties></exc:exception>',
        ],
      ],
    },
    'refusal-application-job-catalog-absent-abap-cloud--02-source.json': {
      thrown: 'the input',
      logged: [
        ['error', '[ERROR] Create interface failed - Status: 404'],
        ['error', '[ERROR] Create interface failed - StatusText: Refused'],
        [
          'error',
          '[ERROR] Create interface failed - Response data:',
          '<?xml version="1.0" encoding="utf-8"?><exc:exception xmlns:exc="http://www.sap.com/abapxml/types/communicationframework"><namespace id="com.sap.adt"/><type id="ExceptionResourceNotFound"/><message lang="EN">Inactive version for SAJC ZZNOOBJ does not exist</message><localizedMessage lang="EN">Inactive version for SAJC ZZNOOBJ does not exist</localizedMessage><properties><entry key="T100KEY-ID">SWB_TOOL</entry><entry key="T100KEY-NO">024</entry><entry key="T100KEY-V1">SAJC</entry><entry key="T100KEY-V2">ZZNOOBJ</entry></properties></exc:exception>',
        ],
      ],
    },
    'refusal-application-job-catalog-absent-s4-2025--01-object.json': {
      thrown: 'the input',
      logged: [
        ['error', '[ERROR] Create interface failed - Status: 404'],
        ['error', '[ERROR] Create interface failed - StatusText: Refused'],
        [
          'error',
          '[ERROR] Create interface failed - Response data:',
          '<?xml version="1.0" encoding="utf-8"?><exc:exception xmlns:exc="http://www.sap.com/abapxml/types/communicationframework"><namespace id="com.sap.adt"/><type id="ExceptionResourceNotFound"/><message lang="EN">Error while importing object ZZNOOBJ from the database</message><localizedMessage lang="EN">Error while importing object ZZNOOBJ from the database</localizedMessage><properties><entry key="T100KEY-ID">SWB_TOOL</entry><entry key="T100KEY-NO">025</entry><entry key="T100KEY-V1">ZZNOOBJ</entry></properties></exc:exception>',
        ],
      ],
    },
    'refusal-application-job-catalog-absent-s4-2025--02-source.json': {
      thrown: 'the input',
      logged: [
        ['error', '[ERROR] Create interface failed - Status: 404'],
        ['error', '[ERROR] Create interface failed - StatusText: Refused'],
        [
          'error',
          '[ERROR] Create interface failed - Response data:',
          '<?xml version="1.0" encoding="utf-8"?><exc:exception xmlns:exc="http://www.sap.com/abapxml/types/communicationframework"><namespace id="com.sap.adt"/><type id="ExceptionResourceNotFound"/><message lang="EN">Inactive version for SAJC ZZNOOBJ does not exist</message><localizedMessage lang="EN">Inactive version for SAJC ZZNOOBJ does not exist</localizedMessage><properties><entry key="T100KEY-ID">SWB_TOOL</entry><entry key="T100KEY-NO">024</entry><entry key="T100KEY-V1">SAJC</entry><entry key="T100KEY-V2">ZZNOOBJ</entry></properties></exc:exception>',
        ],
      ],
    },
    'refusal-application-job-template-absent-abap-cloud--01-object.json': {
      thrown: 'the input',
      logged: [
        ['error', '[ERROR] Create interface failed - Status: 404'],
        ['error', '[ERROR] Create interface failed - StatusText: Refused'],
        [
          'error',
          '[ERROR] Create interface failed - Response data:',
          '<?xml version="1.0" encoding="utf-8"?><exc:exception xmlns:exc="http://www.sap.com/abapxml/types/communicationframework"><namespace id="com.sap.adt"/><type id="ExceptionResourceNotFound"/><message lang="EN">Error while importing object ZZNOOBJ from the database</message><localizedMessage lang="EN">Error while importing object ZZNOOBJ from the database</localizedMessage><properties><entry key="T100KEY-ID">SWB_TOOL</entry><entry key="T100KEY-NO">025</entry><entry key="T100KEY-V1">ZZNOOBJ</entry></properties></exc:exception>',
        ],
      ],
    },
    'refusal-application-job-template-absent-abap-cloud--02-source.json': {
      thrown: 'the input',
      logged: [
        ['error', '[ERROR] Create interface failed - Status: 404'],
        ['error', '[ERROR] Create interface failed - StatusText: Refused'],
        [
          'error',
          '[ERROR] Create interface failed - Response data:',
          '<?xml version="1.0" encoding="utf-8"?><exc:exception xmlns:exc="http://www.sap.com/abapxml/types/communicationframework"><namespace id="com.sap.adt"/><type id="ExceptionResourceNotFound"/><message lang="EN">Inactive version for SAJT ZZNOOBJ does not exist</message><localizedMessage lang="EN">Inactive version for SAJT ZZNOOBJ does not exist</localizedMessage><properties><entry key="T100KEY-ID">SWB_TOOL</entry><entry key="T100KEY-NO">024</entry><entry key="T100KEY-V1">SAJT</entry><entry key="T100KEY-V2">ZZNOOBJ</entry></properties></exc:exception>',
        ],
      ],
    },
    'refusal-application-job-template-absent-s4-2025--01-object.json': {
      thrown: 'the input',
      logged: [
        ['error', '[ERROR] Create interface failed - Status: 404'],
        ['error', '[ERROR] Create interface failed - StatusText: Refused'],
        [
          'error',
          '[ERROR] Create interface failed - Response data:',
          '<?xml version="1.0" encoding="utf-8"?><exc:exception xmlns:exc="http://www.sap.com/abapxml/types/communicationframework"><namespace id="com.sap.adt"/><type id="ExceptionResourceNotFound"/><message lang="EN">Error while importing object ZZNOOBJ from the database</message><localizedMessage lang="EN">Error while importing object ZZNOOBJ from the database</localizedMessage><properties><entry key="T100KEY-ID">SWB_TOOL</entry><entry key="T100KEY-NO">025</entry><entry key="T100KEY-V1">ZZNOOBJ</entry></properties></exc:exception>',
        ],
      ],
    },
    'refusal-application-job-template-absent-s4-2025--02-source.json': {
      thrown: 'the input',
      logged: [
        ['error', '[ERROR] Create interface failed - Status: 404'],
        ['error', '[ERROR] Create interface failed - StatusText: Refused'],
        [
          'error',
          '[ERROR] Create interface failed - Response data:',
          '<?xml version="1.0" encoding="utf-8"?><exc:exception xmlns:exc="http://www.sap.com/abapxml/types/communicationframework"><namespace id="com.sap.adt"/><type id="ExceptionResourceNotFound"/><message lang="EN">Inactive version for SAJT ZZNOOBJ does not exist</message><localizedMessage lang="EN">Inactive version for SAJT ZZNOOBJ does not exist</localizedMessage><properties><entry key="T100KEY-ID">SWB_TOOL</entry><entry key="T100KEY-NO">024</entry><entry key="T100KEY-V1">SAJT</entry><entry key="T100KEY-V2">ZZNOOBJ</entry></properties></exc:exception>',
        ],
      ],
    },
    'refusal-application-log-absent-abap-cloud--01-object.json': {
      thrown: 'the input',
      logged: [
        ['error', '[ERROR] Create interface failed - Status: 404'],
        ['error', '[ERROR] Create interface failed - StatusText: Refused'],
        [
          'error',
          '[ERROR] Create interface failed - Response data:',
          '<?xml version="1.0" encoding="utf-8"?><exc:exception xmlns:exc="http://www.sap.com/abapxml/types/communicationframework"><namespace id="com.sap.adt"/><type id="ExceptionResourceNotFound"/><message lang="EN">Object directory entry was not found</message><localizedMessage lang="EN">Object directory entry was not found</localizedMessage><properties><entry key="T100KEY-ID">SEU_MANAGER</entry><entry key="T100KEY-NO">092</entry></properties></exc:exception>',
        ],
      ],
    },
    'refusal-application-log-absent-abap-cloud--02-source.json': {
      thrown: 'the input',
      logged: [
        ['error', '[ERROR] Create interface failed - Status: 404'],
        ['error', '[ERROR] Create interface failed - StatusText: Refused'],
        [
          'error',
          '[ERROR] Create interface failed - Response data:',
          '<?xml version="1.0" encoding="utf-8"?><exc:exception xmlns:exc="http://www.sap.com/abapxml/types/communicationframework"><namespace id="com.sap.adt"/><type id="ExceptionResourceNotFound"/><message lang="EN">Inactive version for APLO ZZNOOBJ does not exist</message><localizedMessage lang="EN">Inactive version for APLO ZZNOOBJ does not exist</localizedMessage><properties><entry key="T100KEY-ID">SWB_TOOL</entry><entry key="T100KEY-NO">024</entry><entry key="T100KEY-V1">APLO</entry><entry key="T100KEY-V2">ZZNOOBJ</entry></properties></exc:exception>',
        ],
      ],
    },
    'refusal-application-log-absent-s4-2025--01-object.json': {
      thrown: 'the input',
      logged: [
        ['error', '[ERROR] Create interface failed - Status: 404'],
        ['error', '[ERROR] Create interface failed - StatusText: Refused'],
        [
          'error',
          '[ERROR] Create interface failed - Response data:',
          '<?xml version="1.0" encoding="utf-8"?><exc:exception xmlns:exc="http://www.sap.com/abapxml/types/communicationframework"><namespace id="com.sap.adt"/><type id="ExceptionResourceNotFound"/><message lang="EN">Object directory entry was not found</message><localizedMessage lang="EN">Object directory entry was not found</localizedMessage><properties><entry key="T100KEY-ID">SEU_MANAGER</entry><entry key="T100KEY-NO">092</entry></properties></exc:exception>',
        ],
      ],
    },
    'refusal-application-log-absent-s4-2025--02-source.json': {
      thrown: 'the input',
      logged: [
        ['error', '[ERROR] Create interface failed - Status: 404'],
        ['error', '[ERROR] Create interface failed - StatusText: Refused'],
        [
          'error',
          '[ERROR] Create interface failed - Response data:',
          '<?xml version="1.0" encoding="utf-8"?><exc:exception xmlns:exc="http://www.sap.com/abapxml/types/communicationframework"><namespace id="com.sap.adt"/><type id="ExceptionResourceNotFound"/><message lang="EN">Inactive version for APLO ZZNOOBJ does not exist</message><localizedMessage lang="EN">Inactive version for APLO ZZNOOBJ does not exist</localizedMessage><properties><entry key="T100KEY-ID">SWB_TOOL</entry><entry key="T100KEY-NO">024</entry><entry key="T100KEY-V1">APLO</entry><entry key="T100KEY-V2">ZZNOOBJ</entry></properties></exc:exception>',
        ],
      ],
    },
    'refusal-application-log-name-21-abap-cloud--01-object.json': {
      thrown: 'the input',
      logged: [
        ['error', '[ERROR] Create interface failed - Status: 500'],
        ['error', '[ERROR] Create interface failed - StatusText: Refused'],
        [
          'error',
          '[ERROR] Create interface failed - Response data:',
          '<!DOCTYPE html>\n<html><head>\n<meta http-equiv="content-type" content="text/html; charset=windows-1252" />\n<title>Application Server Error</title>\n<style>\nbody { background: #ffffff; text-align: center; width:100%; height:100%; overflow:hidden; }\n.content { display: table; position:absolute; width:100%; height:80%; }\n.valigned { display: table-cell; vertical-align: middle; }\n.lowerCenter { display: table-cell; vertical-align: bottom; }\n.footer { position: absolute; bottom: 0; left: 0; width: 100%; z-index: -1; }\n.footerLeft { float: left; margin-left: 20px; }\n.footerRight { float: right; margin-right: 20px; position: absolute; bottom: 0px; right: 0px; }\n.centerText { font-style: normal; font-family: Arial; font-size: 16px; color: #444444; z-index: 1; }\n.errorTextHeader { font-style: normal; font-family: Arial; font-size: 40px; color: #444444; margin-top:0px; margin-bottom:12px; }\n.detailText { font-style: normal; font-family: Arial; font-size: 16px; color: #444444; margin-top:0px; margi',
        ],
      ],
    },
    'refusal-application-log-name-21-abap-cloud--02-source.json': {
      thrown: 'the input',
      logged: [
        ['error', '[ERROR] Create interface failed - Status: 500'],
        ['error', '[ERROR] Create interface failed - StatusText: Refused'],
        [
          'error',
          '[ERROR] Create interface failed - Response data:',
          '<!DOCTYPE html>\n<html><head>\n<meta http-equiv="content-type" content="text/html; charset=windows-1252" />\n<title>Application Server Error</title>\n<style>\nbody { background: #ffffff; text-align: center; width:100%; height:100%; overflow:hidden; }\n.content { display: table; position:absolute; width:100%; height:80%; }\n.valigned { display: table-cell; vertical-align: middle; }\n.lowerCenter { display: table-cell; vertical-align: bottom; }\n.footer { position: absolute; bottom: 0; left: 0; width: 100%; z-index: -1; }\n.footerLeft { float: left; margin-left: 20px; }\n.footerRight { float: right; margin-right: 20px; position: absolute; bottom: 0px; right: 0px; }\n.centerText { font-style: normal; font-family: Arial; font-size: 16px; color: #444444; z-index: 1; }\n.errorTextHeader { font-style: normal; font-family: Arial; font-size: 40px; color: #444444; margin-top:0px; margin-bottom:12px; }\n.detailText { font-style: normal; font-family: Arial; font-size: 16px; color: #444444; margin-top:0px; margi',
        ],
      ],
    },
    'refusal-check-nonexistent-object--01-checkrun.json': {
      thrown: 'the input',
      logged: [
        ['error', '[ERROR] Create interface failed - Status: 200'],
        ['error', '[ERROR] Create interface failed - StatusText: Refused'],
        [
          'error',
          '[ERROR] Create interface failed - Response data:',
          '<?xml version="1.0" encoding="utf-8"?>\n<chkrun:checkRunReports xmlns:chkrun="http://www.sap.com/adt/checkrun">\n  <chkrun:checkReport chkrun:reporter="abapCheckRun" chkrun:triggeringUri="/sap/bc/adt/oo/classes/zmcp_bld_nope_cls99" chkrun:status="notProcessed" chkrun:statusText="Resource CLASS ZMCP_BLD_NOPE_CLS99 does not exist."/>\n</chkrun:checkRunReports>\n',
        ],
      ],
    },
    'refusal-delete-refused--01-deletion-delete.json': {
      thrown: 'the input',
      logged: [
        ['error', '[ERROR] Create interface failed - Status: 200'],
        ['error', '[ERROR] Create interface failed - StatusText: Refused'],
        [
          'error',
          '[ERROR] Create interface failed - Response data:',
          '<?xml version="1.0" encoding="utf-8"?>\n<del:deletionResult xmlns:del="http://www.sap.com/adt/deletion">\n  <del:object del:isDeleted="false" adtcore:uri="/sap/bc/adt/oo/classes/ZMCP_BLD_ANSCH01" adtcore:type="CLAS/OC" adtcore:name="ZMCP_BLD_ANSCH01" xmlns:adtcore="http://www.sap.com/adt/core">\n    <del:message del:priority="0" del:type="E">\n      <del:text>You are already editing ZMCP_BLD_ANSCH01</del:text>\n    </del:message>\n  </del:object>\n</del:deletionResult>\n',
        ],
      ],
    },
    'refusal-deletion-check-refuses--01-deletion-check.json': {
      thrown: 'the input',
      logged: [
        ['error', '[ERROR] Create interface failed - Status: 200'],
        ['error', '[ERROR] Create interface failed - StatusText: Refused'],
        [
          'error',
          '[ERROR] Create interface failed - Response data:',
          '<?xml version="1.0" encoding="utf-8"?>\n<del:checkResponse xmlns:del="http://www.sap.com/adt/deletion">\n  <del:object del:externalStrongReferences="0" del:externalWeakReferences="0" del:isDeletable="false" adtcore:uri="/sap/bc/adt/oo/classes/ZMCP_BLD_ANSCH01" adtcore:type="CLAS/OC" adtcore:name="ZMCP_BLD_ANSCH01" xmlns:adtcore="http://www.sap.com/adt/core">\n    <del:lockUser>SAPUSER01</del:lockUser>\n    <del:lockingTransport>\n      <del:recording>false</del:recording>\n      <del:result/>\n      <del:lockingTransport>\n        <del:trkorr/>\n        <del:owner/>\n        <del:description/>\n      </del:lockingTransport>\n      <del:transportLayer/>\n    </del:lockingTransport>\n    <del:message del:priority="0" del:type="E">\n      <del:text>You are already editing ZMCP_BLD_ANSCH01</del:text>\n    </del:message>\n  </del:object>\n</del:checkResponse>\n',
        ],
      ],
    },
    'refusal-keyword-documentation-version-1-abap-cloud--01-topic.json': {
      thrown: 'the input',
      logged: [
        ['error', '[ERROR] Create interface failed - Status: 500'],
        ['error', '[ERROR] Create interface failed - StatusText: Refused'],
        [
          'error',
          '[ERROR] Create interface failed - Response data:',
          '<!DOCTYPE html>\n<html><head>\n<meta http-equiv="content-type" content="text/html; charset=windows-1252" />\n<title>Application Server Error</title>\n<style>\nbody { background: #ffffff; text-align: center; width:100%; height:100%; overflow:hidden; }\n.content { display: table; position:absolute; width:100%; height:80%; }\n.valigned { display: table-cell; vertical-align: middle; }\n.lowerCenter { display: table-cell; vertical-align: bottom; }\n.footer { position: absolute; bottom: 0; left: 0; width: 100%; z-index: -1; }\n.footerLeft { float: left; margin-left: 20px; }\n.footerRight { float: right; margin-right: 20px; position: absolute; bottom: 0px; right: 0px; }\n.centerText { font-style: normal; font-family: Arial; font-size: 16px; color: #444444; z-index: 1; }\n.errorTextHeader { font-style: normal; font-family: Arial; font-size: 40px; color: #444444; margin-top:0px; margin-bottom:12px; }\n.detailText { font-style: normal; font-family: Arial; font-size: 16px; color: #444444; margin-top:0px; margi',
        ],
      ],
    },
    'refusal-keyword-documentation-version-1-s4-2025--01-topic.json': {
      thrown: 'the input',
      logged: [
        ['error', '[ERROR] Create interface failed - Status: 500'],
        ['error', '[ERROR] Create interface failed - StatusText: Refused'],
        [
          'error',
          '[ERROR] Create interface failed - Response data:',
          '<!DOCTYPE html>\n<html><head>\n<meta http-equiv="content-type" content="text/html; charset=windows-1252" />\n<title>Application Server Error</title>\n<style>\nbody { background: #ffffff; text-align: center; width:100%; height:100%; overflow:hidden; }\n.content { display: table; position:absolute; width:100%; height:80%; }\n.valigned { display: table-cell; vertical-align: middle; }\n.lowerCenter { display: table-cell; vertical-align: bottom; }\n.footer { position: absolute; bottom: 0; left: 0; width: 100%; z-index: -1; }\n.footerLeft { float: left; margin-left: 20px; }\n.footerRight { float: right; margin-right: 20px; position: absolute; bottom: 0px; right: 0px; }\n.centerText { font-style: normal; font-family: Arial; font-size: 16px; color: #444444; z-index: 1; }\n.errorTextHeader { font-style: normal; font-family: Arial; font-size: 40px; color: #444444; margin-top:0px; margin-bottom:12px; }\n.detailText { font-style: normal; font-family: Arial; font-size: 16px; color: #444444; margin-top:0px; margi',
        ],
      ],
    },
    'refusal-lock-held-by-other--01-lock.json': {
      thrown: 'the input',
      logged: [
        ['error', '[ERROR] Create interface failed - Status: 403'],
        ['error', '[ERROR] Create interface failed - StatusText: Refused'],
        [
          'error',
          '[ERROR] Create interface failed - Response data:',
          '<?xml version="1.0" encoding="utf-8"?>\n<exc:exception xmlns:exc="http://www.sap.com/abapxml/types/communicationframework">\n  <namespace id="com.sap.adt"/>\n  <type id="ExceptionResourceNoAccess"/>\n  <message lang="EN">User SAPUSER01 is currently editing ZMCP_BLD_ANSCH01</message>\n  <localizedMessage lang="EN">User SAPUSER01 is currently editing ZMCP_BLD_ANSCH01</localizedMessage>\n  <properties>\n    <entry key="LONGTEXT">&lt;HTML&gt;&lt;HEAD&gt;&lt;TITLE&gt;Conversion of SAPscript Text EU510 to HTML&lt;/TITLE&gt;&lt;META http-equiv="Content-Type" content="text/html; charset=utf-8"&gt;&lt;/HEAD&gt;&lt;BODY&gt;&lt;P&gt;&lt;STRONG&gt;User SAPUSER01 is currently editing ZMCP_BLD_ANSCH01&lt;/STRONG&gt;&lt;/P&gt;&lt;P&gt;Message No. EU510&lt;/P&gt;&lt;P&gt;&lt;STRONG&gt;Diagnosis&lt;/STRONG&gt;&lt;/P&gt;&lt;P&gt;You attempted to change a Workbench object.&lt;/P&gt;&lt;P&gt;&lt;STRONG&gt;System Response&lt;/STRONG&gt;&lt;/P&gt;&lt;P&gt;This object is currently being edited by another user and i',
        ],
      ],
    },
    'refusal-object-not-found--01-read-source.json': {
      thrown: 'the input',
      logged: [
        ['error', '[ERROR] Create interface failed - Status: 404'],
        ['error', '[ERROR] Create interface failed - StatusText: Refused'],
        [
          'error',
          '[ERROR] Create interface failed - Response data:',
          '<?xml version="1.0" encoding="utf-8"?>\n<exc:exception xmlns:exc="http://www.sap.com/abapxml/types/communicationframework">\n  <namespace id="com.sap.adt"/>\n  <type id="ExceptionResourceNotFound"/>\n  <message lang="EN">Resource CLASS ZMCP_BLD_NOPE_CLS99 does not exist.</message>\n  <localizedMessage lang="EN">Resource CLASS ZMCP_BLD_NOPE_CLS99 does not exist.</localizedMessage>\n  <properties>\n    <entry key="T100KEY-ID">SADT_RESOURCE</entry>\n    <entry key="T100KEY-NO">002</entry>\n    <entry key="T100KEY-V1">CLASS</entry>\n    <entry key="T100KEY-V2">ZMCP_BLD_NOPE_CLS99</entry>\n  </properties>\n</exc:exception>\n',
        ],
      ],
    },
    'refusal-package-not-found-contents-empty--01-nodestructure.json': {
      thrown: 'the input',
      logged: [
        ['error', '[ERROR] Create interface failed - Status: 200'],
        ['error', '[ERROR] Create interface failed - StatusText: Refused'],
        ['error', '[ERROR] Create interface failed - Response data:', ''],
      ],
    },
    'refusal-package-not-found-hierarchy-direct--01-nodestructure.json': {
      thrown: 'the input',
      logged: [
        ['error', '[ERROR] Create interface failed - Status: 200'],
        ['error', '[ERROR] Create interface failed - StatusText: Refused'],
        ['error', '[ERROR] Create interface failed - Response data:', ''],
      ],
    },
    'refusal-package-not-found-objectslist-empty--01-nodestructure.json': {
      thrown: 'the input',
      logged: [
        ['error', '[ERROR] Create interface failed - Status: 200'],
        ['error', '[ERROR] Create interface failed - StatusText: Refused'],
        ['error', '[ERROR] Create interface failed - Response data:', ''],
      ],
    },
    'refusal-package-not-found-tree--01-packages-zmcpbldnopkg9x.json': {
      thrown: 'the input',
      logged: [
        ['error', '[ERROR] Create interface failed - Status: 404'],
        ['error', '[ERROR] Create interface failed - StatusText: Refused'],
        [
          'error',
          '[ERROR] Create interface failed - Response data:',
          '<?xml version="1.0" encoding="utf-8"?>\n<exc:exception xmlns:exc="http://www.sap.com/abapxml/types/communicationframework">\n  <namespace id="com.sap.adt"/>\n  <type id="ExceptionResourceNotFound"/>\n  <message lang="EN">Error while importing object ZMCP_BLD_NOPKG9X from the database</message>\n  <localizedMessage lang="EN">Error while importing object ZMCP_BLD_NOPKG9X from the database</localizedMessage>\n  <properties>\n    <entry key="T100KEY-ID">SWB_TOOL</entry>\n    <entry key="T100KEY-NO">025</entry>\n    <entry key="T100KEY-V1">ZMCP_BLD_NOPKG9X</entry>\n  </properties>\n</exc:exception>\n',
        ],
      ],
    },
    'refusal-syntax-check--01-checkrun.json': {
      thrown: 'the input',
      logged: [
        ['error', '[ERROR] Create interface failed - Status: 200'],
        ['error', '[ERROR] Create interface failed - StatusText: Refused'],
        [
          'error',
          '[ERROR] Create interface failed - Response data:',
          '<?xml version="1.0" encoding="utf-8"?>\n<chkrun:checkRunReports xmlns:chkrun="http://www.sap.com/adt/checkrun">\n  <chkrun:checkReport chkrun:reporter="abapCheckRun" chkrun:triggeringUri="/sap/bc/adt/oo/classes/zmcp_bld_ansch01" chkrun:status="processed" chkrun:statusText="Object ZMCP_BLD_ANSCH01 has been checked">\n    <chkrun:checkMessageList>\n      <chkrun:checkMessage chkrun:uri="/sap/bc/adt/oo/classes/zmcp_bld_ansch01/source/main#start=15,24;end=15,50" chkrun:type="E" chkrun:shortText="Type &quot;STRONG_BUT_NOT_A_REAL_TYPE&quot; is unknown." chkrun:code="MESSAGE(GTH)">\n        <atom:link href="art.syntax:GTH" rel="http://www.sap.com/adt/categories/quickfixes" xmlns:atom="http://www.w3.org/2005/Atom"/>\n      </chkrun:checkMessage>\n    </chkrun:checkMessageList>\n  </chkrun:checkReport>\n</chkrun:checkRunReports>\n',
        ],
      ],
    },
    'refusal-table-settings-no-description-s4-2025--01-update.json': {
      thrown: 'the input',
      logged: [
        ['error', '[ERROR] Create interface failed - Status: 400'],
        ['error', '[ERROR] Create interface failed - StatusText: Refused'],
        [
          'error',
          '[ERROR] Create interface failed - Response data:',
          '<?xml version="1.0" encoding="utf-8"?><exc:exception xmlns:exc="http://www.sap.com/abapxml/types/communicationframework"><namespace id="com.sap.adt"/><type id="ExceptionInvalidData"/><message lang="EN">The description is missing for ZMCP_TS_8C74</message><localizedMessage lang="EN">The description is missing for ZMCP_TS_8C74</localizedMessage><properties><entry key="T100KEY-ID">SWB_TOOL</entry><entry key="T100KEY-NO">019</entry><entry key="T100KEY-V1">ZMCP_TS_8C74</entry><entry key="LONGTEXT">&lt;HTML&gt;&lt;HEAD&gt;&lt;TITLE&gt;Conversion of SAPscript Text SWB_TOOL019 to HTML&lt;/TITLE&gt;&lt;META http-equiv="Content-Type" content="text/html; charset=utf-8"&gt;&lt;/HEAD&gt;&lt;BODY&gt;&lt;P&gt;&lt;STRONG&gt;The description is missing for ZMCP_TS_8C74&lt;/STRONG&gt;&lt;/P&gt;&lt;P&gt;Message No. SWB_TOOL019&lt;/P&gt;&lt;P&gt;&lt;STRONG&gt;Procedure&lt;/STRONG&gt;&lt;/P&gt;&lt;P&gt;Open in ADT the Properties view with CTRL+3 to maintain the&lt;/P&gt;&lt;P&gt;description.&lt;/P&gt;&lt;/B',
        ],
      ],
    },
    'refusal-text-heading-key-unknown-s4-2025--01-update.json': {
      thrown: 'the input',
      logged: [
        ['error', '[ERROR] Create interface failed - Status: 406'],
        ['error', '[ERROR] Create interface failed - StatusText: Refused'],
        [
          'error',
          '[ERROR] Create interface failed - Response data:',
          '<?xml version="1.0" encoding="utf-8"?><exc:exception xmlns:exc="http://www.sap.com/abapxml/types/communicationframework"><namespace id="com.sap.adt"/><type id="ExceptionResourceNotAcceptable"/><message lang="EN">Invalid key COLUMNHEADER_5 defined</message><localizedMessage lang="EN">Invalid key COLUMNHEADER_5 defined</localizedMessage><properties><entry key="T100KEY-ID">SEDX_ADT</entry><entry key="T100KEY-NO">101</entry><entry key="T100KEY-V1">COLUMNHEADER_5</entry></properties></exc:exception>',
        ],
      ],
    },
    'refusal-text-selection-key-too-long-s4-2025--01-update.json': {
      thrown: 'the input',
      logged: [
        ['error', '[ERROR] Create interface failed - Status: 406'],
        ['error', '[ERROR] Create interface failed - StatusText: Refused'],
        [
          'error',
          '[ERROR] Create interface failed - Response data:',
          '<?xml version="1.0" encoding="utf-8"?><exc:exception xmlns:exc="http://www.sap.com/abapxml/types/communicationframework"><namespace id="com.sap.adt"/><type id="ExceptionResourceNotAcceptable"/><message lang="EN">Key P_ABCDEFGH exceeds 8 characters</message><localizedMessage lang="EN">Key P_ABCDEFGH exceeds 8 characters</localizedMessage><properties><entry key="T100KEY-ID">SEDX_ADT</entry><entry key="T100KEY-NO">102</entry><entry key="T100KEY-V1">P_ABCDEFGH</entry><entry key="T100KEY-V2">8</entry></properties></exc:exception>',
        ],
      ],
    },
    'refusal-text-selection-too-long-s4-2025--01-update.json': {
      thrown: 'the input',
      logged: [
        ['error', '[ERROR] Create interface failed - Status: 406'],
        ['error', '[ERROR] Create interface failed - StatusText: Refused'],
        [
          'error',
          '[ERROR] Create interface failed - Response data:',
          '<?xml version="1.0" encoding="utf-8"?><exc:exception xmlns:exc="http://www.sap.com/abapxml/types/communicationframework"><namespace id="com.sap.adt"/><type id="ExceptionResourceNotAcceptable"/><message lang="EN">Length of text symbol P_FLAG exceeds 30 characters</message><localizedMessage lang="EN">Length of text symbol P_FLAG exceeds 30 characters</localizedMessage><properties><entry key="T100KEY-ID">SEDX_ADT</entry><entry key="T100KEY-NO">110</entry><entry key="T100KEY-V1">P_FLAG</entry><entry key="T100KEY-V2">30</entry></properties></exc:exception>',
        ],
      ],
    },
    'refusal-text-symbol-key-four-chars-s4-2025--01-update.json': {
      thrown: 'the input',
      logged: [
        ['error', '[ERROR] Create interface failed - Status: 406'],
        ['error', '[ERROR] Create interface failed - StatusText: Refused'],
        [
          'error',
          '[ERROR] Create interface failed - Response data:',
          '<?xml version="1.0" encoding="utf-8"?><exc:exception xmlns:exc="http://www.sap.com/abapxml/types/communicationframework"><namespace id="com.sap.adt"/><type id="ExceptionResourceNotAcceptable"/><message lang="EN">Cannot parse the source code, due to invalid syntax</message><localizedMessage lang="EN">Cannot parse the source code, due to invalid syntax</localizedMessage><properties><entry key="T100KEY-ID">SEDX_ADT</entry><entry key="T100KEY-NO">106</entry></properties></exc:exception>',
        ],
      ],
    },
    'refusal-unittest-run-failing--01-abapunit-runs.json': {
      thrown: 'the input',
      logged: [
        ['error', '[ERROR] Create interface failed - Status: 201'],
        ['error', '[ERROR] Create interface failed - StatusText: Refused'],
        ['error', '[ERROR] Create interface failed - Response data:', ''],
      ],
    },
    'refusal-unittest-run-failing--02-runs-fa53c505dd7b1fd1abb859f1193d5d44.json':
      {
        thrown: 'the input',
        logged: [
          ['error', '[ERROR] Create interface failed - Status: 200'],
          ['error', '[ERROR] Create interface failed - StatusText: Refused'],
          [
            'error',
            '[ERROR] Create interface failed - Response data:',
            '<?xml version="1.0" encoding="utf-8"?>\n<aunit:run title="LTC_PROBE" context="MCP ABAP ADT Client" xmlns:aunit="http://www.sap.com/adt/api/aunit">\n  <aunit:progress status="FINISHED" percentage="100"/>\n  <aunit:executedBy user="SAPUSER01"/>\n  <aunit:time started="2026-09-11T09:26:05Z" ended="2026-09-11T09:26:06Z"/>\n  <atom:link href="/sap/bc/adt/abapunit/results/FA53C505DD7B1FD1ABB859F1193D5D44" rel="http://www.sap.com/adt/relations/api/abapunit/run-result" type="application/vnd.sap.adt.api.junit.run-result.v1+xml" title="Run Result (JUnit Format)" xmlns:atom="http://www.w3.org/2005/Atom"/>\n  <atom:link href="/sap/bc/adt/abapunit/results/FA53C505DD7B1FD1ABB859F1193D5D44" rel="http://www.sap.com/adt/relations/api/abapunit/run-result" type="application/vnd.sap.adt.api.abapunit.run-result.v1+xml" title="Run Result (ABAP Unit Format)" xmlns:atom="http://www.w3.org/2005/Atom"/>\n</aunit:run>\n',
          ],
        ],
      },
    'refusal-unittest-run-failing--03-results-fa53c505dd7b1fd1abb859f1193d5d44.json':
      {
        thrown: 'the input',
        logged: [
          ['error', '[ERROR] Create interface failed - Status: 200'],
          ['error', '[ERROR] Create interface failed - StatusText: Refused'],
          [
            'error',
            '[ERROR] Create interface failed - Response data:',
            '<?xml version="1.0" encoding="utf-8"?>\n<aunit:runResult xmlns:aunit="http://www.sap.com/adt/aunit">\n  <program adtcore:uri="/sap/bc/adt/oo/classes/zmcp_bld_ut01" adtcore:type="CLAS/OC" adtcore:name="ZMCP_BLD_UT01" uriType="semantic" xmlns:adtcore="http://www.sap.com/adt/core">\n    <testClasses>\n      <testClass adtcore:uri="/sap/bc/adt/oo/classes/zmcp_bld_ut01#testclass=LTC_PROBE" adtcore:type="CLAS/OP" adtcore:name="LTC_PROBE" uriType="semantic" durationCategory="short" riskLevel="harmless">\n        <testMethods>\n          <testMethod adtcore:uri="/sap/bc/adt/oo/classes/zmcp_bld_ut01#testclass=LTC_PROBE;testmethod=TEST_METHOD" adtcore:type="CLAS/OLI" adtcore:name="TEST_METHOD" executionTime="0.13" uriType="semantic" unit="s">\n            <alerts>\n              <alert kind="failedAssertion" severity="critical">\n                <title>Critical Assertion Error: \'deliberate failure for the corpus\'</title>\n                <details>\n                  <detail text="True expected"/>\n         ',
          ],
        ],
      },
    'refusal-validation-name-taken-class--01-validation-objectname.json': {
      thrown: 'the input',
      logged: [
        ['error', '[ERROR] Create interface failed - Status: 400'],
        ['error', '[ERROR] Create interface failed - StatusText: Refused'],
        [
          'error',
          '[ERROR] Create interface failed - Response data:',
          '<?xml version="1.0" encoding="utf-8"?>\n<exc:exception xmlns:exc="http://www.sap.com/abapxml/types/communicationframework">\n  <namespace id="com.sap.adt"/>\n  <type id="InvalidClifName"/>\n  <message lang="EN">Class ZBP_MCP_SHR_I_ROOT already exists</message>\n  <localizedMessage lang="EN">Class ZBP_MCP_SHR_I_ROOT already exists</localizedMessage>\n  <properties>\n    <entry key="LONGTEXT"/>\n    <entry key="T100KEY-ID">OO</entry>\n    <entry key="T100KEY-NO">002</entry>\n    <entry key="T100KEY-V1">Class</entry>\n    <entry key="T100KEY-V2">ZBP_MCP_SHR_I_ROOT</entry>\n  </properties>\n</exc:exception>\n',
        ],
      ],
    },
    'refusal-validation-name-taken-ddl--01-ddl-validation.json': {
      thrown: 'the input',
      logged: [
        ['error', '[ERROR] Create interface failed - Status: 200'],
        ['error', '[ERROR] Create interface failed - StatusText: Refused'],
        [
          'error',
          '[ERROR] Create interface failed - Response data:',
          '<?xml version="1.0" encoding="utf-8"?>\n<asx:abap version="1.0" xmlns:asx="http://www.sap.com/abapxml">\n  <asx:values>\n    <DATA>\n      <SEVERITY>ERROR</SEVERITY>\n      <SHORT_TEXT>Data definition ZMCP_SHR_I_ROOT already exists</SHORT_TEXT>\n      <LONG_TEXT/>\n    </DATA>\n  </asx:values>\n</asx:abap>\n',
        ],
      ],
    },
    'refusal-validation-name-taken-domain--01-domains-validation.json': {
      thrown: 'the input',
      logged: [
        ['error', '[ERROR] Create interface failed - Status: 400'],
        ['error', '[ERROR] Create interface failed - StatusText: Refused'],
        [
          'error',
          '[ERROR] Create interface failed - Response data:',
          '<?xml version="1.0" encoding="utf-8"?>\n<exc:exception xmlns:exc="http://www.sap.com/abapxml/types/communicationframework">\n  <namespace id="com.sap.adt"/>\n  <type id="InvalidObjName"/>\n  <message lang="EN">Domain with the name MANDT already exists</message>\n  <localizedMessage lang="EN">Domain with the name MANDT already exists</localizedMessage>\n  <properties>\n    <entry key="LONGTEXT"/>\n    <entry key="T100KEY-ID">SWB_TOOL</entry>\n    <entry key="T100KEY-NO">016</entry>\n    <entry key="T100KEY-V1">Domain</entry>\n    <entry key="T100KEY-V2">MANDT</entry>\n  </properties>\n</exc:exception>\n',
        ],
      ],
    },
    'refusal-validation-name-taken-functiongroup--01-functions-validation.json':
      {
        thrown: 'the input',
        logged: [
          ['error', '[ERROR] Create interface failed - Status: 200'],
          ['error', '[ERROR] Create interface failed - StatusText: Refused'],
          [
            'error',
            '[ERROR] Create interface failed - Response data:',
            '<?xml version="1.0" encoding="utf-8"?>\n<asx:abap version="1.0" xmlns:asx="http://www.sap.com/abapxml">\n  <asx:values>\n    <DATA>\n      <SEVERITY>ERROR</SEVERITY>\n      <SHORT_TEXT>Function group ZMCP_SHR_FGRP already exists</SHORT_TEXT>\n      <LONG_TEXT/>\n    </DATA>\n  </asx:values>\n</asx:abap>\n',
          ],
        ],
      },
    'refusal-validation-name-taken-table--01-tables-validation.json': {
      thrown: 'the input',
      logged: [
        ['error', '[ERROR] Create interface failed - Status: 400'],
        ['error', '[ERROR] Create interface failed - StatusText: Refused'],
        [
          'error',
          '[ERROR] Create interface failed - Response data:',
          '<?xml version="1.0" encoding="utf-8"?>\n<exc:exception xmlns:exc="http://www.sap.com/abapxml/types/communicationframework">\n  <namespace id="com.sap.adt"/>\n  <type id="InvalidObjName"/>\n  <message lang="EN">Database Table with the name ZMCP_SHR_RTABL already exists</message>\n  <localizedMessage lang="EN">Database Table with the name ZMCP_SHR_RTABL already exists</localizedMessage>\n  <properties>\n    <entry key="LONGTEXT"/>\n    <entry key="T100KEY-ID">SWB_TOOL</entry>\n    <entry key="T100KEY-NO">016</entry>\n    <entry key="T100KEY-V1">Database Table</entry>\n    <entry key="T100KEY-V2">ZMCP_SHR_RTABL</entry>\n  </properties>\n</exc:exception>\n',
        ],
      ],
    },
    'refusal-write-not-locked--01-update-source.json': {
      thrown: 'the input',
      logged: [
        ['error', '[ERROR] Create interface failed - Status: 423'],
        ['error', '[ERROR] Create interface failed - StatusText: Refused'],
        [
          'error',
          '[ERROR] Create interface failed - Response data:',
          '<?xml version="1.0" encoding="utf-8"?>\n<exc:exception xmlns:exc="http://www.sap.com/abapxml/types/communicationframework">\n  <namespace id="com.sap.adt"/>\n  <type id="ExceptionResourceInvalidLockHandle"/>\n  <message lang="EN">Resource CLASS ZMCP_BLD_ANSCH01 is not locked (invalid lock handle: ZZ_INVALID_LOCK_HANDLE_0001)</message>\n  <localizedMessage lang="EN">Resource CLASS ZMCP_BLD_ANSCH01 is not locked (invalid lock handle: ZZ_INVALID_LOCK_HANDLE_0001)</localizedMessage>\n  <properties>\n    <entry key="T100KEY-ID">SADT_RESOURCE</entry>\n    <entry key="T100KEY-NO">026</entry>\n    <entry key="T100KEY-V1">CLASS</entry>\n    <entry key="T100KEY-V2">ZMCP_BLD_ANSCH01</entry>\n    <entry key="T100KEY-V3">ZZ_INVALID_LOCK_HANDLE_0001</entry>\n    <entry key="LONGTEXT">&lt;HTML&gt;&lt;HEAD&gt;&lt;TITLE&gt;Conversion of SAPscript Text EU510 to HTML&lt;/TITLE&gt;&lt;META http-equiv="Content-Type" content="text/html; charset=utf-8"&gt;&lt;/HEAD&gt;&lt;BODY&gt;&lt;P&gt;&lt;STRONG&gt;User SAPUSER01 is',
        ],
      ],
    },
    'an Error with a response': {
      thrown: 'the input',
      logged: [
        ['error', '[ERROR] Create interface failed - Status: 415'],
        [
          'error',
          '[ERROR] Create interface failed - StatusText: Unsupported Media Type',
        ],
        [
          'error',
          '[ERROR] Create interface failed - Response data:',
          'Supported Media Types: application/xml, text/plain',
        ],
      ],
    },
    'an inherited response': {
      thrown: 'the input',
      logged: [
        ['error', '[ERROR] Create interface failed - Status: 415'],
        [
          'error',
          '[ERROR] Create interface failed - StatusText: Unsupported Media Type',
        ],
        [
          'error',
          '[ERROR] Create interface failed - Response data:',
          'Supported Media Types: application/xml, text/plain',
        ],
      ],
    },
    'a getter response': {
      thrown: 'the input',
      logged: [
        ['error', '[ERROR] Create interface failed - Status: 403'],
        [
          'error',
          '[ERROR] Create interface failed - StatusText: Unsupported Media Type',
        ],
        [
          'error',
          '[ERROR] Create interface failed - Response data:',
          'Supported Media Types: application/xml, text/plain',
        ],
      ],
    },
    'a status of its own': {
      thrown: 'the input',
      logged: [],
    },
    'a string': {
      thrown: 'the input',
      logged: [],
    },
    'a number': {
      thrown: 'the input',
      logged: [],
    },
    true: {
      thrown: 'the input',
      logged: [],
    },
    undefined: {
      thrown: 'the input',
      logged: [],
    },
    null: {
      thrown: 'the input',
      logged: [],
    },
  },
  'a thrown value is read as before table type metadata 1': {
    'refusal-activation-fails--01-activation.json': {
      thrown: 'the input',
      logged: [
        [
          'error',
          'getTableTypeMetadata failed for ZTT\nHTTP Status: 200 Refused\nResponse Headers: {\n  "content-type": "application/xml; charset=utf-8",\n  "content-length": "621",\n  "sap-authenticated": "true",\n  "sap-adt-saplb": "REDACTED",\n  "sap-cache-control": "+0",\n  "sap-isc-uagent": "0",\n  "x-sap-adt-profiling": "server-time=584321",\n  "sap-server": "true",\n  "sap-perf-fesrec": "586035.000000",\n  "connection": "close"\n}\nResponse Data: <?xml version="1.0" encoding="utf-8"?>\n<chkl:messages xmlns:chkl="http://www.sap.com/abapxml/checklist">\n  <chkl:properties checkExecuted="true" activationExecuted="false" generationExecuted="false"/>\n  <msg objDescr="Class ZMCP_BLD_ANSCH01, Method SAY_HELLO" type="E" line="1" href="/sap/bc/adt/oo/classes/zmcp_bld_ansch01/source/main#start=15,24;end=15,50" code="MESSAGE(GTH)" forceSupported="true">\n    <shortText>\n      <txt>Type "STRONG_BUT_NOT_A_REAL_TYPE" is unknown.</txt>\n    </shortText>\n    <atom:link href="art.syntax:GTH" rel="http://www.sap.com/adt/categories/quickfixes" xmlns:atom="http://www.w3.org/2005/Atom"/>\n  </msg>\n</chkl:messages>\n\nRequest URL: /sap/bc/adt/ddic/tabletypes/ztt\nRequest Headers: {\n  "Accept": "application/vnd.sap.adt.tabletype.v1+xml"\n}',
        ],
      ],
    },
    'refusal-application-job-catalog-absent-abap-cloud--01-object.json': {
      thrown: 'the input',
      logged: [
        [
          'error',
          'getTableTypeMetadata failed for ZTT\nHTTP Status: 404 Refused\nResponse Headers: {\n  "content-type": "application/xml"\n}\nResponse Data: <?xml version="1.0" encoding="utf-8"?><exc:exception xmlns:exc="http://www.sap.com/abapxml/types/communicationframework"><namespace id="com.sap.adt"/><type id="ExceptionResourceNotFound"/><message lang="EN">Error while importing object ZZNOOBJ from the database</message><localizedMessage lang="EN">Error while importing object ZZNOOBJ from the database</localizedMessage><properties><entry key="T100KEY-ID">SWB_TOOL</entry><entry key="T100KEY-NO">025</entry><entry key="T100KEY-V1">ZZNOOBJ</entry></properties></exc:exception>\nRequest URL: /sap/bc/adt/ddic/tabletypes/ztt\nRequest Headers: {\n  "Accept": "application/vnd.sap.adt.tabletype.v1+xml"\n}',
        ],
      ],
    },
    'refusal-application-job-catalog-absent-abap-cloud--02-source.json': {
      thrown: 'the input',
      logged: [
        [
          'error',
          'getTableTypeMetadata failed for ZTT\nHTTP Status: 404 Refused\nResponse Headers: {\n  "content-type": "application/xml"\n}\nResponse Data: <?xml version="1.0" encoding="utf-8"?><exc:exception xmlns:exc="http://www.sap.com/abapxml/types/communicationframework"><namespace id="com.sap.adt"/><type id="ExceptionResourceNotFound"/><message lang="EN">Inactive version for SAJC ZZNOOBJ does not exist</message><localizedMessage lang="EN">Inactive version for SAJC ZZNOOBJ does not exist</localizedMessage><properties><entry key="T100KEY-ID">SWB_TOOL</entry><entry key="T100KEY-NO">024</entry><entry key="T100KEY-V1">SAJC</entry><entry key="T100KEY-V2">ZZNOOBJ</entry></properties></exc:exception>\nRequest URL: /sap/bc/adt/ddic/tabletypes/ztt\nRequest Headers: {\n  "Accept": "application/vnd.sap.adt.tabletype.v1+xml"\n}',
        ],
      ],
    },
    'refusal-application-job-catalog-absent-s4-2025--01-object.json': {
      thrown: 'the input',
      logged: [
        [
          'error',
          'getTableTypeMetadata failed for ZTT\nHTTP Status: 404 Refused\nResponse Headers: {\n  "content-type": "application/xml"\n}\nResponse Data: <?xml version="1.0" encoding="utf-8"?><exc:exception xmlns:exc="http://www.sap.com/abapxml/types/communicationframework"><namespace id="com.sap.adt"/><type id="ExceptionResourceNotFound"/><message lang="EN">Error while importing object ZZNOOBJ from the database</message><localizedMessage lang="EN">Error while importing object ZZNOOBJ from the database</localizedMessage><properties><entry key="T100KEY-ID">SWB_TOOL</entry><entry key="T100KEY-NO">025</entry><entry key="T100KEY-V1">ZZNOOBJ</entry></properties></exc:exception>\nRequest URL: /sap/bc/adt/ddic/tabletypes/ztt\nRequest Headers: {\n  "Accept": "application/vnd.sap.adt.tabletype.v1+xml"\n}',
        ],
      ],
    },
    'refusal-application-job-catalog-absent-s4-2025--02-source.json': {
      thrown: 'the input',
      logged: [
        [
          'error',
          'getTableTypeMetadata failed for ZTT\nHTTP Status: 404 Refused\nResponse Headers: {\n  "content-type": "application/xml"\n}\nResponse Data: <?xml version="1.0" encoding="utf-8"?><exc:exception xmlns:exc="http://www.sap.com/abapxml/types/communicationframework"><namespace id="com.sap.adt"/><type id="ExceptionResourceNotFound"/><message lang="EN">Inactive version for SAJC ZZNOOBJ does not exist</message><localizedMessage lang="EN">Inactive version for SAJC ZZNOOBJ does not exist</localizedMessage><properties><entry key="T100KEY-ID">SWB_TOOL</entry><entry key="T100KEY-NO">024</entry><entry key="T100KEY-V1">SAJC</entry><entry key="T100KEY-V2">ZZNOOBJ</entry></properties></exc:exception>\nRequest URL: /sap/bc/adt/ddic/tabletypes/ztt\nRequest Headers: {\n  "Accept": "application/vnd.sap.adt.tabletype.v1+xml"\n}',
        ],
      ],
    },
    'refusal-application-job-template-absent-abap-cloud--01-object.json': {
      thrown: 'the input',
      logged: [
        [
          'error',
          'getTableTypeMetadata failed for ZTT\nHTTP Status: 404 Refused\nResponse Headers: {\n  "content-type": "application/xml"\n}\nResponse Data: <?xml version="1.0" encoding="utf-8"?><exc:exception xmlns:exc="http://www.sap.com/abapxml/types/communicationframework"><namespace id="com.sap.adt"/><type id="ExceptionResourceNotFound"/><message lang="EN">Error while importing object ZZNOOBJ from the database</message><localizedMessage lang="EN">Error while importing object ZZNOOBJ from the database</localizedMessage><properties><entry key="T100KEY-ID">SWB_TOOL</entry><entry key="T100KEY-NO">025</entry><entry key="T100KEY-V1">ZZNOOBJ</entry></properties></exc:exception>\nRequest URL: /sap/bc/adt/ddic/tabletypes/ztt\nRequest Headers: {\n  "Accept": "application/vnd.sap.adt.tabletype.v1+xml"\n}',
        ],
      ],
    },
    'refusal-application-job-template-absent-abap-cloud--02-source.json': {
      thrown: 'the input',
      logged: [
        [
          'error',
          'getTableTypeMetadata failed for ZTT\nHTTP Status: 404 Refused\nResponse Headers: {\n  "content-type": "application/xml"\n}\nResponse Data: <?xml version="1.0" encoding="utf-8"?><exc:exception xmlns:exc="http://www.sap.com/abapxml/types/communicationframework"><namespace id="com.sap.adt"/><type id="ExceptionResourceNotFound"/><message lang="EN">Inactive version for SAJT ZZNOOBJ does not exist</message><localizedMessage lang="EN">Inactive version for SAJT ZZNOOBJ does not exist</localizedMessage><properties><entry key="T100KEY-ID">SWB_TOOL</entry><entry key="T100KEY-NO">024</entry><entry key="T100KEY-V1">SAJT</entry><entry key="T100KEY-V2">ZZNOOBJ</entry></properties></exc:exception>\nRequest URL: /sap/bc/adt/ddic/tabletypes/ztt\nRequest Headers: {\n  "Accept": "application/vnd.sap.adt.tabletype.v1+xml"\n}',
        ],
      ],
    },
    'refusal-application-job-template-absent-s4-2025--01-object.json': {
      thrown: 'the input',
      logged: [
        [
          'error',
          'getTableTypeMetadata failed for ZTT\nHTTP Status: 404 Refused\nResponse Headers: {\n  "content-type": "application/xml"\n}\nResponse Data: <?xml version="1.0" encoding="utf-8"?><exc:exception xmlns:exc="http://www.sap.com/abapxml/types/communicationframework"><namespace id="com.sap.adt"/><type id="ExceptionResourceNotFound"/><message lang="EN">Error while importing object ZZNOOBJ from the database</message><localizedMessage lang="EN">Error while importing object ZZNOOBJ from the database</localizedMessage><properties><entry key="T100KEY-ID">SWB_TOOL</entry><entry key="T100KEY-NO">025</entry><entry key="T100KEY-V1">ZZNOOBJ</entry></properties></exc:exception>\nRequest URL: /sap/bc/adt/ddic/tabletypes/ztt\nRequest Headers: {\n  "Accept": "application/vnd.sap.adt.tabletype.v1+xml"\n}',
        ],
      ],
    },
    'refusal-application-job-template-absent-s4-2025--02-source.json': {
      thrown: 'the input',
      logged: [
        [
          'error',
          'getTableTypeMetadata failed for ZTT\nHTTP Status: 404 Refused\nResponse Headers: {\n  "content-type": "application/xml"\n}\nResponse Data: <?xml version="1.0" encoding="utf-8"?><exc:exception xmlns:exc="http://www.sap.com/abapxml/types/communicationframework"><namespace id="com.sap.adt"/><type id="ExceptionResourceNotFound"/><message lang="EN">Inactive version for SAJT ZZNOOBJ does not exist</message><localizedMessage lang="EN">Inactive version for SAJT ZZNOOBJ does not exist</localizedMessage><properties><entry key="T100KEY-ID">SWB_TOOL</entry><entry key="T100KEY-NO">024</entry><entry key="T100KEY-V1">SAJT</entry><entry key="T100KEY-V2">ZZNOOBJ</entry></properties></exc:exception>\nRequest URL: /sap/bc/adt/ddic/tabletypes/ztt\nRequest Headers: {\n  "Accept": "application/vnd.sap.adt.tabletype.v1+xml"\n}',
        ],
      ],
    },
    'refusal-application-log-absent-abap-cloud--01-object.json': {
      thrown: 'the input',
      logged: [
        [
          'error',
          'getTableTypeMetadata failed for ZTT\nHTTP Status: 404 Refused\nResponse Headers: {\n  "content-type": "application/xml"\n}\nResponse Data: <?xml version="1.0" encoding="utf-8"?><exc:exception xmlns:exc="http://www.sap.com/abapxml/types/communicationframework"><namespace id="com.sap.adt"/><type id="ExceptionResourceNotFound"/><message lang="EN">Object directory entry was not found</message><localizedMessage lang="EN">Object directory entry was not found</localizedMessage><properties><entry key="T100KEY-ID">SEU_MANAGER</entry><entry key="T100KEY-NO">092</entry></properties></exc:exception>\nRequest URL: /sap/bc/adt/ddic/tabletypes/ztt\nRequest Headers: {\n  "Accept": "application/vnd.sap.adt.tabletype.v1+xml"\n}',
        ],
      ],
    },
    'refusal-application-log-absent-abap-cloud--02-source.json': {
      thrown: 'the input',
      logged: [
        [
          'error',
          'getTableTypeMetadata failed for ZTT\nHTTP Status: 404 Refused\nResponse Headers: {\n  "content-type": "application/xml"\n}\nResponse Data: <?xml version="1.0" encoding="utf-8"?><exc:exception xmlns:exc="http://www.sap.com/abapxml/types/communicationframework"><namespace id="com.sap.adt"/><type id="ExceptionResourceNotFound"/><message lang="EN">Inactive version for APLO ZZNOOBJ does not exist</message><localizedMessage lang="EN">Inactive version for APLO ZZNOOBJ does not exist</localizedMessage><properties><entry key="T100KEY-ID">SWB_TOOL</entry><entry key="T100KEY-NO">024</entry><entry key="T100KEY-V1">APLO</entry><entry key="T100KEY-V2">ZZNOOBJ</entry></properties></exc:exception>\nRequest URL: /sap/bc/adt/ddic/tabletypes/ztt\nRequest Headers: {\n  "Accept": "application/vnd.sap.adt.tabletype.v1+xml"\n}',
        ],
      ],
    },
    'refusal-application-log-absent-s4-2025--01-object.json': {
      thrown: 'the input',
      logged: [
        [
          'error',
          'getTableTypeMetadata failed for ZTT\nHTTP Status: 404 Refused\nResponse Headers: {\n  "content-type": "application/xml"\n}\nResponse Data: <?xml version="1.0" encoding="utf-8"?><exc:exception xmlns:exc="http://www.sap.com/abapxml/types/communicationframework"><namespace id="com.sap.adt"/><type id="ExceptionResourceNotFound"/><message lang="EN">Object directory entry was not found</message><localizedMessage lang="EN">Object directory entry was not found</localizedMessage><properties><entry key="T100KEY-ID">SEU_MANAGER</entry><entry key="T100KEY-NO">092</entry></properties></exc:exception>\nRequest URL: /sap/bc/adt/ddic/tabletypes/ztt\nRequest Headers: {\n  "Accept": "application/vnd.sap.adt.tabletype.v1+xml"\n}',
        ],
      ],
    },
    'refusal-application-log-absent-s4-2025--02-source.json': {
      thrown: 'the input',
      logged: [
        [
          'error',
          'getTableTypeMetadata failed for ZTT\nHTTP Status: 404 Refused\nResponse Headers: {\n  "content-type": "application/xml"\n}\nResponse Data: <?xml version="1.0" encoding="utf-8"?><exc:exception xmlns:exc="http://www.sap.com/abapxml/types/communicationframework"><namespace id="com.sap.adt"/><type id="ExceptionResourceNotFound"/><message lang="EN">Inactive version for APLO ZZNOOBJ does not exist</message><localizedMessage lang="EN">Inactive version for APLO ZZNOOBJ does not exist</localizedMessage><properties><entry key="T100KEY-ID">SWB_TOOL</entry><entry key="T100KEY-NO">024</entry><entry key="T100KEY-V1">APLO</entry><entry key="T100KEY-V2">ZZNOOBJ</entry></properties></exc:exception>\nRequest URL: /sap/bc/adt/ddic/tabletypes/ztt\nRequest Headers: {\n  "Accept": "application/vnd.sap.adt.tabletype.v1+xml"\n}',
        ],
      ],
    },
    'refusal-application-log-name-21-abap-cloud--01-object.json': {
      thrown: 'the input',
      logged: [
        [
          'error',
          'getTableTypeMetadata failed for ZTT\nHTTP Status: 500 Refused\nResponse Headers: {\n  "content-type": "text/html; charset=utf-8"\n}\nResponse Data: <!DOCTYPE html>\n<html><head>\n<meta http-equiv="content-type" content="text/html; charset=windows-1252" />\n<title>Application Server Error</title>\n<style>\nbody { background: #ffffff; text-align: center; width:100%; height:100%; overflow:hidden; }\n.content { display: table; position:absolute; width:100%; height:80%; }\n.valigned { display: table-cell; vertical-align: middle; }\n.lowerCenter { display: table-cell; vertical-align: bottom; }\n.footer { position: absolute; bottom: 0; left: 0; width: 100%; z-index: -1; }\n.footerLeft { float: left; margin-left: 20px; }\n.footerRight { float: right; margin-right: 20px; position: absolute; bottom: 0px; right: 0px; }\n.centerText { font-style: normal; font-family: Arial; font-size: 16px; color: #444444; z-index: 1; }\n.errorTextHeader { font-style: normal; font-family: Arial; font-size: 40px; color: #444444; margin-top:0px; margin-bottom:12px; }\n.detailText { font-style: normal; font-family: Arial; font-size: 16px; color: #444444; margin-top:0px; margin-bottom:0px; }\n.bottomText { align: center; font-style: normal; font-family: Arial; font-size: 14px; color: #444444; }\n.detailTable { align: bottom; vertical-align: middle; margin-left:auto; margin-right:auto; font-style: normal; font-family: Arial; font-size: 16px; color: #444444; }\n</style></head>\n<body>\n<div class="content">\n<div class="valigned">\n<div class="centerText">\n<p class="errorTextHeader"> <span >500 Internal Server Error</span> </p>\n\n<p class="detailText"> <span id="msgText">Data was lost while copying a value. (Message 20261128024729appserver SAPUSER01 000)</span></p>\n<p class="detailText"> <span id="msgText">Server time: 2026-11-28 02:47:29</span></p>\n</div>\n<table class="detailTable" border="0">\n<tbody></tbody>\n</table></div></div>\n<div class="footer">\n<div class="footerLeft">\n<img title="" alt="SAP logo" src="data:image/png;base64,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" width="150" height="80" />\n</div>\n<div class="footerRight"><p class="bottomText"><span class="biggerBottomText">&copy;</span> 2026 SAP SE, All rights reserved.</p></div>\n</div></body></html>\n\nRequest URL: /sap/bc/adt/ddic/tabletypes/ztt\nRequest Headers: {\n  "Accept": "application/vnd.sap.adt.tabletype.v1+xml"\n}',
        ],
      ],
    },
    'refusal-application-log-name-21-abap-cloud--02-source.json': {
      thrown: 'the input',
      logged: [
        [
          'error',
          'getTableTypeMetadata failed for ZTT\nHTTP Status: 500 Refused\nResponse Headers: {\n  "content-type": "text/html; charset=utf-8"\n}\nResponse Data: <!DOCTYPE html>\n<html><head>\n<meta http-equiv="content-type" content="text/html; charset=windows-1252" />\n<title>Application Server Error</title>\n<style>\nbody { background: #ffffff; text-align: center; width:100%; height:100%; overflow:hidden; }\n.content { display: table; position:absolute; width:100%; height:80%; }\n.valigned { display: table-cell; vertical-align: middle; }\n.lowerCenter { display: table-cell; vertical-align: bottom; }\n.footer { position: absolute; bottom: 0; left: 0; width: 100%; z-index: -1; }\n.footerLeft { float: left; margin-left: 20px; }\n.footerRight { float: right; margin-right: 20px; position: absolute; bottom: 0px; right: 0px; }\n.centerText { font-style: normal; font-family: Arial; font-size: 16px; color: #444444; z-index: 1; }\n.errorTextHeader { font-style: normal; font-family: Arial; font-size: 40px; color: #444444; margin-top:0px; margin-bottom:12px; }\n.detailText { font-style: normal; font-family: Arial; font-size: 16px; color: #444444; margin-top:0px; margin-bottom:0px; }\n.bottomText { align: center; font-style: normal; font-family: Arial; font-size: 14px; color: #444444; }\n.detailTable { align: bottom; vertical-align: middle; margin-left:auto; margin-right:auto; font-style: normal; font-family: Arial; font-size: 16px; color: #444444; }\n</style></head>\n<body>\n<div class="content">\n<div class="valigned">\n<div class="centerText">\n<p class="errorTextHeader"> <span >500 Internal Server Error</span> </p>\n\n<p class="detailText"> <span id="msgText">Data was lost while copying a value. (Message 20261128024731appserver SAPUSER01 000)</span></p>\n<p class="detailText"> <span id="msgText">Server time: 2026-11-28 02:47:30</span></p>\n</div>\n<table class="detailTable" border="0">\n<tbody></tbody>\n</table></div></div>\n<div class="footer">\n<div class="footerLeft">\n<img title="" alt="SAP logo" src="data:image/png;base64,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" width="150" height="80" />\n</div>\n<div class="footerRight"><p class="bottomText"><span class="biggerBottomText">&copy;</span> 2026 SAP SE, All rights reserved.</p></div>\n</div></body></html>\n\nRequest URL: /sap/bc/adt/ddic/tabletypes/ztt\nRequest Headers: {\n  "Accept": "application/vnd.sap.adt.tabletype.v1+xml"\n}',
        ],
      ],
    },
    'refusal-check-nonexistent-object--01-checkrun.json': {
      thrown: 'the input',
      logged: [
        [
          'error',
          'getTableTypeMetadata failed for ZTT\nHTTP Status: 200 Refused\nResponse Headers: {\n  "content-type": "application/vnd.sap.adt.checkmessages+xml; charset=utf-8",\n  "content-length": "352",\n  "sap-authenticated": "true",\n  "sap-cache-control": "+0",\n  "sap-isc-uagent": "0",\n  "sap-server": "true",\n  "sap-perf-fesrec": "30811.000000",\n  "connection": "close"\n}\nResponse Data: <?xml version="1.0" encoding="utf-8"?>\n<chkrun:checkRunReports xmlns:chkrun="http://www.sap.com/adt/checkrun">\n  <chkrun:checkReport chkrun:reporter="abapCheckRun" chkrun:triggeringUri="/sap/bc/adt/oo/classes/zmcp_bld_nope_cls99" chkrun:status="notProcessed" chkrun:statusText="Resource CLASS ZMCP_BLD_NOPE_CLS99 does not exist."/>\n</chkrun:checkRunReports>\n\nRequest URL: /sap/bc/adt/ddic/tabletypes/ztt\nRequest Headers: {\n  "Accept": "application/vnd.sap.adt.tabletype.v1+xml"\n}',
        ],
      ],
    },
    'refusal-delete-refused--01-deletion-delete.json': {
      thrown: 'the input',
      logged: [
        [
          'error',
          'getTableTypeMetadata failed for ZTT\nHTTP Status: 200 Refused\nResponse Headers: {\n  "content-type": "application/vnd.sap.adt.deletion.response.v1+xml; charset=utf-8",\n  "content-length": "441",\n  "sap-authenticated": "true",\n  "sap-adt-saplb": "REDACTED",\n  "sap-cache-control": "+0",\n  "sap-isc-uagent": "0",\n  "x-sap-adt-profiling": "server-time=18527",\n  "sap-server": "true",\n  "sap-perf-fesrec": "20163.000000",\n  "connection": "close"\n}\nResponse Data: <?xml version="1.0" encoding="utf-8"?>\n<del:deletionResult xmlns:del="http://www.sap.com/adt/deletion">\n  <del:object del:isDeleted="false" adtcore:uri="/sap/bc/adt/oo/classes/ZMCP_BLD_ANSCH01" adtcore:type="CLAS/OC" adtcore:name="ZMCP_BLD_ANSCH01" xmlns:adtcore="http://www.sap.com/adt/core">\n    <del:message del:priority="0" del:type="E">\n      <del:text>You are already editing ZMCP_BLD_ANSCH01</del:text>\n    </del:message>\n  </del:object>\n</del:deletionResult>\n\nRequest URL: /sap/bc/adt/ddic/tabletypes/ztt\nRequest Headers: {\n  "Accept": "application/vnd.sap.adt.tabletype.v1+xml"\n}',
        ],
      ],
    },
    'refusal-deletion-check-refuses--01-deletion-check.json': {
      thrown: 'the input',
      logged: [
        [
          'error',
          'getTableTypeMetadata failed for ZTT\nHTTP Status: 200 Refused\nResponse Headers: {\n  "content-type": "application/vnd.sap.adt.deletion.check.response.v1+xml; charset=utf-8",\n  "content-length": "749",\n  "sap-authenticated": "true",\n  "sap-cache-control": "+0",\n  "sap-isc-uagent": "0",\n  "x-sap-adt-profiling": "server-time=96475",\n  "sap-server": "true",\n  "sap-perf-fesrec": "111689.000000",\n  "connection": "close"\n}\nResponse Data: <?xml version="1.0" encoding="utf-8"?>\n<del:checkResponse xmlns:del="http://www.sap.com/adt/deletion">\n  <del:object del:externalStrongReferences="0" del:externalWeakReferences="0" del:isDeletable="false" adtcore:uri="/sap/bc/adt/oo/classes/ZMCP_BLD_ANSCH01" adtcore:type="CLAS/OC" adtcore:name="ZMCP_BLD_ANSCH01" xmlns:adtcore="http://www.sap.com/adt/core">\n    <del:lockUser>SAPUSER01</del:lockUser>\n    <del:lockingTransport>\n      <del:recording>false</del:recording>\n      <del:result/>\n      <del:lockingTransport>\n        <del:trkorr/>\n        <del:owner/>\n        <del:description/>\n      </del:lockingTransport>\n      <del:transportLayer/>\n    </del:lockingTransport>\n    <del:message del:priority="0" del:type="E">\n      <del:text>You are already editing ZMCP_BLD_ANSCH01</del:text>\n    </del:message>\n  </del:object>\n</del:checkResponse>\n\nRequest URL: /sap/bc/adt/ddic/tabletypes/ztt\nRequest Headers: {\n  "Accept": "application/vnd.sap.adt.tabletype.v1+xml"\n}',
        ],
      ],
    },
    'refusal-keyword-documentation-version-1-abap-cloud--01-topic.json': {
      thrown: 'the input',
      logged: [
        [
          'error',
          'getTableTypeMetadata failed for ZTT\nHTTP Status: 500 Refused\nResponse Headers: {\n  "content-type": "text/html; charset=utf-8"\n}\nResponse Data: <!DOCTYPE html>\n<html><head>\n<meta http-equiv="content-type" content="text/html; charset=windows-1252" />\n<title>Application Server Error</title>\n<style>\nbody { background: #ffffff; text-align: center; width:100%; height:100%; overflow:hidden; }\n.content { display: table; position:absolute; width:100%; height:80%; }\n.valigned { display: table-cell; vertical-align: middle; }\n.lowerCenter { display: table-cell; vertical-align: bottom; }\n.footer { position: absolute; bottom: 0; left: 0; width: 100%; z-index: -1; }\n.footerLeft { float: left; margin-left: 20px; }\n.footerRight { float: right; margin-right: 20px; position: absolute; bottom: 0px; right: 0px; }\n.centerText { font-style: normal; font-family: Arial; font-size: 16px; color: #444444; z-index: 1; }\n.errorTextHeader { font-style: normal; font-family: Arial; font-size: 40px; color: #444444; margin-top:0px; margin-bottom:12px; }\n.detailText { font-style: normal; font-family: Arial; font-size: 16px; color: #444444; margin-top:0px; margin-bottom:0px; }\n.bottomText { align: center; font-style: normal; font-family: Arial; font-size: 14px; color: #444444; }\n.detailTable { align: bottom; vertical-align: middle; margin-left:auto; margin-right:auto; font-style: normal; font-family: Arial; font-size: 16px; color: #444444; }\n</style></head>\n<body>\n<div class="content">\n<div class="valigned">\n<div class="centerText">\n<p class="errorTextHeader"> <span >500 Internal Server Error</span> </p>\n\n<p class="detailText"> <span id="msgText">Invalid enumeration value. (Message 20261128022837appserver SAPUSER01 000)</span></p>\n<p class="detailText"> <span id="msgText">Server time: 2026-11-28 02:28:37</span></p>\n</div>\n<table class="detailTable" border="0">\n<tbody></tbody>\n</table></div></div>\n<div class="footer">\n<div class="footerLeft">\n<img title="" alt="SAP logo" src="data:image/png;base64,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" width="150" height="80" />\n</div>\n<div class="footerRight"><p class="bottomText"><span class="biggerBottomText">&copy;</span> 2026 SAP SE, All rights reserved.</p></div>\n</div></body></html>\n\nRequest URL: /sap/bc/adt/ddic/tabletypes/ztt\nRequest Headers: {\n  "Accept": "application/vnd.sap.adt.tabletype.v1+xml"\n}',
        ],
      ],
    },
    'refusal-keyword-documentation-version-1-s4-2025--01-topic.json': {
      thrown: 'the input',
      logged: [
        [
          'error',
          'getTableTypeMetadata failed for ZTT\nHTTP Status: 500 Refused\nResponse Headers: {\n  "content-type": "text/html; charset=utf-8"\n}\nResponse Data: <!DOCTYPE html>\n<html><head>\n<meta http-equiv="content-type" content="text/html; charset=windows-1252" />\n<title>Application Server Error</title>\n<style>\nbody { background: #ffffff; text-align: center; width:100%; height:100%; overflow:hidden; }\n.content { display: table; position:absolute; width:100%; height:80%; }\n.valigned { display: table-cell; vertical-align: middle; }\n.lowerCenter { display: table-cell; vertical-align: bottom; }\n.footer { position: absolute; bottom: 0; left: 0; width: 100%; z-index: -1; }\n.footerLeft { float: left; margin-left: 20px; }\n.footerRight { float: right; margin-right: 20px; position: absolute; bottom: 0px; right: 0px; }\n.centerText { font-style: normal; font-family: Arial; font-size: 16px; color: #444444; z-index: 1; }\n.errorTextHeader { font-style: normal; font-family: Arial; font-size: 40px; color: #444444; margin-top:0px; margin-bottom:12px; }\n.detailText { font-style: normal; font-family: Arial; font-size: 16px; color: #444444; margin-top:0px; margin-bottom:0px; }\n.bottomText { align: center; font-style: normal; font-family: Arial; font-size: 14px; color: #444444; }\n.detailTable { align: bottom; vertical-align: middle; margin-left:auto; margin-right:auto; font-style: normal; font-family: Arial; font-size: 16px; color: #444444; }\n</style></head>\n<body>\n<div class="content">\n<div class="valigned">\n<div class="centerText">\n<p class="errorTextHeader"> <span >500 Internal Server Error</span> </p>\n\n<p class="detailText"> <span id="msgText">Invalid enumeration value. (Message 20261128053714appserver SAPUSER01 000)</span></p>\n<p class="detailText"> <span id="msgText">Server time: 2026-11-28 05:37:14</span></p>\n</div>\n<table class="detailTable" border="0">\n<tbody></tbody>\n</table></div></div>\n<div class="footer">\n<div class="footerLeft">\n<img title="" alt="SAP logo" src="data:image/png;base64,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" width="150" height="80" />\n</div>\n<div class="footerRight"><p class="bottomText"><span class="biggerBottomText">&copy;</span> 2026 SAP SE, All rights reserved.</p></div>\n</div></body></html>\n\nRequest URL: /sap/bc/adt/ddic/tabletypes/ztt\nRequest Headers: {\n  "Accept": "application/vnd.sap.adt.tabletype.v1+xml"\n}',
        ],
      ],
    },
    'refusal-lock-held-by-other--01-lock.json': {
      thrown: 'the input',
      logged: [
        [
          'error',
          'getTableTypeMetadata failed for ZTT\nHTTP Status: 403 Refused\nResponse Headers: {\n  "content-type": "application/xml",\n  "content-length": "632",\n  "sap-authenticated": "true",\n  "sap-adt-saplb": "REDACTED",\n  "sap-cache-control": "+0",\n  "sap-isc-uagent": "0",\n  "x-sap-adt-profiling": "server-time=65626",\n  "sap-server": "true",\n  "sap-perf-fesrec": "67335.000000",\n  "connection": "close"\n}\nResponse Data: <?xml version="1.0" encoding="utf-8"?>\n<exc:exception xmlns:exc="http://www.sap.com/abapxml/types/communicationframework">\n  <namespace id="com.sap.adt"/>\n  <type id="ExceptionResourceNoAccess"/>\n  <message lang="EN">User SAPUSER01 is currently editing ZMCP_BLD_ANSCH01</message>\n  <localizedMessage lang="EN">User SAPUSER01 is currently editing ZMCP_BLD_ANSCH01</localizedMessage>\n  <properties>\n    <entry key="LONGTEXT">&lt;HTML&gt;&lt;HEAD&gt;&lt;TITLE&gt;Conversion of SAPscript Text EU510 to HTML&lt;/TITLE&gt;&lt;META http-equiv="Content-Type" content="text/html; charset=utf-8"&gt;&lt;/HEAD&gt;&lt;BODY&gt;&lt;P&gt;&lt;STRONG&gt;User SAPUSER01 is currently editing ZMCP_BLD_ANSCH01&lt;/STRONG&gt;&lt;/P&gt;&lt;P&gt;Message No. EU510&lt;/P&gt;&lt;P&gt;&lt;STRONG&gt;Diagnosis&lt;/STRONG&gt;&lt;/P&gt;&lt;P&gt;You attempted to change a Workbench object.&lt;/P&gt;&lt;P&gt;&lt;STRONG&gt;System Response&lt;/STRONG&gt;&lt;/P&gt;&lt;P&gt;This object is currently being edited by another user and is therefore locked (by an ENQUEUE lock).&lt;/P&gt;&lt;P&gt;&lt;STRONG&gt;Procedure&lt;/STRONG&gt;&lt;/P&gt;&lt;P&gt;Wait until the other user has finished.&lt;BR&gt;&lt;BR&gt;If the ENQUEUE lock remains as a result of a mode termination or due to other serious problems in the lock administration and no other user is editing the object, you can delete the lock using Transaction SM12. This operation is logged by the system.&lt;/P&gt;&lt;/BODY&gt;&lt;/HTML&gt;</entry>\n    <entry key="T100KEY-ID">EU</entry>\n    <entry key="T100KEY-NO">510</entry>\n    <entry key="T100KEY-V1">SAPUSER01</entry>\n    <entry key="T100KEY-V2">ZMCP_BLD_ANSCH01</entry>\n  </properties>\n</exc:exception>\n\nRequest URL: /sap/bc/adt/ddic/tabletypes/ztt\nRequest Headers: {\n  "Accept": "application/vnd.sap.adt.tabletype.v1+xml"\n}',
        ],
      ],
    },
    'refusal-object-not-found--01-read-source.json': {
      thrown: 'the input',
      logged: [
        [
          'error',
          'getTableTypeMetadata failed for ZTT\nHTTP Status: 404 Refused\nResponse Headers: {\n  "content-type": "application/xml",\n  "content-length": "573",\n  "sap-authenticated": "true",\n  "sap-cache-control": "+0",\n  "sap-isc-uagent": "0",\n  "sap-server": "true",\n  "sap-perf-fesrec": "70662.000000",\n  "connection": "close"\n}\nResponse Data: <?xml version="1.0" encoding="utf-8"?>\n<exc:exception xmlns:exc="http://www.sap.com/abapxml/types/communicationframework">\n  <namespace id="com.sap.adt"/>\n  <type id="ExceptionResourceNotFound"/>\n  <message lang="EN">Resource CLASS ZMCP_BLD_NOPE_CLS99 does not exist.</message>\n  <localizedMessage lang="EN">Resource CLASS ZMCP_BLD_NOPE_CLS99 does not exist.</localizedMessage>\n  <properties>\n    <entry key="T100KEY-ID">SADT_RESOURCE</entry>\n    <entry key="T100KEY-NO">002</entry>\n    <entry key="T100KEY-V1">CLASS</entry>\n    <entry key="T100KEY-V2">ZMCP_BLD_NOPE_CLS99</entry>\n  </properties>\n</exc:exception>\n\nRequest URL: /sap/bc/adt/ddic/tabletypes/ztt\nRequest Headers: {\n  "Accept": "application/vnd.sap.adt.tabletype.v1+xml"\n}',
        ],
      ],
    },
    'refusal-package-not-found-contents-empty--01-nodestructure.json': {
      thrown: 'the input',
      logged: [
        [
          'error',
          'getTableTypeMetadata failed for ZTT\nHTTP Status: 200 Refused\nResponse Headers: {\n  "content-length": "0",\n  "sap-authenticated": "true",\n  "sap-cache-control": "+0",\n  "sap-isc-uagent": "0",\n  "sap-server": "true",\n  "sap-perf-fesrec": "34082.000000",\n  "connection": "close"\n}\nResponse Data: Request failed\nRequest URL: /sap/bc/adt/ddic/tabletypes/ztt\nRequest Headers: {\n  "Accept": "application/vnd.sap.adt.tabletype.v1+xml"\n}',
        ],
      ],
    },
    'refusal-package-not-found-hierarchy-direct--01-nodestructure.json': {
      thrown: 'the input',
      logged: [
        [
          'error',
          'getTableTypeMetadata failed for ZTT\nHTTP Status: 200 Refused\nResponse Headers: {\n  "content-length": "0",\n  "sap-authenticated": "true",\n  "sap-cache-control": "+0",\n  "sap-isc-uagent": "0",\n  "sap-server": "true",\n  "sap-perf-fesrec": "39801.000000",\n  "connection": "close"\n}\nResponse Data: Request failed\nRequest URL: /sap/bc/adt/ddic/tabletypes/ztt\nRequest Headers: {\n  "Accept": "application/vnd.sap.adt.tabletype.v1+xml"\n}',
        ],
      ],
    },
    'refusal-package-not-found-objectslist-empty--01-nodestructure.json': {
      thrown: 'the input',
      logged: [
        [
          'error',
          'getTableTypeMetadata failed for ZTT\nHTTP Status: 200 Refused\nResponse Headers: {\n  "content-length": "0",\n  "sap-authenticated": "true",\n  "sap-cache-control": "+0",\n  "sap-isc-uagent": "0",\n  "sap-server": "true",\n  "sap-perf-fesrec": "40205.000000",\n  "connection": "close"\n}\nResponse Data: Request failed\nRequest URL: /sap/bc/adt/ddic/tabletypes/ztt\nRequest Headers: {\n  "Accept": "application/vnd.sap.adt.tabletype.v1+xml"\n}',
        ],
      ],
    },
    'refusal-package-not-found-tree--01-packages-zmcpbldnopkg9x.json': {
      thrown: 'the input',
      logged: [
        [
          'error',
          'getTableTypeMetadata failed for ZTT\nHTTP Status: 404 Refused\nResponse Headers: {\n  "content-type": "application/xml",\n  "content-length": "554",\n  "sap-authenticated": "true",\n  "sap-cache-control": "+0",\n  "sap-isc-uagent": "0",\n  "sap-server": "true",\n  "sap-perf-fesrec": "51179.000000",\n  "connection": "close"\n}\nResponse Data: <?xml version="1.0" encoding="utf-8"?>\n<exc:exception xmlns:exc="http://www.sap.com/abapxml/types/communicationframework">\n  <namespace id="com.sap.adt"/>\n  <type id="ExceptionResourceNotFound"/>\n  <message lang="EN">Error while importing object ZMCP_BLD_NOPKG9X from the database</message>\n  <localizedMessage lang="EN">Error while importing object ZMCP_BLD_NOPKG9X from the database</localizedMessage>\n  <properties>\n    <entry key="T100KEY-ID">SWB_TOOL</entry>\n    <entry key="T100KEY-NO">025</entry>\n    <entry key="T100KEY-V1">ZMCP_BLD_NOPKG9X</entry>\n  </properties>\n</exc:exception>\n\nRequest URL: /sap/bc/adt/ddic/tabletypes/ztt\nRequest Headers: {\n  "Accept": "application/vnd.sap.adt.tabletype.v1+xml"\n}',
        ],
      ],
    },
    'refusal-syntax-check--01-checkrun.json': {
      thrown: 'the input',
      logged: [
        [
          'error',
          'getTableTypeMetadata failed for ZTT\nHTTP Status: 200 Refused\nResponse Headers: {\n  "content-type": "application/vnd.sap.adt.checkmessages+xml; charset=utf-8",\n  "content-length": "781",\n  "sap-authenticated": "true",\n  "sap-adt-saplb": "REDACTED",\n  "sap-cache-control": "+0",\n  "sap-isc-uagent": "0",\n  "x-sap-adt-profiling": "server-time=95399",\n  "sap-server": "true",\n  "sap-perf-fesrec": "96989.000000",\n  "connection": "close"\n}\nResponse Data: <?xml version="1.0" encoding="utf-8"?>\n<chkrun:checkRunReports xmlns:chkrun="http://www.sap.com/adt/checkrun">\n  <chkrun:checkReport chkrun:reporter="abapCheckRun" chkrun:triggeringUri="/sap/bc/adt/oo/classes/zmcp_bld_ansch01" chkrun:status="processed" chkrun:statusText="Object ZMCP_BLD_ANSCH01 has been checked">\n    <chkrun:checkMessageList>\n      <chkrun:checkMessage chkrun:uri="/sap/bc/adt/oo/classes/zmcp_bld_ansch01/source/main#start=15,24;end=15,50" chkrun:type="E" chkrun:shortText="Type &quot;STRONG_BUT_NOT_A_REAL_TYPE&quot; is unknown." chkrun:code="MESSAGE(GTH)">\n        <atom:link href="art.syntax:GTH" rel="http://www.sap.com/adt/categories/quickfixes" xmlns:atom="http://www.w3.org/2005/Atom"/>\n      </chkrun:checkMessage>\n    </chkrun:checkMessageList>\n  </chkrun:checkReport>\n</chkrun:checkRunReports>\n\nRequest URL: /sap/bc/adt/ddic/tabletypes/ztt\nRequest Headers: {\n  "Accept": "application/vnd.sap.adt.tabletype.v1+xml"\n}',
        ],
      ],
    },
    'refusal-table-settings-no-description-s4-2025--01-update.json': {
      thrown: 'the input',
      logged: [
        [
          'error',
          'getTableTypeMetadata failed for ZTT\nHTTP Status: 400 Refused\nResponse Headers: {}\nResponse Data: <?xml version="1.0" encoding="utf-8"?><exc:exception xmlns:exc="http://www.sap.com/abapxml/types/communicationframework"><namespace id="com.sap.adt"/><type id="ExceptionInvalidData"/><message lang="EN">The description is missing for ZMCP_TS_8C74</message><localizedMessage lang="EN">The description is missing for ZMCP_TS_8C74</localizedMessage><properties><entry key="T100KEY-ID">SWB_TOOL</entry><entry key="T100KEY-NO">019</entry><entry key="T100KEY-V1">ZMCP_TS_8C74</entry><entry key="LONGTEXT">&lt;HTML&gt;&lt;HEAD&gt;&lt;TITLE&gt;Conversion of SAPscript Text SWB_TOOL019 to HTML&lt;/TITLE&gt;&lt;META http-equiv="Content-Type" content="text/html; charset=utf-8"&gt;&lt;/HEAD&gt;&lt;BODY&gt;&lt;P&gt;&lt;STRONG&gt;The description is missing for ZMCP_TS_8C74&lt;/STRONG&gt;&lt;/P&gt;&lt;P&gt;Message No. SWB_TOOL019&lt;/P&gt;&lt;P&gt;&lt;STRONG&gt;Procedure&lt;/STRONG&gt;&lt;/P&gt;&lt;P&gt;Open in ADT the Properties view with CTRL+3 to maintain the&lt;/P&gt;&lt;P&gt;description.&lt;/P&gt;&lt;/BODY&gt;&lt;/HTML&gt;</entry></properties></exc:exception>\nRequest URL: /sap/bc/adt/ddic/tabletypes/ztt\nRequest Headers: {\n  "Accept": "application/vnd.sap.adt.tabletype.v1+xml"\n}',
        ],
      ],
    },
    'refusal-text-heading-key-unknown-s4-2025--01-update.json': {
      thrown: 'the input',
      logged: [
        [
          'error',
          'getTableTypeMetadata failed for ZTT\nHTTP Status: 406 Refused\nResponse Headers: {\n  "content-type": "application/xml"\n}\nResponse Data: <?xml version="1.0" encoding="utf-8"?><exc:exception xmlns:exc="http://www.sap.com/abapxml/types/communicationframework"><namespace id="com.sap.adt"/><type id="ExceptionResourceNotAcceptable"/><message lang="EN">Invalid key COLUMNHEADER_5 defined</message><localizedMessage lang="EN">Invalid key COLUMNHEADER_5 defined</localizedMessage><properties><entry key="T100KEY-ID">SEDX_ADT</entry><entry key="T100KEY-NO">101</entry><entry key="T100KEY-V1">COLUMNHEADER_5</entry></properties></exc:exception>\nRequest URL: /sap/bc/adt/ddic/tabletypes/ztt\nRequest Headers: {\n  "Accept": "application/vnd.sap.adt.tabletype.v1+xml"\n}',
        ],
      ],
    },
    'refusal-text-selection-key-too-long-s4-2025--01-update.json': {
      thrown: 'the input',
      logged: [
        [
          'error',
          'getTableTypeMetadata failed for ZTT\nHTTP Status: 406 Refused\nResponse Headers: {\n  "content-type": "application/xml"\n}\nResponse Data: <?xml version="1.0" encoding="utf-8"?><exc:exception xmlns:exc="http://www.sap.com/abapxml/types/communicationframework"><namespace id="com.sap.adt"/><type id="ExceptionResourceNotAcceptable"/><message lang="EN">Key P_ABCDEFGH exceeds 8 characters</message><localizedMessage lang="EN">Key P_ABCDEFGH exceeds 8 characters</localizedMessage><properties><entry key="T100KEY-ID">SEDX_ADT</entry><entry key="T100KEY-NO">102</entry><entry key="T100KEY-V1">P_ABCDEFGH</entry><entry key="T100KEY-V2">8</entry></properties></exc:exception>\nRequest URL: /sap/bc/adt/ddic/tabletypes/ztt\nRequest Headers: {\n  "Accept": "application/vnd.sap.adt.tabletype.v1+xml"\n}',
        ],
      ],
    },
    'refusal-text-selection-too-long-s4-2025--01-update.json': {
      thrown: 'the input',
      logged: [
        [
          'error',
          'getTableTypeMetadata failed for ZTT\nHTTP Status: 406 Refused\nResponse Headers: {\n  "content-type": "application/xml"\n}\nResponse Data: <?xml version="1.0" encoding="utf-8"?><exc:exception xmlns:exc="http://www.sap.com/abapxml/types/communicationframework"><namespace id="com.sap.adt"/><type id="ExceptionResourceNotAcceptable"/><message lang="EN">Length of text symbol P_FLAG exceeds 30 characters</message><localizedMessage lang="EN">Length of text symbol P_FLAG exceeds 30 characters</localizedMessage><properties><entry key="T100KEY-ID">SEDX_ADT</entry><entry key="T100KEY-NO">110</entry><entry key="T100KEY-V1">P_FLAG</entry><entry key="T100KEY-V2">30</entry></properties></exc:exception>\nRequest URL: /sap/bc/adt/ddic/tabletypes/ztt\nRequest Headers: {\n  "Accept": "application/vnd.sap.adt.tabletype.v1+xml"\n}',
        ],
      ],
    },
    'refusal-text-symbol-key-four-chars-s4-2025--01-update.json': {
      thrown: 'the input',
      logged: [
        [
          'error',
          'getTableTypeMetadata failed for ZTT\nHTTP Status: 406 Refused\nResponse Headers: {\n  "content-type": "application/xml"\n}\nResponse Data: <?xml version="1.0" encoding="utf-8"?><exc:exception xmlns:exc="http://www.sap.com/abapxml/types/communicationframework"><namespace id="com.sap.adt"/><type id="ExceptionResourceNotAcceptable"/><message lang="EN">Cannot parse the source code, due to invalid syntax</message><localizedMessage lang="EN">Cannot parse the source code, due to invalid syntax</localizedMessage><properties><entry key="T100KEY-ID">SEDX_ADT</entry><entry key="T100KEY-NO">106</entry></properties></exc:exception>\nRequest URL: /sap/bc/adt/ddic/tabletypes/ztt\nRequest Headers: {\n  "Accept": "application/vnd.sap.adt.tabletype.v1+xml"\n}',
        ],
      ],
    },
    'refusal-unittest-run-failing--01-abapunit-runs.json': {
      thrown: 'the input',
      logged: [
        [
          'error',
          'getTableTypeMetadata failed for ZTT\nHTTP Status: 201 Refused\nResponse Headers: {\n  "content-length": "0",\n  "sap-authenticated": "true",\n  "sap-adt-saplb": "REDACTED",\n  "location": "/sap/bc/adt/abapunit/runs/FA53C505DD7B1FD1ABB859F1193D5D44",\n  "sap-cache-control": "+0",\n  "sap-isc-uagent": "0",\n  "x-sap-adt-profiling": "server-time=320388",\n  "sap-server": "true",\n  "sap-perf-fesrec": "322192.000000",\n  "connection": "close"\n}\nResponse Data: Request failed\nRequest URL: /sap/bc/adt/ddic/tabletypes/ztt\nRequest Headers: {\n  "Accept": "application/vnd.sap.adt.tabletype.v1+xml"\n}',
        ],
      ],
    },
    'refusal-unittest-run-failing--02-runs-fa53c505dd7b1fd1abb859f1193d5d44.json':
      {
        thrown: 'the input',
        logged: [
          [
            'error',
            'getTableTypeMetadata failed for ZTT\nHTTP Status: 200 Refused\nResponse Headers: {\n  "content-type": "application/vnd.sap.adt.api.abapunit.run-status.v1+xml; charset=utf-8",\n  "content-length": "883",\n  "sap-authenticated": "true",\n  "sap-adt-saplb": "REDACTED",\n  "sap-cache-control": "+0",\n  "sap-isc-uagent": "0",\n  "x-sap-adt-profiling": "server-time=4058",\n  "sap-server": "true",\n  "sap-perf-fesrec": "5864.000000",\n  "connection": "close"\n}\nResponse Data: <?xml version="1.0" encoding="utf-8"?>\n<aunit:run title="LTC_PROBE" context="MCP ABAP ADT Client" xmlns:aunit="http://www.sap.com/adt/api/aunit">\n  <aunit:progress status="FINISHED" percentage="100"/>\n  <aunit:executedBy user="SAPUSER01"/>\n  <aunit:time started="2026-09-11T09:26:05Z" ended="2026-09-11T09:26:06Z"/>\n  <atom:link href="/sap/bc/adt/abapunit/results/FA53C505DD7B1FD1ABB859F1193D5D44" rel="http://www.sap.com/adt/relations/api/abapunit/run-result" type="application/vnd.sap.adt.api.junit.run-result.v1+xml" title="Run Result (JUnit Format)" xmlns:atom="http://www.w3.org/2005/Atom"/>\n  <atom:link href="/sap/bc/adt/abapunit/results/FA53C505DD7B1FD1ABB859F1193D5D44" rel="http://www.sap.com/adt/relations/api/abapunit/run-result" type="application/vnd.sap.adt.api.abapunit.run-result.v1+xml" title="Run Result (ABAP Unit Format)" xmlns:atom="http://www.w3.org/2005/Atom"/>\n</aunit:run>\n\nRequest URL: /sap/bc/adt/ddic/tabletypes/ztt\nRequest Headers: {\n  "Accept": "application/vnd.sap.adt.tabletype.v1+xml"\n}',
          ],
        ],
      },
    'refusal-unittest-run-failing--03-results-fa53c505dd7b1fd1abb859f1193d5d44.json':
      {
        thrown: 'the input',
        logged: [
          [
            'error',
            'getTableTypeMetadata failed for ZTT\nHTTP Status: 200 Refused\nResponse Headers: {\n  "content-type": "application/vnd.sap.adt.api.abapunit.run-result.v1+xml; charset=utf-8",\n  "content-length": "527",\n  "sap-authenticated": "true",\n  "sap-adt-saplb": "REDACTED",\n  "sap-cache-control": "+0",\n  "sap-isc-uagent": "0",\n  "x-sap-adt-profiling": "server-time=76474",\n  "sap-server": "true",\n  "sap-perf-fesrec": "79423.000000",\n  "connection": "close"\n}\nResponse Data: <?xml version="1.0" encoding="utf-8"?>\n<aunit:runResult xmlns:aunit="http://www.sap.com/adt/aunit">\n  <program adtcore:uri="/sap/bc/adt/oo/classes/zmcp_bld_ut01" adtcore:type="CLAS/OC" adtcore:name="ZMCP_BLD_UT01" uriType="semantic" xmlns:adtcore="http://www.sap.com/adt/core">\n    <testClasses>\n      <testClass adtcore:uri="/sap/bc/adt/oo/classes/zmcp_bld_ut01#testclass=LTC_PROBE" adtcore:type="CLAS/OP" adtcore:name="LTC_PROBE" uriType="semantic" durationCategory="short" riskLevel="harmless">\n        <testMethods>\n          <testMethod adtcore:uri="/sap/bc/adt/oo/classes/zmcp_bld_ut01#testclass=LTC_PROBE;testmethod=TEST_METHOD" adtcore:type="CLAS/OLI" adtcore:name="TEST_METHOD" executionTime="0.13" uriType="semantic" unit="s">\n            <alerts>\n              <alert kind="failedAssertion" severity="critical">\n                <title>Critical Assertion Error: \'deliberate failure for the corpus\'</title>\n                <details>\n                  <detail text="True expected"/>\n                  <detail text="Test \'LTC_PROBE-&gt;TEST_METHOD\' in Main Program \'ZMCP_BLD_UT01=================CP\'"/>\n                </details>\n                <stack>\n                  <stackEntry adtcore:uri="/sap/bc/adt/oo/classes/zmcp_bld_ut01/includes/testclasses#start=8,0;end=8,0" adtcore:type="CLAS/OCN/testclasses" adtcore:name="ZMCP_BLD_UT01" adtcore:description="Include: &lt;ZMCP_BLD_UT01=================CCAU&gt; Line: &lt;8&gt; (TEST_METHOD)"/>\n                </stack>\n              </alert>\n            </alerts>\n          </testMethod>\n        </testMethods>\n      </testClass>\n    </testClasses>\n  </program>\n</aunit:runResult>\n\nRequest URL: /sap/bc/adt/ddic/tabletypes/ztt\nRequest Headers: {\n  "Accept": "application/vnd.sap.adt.tabletype.v1+xml"\n}',
          ],
        ],
      },
    'refusal-validation-name-taken-class--01-validation-objectname.json': {
      thrown: 'the input',
      logged: [
        [
          'error',
          'getTableTypeMetadata failed for ZTT\nHTTP Status: 400 Refused\nResponse Headers: {\n  "content-type": "application/xml",\n  "content-length": "552",\n  "sap-authenticated": "true",\n  "sap-adt-saplb": "REDACTED",\n  "sap-cache-control": "+0",\n  "sap-isc-uagent": "0",\n  "x-sap-adt-profiling": "server-time=24175",\n  "sap-server": "true",\n  "sap-perf-fesrec": "31146.000000",\n  "connection": "close"\n}\nResponse Data: <?xml version="1.0" encoding="utf-8"?>\n<exc:exception xmlns:exc="http://www.sap.com/abapxml/types/communicationframework">\n  <namespace id="com.sap.adt"/>\n  <type id="InvalidClifName"/>\n  <message lang="EN">Class ZBP_MCP_SHR_I_ROOT already exists</message>\n  <localizedMessage lang="EN">Class ZBP_MCP_SHR_I_ROOT already exists</localizedMessage>\n  <properties>\n    <entry key="LONGTEXT"/>\n    <entry key="T100KEY-ID">OO</entry>\n    <entry key="T100KEY-NO">002</entry>\n    <entry key="T100KEY-V1">Class</entry>\n    <entry key="T100KEY-V2">ZBP_MCP_SHR_I_ROOT</entry>\n  </properties>\n</exc:exception>\n\nRequest URL: /sap/bc/adt/ddic/tabletypes/ztt\nRequest Headers: {\n  "Accept": "application/vnd.sap.adt.tabletype.v1+xml"\n}',
        ],
      ],
    },
    'refusal-validation-name-taken-ddl--01-ddl-validation.json': {
      thrown: 'the input',
      logged: [
        [
          'error',
          'getTableTypeMetadata failed for ZTT\nHTTP Status: 200 Refused\nResponse Headers: {\n  "content-type": "application/vnd.sap.as+xml; charset=utf-8; dataname=com.sap.adt.StatusMessage",\n  "content-length": "259",\n  "sap-authenticated": "true",\n  "sap-adt-saplb": "REDACTED",\n  "sap-cache-control": "+0",\n  "sap-isc-uagent": "0",\n  "x-sap-adt-profiling": "server-time=26801",\n  "sap-server": "true",\n  "sap-perf-fesrec": "33044.000000",\n  "connection": "close"\n}\nResponse Data: <?xml version="1.0" encoding="utf-8"?>\n<asx:abap version="1.0" xmlns:asx="http://www.sap.com/abapxml">\n  <asx:values>\n    <DATA>\n      <SEVERITY>ERROR</SEVERITY>\n      <SHORT_TEXT>Data definition ZMCP_SHR_I_ROOT already exists</SHORT_TEXT>\n      <LONG_TEXT/>\n    </DATA>\n  </asx:values>\n</asx:abap>\n\nRequest URL: /sap/bc/adt/ddic/tabletypes/ztt\nRequest Headers: {\n  "Accept": "application/vnd.sap.adt.tabletype.v1+xml"\n}',
        ],
      ],
    },
    'refusal-validation-name-taken-domain--01-domains-validation.json': {
      thrown: 'the input',
      logged: [
        [
          'error',
          'getTableTypeMetadata failed for ZTT\nHTTP Status: 400 Refused\nResponse Headers: {\n  "content-type": "application/xml",\n  "content-length": "549",\n  "sap-authenticated": "true",\n  "sap-adt-saplb": "REDACTED",\n  "sap-cache-control": "+0",\n  "sap-isc-uagent": "0",\n  "x-sap-adt-profiling": "server-time=65694",\n  "sap-server": "true",\n  "sap-perf-fesrec": "72575.000000",\n  "connection": "close"\n}\nResponse Data: <?xml version="1.0" encoding="utf-8"?>\n<exc:exception xmlns:exc="http://www.sap.com/abapxml/types/communicationframework">\n  <namespace id="com.sap.adt"/>\n  <type id="InvalidObjName"/>\n  <message lang="EN">Domain with the name MANDT already exists</message>\n  <localizedMessage lang="EN">Domain with the name MANDT already exists</localizedMessage>\n  <properties>\n    <entry key="LONGTEXT"/>\n    <entry key="T100KEY-ID">SWB_TOOL</entry>\n    <entry key="T100KEY-NO">016</entry>\n    <entry key="T100KEY-V1">Domain</entry>\n    <entry key="T100KEY-V2">MANDT</entry>\n  </properties>\n</exc:exception>\n\nRequest URL: /sap/bc/adt/ddic/tabletypes/ztt\nRequest Headers: {\n  "Accept": "application/vnd.sap.adt.tabletype.v1+xml"\n}',
        ],
      ],
    },
    'refusal-validation-name-taken-functiongroup--01-functions-validation.json':
      {
        thrown: 'the input',
        logged: [
          [
            'error',
            'getTableTypeMetadata failed for ZTT\nHTTP Status: 200 Refused\nResponse Headers: {\n  "content-type": "application/vnd.sap.as+xml; charset=utf-8; dataname=com.sap.adt.StatusMessage",\n  "content-length": "256",\n  "sap-authenticated": "true",\n  "sap-adt-saplb": "REDACTED",\n  "sap-cache-control": "+0",\n  "sap-isc-uagent": "0",\n  "x-sap-adt-profiling": "server-time=52453",\n  "sap-server": "true",\n  "sap-perf-fesrec": "58754.000000",\n  "connection": "close"\n}\nResponse Data: <?xml version="1.0" encoding="utf-8"?>\n<asx:abap version="1.0" xmlns:asx="http://www.sap.com/abapxml">\n  <asx:values>\n    <DATA>\n      <SEVERITY>ERROR</SEVERITY>\n      <SHORT_TEXT>Function group ZMCP_SHR_FGRP already exists</SHORT_TEXT>\n      <LONG_TEXT/>\n    </DATA>\n  </asx:values>\n</asx:abap>\n\nRequest URL: /sap/bc/adt/ddic/tabletypes/ztt\nRequest Headers: {\n  "Accept": "application/vnd.sap.adt.tabletype.v1+xml"\n}',
          ],
        ],
      },
    'refusal-validation-name-taken-table--01-tables-validation.json': {
      thrown: 'the input',
      logged: [
        [
          'error',
          'getTableTypeMetadata failed for ZTT\nHTTP Status: 400 Refused\nResponse Headers: {\n  "content-type": "application/xml",\n  "content-length": "600",\n  "sap-authenticated": "true",\n  "sap-adt-saplb": "REDACTED",\n  "sap-cache-control": "+0",\n  "sap-isc-uagent": "0",\n  "x-sap-adt-profiling": "server-time=44799",\n  "sap-server": "true",\n  "sap-perf-fesrec": "51188.000000",\n  "connection": "close"\n}\nResponse Data: <?xml version="1.0" encoding="utf-8"?>\n<exc:exception xmlns:exc="http://www.sap.com/abapxml/types/communicationframework">\n  <namespace id="com.sap.adt"/>\n  <type id="InvalidObjName"/>\n  <message lang="EN">Database Table with the name ZMCP_SHR_RTABL already exists</message>\n  <localizedMessage lang="EN">Database Table with the name ZMCP_SHR_RTABL already exists</localizedMessage>\n  <properties>\n    <entry key="LONGTEXT"/>\n    <entry key="T100KEY-ID">SWB_TOOL</entry>\n    <entry key="T100KEY-NO">016</entry>\n    <entry key="T100KEY-V1">Database Table</entry>\n    <entry key="T100KEY-V2">ZMCP_SHR_RTABL</entry>\n  </properties>\n</exc:exception>\n\nRequest URL: /sap/bc/adt/ddic/tabletypes/ztt\nRequest Headers: {\n  "Accept": "application/vnd.sap.adt.tabletype.v1+xml"\n}',
        ],
      ],
    },
    'refusal-write-not-locked--01-update-source.json': {
      thrown: 'the input',
      logged: [
        [
          'error',
          'getTableTypeMetadata failed for ZTT\nHTTP Status: 423 Refused\nResponse Headers: {\n  "content-type": "application/xml",\n  "content-length": "707",\n  "sap-authenticated": "true",\n  "sap-adt-saplb": "REDACTED",\n  "sap-cache-control": "+0",\n  "sap-isc-uagent": "0",\n  "x-sap-adt-profiling": "server-time=16029",\n  "sap-server": "true",\n  "sap-perf-fesrec": "17751.000000",\n  "connection": "close"\n}\nResponse Data: <?xml version="1.0" encoding="utf-8"?>\n<exc:exception xmlns:exc="http://www.sap.com/abapxml/types/communicationframework">\n  <namespace id="com.sap.adt"/>\n  <type id="ExceptionResourceInvalidLockHandle"/>\n  <message lang="EN">Resource CLASS ZMCP_BLD_ANSCH01 is not locked (invalid lock handle: ZZ_INVALID_LOCK_HANDLE_0001)</message>\n  <localizedMessage lang="EN">Resource CLASS ZMCP_BLD_ANSCH01 is not locked (invalid lock handle: ZZ_INVALID_LOCK_HANDLE_0001)</localizedMessage>\n  <properties>\n    <entry key="T100KEY-ID">SADT_RESOURCE</entry>\n    <entry key="T100KEY-NO">026</entry>\n    <entry key="T100KEY-V1">CLASS</entry>\n    <entry key="T100KEY-V2">ZMCP_BLD_ANSCH01</entry>\n    <entry key="T100KEY-V3">ZZ_INVALID_LOCK_HANDLE_0001</entry>\n    <entry key="LONGTEXT">&lt;HTML&gt;&lt;HEAD&gt;&lt;TITLE&gt;Conversion of SAPscript Text EU510 to HTML&lt;/TITLE&gt;&lt;META http-equiv="Content-Type" content="text/html; charset=utf-8"&gt;&lt;/HEAD&gt;&lt;BODY&gt;&lt;P&gt;&lt;STRONG&gt;User SAPUSER01 is currently editing ZMCP_BLD_ANSCH01&lt;/STRONG&gt;&lt;/P&gt;&lt;P&gt;Message No. EU510&lt;/P&gt;&lt;P&gt;&lt;STRONG&gt;Diagnosis&lt;/STRONG&gt;&lt;/P&gt;&lt;P&gt;You attempted to change a Workbench object.&lt;/P&gt;&lt;P&gt;&lt;STRONG&gt;System Response&lt;/STRONG&gt;&lt;/P&gt;&lt;P&gt;This object is currently being edited by another user and is therefore locked (by an ENQUEUE lock).&lt;/P&gt;&lt;P&gt;&lt;STRONG&gt;Procedure&lt;/STRONG&gt;&lt;/P&gt;&lt;P&gt;Wait until the other user has finished.&lt;BR&gt;&lt;BR&gt;If the ENQUEUE lock remains as a result of a mode termination or due to other serious problems in the lock administration and no other user is editing the object, you can delete the lock using Transaction SM12. This operation is logged by the system.&lt;/P&gt;&lt;/BODY&gt;&lt;/HTML&gt;</entry>\n  </properties>\n</exc:exception>\n\nRequest URL: /sap/bc/adt/ddic/tabletypes/ztt\nRequest Headers: {\n  "Accept": "application/vnd.sap.adt.tabletype.v1+xml"\n}',
        ],
      ],
    },
    'an Error with a response': {
      thrown: 'the input',
      logged: [
        [
          'error',
          'getTableTypeMetadata failed for ZTT\nHTTP Status: 415 Unsupported Media Type\nResponse Headers: {\n  "content-type": "text/plain"\n}\nResponse Data: Supported Media Types: application/xml, text/plain\nRequest URL: /sap/bc/adt/ddic/tabletypes/ztt\nRequest Headers: {\n  "Accept": "application/vnd.sap.adt.tabletype.v1+xml"\n}',
        ],
      ],
    },
    'an inherited response': {
      thrown: 'the input',
      logged: [
        [
          'error',
          'getTableTypeMetadata failed for ZTT\nHTTP Status: 415 Unsupported Media Type\nResponse Headers: {\n  "content-type": "text/plain"\n}\nResponse Data: Supported Media Types: application/xml, text/plain\nRequest URL: /sap/bc/adt/ddic/tabletypes/ztt\nRequest Headers: {\n  "Accept": "application/vnd.sap.adt.tabletype.v1+xml"\n}',
        ],
      ],
    },
    'a getter response': {
      thrown: 'the input',
      logged: [
        [
          'error',
          'getTableTypeMetadata failed for ZTT\nHTTP Status: 403 Unsupported Media Type\nResponse Headers: {\n  "content-type": "text/plain"\n}\nResponse Data: Supported Media Types: application/xml, text/plain\nRequest URL: /sap/bc/adt/ddic/tabletypes/ztt\nRequest Headers: {\n  "Accept": "application/vnd.sap.adt.tabletype.v1+xml"\n}',
        ],
      ],
    },
    'a status of its own': {
      thrown: 'the input',
      logged: [
        [
          'error',
          'getTableTypeMetadata failed for ZTT\nHTTP Status: unknown \nResponse Headers: {}\nResponse Data: own\nRequest URL: /sap/bc/adt/ddic/tabletypes/ztt\nRequest Headers: {\n  "Accept": "application/vnd.sap.adt.tabletype.v1+xml"\n}',
        ],
      ],
    },
    'a string': {
      thrown: 'the input',
      logged: [
        [
          'error',
          'getTableTypeMetadata failed for ZTT\nHTTP Status: unknown \nResponse Headers: {}\nResponse Data: No response data\nRequest URL: /sap/bc/adt/ddic/tabletypes/ztt\nRequest Headers: {\n  "Accept": "application/vnd.sap.adt.tabletype.v1+xml"\n}',
        ],
      ],
    },
    'a number': {
      thrown: 'the input',
      logged: [
        [
          'error',
          'getTableTypeMetadata failed for ZTT\nHTTP Status: unknown \nResponse Headers: {}\nResponse Data: No response data\nRequest URL: /sap/bc/adt/ddic/tabletypes/ztt\nRequest Headers: {\n  "Accept": "application/vnd.sap.adt.tabletype.v1+xml"\n}',
        ],
      ],
    },
    true: {
      thrown: 'the input',
      logged: [
        [
          'error',
          'getTableTypeMetadata failed for ZTT\nHTTP Status: unknown \nResponse Headers: {}\nResponse Data: No response data\nRequest URL: /sap/bc/adt/ddic/tabletypes/ztt\nRequest Headers: {\n  "Accept": "application/vnd.sap.adt.tabletype.v1+xml"\n}',
        ],
      ],
    },
    undefined: {
      thrown: 'the input',
      logged: [
        [
          'error',
          'getTableTypeMetadata failed for ZTT\nHTTP Status: unknown \nResponse Headers: {}\nResponse Data: No response data\nRequest URL: /sap/bc/adt/ddic/tabletypes/ztt\nRequest Headers: {\n  "Accept": "application/vnd.sap.adt.tabletype.v1+xml"\n}',
        ],
      ],
    },
    null: {
      thrown: 'the input',
      logged: [
        [
          'error',
          'getTableTypeMetadata failed for ZTT\nHTTP Status: unknown \nResponse Headers: {}\nResponse Data: No response data\nRequest URL: /sap/bc/adt/ddic/tabletypes/ztt\nRequest Headers: {\n  "Accept": "application/vnd.sap.adt.tabletype.v1+xml"\n}',
        ],
      ],
    },
  },
  'a thrown value is read as before supported accept 1': {
    'refusal-activation-fails--01-activation.json': {
      answer: [],
      logged: [],
    },
    'refusal-application-job-catalog-absent-abap-cloud--01-object.json': {
      answer: [],
      logged: [],
    },
    'refusal-application-job-catalog-absent-abap-cloud--02-source.json': {
      answer: [],
      logged: [],
    },
    'refusal-application-job-catalog-absent-s4-2025--01-object.json': {
      answer: [],
      logged: [],
    },
    'refusal-application-job-catalog-absent-s4-2025--02-source.json': {
      answer: [],
      logged: [],
    },
    'refusal-application-job-template-absent-abap-cloud--01-object.json': {
      answer: [],
      logged: [],
    },
    'refusal-application-job-template-absent-abap-cloud--02-source.json': {
      answer: [],
      logged: [],
    },
    'refusal-application-job-template-absent-s4-2025--01-object.json': {
      answer: [],
      logged: [],
    },
    'refusal-application-job-template-absent-s4-2025--02-source.json': {
      answer: [],
      logged: [],
    },
    'refusal-application-log-absent-abap-cloud--01-object.json': {
      answer: [],
      logged: [],
    },
    'refusal-application-log-absent-abap-cloud--02-source.json': {
      answer: [],
      logged: [],
    },
    'refusal-application-log-absent-s4-2025--01-object.json': {
      answer: [],
      logged: [],
    },
    'refusal-application-log-absent-s4-2025--02-source.json': {
      answer: [],
      logged: [],
    },
    'refusal-application-log-name-21-abap-cloud--01-object.json': {
      answer: [],
      logged: [],
    },
    'refusal-application-log-name-21-abap-cloud--02-source.json': {
      answer: [],
      logged: [],
    },
    'refusal-check-nonexistent-object--01-checkrun.json': {
      answer: [],
      logged: [],
    },
    'refusal-delete-refused--01-deletion-delete.json': {
      answer: [],
      logged: [],
    },
    'refusal-deletion-check-refuses--01-deletion-check.json': {
      answer: [],
      logged: [],
    },
    'refusal-keyword-documentation-version-1-abap-cloud--01-topic.json': {
      answer: [],
      logged: [],
    },
    'refusal-keyword-documentation-version-1-s4-2025--01-topic.json': {
      answer: [],
      logged: [],
    },
    'refusal-lock-held-by-other--01-lock.json': {
      answer: [],
      logged: [],
    },
    'refusal-object-not-found--01-read-source.json': {
      answer: [],
      logged: [],
    },
    'refusal-package-not-found-contents-empty--01-nodestructure.json': {
      answer: [],
      logged: [],
    },
    'refusal-package-not-found-hierarchy-direct--01-nodestructure.json': {
      answer: [],
      logged: [],
    },
    'refusal-package-not-found-objectslist-empty--01-nodestructure.json': {
      answer: [],
      logged: [],
    },
    'refusal-package-not-found-tree--01-packages-zmcpbldnopkg9x.json': {
      answer: [],
      logged: [],
    },
    'refusal-syntax-check--01-checkrun.json': {
      answer: [],
      logged: [],
    },
    'refusal-table-settings-no-description-s4-2025--01-update.json': {
      answer: [],
      logged: [],
    },
    'refusal-text-heading-key-unknown-s4-2025--01-update.json': {
      answer: [],
      logged: [],
    },
    'refusal-text-selection-key-too-long-s4-2025--01-update.json': {
      answer: [],
      logged: [],
    },
    'refusal-text-selection-too-long-s4-2025--01-update.json': {
      answer: [],
      logged: [],
    },
    'refusal-text-symbol-key-four-chars-s4-2025--01-update.json': {
      answer: [],
      logged: [],
    },
    'refusal-unittest-run-failing--01-abapunit-runs.json': {
      answer: [],
      logged: [],
    },
    'refusal-unittest-run-failing--02-runs-fa53c505dd7b1fd1abb859f1193d5d44.json':
      {
        answer: [],
        logged: [],
      },
    'refusal-unittest-run-failing--03-results-fa53c505dd7b1fd1abb859f1193d5d44.json':
      {
        answer: [],
        logged: [],
      },
    'refusal-validation-name-taken-class--01-validation-objectname.json': {
      answer: [],
      logged: [],
    },
    'refusal-validation-name-taken-ddl--01-ddl-validation.json': {
      answer: [],
      logged: [],
    },
    'refusal-validation-name-taken-domain--01-domains-validation.json': {
      answer: [],
      logged: [],
    },
    'refusal-validation-name-taken-functiongroup--01-functions-validation.json':
      {
        answer: [],
        logged: [],
      },
    'refusal-validation-name-taken-table--01-tables-validation.json': {
      answer: [],
      logged: [],
    },
    'refusal-write-not-locked--01-update-source.json': {
      answer: [],
      logged: [],
    },
    'an Error with a response': {
      answer: [],
      logged: [],
    },
    'an inherited response': {
      answer: [],
      logged: [],
    },
    'a getter response': {
      answer: [],
      logged: [],
    },
    'a status of its own': {
      answer: [],
      logged: [],
    },
    'a string': {
      answer: [],
      logged: [],
    },
    'a number': {
      answer: [],
      logged: [],
    },
    true: {
      answer: [],
      logged: [],
    },
    undefined: {
      answer: [],
      logged: [],
    },
    null: {
      answer: [],
      logged: [],
    },
  },
  'a thrown value is read as before supported content type 1': {
    'refusal-activation-fails--01-activation.json': {
      answer: [],
      logged: [],
    },
    'refusal-application-job-catalog-absent-abap-cloud--01-object.json': {
      answer: [],
      logged: [],
    },
    'refusal-application-job-catalog-absent-abap-cloud--02-source.json': {
      answer: [],
      logged: [],
    },
    'refusal-application-job-catalog-absent-s4-2025--01-object.json': {
      answer: [],
      logged: [],
    },
    'refusal-application-job-catalog-absent-s4-2025--02-source.json': {
      answer: [],
      logged: [],
    },
    'refusal-application-job-template-absent-abap-cloud--01-object.json': {
      answer: [],
      logged: [],
    },
    'refusal-application-job-template-absent-abap-cloud--02-source.json': {
      answer: [],
      logged: [],
    },
    'refusal-application-job-template-absent-s4-2025--01-object.json': {
      answer: [],
      logged: [],
    },
    'refusal-application-job-template-absent-s4-2025--02-source.json': {
      answer: [],
      logged: [],
    },
    'refusal-application-log-absent-abap-cloud--01-object.json': {
      answer: [],
      logged: [],
    },
    'refusal-application-log-absent-abap-cloud--02-source.json': {
      answer: [],
      logged: [],
    },
    'refusal-application-log-absent-s4-2025--01-object.json': {
      answer: [],
      logged: [],
    },
    'refusal-application-log-absent-s4-2025--02-source.json': {
      answer: [],
      logged: [],
    },
    'refusal-application-log-name-21-abap-cloud--01-object.json': {
      answer: [],
      logged: [],
    },
    'refusal-application-log-name-21-abap-cloud--02-source.json': {
      answer: [],
      logged: [],
    },
    'refusal-check-nonexistent-object--01-checkrun.json': {
      answer: [],
      logged: [],
    },
    'refusal-delete-refused--01-deletion-delete.json': {
      answer: [],
      logged: [],
    },
    'refusal-deletion-check-refuses--01-deletion-check.json': {
      answer: [],
      logged: [],
    },
    'refusal-keyword-documentation-version-1-abap-cloud--01-topic.json': {
      answer: [],
      logged: [],
    },
    'refusal-keyword-documentation-version-1-s4-2025--01-topic.json': {
      answer: [],
      logged: [],
    },
    'refusal-lock-held-by-other--01-lock.json': {
      answer: [],
      logged: [],
    },
    'refusal-object-not-found--01-read-source.json': {
      answer: [],
      logged: [],
    },
    'refusal-package-not-found-contents-empty--01-nodestructure.json': {
      answer: [],
      logged: [],
    },
    'refusal-package-not-found-hierarchy-direct--01-nodestructure.json': {
      answer: [],
      logged: [],
    },
    'refusal-package-not-found-objectslist-empty--01-nodestructure.json': {
      answer: [],
      logged: [],
    },
    'refusal-package-not-found-tree--01-packages-zmcpbldnopkg9x.json': {
      answer: [],
      logged: [],
    },
    'refusal-syntax-check--01-checkrun.json': {
      answer: [],
      logged: [],
    },
    'refusal-table-settings-no-description-s4-2025--01-update.json': {
      answer: [],
      logged: [],
    },
    'refusal-text-heading-key-unknown-s4-2025--01-update.json': {
      answer: [],
      logged: [],
    },
    'refusal-text-selection-key-too-long-s4-2025--01-update.json': {
      answer: [],
      logged: [],
    },
    'refusal-text-selection-too-long-s4-2025--01-update.json': {
      answer: [],
      logged: [],
    },
    'refusal-text-symbol-key-four-chars-s4-2025--01-update.json': {
      answer: [],
      logged: [],
    },
    'refusal-unittest-run-failing--01-abapunit-runs.json': {
      answer: [],
      logged: [],
    },
    'refusal-unittest-run-failing--02-runs-fa53c505dd7b1fd1abb859f1193d5d44.json':
      {
        answer: [],
        logged: [],
      },
    'refusal-unittest-run-failing--03-results-fa53c505dd7b1fd1abb859f1193d5d44.json':
      {
        answer: [],
        logged: [],
      },
    'refusal-validation-name-taken-class--01-validation-objectname.json': {
      answer: [],
      logged: [],
    },
    'refusal-validation-name-taken-ddl--01-ddl-validation.json': {
      answer: [],
      logged: [],
    },
    'refusal-validation-name-taken-domain--01-domains-validation.json': {
      answer: [],
      logged: [],
    },
    'refusal-validation-name-taken-functiongroup--01-functions-validation.json':
      {
        answer: [],
        logged: [],
      },
    'refusal-validation-name-taken-table--01-tables-validation.json': {
      answer: [],
      logged: [],
    },
    'refusal-write-not-locked--01-update-source.json': {
      answer: [],
      logged: [],
    },
    'an Error with a response': {
      answer: ['application/xml', 'text/plain'],
      logged: [],
    },
    'an inherited response': {
      answer: ['application/xml', 'text/plain'],
      logged: [],
    },
    'a getter response': {
      answer: [],
      logged: [],
    },
    'a status of its own': {
      answer: [],
      logged: [],
    },
    'a string': {
      answer: [],
      logged: [],
    },
    'a number': {
      answer: [],
      logged: [],
    },
    true: {
      answer: [],
      logged: [],
    },
    undefined: {
      answer: [],
      logged: [],
    },
    null: {
      answer: [],
      logged: [],
    },
  },
  'a thrown value is read as before discovery endpoints 1': {
    'refusal-activation-fails--01-activation.json': {
      thrown: 'the input',
      logged: [],
    },
    'refusal-application-job-catalog-absent-abap-cloud--01-object.json': {
      answer: [],
      logged: [],
    },
    'refusal-application-job-catalog-absent-abap-cloud--02-source.json': {
      answer: [],
      logged: [],
    },
    'refusal-application-job-catalog-absent-s4-2025--01-object.json': {
      answer: [],
      logged: [],
    },
    'refusal-application-job-catalog-absent-s4-2025--02-source.json': {
      answer: [],
      logged: [],
    },
    'refusal-application-job-template-absent-abap-cloud--01-object.json': {
      answer: [],
      logged: [],
    },
    'refusal-application-job-template-absent-abap-cloud--02-source.json': {
      answer: [],
      logged: [],
    },
    'refusal-application-job-template-absent-s4-2025--01-object.json': {
      answer: [],
      logged: [],
    },
    'refusal-application-job-template-absent-s4-2025--02-source.json': {
      answer: [],
      logged: [],
    },
    'refusal-application-log-absent-abap-cloud--01-object.json': {
      answer: [],
      logged: [],
    },
    'refusal-application-log-absent-abap-cloud--02-source.json': {
      answer: [],
      logged: [],
    },
    'refusal-application-log-absent-s4-2025--01-object.json': {
      answer: [],
      logged: [],
    },
    'refusal-application-log-absent-s4-2025--02-source.json': {
      answer: [],
      logged: [],
    },
    'refusal-application-log-name-21-abap-cloud--01-object.json': {
      thrown: 'the input',
      logged: [],
    },
    'refusal-application-log-name-21-abap-cloud--02-source.json': {
      thrown: 'the input',
      logged: [],
    },
    'refusal-check-nonexistent-object--01-checkrun.json': {
      thrown: 'the input',
      logged: [],
    },
    'refusal-delete-refused--01-deletion-delete.json': {
      thrown: 'the input',
      logged: [],
    },
    'refusal-deletion-check-refuses--01-deletion-check.json': {
      thrown: 'the input',
      logged: [],
    },
    'refusal-keyword-documentation-version-1-abap-cloud--01-topic.json': {
      thrown: 'the input',
      logged: [],
    },
    'refusal-keyword-documentation-version-1-s4-2025--01-topic.json': {
      thrown: 'the input',
      logged: [],
    },
    'refusal-lock-held-by-other--01-lock.json': {
      thrown: 'the input',
      logged: [],
    },
    'refusal-object-not-found--01-read-source.json': {
      answer: [],
      logged: [],
    },
    'refusal-package-not-found-contents-empty--01-nodestructure.json': {
      thrown: 'the input',
      logged: [],
    },
    'refusal-package-not-found-hierarchy-direct--01-nodestructure.json': {
      thrown: 'the input',
      logged: [],
    },
    'refusal-package-not-found-objectslist-empty--01-nodestructure.json': {
      thrown: 'the input',
      logged: [],
    },
    'refusal-package-not-found-tree--01-packages-zmcpbldnopkg9x.json': {
      answer: [],
      logged: [],
    },
    'refusal-syntax-check--01-checkrun.json': {
      thrown: 'the input',
      logged: [],
    },
    'refusal-table-settings-no-description-s4-2025--01-update.json': {
      thrown: 'the input',
      logged: [],
    },
    'refusal-text-heading-key-unknown-s4-2025--01-update.json': {
      thrown: 'the input',
      logged: [],
    },
    'refusal-text-selection-key-too-long-s4-2025--01-update.json': {
      thrown: 'the input',
      logged: [],
    },
    'refusal-text-selection-too-long-s4-2025--01-update.json': {
      thrown: 'the input',
      logged: [],
    },
    'refusal-text-symbol-key-four-chars-s4-2025--01-update.json': {
      thrown: 'the input',
      logged: [],
    },
    'refusal-unittest-run-failing--01-abapunit-runs.json': {
      thrown: 'the input',
      logged: [],
    },
    'refusal-unittest-run-failing--02-runs-fa53c505dd7b1fd1abb859f1193d5d44.json':
      {
        thrown: 'the input',
        logged: [],
      },
    'refusal-unittest-run-failing--03-results-fa53c505dd7b1fd1abb859f1193d5d44.json':
      {
        thrown: 'the input',
        logged: [],
      },
    'refusal-validation-name-taken-class--01-validation-objectname.json': {
      thrown: 'the input',
      logged: [],
    },
    'refusal-validation-name-taken-ddl--01-ddl-validation.json': {
      thrown: 'the input',
      logged: [],
    },
    'refusal-validation-name-taken-domain--01-domains-validation.json': {
      thrown: 'the input',
      logged: [],
    },
    'refusal-validation-name-taken-functiongroup--01-functions-validation.json':
      {
        thrown: 'the input',
        logged: [],
      },
    'refusal-validation-name-taken-table--01-tables-validation.json': {
      thrown: 'the input',
      logged: [],
    },
    'refusal-write-not-locked--01-update-source.json': {
      thrown: 'the input',
      logged: [],
    },
    'an Error with a response': {
      thrown: 'the input',
      logged: [],
    },
    'an inherited response': {
      thrown: 'the input',
      logged: [],
    },
    'a getter response': {
      thrown: 'the input',
      logged: [],
    },
    'a status of its own': {
      thrown: 'the input',
      logged: [],
    },
    'a string': {
      thrown: 'the input',
      logged: [],
    },
    'a number': {
      thrown: 'the input',
      logged: [],
    },
    true: {
      thrown: 'the input',
      logged: [],
    },
    undefined: {
      thrown: 'the input',
      logged: [],
    },
    null: {
      thrown: 'the input',
      logged: [],
    },
  },
  'a thrown value is read as before modern ADT system 1': {
    'refusal-activation-fails--01-activation.json': {
      thrown: 'the input',
      logged: [],
    },
    'refusal-application-job-catalog-absent-abap-cloud--01-object.json': {
      answer: false,
      logged: [],
    },
    'refusal-application-job-catalog-absent-abap-cloud--02-source.json': {
      answer: false,
      logged: [],
    },
    'refusal-application-job-catalog-absent-s4-2025--01-object.json': {
      answer: false,
      logged: [],
    },
    'refusal-application-job-catalog-absent-s4-2025--02-source.json': {
      answer: false,
      logged: [],
    },
    'refusal-application-job-template-absent-abap-cloud--01-object.json': {
      answer: false,
      logged: [],
    },
    'refusal-application-job-template-absent-abap-cloud--02-source.json': {
      answer: false,
      logged: [],
    },
    'refusal-application-job-template-absent-s4-2025--01-object.json': {
      answer: false,
      logged: [],
    },
    'refusal-application-job-template-absent-s4-2025--02-source.json': {
      answer: false,
      logged: [],
    },
    'refusal-application-log-absent-abap-cloud--01-object.json': {
      answer: false,
      logged: [],
    },
    'refusal-application-log-absent-abap-cloud--02-source.json': {
      answer: false,
      logged: [],
    },
    'refusal-application-log-absent-s4-2025--01-object.json': {
      answer: false,
      logged: [],
    },
    'refusal-application-log-absent-s4-2025--02-source.json': {
      answer: false,
      logged: [],
    },
    'refusal-application-log-name-21-abap-cloud--01-object.json': {
      thrown: 'the input',
      logged: [],
    },
    'refusal-application-log-name-21-abap-cloud--02-source.json': {
      thrown: 'the input',
      logged: [],
    },
    'refusal-check-nonexistent-object--01-checkrun.json': {
      thrown: 'the input',
      logged: [],
    },
    'refusal-delete-refused--01-deletion-delete.json': {
      thrown: 'the input',
      logged: [],
    },
    'refusal-deletion-check-refuses--01-deletion-check.json': {
      thrown: 'the input',
      logged: [],
    },
    'refusal-keyword-documentation-version-1-abap-cloud--01-topic.json': {
      thrown: 'the input',
      logged: [],
    },
    'refusal-keyword-documentation-version-1-s4-2025--01-topic.json': {
      thrown: 'the input',
      logged: [],
    },
    'refusal-lock-held-by-other--01-lock.json': {
      thrown: 'the input',
      logged: [],
    },
    'refusal-object-not-found--01-read-source.json': {
      answer: false,
      logged: [],
    },
    'refusal-package-not-found-contents-empty--01-nodestructure.json': {
      thrown: 'the input',
      logged: [],
    },
    'refusal-package-not-found-hierarchy-direct--01-nodestructure.json': {
      thrown: 'the input',
      logged: [],
    },
    'refusal-package-not-found-objectslist-empty--01-nodestructure.json': {
      thrown: 'the input',
      logged: [],
    },
    'refusal-package-not-found-tree--01-packages-zmcpbldnopkg9x.json': {
      answer: false,
      logged: [],
    },
    'refusal-syntax-check--01-checkrun.json': {
      thrown: 'the input',
      logged: [],
    },
    'refusal-table-settings-no-description-s4-2025--01-update.json': {
      thrown: 'the input',
      logged: [],
    },
    'refusal-text-heading-key-unknown-s4-2025--01-update.json': {
      thrown: 'the input',
      logged: [],
    },
    'refusal-text-selection-key-too-long-s4-2025--01-update.json': {
      thrown: 'the input',
      logged: [],
    },
    'refusal-text-selection-too-long-s4-2025--01-update.json': {
      thrown: 'the input',
      logged: [],
    },
    'refusal-text-symbol-key-four-chars-s4-2025--01-update.json': {
      thrown: 'the input',
      logged: [],
    },
    'refusal-unittest-run-failing--01-abapunit-runs.json': {
      thrown: 'the input',
      logged: [],
    },
    'refusal-unittest-run-failing--02-runs-fa53c505dd7b1fd1abb859f1193d5d44.json':
      {
        thrown: 'the input',
        logged: [],
      },
    'refusal-unittest-run-failing--03-results-fa53c505dd7b1fd1abb859f1193d5d44.json':
      {
        thrown: 'the input',
        logged: [],
      },
    'refusal-validation-name-taken-class--01-validation-objectname.json': {
      thrown: 'the input',
      logged: [],
    },
    'refusal-validation-name-taken-ddl--01-ddl-validation.json': {
      thrown: 'the input',
      logged: [],
    },
    'refusal-validation-name-taken-domain--01-domains-validation.json': {
      thrown: 'the input',
      logged: [],
    },
    'refusal-validation-name-taken-functiongroup--01-functions-validation.json':
      {
        thrown: 'the input',
        logged: [],
      },
    'refusal-validation-name-taken-table--01-tables-validation.json': {
      thrown: 'the input',
      logged: [],
    },
    'refusal-write-not-locked--01-update-source.json': {
      thrown: 'the input',
      logged: [],
    },
    'an Error with a response': {
      thrown: 'the input',
      logged: [],
    },
    'an inherited response': {
      thrown: 'the input',
      logged: [],
    },
    'a getter response': {
      thrown: 'the input',
      logged: [],
    },
    'a status of its own': {
      thrown: 'the input',
      logged: [],
    },
    'a string': {
      thrown: 'the input',
      logged: [],
    },
    'a number': {
      thrown: 'the input',
      logged: [],
    },
    true: {
      thrown: 'the input',
      logged: [],
    },
    undefined: {
      thrown: 'the input',
      logged: [],
    },
    null: {
      thrown: 'the input',
      logged: [],
    },
  },
  'a thrown value is read as before safe error message 1': {
    'refusal-activation-fails--01-activation.json': {
      answer:
        'HTTP 200 Refused: <?xml version="1.0" encoding="utf-8"?>\n<chkl:messages xmlns:chkl="http://www.sap.com/abapxml/checklist">\n  <chkl:properties checkExecuted="true" activationExecuted="false" generationExecuted="false"/>\n  <msg objDescr="Class ZMCP_BLD_ANSCH01, Method SAY_HELLO" type="E" line="1" href="/sap/bc/adt/oo/classes/zmcp_bld_ansch01/source/main#start=15,24;end=15,50" code="MESSAGE(GTH)" forceSupported="true">\n    <shortText>\n      <txt>Type "STRONG_BUT_NOT_A_REAL_TYPE" is unknown.</txt>\n    </shortText>\n  ',
      logged: [],
    },
    'refusal-application-job-catalog-absent-abap-cloud--01-object.json': {
      answer:
        'HTTP 404 Refused: <?xml version="1.0" encoding="utf-8"?><exc:exception xmlns:exc="http://www.sap.com/abapxml/types/communicationframework"><namespace id="com.sap.adt"/><type id="ExceptionResourceNotFound"/><message lang="EN">Error while importing object ZZNOOBJ from the database</message><localizedMessage lang="EN">Error while importing object ZZNOOBJ from the database</localizedMessage><properties><entry key="T100KEY-ID">SWB_TOOL</entry><entry key="T100KEY-NO">025</entry><entry key="T100KEY-V1">ZZNOOBJ</entry></',
      logged: [],
    },
    'refusal-application-job-catalog-absent-abap-cloud--02-source.json': {
      answer:
        'HTTP 404 Refused: <?xml version="1.0" encoding="utf-8"?><exc:exception xmlns:exc="http://www.sap.com/abapxml/types/communicationframework"><namespace id="com.sap.adt"/><type id="ExceptionResourceNotFound"/><message lang="EN">Inactive version for SAJC ZZNOOBJ does not exist</message><localizedMessage lang="EN">Inactive version for SAJC ZZNOOBJ does not exist</localizedMessage><properties><entry key="T100KEY-ID">SWB_TOOL</entry><entry key="T100KEY-NO">024</entry><entry key="T100KEY-V1">SAJC</entry><entry key="T100K',
      logged: [],
    },
    'refusal-application-job-catalog-absent-s4-2025--01-object.json': {
      answer:
        'HTTP 404 Refused: <?xml version="1.0" encoding="utf-8"?><exc:exception xmlns:exc="http://www.sap.com/abapxml/types/communicationframework"><namespace id="com.sap.adt"/><type id="ExceptionResourceNotFound"/><message lang="EN">Error while importing object ZZNOOBJ from the database</message><localizedMessage lang="EN">Error while importing object ZZNOOBJ from the database</localizedMessage><properties><entry key="T100KEY-ID">SWB_TOOL</entry><entry key="T100KEY-NO">025</entry><entry key="T100KEY-V1">ZZNOOBJ</entry></',
      logged: [],
    },
    'refusal-application-job-catalog-absent-s4-2025--02-source.json': {
      answer:
        'HTTP 404 Refused: <?xml version="1.0" encoding="utf-8"?><exc:exception xmlns:exc="http://www.sap.com/abapxml/types/communicationframework"><namespace id="com.sap.adt"/><type id="ExceptionResourceNotFound"/><message lang="EN">Inactive version for SAJC ZZNOOBJ does not exist</message><localizedMessage lang="EN">Inactive version for SAJC ZZNOOBJ does not exist</localizedMessage><properties><entry key="T100KEY-ID">SWB_TOOL</entry><entry key="T100KEY-NO">024</entry><entry key="T100KEY-V1">SAJC</entry><entry key="T100K',
      logged: [],
    },
    'refusal-application-job-template-absent-abap-cloud--01-object.json': {
      answer:
        'HTTP 404 Refused: <?xml version="1.0" encoding="utf-8"?><exc:exception xmlns:exc="http://www.sap.com/abapxml/types/communicationframework"><namespace id="com.sap.adt"/><type id="ExceptionResourceNotFound"/><message lang="EN">Error while importing object ZZNOOBJ from the database</message><localizedMessage lang="EN">Error while importing object ZZNOOBJ from the database</localizedMessage><properties><entry key="T100KEY-ID">SWB_TOOL</entry><entry key="T100KEY-NO">025</entry><entry key="T100KEY-V1">ZZNOOBJ</entry></',
      logged: [],
    },
    'refusal-application-job-template-absent-abap-cloud--02-source.json': {
      answer:
        'HTTP 404 Refused: <?xml version="1.0" encoding="utf-8"?><exc:exception xmlns:exc="http://www.sap.com/abapxml/types/communicationframework"><namespace id="com.sap.adt"/><type id="ExceptionResourceNotFound"/><message lang="EN">Inactive version for SAJT ZZNOOBJ does not exist</message><localizedMessage lang="EN">Inactive version for SAJT ZZNOOBJ does not exist</localizedMessage><properties><entry key="T100KEY-ID">SWB_TOOL</entry><entry key="T100KEY-NO">024</entry><entry key="T100KEY-V1">SAJT</entry><entry key="T100K',
      logged: [],
    },
    'refusal-application-job-template-absent-s4-2025--01-object.json': {
      answer:
        'HTTP 404 Refused: <?xml version="1.0" encoding="utf-8"?><exc:exception xmlns:exc="http://www.sap.com/abapxml/types/communicationframework"><namespace id="com.sap.adt"/><type id="ExceptionResourceNotFound"/><message lang="EN">Error while importing object ZZNOOBJ from the database</message><localizedMessage lang="EN">Error while importing object ZZNOOBJ from the database</localizedMessage><properties><entry key="T100KEY-ID">SWB_TOOL</entry><entry key="T100KEY-NO">025</entry><entry key="T100KEY-V1">ZZNOOBJ</entry></',
      logged: [],
    },
    'refusal-application-job-template-absent-s4-2025--02-source.json': {
      answer:
        'HTTP 404 Refused: <?xml version="1.0" encoding="utf-8"?><exc:exception xmlns:exc="http://www.sap.com/abapxml/types/communicationframework"><namespace id="com.sap.adt"/><type id="ExceptionResourceNotFound"/><message lang="EN">Inactive version for SAJT ZZNOOBJ does not exist</message><localizedMessage lang="EN">Inactive version for SAJT ZZNOOBJ does not exist</localizedMessage><properties><entry key="T100KEY-ID">SWB_TOOL</entry><entry key="T100KEY-NO">024</entry><entry key="T100KEY-V1">SAJT</entry><entry key="T100K',
      logged: [],
    },
    'refusal-application-log-absent-abap-cloud--01-object.json': {
      answer:
        'HTTP 404 Refused: <?xml version="1.0" encoding="utf-8"?><exc:exception xmlns:exc="http://www.sap.com/abapxml/types/communicationframework"><namespace id="com.sap.adt"/><type id="ExceptionResourceNotFound"/><message lang="EN">Object directory entry was not found</message><localizedMessage lang="EN">Object directory entry was not found</localizedMessage><properties><entry key="T100KEY-ID">SEU_MANAGER</entry><entry key="T100KEY-NO">092</entry></properties></exc:exception>',
      logged: [],
    },
    'refusal-application-log-absent-abap-cloud--02-source.json': {
      answer:
        'HTTP 404 Refused: <?xml version="1.0" encoding="utf-8"?><exc:exception xmlns:exc="http://www.sap.com/abapxml/types/communicationframework"><namespace id="com.sap.adt"/><type id="ExceptionResourceNotFound"/><message lang="EN">Inactive version for APLO ZZNOOBJ does not exist</message><localizedMessage lang="EN">Inactive version for APLO ZZNOOBJ does not exist</localizedMessage><properties><entry key="T100KEY-ID">SWB_TOOL</entry><entry key="T100KEY-NO">024</entry><entry key="T100KEY-V1">APLO</entry><entry key="T100K',
      logged: [],
    },
    'refusal-application-log-absent-s4-2025--01-object.json': {
      answer:
        'HTTP 404 Refused: <?xml version="1.0" encoding="utf-8"?><exc:exception xmlns:exc="http://www.sap.com/abapxml/types/communicationframework"><namespace id="com.sap.adt"/><type id="ExceptionResourceNotFound"/><message lang="EN">Object directory entry was not found</message><localizedMessage lang="EN">Object directory entry was not found</localizedMessage><properties><entry key="T100KEY-ID">SEU_MANAGER</entry><entry key="T100KEY-NO">092</entry></properties></exc:exception>',
      logged: [],
    },
    'refusal-application-log-absent-s4-2025--02-source.json': {
      answer:
        'HTTP 404 Refused: <?xml version="1.0" encoding="utf-8"?><exc:exception xmlns:exc="http://www.sap.com/abapxml/types/communicationframework"><namespace id="com.sap.adt"/><type id="ExceptionResourceNotFound"/><message lang="EN">Inactive version for APLO ZZNOOBJ does not exist</message><localizedMessage lang="EN">Inactive version for APLO ZZNOOBJ does not exist</localizedMessage><properties><entry key="T100KEY-ID">SWB_TOOL</entry><entry key="T100KEY-NO">024</entry><entry key="T100KEY-V1">APLO</entry><entry key="T100K',
      logged: [],
    },
    'refusal-application-log-name-21-abap-cloud--01-object.json': {
      answer:
        'HTTP 500 Refused: <!DOCTYPE html>\n<html><head>\n<meta http-equiv="content-type" content="text/html; charset=windows-1252" />\n<title>Application Server Error</title>\n<style>\nbody { background: #ffffff; text-align: center; width:100%; height:100%; overflow:hidden; }\n.content { display: table; position:absolute; width:100%; height:80%; }\n.valigned { display: table-cell; vertical-align: middle; }\n.lowerCenter { display: table-cell; vertical-align: bottom; }\n.footer { position: absolute; bottom: 0; left: 0; width: 100%',
      logged: [],
    },
    'refusal-application-log-name-21-abap-cloud--02-source.json': {
      answer:
        'HTTP 500 Refused: <!DOCTYPE html>\n<html><head>\n<meta http-equiv="content-type" content="text/html; charset=windows-1252" />\n<title>Application Server Error</title>\n<style>\nbody { background: #ffffff; text-align: center; width:100%; height:100%; overflow:hidden; }\n.content { display: table; position:absolute; width:100%; height:80%; }\n.valigned { display: table-cell; vertical-align: middle; }\n.lowerCenter { display: table-cell; vertical-align: bottom; }\n.footer { position: absolute; bottom: 0; left: 0; width: 100%',
      logged: [],
    },
    'refusal-check-nonexistent-object--01-checkrun.json': {
      answer:
        'HTTP 200 Refused: <?xml version="1.0" encoding="utf-8"?>\n<chkrun:checkRunReports xmlns:chkrun="http://www.sap.com/adt/checkrun">\n  <chkrun:checkReport chkrun:reporter="abapCheckRun" chkrun:triggeringUri="/sap/bc/adt/oo/classes/zmcp_bld_nope_cls99" chkrun:status="notProcessed" chkrun:statusText="Resource CLASS ZMCP_BLD_NOPE_CLS99 does not exist."/>\n</chkrun:checkRunReports>\n',
      logged: [],
    },
    'refusal-delete-refused--01-deletion-delete.json': {
      answer:
        'HTTP 200 Refused: <?xml version="1.0" encoding="utf-8"?>\n<del:deletionResult xmlns:del="http://www.sap.com/adt/deletion">\n  <del:object del:isDeleted="false" adtcore:uri="/sap/bc/adt/oo/classes/ZMCP_BLD_ANSCH01" adtcore:type="CLAS/OC" adtcore:name="ZMCP_BLD_ANSCH01" xmlns:adtcore="http://www.sap.com/adt/core">\n    <del:message del:priority="0" del:type="E">\n      <del:text>You are already editing ZMCP_BLD_ANSCH01</del:text>\n    </del:message>\n  </del:object>\n</del:deletionResult>\n',
      logged: [],
    },
    'refusal-deletion-check-refuses--01-deletion-check.json': {
      answer:
        'HTTP 200 Refused: <?xml version="1.0" encoding="utf-8"?>\n<del:checkResponse xmlns:del="http://www.sap.com/adt/deletion">\n  <del:object del:externalStrongReferences="0" del:externalWeakReferences="0" del:isDeletable="false" adtcore:uri="/sap/bc/adt/oo/classes/ZMCP_BLD_ANSCH01" adtcore:type="CLAS/OC" adtcore:name="ZMCP_BLD_ANSCH01" xmlns:adtcore="http://www.sap.com/adt/core">\n    <del:lockUser>SAPUSER01</del:lockUser>\n    <del:lockingTransport>\n      <del:recording>false</del:recording>\n      <del:result/>\n      <d',
      logged: [],
    },
    'refusal-keyword-documentation-version-1-abap-cloud--01-topic.json': {
      answer:
        'HTTP 500 Refused: <!DOCTYPE html>\n<html><head>\n<meta http-equiv="content-type" content="text/html; charset=windows-1252" />\n<title>Application Server Error</title>\n<style>\nbody { background: #ffffff; text-align: center; width:100%; height:100%; overflow:hidden; }\n.content { display: table; position:absolute; width:100%; height:80%; }\n.valigned { display: table-cell; vertical-align: middle; }\n.lowerCenter { display: table-cell; vertical-align: bottom; }\n.footer { position: absolute; bottom: 0; left: 0; width: 100%',
      logged: [],
    },
    'refusal-keyword-documentation-version-1-s4-2025--01-topic.json': {
      answer:
        'HTTP 500 Refused: <!DOCTYPE html>\n<html><head>\n<meta http-equiv="content-type" content="text/html; charset=windows-1252" />\n<title>Application Server Error</title>\n<style>\nbody { background: #ffffff; text-align: center; width:100%; height:100%; overflow:hidden; }\n.content { display: table; position:absolute; width:100%; height:80%; }\n.valigned { display: table-cell; vertical-align: middle; }\n.lowerCenter { display: table-cell; vertical-align: bottom; }\n.footer { position: absolute; bottom: 0; left: 0; width: 100%',
      logged: [],
    },
    'refusal-lock-held-by-other--01-lock.json': {
      answer:
        'HTTP 403 Refused: <?xml version="1.0" encoding="utf-8"?>\n<exc:exception xmlns:exc="http://www.sap.com/abapxml/types/communicationframework">\n  <namespace id="com.sap.adt"/>\n  <type id="ExceptionResourceNoAccess"/>\n  <message lang="EN">User SAPUSER01 is currently editing ZMCP_BLD_ANSCH01</message>\n  <localizedMessage lang="EN">User SAPUSER01 is currently editing ZMCP_BLD_ANSCH01</localizedMessage>\n  <properties>\n    <entry key="LONGTEXT">&lt;HTML&gt;&lt;HEAD&gt;&lt;TITLE&gt;Conversion of SAPscript Text EU510 to HT',
      logged: [],
    },
    'refusal-object-not-found--01-read-source.json': {
      answer:
        'HTTP 404 Refused: <?xml version="1.0" encoding="utf-8"?>\n<exc:exception xmlns:exc="http://www.sap.com/abapxml/types/communicationframework">\n  <namespace id="com.sap.adt"/>\n  <type id="ExceptionResourceNotFound"/>\n  <message lang="EN">Resource CLASS ZMCP_BLD_NOPE_CLS99 does not exist.</message>\n  <localizedMessage lang="EN">Resource CLASS ZMCP_BLD_NOPE_CLS99 does not exist.</localizedMessage>\n  <properties>\n    <entry key="T100KEY-ID">SADT_RESOURCE</entry>\n    <entry key="T100KEY-NO">002</entry>\n    <entry key="T',
      logged: [],
    },
    'refusal-package-not-found-contents-empty--01-nodestructure.json': {
      answer: 'HTTP 200 Refused: Request failed',
      logged: [],
    },
    'refusal-package-not-found-hierarchy-direct--01-nodestructure.json': {
      answer: 'HTTP 200 Refused: Request failed',
      logged: [],
    },
    'refusal-package-not-found-objectslist-empty--01-nodestructure.json': {
      answer: 'HTTP 200 Refused: Request failed',
      logged: [],
    },
    'refusal-package-not-found-tree--01-packages-zmcpbldnopkg9x.json': {
      answer:
        'HTTP 404 Refused: <?xml version="1.0" encoding="utf-8"?>\n<exc:exception xmlns:exc="http://www.sap.com/abapxml/types/communicationframework">\n  <namespace id="com.sap.adt"/>\n  <type id="ExceptionResourceNotFound"/>\n  <message lang="EN">Error while importing object ZMCP_BLD_NOPKG9X from the database</message>\n  <localizedMessage lang="EN">Error while importing object ZMCP_BLD_NOPKG9X from the database</localizedMessage>\n  <properties>\n    <entry key="T100KEY-ID">SWB_TOOL</entry>\n    <entry key="T100KEY-NO">025</ent',
      logged: [],
    },
    'refusal-syntax-check--01-checkrun.json': {
      answer:
        'HTTP 200 Refused: <?xml version="1.0" encoding="utf-8"?>\n<chkrun:checkRunReports xmlns:chkrun="http://www.sap.com/adt/checkrun">\n  <chkrun:checkReport chkrun:reporter="abapCheckRun" chkrun:triggeringUri="/sap/bc/adt/oo/classes/zmcp_bld_ansch01" chkrun:status="processed" chkrun:statusText="Object ZMCP_BLD_ANSCH01 has been checked">\n    <chkrun:checkMessageList>\n      <chkrun:checkMessage chkrun:uri="/sap/bc/adt/oo/classes/zmcp_bld_ansch01/source/main#start=15,24;end=15,50" chkrun:type="E" chkrun:shortText="Type &q',
      logged: [],
    },
    'refusal-table-settings-no-description-s4-2025--01-update.json': {
      answer:
        'HTTP 400 Refused: <?xml version="1.0" encoding="utf-8"?><exc:exception xmlns:exc="http://www.sap.com/abapxml/types/communicationframework"><namespace id="com.sap.adt"/><type id="ExceptionInvalidData"/><message lang="EN">The description is missing for ZMCP_TS_8C74</message><localizedMessage lang="EN">The description is missing for ZMCP_TS_8C74</localizedMessage><properties><entry key="T100KEY-ID">SWB_TOOL</entry><entry key="T100KEY-NO">019</entry><entry key="T100KEY-V1">ZMCP_TS_8C74</entry><entry key="LONGTEXT">&l',
      logged: [],
    },
    'refusal-text-heading-key-unknown-s4-2025--01-update.json': {
      answer:
        'HTTP 406 Refused: <?xml version="1.0" encoding="utf-8"?><exc:exception xmlns:exc="http://www.sap.com/abapxml/types/communicationframework"><namespace id="com.sap.adt"/><type id="ExceptionResourceNotAcceptable"/><message lang="EN">Invalid key COLUMNHEADER_5 defined</message><localizedMessage lang="EN">Invalid key COLUMNHEADER_5 defined</localizedMessage><properties><entry key="T100KEY-ID">SEDX_ADT</entry><entry key="T100KEY-NO">101</entry><entry key="T100KEY-V1">COLUMNHEADER_5</entry></properties></exc:exception>',
      logged: [],
    },
    'refusal-text-selection-key-too-long-s4-2025--01-update.json': {
      answer:
        'HTTP 406 Refused: <?xml version="1.0" encoding="utf-8"?><exc:exception xmlns:exc="http://www.sap.com/abapxml/types/communicationframework"><namespace id="com.sap.adt"/><type id="ExceptionResourceNotAcceptable"/><message lang="EN">Key P_ABCDEFGH exceeds 8 characters</message><localizedMessage lang="EN">Key P_ABCDEFGH exceeds 8 characters</localizedMessage><properties><entry key="T100KEY-ID">SEDX_ADT</entry><entry key="T100KEY-NO">102</entry><entry key="T100KEY-V1">P_ABCDEFGH</entry><entry key="T100KEY-V2">8</entry',
      logged: [],
    },
    'refusal-text-selection-too-long-s4-2025--01-update.json': {
      answer:
        'HTTP 406 Refused: <?xml version="1.0" encoding="utf-8"?><exc:exception xmlns:exc="http://www.sap.com/abapxml/types/communicationframework"><namespace id="com.sap.adt"/><type id="ExceptionResourceNotAcceptable"/><message lang="EN">Length of text symbol P_FLAG exceeds 30 characters</message><localizedMessage lang="EN">Length of text symbol P_FLAG exceeds 30 characters</localizedMessage><properties><entry key="T100KEY-ID">SEDX_ADT</entry><entry key="T100KEY-NO">110</entry><entry key="T100KEY-V1">P_FLAG</entry><entry',
      logged: [],
    },
    'refusal-text-symbol-key-four-chars-s4-2025--01-update.json': {
      answer:
        'HTTP 406 Refused: <?xml version="1.0" encoding="utf-8"?><exc:exception xmlns:exc="http://www.sap.com/abapxml/types/communicationframework"><namespace id="com.sap.adt"/><type id="ExceptionResourceNotAcceptable"/><message lang="EN">Cannot parse the source code, due to invalid syntax</message><localizedMessage lang="EN">Cannot parse the source code, due to invalid syntax</localizedMessage><properties><entry key="T100KEY-ID">SEDX_ADT</entry><entry key="T100KEY-NO">106</entry></properties></exc:exception>',
      logged: [],
    },
    'refusal-unittest-run-failing--01-abapunit-runs.json': {
      answer: 'HTTP 201 Refused: Request failed',
      logged: [],
    },
    'refusal-unittest-run-failing--02-runs-fa53c505dd7b1fd1abb859f1193d5d44.json':
      {
        answer:
          'HTTP 200 Refused: <?xml version="1.0" encoding="utf-8"?>\n<aunit:run title="LTC_PROBE" context="MCP ABAP ADT Client" xmlns:aunit="http://www.sap.com/adt/api/aunit">\n  <aunit:progress status="FINISHED" percentage="100"/>\n  <aunit:executedBy user="SAPUSER01"/>\n  <aunit:time started="2026-09-11T09:26:05Z" ended="2026-09-11T09:26:06Z"/>\n  <atom:link href="/sap/bc/adt/abapunit/results/FA53C505DD7B1FD1ABB859F1193D5D44" rel="http://www.sap.com/adt/relations/api/abapunit/run-result" type="application/vnd.sap.adt.api.junit',
        logged: [],
      },
    'refusal-unittest-run-failing--03-results-fa53c505dd7b1fd1abb859f1193d5d44.json':
      {
        answer:
          'HTTP 200 Refused: <?xml version="1.0" encoding="utf-8"?>\n<aunit:runResult xmlns:aunit="http://www.sap.com/adt/aunit">\n  <program adtcore:uri="/sap/bc/adt/oo/classes/zmcp_bld_ut01" adtcore:type="CLAS/OC" adtcore:name="ZMCP_BLD_UT01" uriType="semantic" xmlns:adtcore="http://www.sap.com/adt/core">\n    <testClasses>\n      <testClass adtcore:uri="/sap/bc/adt/oo/classes/zmcp_bld_ut01#testclass=LTC_PROBE" adtcore:type="CLAS/OP" adtcore:name="LTC_PROBE" uriType="semantic" durationCategory="short" riskLevel="harmless">\n  ',
        logged: [],
      },
    'refusal-validation-name-taken-class--01-validation-objectname.json': {
      answer:
        'HTTP 400 Refused: <?xml version="1.0" encoding="utf-8"?>\n<exc:exception xmlns:exc="http://www.sap.com/abapxml/types/communicationframework">\n  <namespace id="com.sap.adt"/>\n  <type id="InvalidClifName"/>\n  <message lang="EN">Class ZBP_MCP_SHR_I_ROOT already exists</message>\n  <localizedMessage lang="EN">Class ZBP_MCP_SHR_I_ROOT already exists</localizedMessage>\n  <properties>\n    <entry key="LONGTEXT"/>\n    <entry key="T100KEY-ID">OO</entry>\n    <entry key="T100KEY-NO">002</entry>\n    <entry key="T100KEY-V1">Clas',
      logged: [],
    },
    'refusal-validation-name-taken-ddl--01-ddl-validation.json': {
      answer:
        'HTTP 200 Refused: <?xml version="1.0" encoding="utf-8"?>\n<asx:abap version="1.0" xmlns:asx="http://www.sap.com/abapxml">\n  <asx:values>\n    <DATA>\n      <SEVERITY>ERROR</SEVERITY>\n      <SHORT_TEXT>Data definition ZMCP_SHR_I_ROOT already exists</SHORT_TEXT>\n      <LONG_TEXT/>\n    </DATA>\n  </asx:values>\n</asx:abap>\n',
      logged: [],
    },
    'refusal-validation-name-taken-domain--01-domains-validation.json': {
      answer:
        'HTTP 400 Refused: <?xml version="1.0" encoding="utf-8"?>\n<exc:exception xmlns:exc="http://www.sap.com/abapxml/types/communicationframework">\n  <namespace id="com.sap.adt"/>\n  <type id="InvalidObjName"/>\n  <message lang="EN">Domain with the name MANDT already exists</message>\n  <localizedMessage lang="EN">Domain with the name MANDT already exists</localizedMessage>\n  <properties>\n    <entry key="LONGTEXT"/>\n    <entry key="T100KEY-ID">SWB_TOOL</entry>\n    <entry key="T100KEY-NO">016</entry>\n    <entry key="T100KEY',
      logged: [],
    },
    'refusal-validation-name-taken-functiongroup--01-functions-validation.json':
      {
        answer:
          'HTTP 200 Refused: <?xml version="1.0" encoding="utf-8"?>\n<asx:abap version="1.0" xmlns:asx="http://www.sap.com/abapxml">\n  <asx:values>\n    <DATA>\n      <SEVERITY>ERROR</SEVERITY>\n      <SHORT_TEXT>Function group ZMCP_SHR_FGRP already exists</SHORT_TEXT>\n      <LONG_TEXT/>\n    </DATA>\n  </asx:values>\n</asx:abap>\n',
        logged: [],
      },
    'refusal-validation-name-taken-table--01-tables-validation.json': {
      answer:
        'HTTP 400 Refused: <?xml version="1.0" encoding="utf-8"?>\n<exc:exception xmlns:exc="http://www.sap.com/abapxml/types/communicationframework">\n  <namespace id="com.sap.adt"/>\n  <type id="InvalidObjName"/>\n  <message lang="EN">Database Table with the name ZMCP_SHR_RTABL already exists</message>\n  <localizedMessage lang="EN">Database Table with the name ZMCP_SHR_RTABL already exists</localizedMessage>\n  <properties>\n    <entry key="LONGTEXT"/>\n    <entry key="T100KEY-ID">SWB_TOOL</entry>\n    <entry key="T100KEY-NO">0',
      logged: [],
    },
    'refusal-write-not-locked--01-update-source.json': {
      answer:
        'HTTP 423 Refused: <?xml version="1.0" encoding="utf-8"?>\n<exc:exception xmlns:exc="http://www.sap.com/abapxml/types/communicationframework">\n  <namespace id="com.sap.adt"/>\n  <type id="ExceptionResourceInvalidLockHandle"/>\n  <message lang="EN">Resource CLASS ZMCP_BLD_ANSCH01 is not locked (invalid lock handle: ZZ_INVALID_LOCK_HANDLE_0001)</message>\n  <localizedMessage lang="EN">Resource CLASS ZMCP_BLD_ANSCH01 is not locked (invalid lock handle: ZZ_INVALID_LOCK_HANDLE_0001)</localizedMessage>\n  <properties>\n    <e',
      logged: [],
    },
    'an Error with a response': {
      answer:
        'HTTP 415 Unsupported Media Type: Supported Media Types: application/xml, text/plain',
      logged: [],
    },
    'an inherited response': {
      answer:
        'HTTP 415 Unsupported Media Type: Supported Media Types: application/xml, text/plain',
      logged: [],
    },
    'a getter response': {
      answer:
        'HTTP 403 Unsupported Media Type: Supported Media Types: application/xml, text/plain',
      logged: [],
    },
    'a status of its own': {
      answer: 'own',
      logged: [],
    },
    'a string': {
      answer: 'refused',
      logged: [],
    },
    'a number': {
      answer: '403',
      logged: [],
    },
    true: {
      answer: 'true',
      logged: [],
    },
    undefined: {
      answer: 'Unknown error',
      logged: [],
    },
    null: {
      answer: 'Unknown error',
      logged: [],
    },
  },
};
