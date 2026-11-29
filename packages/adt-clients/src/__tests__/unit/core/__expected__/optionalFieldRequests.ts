/**
 * The values the snapshots of `optionalFieldRequests.test.ts` held, keyed as Jest keyed
 * them (spec §6.7; helpers/expectedSnapshot.ts). Written once from the
 * received values; Jest checks, in that test, that each one serialises to the
 * stored snapshot byte for byte. Nothing rewrites this file.
 */
export const EXPECTED: Readonly<Record<string, unknown>> = {
  'a member sends the same request with an optional field given or absent getAppendStructure().create 1':
    {
      given: {
        thrown: undefined,
        failed: undefined,
        sent: [
          {
            method: 'POST',
            url: '/sap/bc/adt/ddic/structures',
            params: undefined,
            data: '<?xml version="1.0" encoding="UTF-8"?><blue:blueSource xmlns:blue="http://www.sap.com/wbobj/blue" xmlns:adtcore="http://www.sap.com/adt/core" adtcore:description="d" adtcore:name="ZAPP" adtcore:type="TABL/DS">\n  <adtcore:adtTemplate>\n    <adtcore:adtProperty adtcore:key="base_structure">ZTAB</adtcore:adtProperty>\n  </adtcore:adtTemplate>\n  <adtcore:packageRef adtcore:name="P"/>\n</blue:blueSource>',
            headers: {
              Accept: 'application/xml',
              'Content-Type': 'application/xml',
            },
          },
        ],
      },
      'without baseObject': {
        thrown: undefined,
        failed:
          'Missing required parameters: append_structure_name, base_object, package_name',
        sent: [],
      },
      'without description': {
        thrown: undefined,
        failed: undefined,
        sent: [
          {
            method: 'POST',
            url: '/sap/bc/adt/ddic/structures',
            params: undefined,
            data: '<?xml version="1.0" encoding="UTF-8"?><blue:blueSource xmlns:blue="http://www.sap.com/wbobj/blue" xmlns:adtcore="http://www.sap.com/adt/core" adtcore:description="ZAPP" adtcore:name="ZAPP" adtcore:type="TABL/DS">\n  <adtcore:adtTemplate>\n    <adtcore:adtProperty adtcore:key="base_structure">ZTAB</adtcore:adtProperty>\n  </adtcore:adtTemplate>\n  <adtcore:packageRef adtcore:name="P"/>\n</blue:blueSource>',
            headers: {
              Accept: 'application/xml',
              'Content-Type': 'application/xml',
            },
          },
        ],
      },
    },
  'a member sends the same request with an optional field given or absent getBehaviorDefinition().create 1':
    {
      given: {
        thrown: undefined,
        failed: undefined,
        sent: [
          {
            method: 'POST',
            url: '/sap/bc/adt/bo/behaviordefinitions',
            params: undefined,
            data: '<?xml version="1.0" encoding="UTF-8"?><blue:blueSource xmlns:blue="http://www.sap.com/wbobj/blue" xmlns:adtcore="http://www.sap.com/adt/core" adtcore:description="d" adtcore:name="ZBDEF" adtcore:type="BDEF/BDO">\n    <adtcore:adtTemplate>\n        <adtcore:adtProperty adtcore:key="implementation_type">Managed</adtcore:adtProperty>\n    </adtcore:adtTemplate>\n    <adtcore:packageRef adtcore:name="P"/>\n</blue:blueSource>',
            headers: {
              Accept: 'application/xml',
              'Content-Type': 'application/xml',
            },
          },
        ],
      },
      'without description': {
        thrown: undefined,
        failed: "Cannot read properties of undefined (reading 'length')",
        sent: [],
      },
      'without implementationType': {
        thrown: undefined,
        failed: undefined,
        sent: [
          {
            method: 'POST',
            url: '/sap/bc/adt/bo/behaviordefinitions',
            params: undefined,
            data: '<?xml version="1.0" encoding="UTF-8"?><blue:blueSource xmlns:blue="http://www.sap.com/wbobj/blue" xmlns:adtcore="http://www.sap.com/adt/core" adtcore:description="d" adtcore:name="ZBDEF" adtcore:type="BDEF/BDO">\n    <adtcore:adtTemplate>\n        <adtcore:adtProperty adtcore:key="implementation_type">undefined</adtcore:adtProperty>\n    </adtcore:adtTemplate>\n    <adtcore:packageRef adtcore:name="P"/>\n</blue:blueSource>',
            headers: {
              Accept: 'application/xml',
              'Content-Type': 'application/xml',
            },
          },
        ],
      },
    },
  'a member sends the same request with an optional field given or absent getDomain().create 1':
    {
      given: {
        thrown: undefined,
        failed: undefined,
        sent: [
          {
            method: 'POST',
            url: '/sap/bc/adt/ddic/domains',
            params: undefined,
            data: '<?xml version="1.0" encoding="UTF-8"?><doma:domain xmlns:doma="http://www.sap.com/dictionary/domain" xmlns:adtcore="http://www.sap.com/adt/core" adtcore:description="d" adtcore:name="ZDOM" adtcore:type="DOMA/DD">\n  <adtcore:packageRef adtcore:name="P"/>\n</doma:domain>',
            headers: {
              Accept: 'application/xml',
              'Content-Type': 'application/xml',
            },
          },
        ],
      },
      'without description': {
        thrown: undefined,
        failed: undefined,
        sent: [
          {
            method: 'POST',
            url: '/sap/bc/adt/ddic/domains',
            params: undefined,
            data: '<?xml version="1.0" encoding="UTF-8"?><doma:domain xmlns:doma="http://www.sap.com/dictionary/domain" xmlns:adtcore="http://www.sap.com/adt/core" adtcore:description="ZDOM" adtcore:name="ZDOM" adtcore:type="DOMA/DD">\n  <adtcore:packageRef adtcore:name="P"/>\n</doma:domain>',
            headers: {
              Accept: 'application/xml',
              'Content-Type': 'application/xml',
            },
          },
        ],
      },
    },
  'a member sends the same request with an optional field given or absent getEnhancement().read 1':
    {
      given: {
        thrown: undefined,
        failed: undefined,
        sent: [
          {
            method: 'GET',
            url: '/sap/bc/adt/enhancements/enhoxhh/ze/source/main?version=%5Bobject+Object%5D',
            params: undefined,
            data: undefined,
            headers: {
              Accept: 'text/plain',
            },
          },
        ],
      },
      'without enhancementType': {
        thrown: undefined,
        failed:
          "Enhancement type 'undefined' does not support source code operations. Only 'enhoxhh' supports source code.",
        sent: [],
      },
    },
  'a member sends the same request with an optional field given or absent getEnhancement().getVersions 1':
    {
      given: {
        thrown: undefined,
        failed: undefined,
        sent: [
          {
            method: 'GET',
            url: '/sap/bc/adt/enhancements/enhoxhh/ze/source/main/versions',
            params: undefined,
            data: undefined,
            headers: {
              Accept: 'application/atom+xml;type=feed',
            },
          },
        ],
      },
      'without enhancementType': {
        thrown: undefined,
        failed: undefined,
        sent: [
          {
            method: 'GET',
            url: '/sap/bc/adt/enhancements/undefined/ze/source/main/versions',
            params: undefined,
            data: undefined,
            headers: {
              Accept: 'application/atom+xml;type=feed',
            },
          },
        ],
      },
    },
  'a member sends the same request with an optional field given or absent getEnhancement().validate 1':
    {
      given: {
        thrown: undefined,
        failed: undefined,
        sent: [
          {
            method: 'POST',
            url: '/sap/bc/adt/enhancements/enhoxhh/validation?objname=ZE&objtype=ENHO%2FXHH&packagename=P&description=d',
            params: undefined,
            data: undefined,
            headers: {
              Accept:
                'application/vnd.sap.as+xml;charset=UTF-8;dataname=com.sap.adt.validation.objectname',
            },
          },
        ],
      },
      'without enhancementType': {
        thrown: undefined,
        failed: undefined,
        sent: [
          {
            method: 'POST',
            url: '/sap/bc/adt/enhancements/undefined/validation?objname=ZE&objtype=undefined&packagename=P&description=d',
            params: undefined,
            data: undefined,
            headers: {
              Accept:
                'application/vnd.sap.as+xml;charset=UTF-8;dataname=com.sap.adt.validation.objectname',
            },
          },
        ],
      },
    },
  'a member sends the same request with an optional field given or absent getEnhancement().create 1':
    {
      given: {
        thrown: undefined,
        failed: undefined,
        sent: [
          {
            method: 'POST',
            url: '/sap/bc/adt/enhancements/enhoxhh',
            params: undefined,
            data: '<?xml version="1.0" encoding="UTF-8"?>\n<enho:enhancement xmlns:enho="http://www.sap.com/adt/enhancements/enho" xmlns:adtcore="http://www.sap.com/adt/core" xmlns:enhcore="http://www.sap.com/abapsource/enhancementscore"\n adtcore:description="d"\n adtcore:name="ZE"\n adtcore:type="ENHO/XHH">\n <adtcore:packageRef adtcore:name="P"/>\n <enho:contentCommon enho:toolType="HOOK_IMPL" enho:adjustmentStatus="" enho:upgradeFlag="false"/><enho:contentSpecific><enho:hookTechnology enho:nextId="2"><enho:enhancedObject adtcore:uri="" adtcore:type="" adtcore:name=""/><enho:hookImplementation enho:id="1" enho:spotname="" enho:programname="" enho:overwrite="" enho:method="" enho:enhmode="" enho:full_name="" enho:full_description=""/></enho:hookTechnology></enho:contentSpecific>\n</enho:enhancement>',
            headers: {
              Accept: 'application/xml',
              'Content-Type': 'application/xml',
            },
          },
        ],
      },
      'without enhancementType': {
        thrown: undefined,
        failed: 'value is not iterable',
        sent: [],
      },
    },
  'a member sends the same request with an optional field given or absent getEnhancement().readMetadata 1':
    {
      given: {
        thrown: undefined,
        failed: undefined,
        sent: [
          {
            method: 'GET',
            url: '/sap/bc/adt/enhancements/enhoxhh/ze',
            params: undefined,
            data: undefined,
            headers: {
              Accept: 'application/vnd.sap.adt.enh.enhoxhh.v3+xml',
            },
          },
        ],
      },
      'without enhancementType': {
        thrown: undefined,
        failed: undefined,
        sent: [
          {
            method: 'GET',
            url: '/sap/bc/adt/enhancements/undefined/ze',
            params: undefined,
            data: undefined,
            headers: {
              Accept: undefined,
            },
          },
        ],
      },
    },
  'a member sends the same request with an optional field given or absent getEnhancement().updateMetadata 1':
    {
      given: {
        thrown: undefined,
        failed: undefined,
        sent: [
          {
            method: 'PUT',
            url: '/sap/bc/adt/enhancements/enhoxhh/ze?lockHandle=L',
            params: undefined,
            data: undefined,
            headers: {
              Accept: 'application/xml',
              'Content-Type': 'application/xml',
            },
          },
        ],
      },
      'without enhancementType': {
        thrown: undefined,
        failed: undefined,
        sent: [
          {
            method: 'PUT',
            url: '/sap/bc/adt/enhancements/undefined/ze?lockHandle=L',
            params: undefined,
            data: undefined,
            headers: {
              Accept: 'application/xml',
              'Content-Type': 'application/xml',
            },
          },
        ],
      },
    },
  'a member sends the same request with an optional field given or absent getEnhancement().readTransport 1':
    {
      given: {
        thrown: undefined,
        failed: undefined,
        sent: [
          {
            method: 'GET',
            url: '/sap/bc/adt/enhancements/enhoxhh/ze/transport',
            params: undefined,
            data: undefined,
            headers: {
              Accept: 'application/vnd.sap.adt.transportorganizer.v1+xml',
            },
          },
        ],
      },
      'without enhancementType': {
        thrown: undefined,
        failed: undefined,
        sent: [
          {
            method: 'GET',
            url: '/sap/bc/adt/enhancements/undefined/ze/transport',
            params: undefined,
            data: undefined,
            headers: {
              Accept: 'application/vnd.sap.adt.transportorganizer.v1+xml',
            },
          },
        ],
      },
    },
  'a member sends the same request with an optional field given or absent getEnhancement().update 1':
    {
      given: {
        thrown: undefined,
        failed: undefined,
        sent: [
          {
            method: 'PUT',
            url: '/sap/bc/adt/enhancements/enhoxhh/ze/source/main?lockHandle=L',
            params: undefined,
            data: undefined,
            headers: {
              Accept: 'application/xml',
              'Content-Type': 'application/xml',
            },
          },
        ],
      },
      'without enhancementType': {
        thrown: undefined,
        failed:
          "Enhancement type 'undefined' does not support source code update. Only 'enhoxhh' supports source code.",
        sent: [],
      },
    },
  'a member sends the same request with an optional field given or absent getEnhancement().checkDeletion 1':
    {
      given: {
        thrown: undefined,
        failed: undefined,
        sent: [
          {
            method: 'POST',
            url: '/sap/bc/adt/deletion/check',
            params: undefined,
            data: '<?xml version="1.0" encoding="UTF-8"?>\n<del:checkRequest xmlns:del="http://www.sap.com/adt/deletion" xmlns:adtcore="http://www.sap.com/adt/core">\n  <del:object adtcore:uri="/sap/bc/adt/enhancements/enhoxhh/ze"/>\n</del:checkRequest>',
            headers: {
              Accept: 'application/xml',
              'Content-Type': 'application/xml',
            },
          },
        ],
      },
      'without enhancementType': {
        thrown: undefined,
        failed: undefined,
        sent: [
          {
            method: 'POST',
            url: '/sap/bc/adt/deletion/check',
            params: undefined,
            data: '<?xml version="1.0" encoding="UTF-8"?>\n<del:checkRequest xmlns:del="http://www.sap.com/adt/deletion" xmlns:adtcore="http://www.sap.com/adt/core">\n  <del:object adtcore:uri="/sap/bc/adt/enhancements/undefined/ze"/>\n</del:checkRequest>',
            headers: {
              Accept: 'application/xml',
              'Content-Type': 'application/xml',
            },
          },
        ],
      },
    },
  'a member sends the same request with an optional field given or absent getEnhancement().delete 1':
    {
      given: {
        thrown: undefined,
        failed: undefined,
        sent: [
          {
            method: 'POST',
            url: '/sap/bc/adt/deletion/delete',
            params: undefined,
            data: '<?xml version="1.0" encoding="UTF-8"?>\n<del:deletionRequest xmlns:del="http://www.sap.com/adt/deletion" xmlns:adtcore="http://www.sap.com/adt/core">\n  <del:object adtcore:uri="/sap/bc/adt/enhancements/enhoxhh/ze">\n    <del:transportNumber/>\n  </del:object>\n</del:deletionRequest>',
            headers: {
              Accept: 'application/xml',
              'Content-Type': 'application/xml',
            },
          },
        ],
      },
      'without enhancementType': {
        thrown: undefined,
        failed: undefined,
        sent: [
          {
            method: 'POST',
            url: '/sap/bc/adt/deletion/delete',
            params: undefined,
            data: '<?xml version="1.0" encoding="UTF-8"?>\n<del:deletionRequest xmlns:del="http://www.sap.com/adt/deletion" xmlns:adtcore="http://www.sap.com/adt/core">\n  <del:object adtcore:uri="/sap/bc/adt/enhancements/undefined/ze">\n    <del:transportNumber/>\n  </del:object>\n</del:deletionRequest>',
            headers: {
              Accept: 'application/xml',
              'Content-Type': 'application/xml',
            },
          },
        ],
      },
    },
  'a member sends the same request with an optional field given or absent getEnhancement().activate 1':
    {
      given: {
        thrown: undefined,
        failed: undefined,
        sent: [
          {
            method: 'POST',
            url: '/sap/bc/adt/activation?method=activate&preauditRequested=true',
            params: undefined,
            data: '<?xml version="1.0" encoding="UTF-8"?>\n<adtcore:objectReferences xmlns:adtcore="http://www.sap.com/adt/core">\n  <adtcore:objectReference adtcore:uri="/sap/bc/adt/enhancements/enhoxhh/ze" adtcore:name="ZE"/>\n</adtcore:objectReferences>',
            headers: {
              Accept: 'application/xml',
              'Content-Type': 'application/xml',
            },
          },
        ],
      },
      'without enhancementType': {
        thrown: undefined,
        failed: undefined,
        sent: [
          {
            method: 'POST',
            url: '/sap/bc/adt/activation?method=activate&preauditRequested=true',
            params: undefined,
            data: '<?xml version="1.0" encoding="UTF-8"?>\n<adtcore:objectReferences xmlns:adtcore="http://www.sap.com/adt/core">\n  <adtcore:objectReference adtcore:uri="/sap/bc/adt/enhancements/undefined/ze" adtcore:name="ZE"/>\n</adtcore:objectReferences>',
            headers: {
              Accept: 'application/xml',
              'Content-Type': 'application/xml',
            },
          },
        ],
      },
    },
  'a member sends the same request with an optional field given or absent getEnhancement().check 1':
    {
      given: {
        thrown: undefined,
        failed: "Cannot read properties of undefined (reading 'headers')",
        sent: [],
      },
      'without enhancementType': {
        thrown: undefined,
        failed: "Cannot read properties of undefined (reading 'headers')",
        sent: [],
      },
    },
  'a member sends the same request with an optional field given or absent getEnhancement().lock 1':
    {
      given: {
        thrown: undefined,
        failed: undefined,
        sent: [
          {
            method: 'POST',
            url: '/sap/bc/adt/enhancements/enhoxhh/ze?_action=LOCK&accessMode=MODIFY',
            params: undefined,
            data: null,
            headers: {
              Accept:
                'application/vnd.sap.as+xml;charset=UTF-8;dataname=com.sap.adt.lock.result;q=0.8, application/vnd.sap.as+xml;charset=UTF-8;dataname=com.sap.adt.lock.result2;q=0.9',
            },
          },
        ],
      },
      'without enhancementType': {
        thrown: undefined,
        failed: undefined,
        sent: [
          {
            method: 'POST',
            url: '/sap/bc/adt/enhancements/undefined/ze?_action=LOCK&accessMode=MODIFY',
            params: undefined,
            data: null,
            headers: {
              Accept:
                'application/vnd.sap.as+xml;charset=UTF-8;dataname=com.sap.adt.lock.result;q=0.8, application/vnd.sap.as+xml;charset=UTF-8;dataname=com.sap.adt.lock.result2;q=0.9',
            },
          },
        ],
      },
    },
  'a member sends the same request with an optional field given or absent getEnhancement().unlock 1':
    {
      given: {
        thrown: undefined,
        failed: undefined,
        sent: [
          {
            method: 'POST',
            url: '/sap/bc/adt/enhancements/enhoxhh/ze?_action=UNLOCK&lockHandle=%5Bobject%20Object%5D',
            params: undefined,
            data: null,
            headers: undefined,
          },
        ],
      },
      'without enhancementType': {
        thrown: undefined,
        failed: undefined,
        sent: [
          {
            method: 'POST',
            url: '/sap/bc/adt/enhancements/undefined/ze?_action=UNLOCK&lockHandle=%5Bobject%20Object%5D',
            params: undefined,
            data: null,
            headers: undefined,
          },
        ],
      },
    },
  'a member sends the same request with an optional field given or absent getFeatureToggle().updateMetadata 1':
    {
      given: {
        thrown: undefined,
        failed: undefined,
        sent: [
          {
            method: 'PUT',
            url: '/sap/bc/adt/sfw/featuretoggles/zft',
            params: {
              lockHandle: 'L',
            },
            data: '<?xml version="1.0" encoding="UTF-8"?><blue:blueSource xmlns:blue="http://www.sap.com/wbobj/blue" xmlns:adtcore="http://www.sap.com/adt/core" xmlns:abapsource="http://www.sap.com/adt/abapsource" adtcore:name="ZFT" adtcore:type="FTG2/FT" adtcore:description="d"><adtcore:packageRef adtcore:name="P"/></blue:blueSource>',
            headers: {
              Accept: 'application/xml',
              'Content-Type': 'application/xml',
            },
          },
        ],
      },
      'without description': {
        thrown: undefined,
        failed: undefined,
        sent: [
          {
            method: 'PUT',
            url: '/sap/bc/adt/sfw/featuretoggles/zft',
            params: {
              lockHandle: 'L',
            },
            data: '<?xml version="1.0" encoding="UTF-8"?><blue:blueSource xmlns:blue="http://www.sap.com/wbobj/blue" xmlns:adtcore="http://www.sap.com/adt/core" xmlns:abapsource="http://www.sap.com/adt/abapsource" adtcore:name="ZFT" adtcore:type="FTG2/FT" adtcore:description=""><adtcore:packageRef adtcore:name="P"/></blue:blueSource>',
            headers: {
              Accept: 'application/xml',
              'Content-Type': 'application/xml',
            },
          },
        ],
      },
      'without packageName': {
        thrown: undefined,
        failed: undefined,
        sent: [
          {
            method: 'PUT',
            url: '/sap/bc/adt/sfw/featuretoggles/zft',
            params: {
              lockHandle: 'L',
            },
            data: '<?xml version="1.0" encoding="UTF-8"?><blue:blueSource xmlns:blue="http://www.sap.com/wbobj/blue" xmlns:adtcore="http://www.sap.com/adt/core" xmlns:abapsource="http://www.sap.com/adt/abapsource" adtcore:name="ZFT" adtcore:type="FTG2/FT" adtcore:description="d"></blue:blueSource>',
            headers: {
              Accept: 'application/xml',
              'Content-Type': 'application/xml',
            },
          },
        ],
      },
    },
  'a member sends the same request with an optional field given or absent getFeatureToggle().update 1':
    {
      given: {
        thrown: undefined,
        failed: undefined,
        sent: [
          {
            method: 'PUT',
            url: '/sap/bc/adt/sfw/featuretoggles/zft/source/main',
            params: {
              lockHandle: 'L',
            },
            data: '{"rollout":{"strategy":"x"}}',
            headers: {
              Accept: 'application/xml',
              'Content-Type': 'application/xml',
            },
          },
        ],
      },
      'without source': {
        thrown: undefined,
        failed: undefined,
        sent: [
          {
            method: 'PUT',
            url: '/sap/bc/adt/sfw/featuretoggles/zft/source/main',
            params: {
              lockHandle: 'L',
            },
            data: undefined,
            headers: {
              Accept: 'application/xml',
              'Content-Type': 'application/xml',
            },
          },
        ],
      },
    },
  'a member sends the same request with an optional field given or absent getFunctionGroup().create 1':
    {
      given: {
        thrown: undefined,
        failed: undefined,
        sent: [
          {
            method: 'POST',
            url: '/sap/bc/adt/functions/groups',
            params: undefined,
            data: '<?xml version="1.0" encoding="UTF-8"?>\n<group:abapFunctionGroup xmlns:group="http://www.sap.com/adt/functions/groups" xmlns:adtcore="http://www.sap.com/adt/core" adtcore:description="d" adtcore:name="ZFG" adtcore:type="FUGR/F">\n  <adtcore:packageRef adtcore:name="P"/>\n</group:abapFunctionGroup>',
            headers: {
              Accept: 'application/xml',
              'Content-Type': 'application/xml',
            },
          },
        ],
      },
      'without description': {
        thrown: undefined,
        failed: "Cannot read properties of undefined (reading 'length')",
        sent: [],
      },
    },
  'a member sends the same request with an optional field given or absent getFunctionInclude().updateMetadata 1':
    {
      given: {
        thrown: undefined,
        failed: undefined,
        sent: [
          {
            method: 'PUT',
            url: '/sap/bc/adt/functions/groups/zfg/includes/zinc?lockHandle=L',
            params: undefined,
            data: '<?xml version="1.0" encoding="UTF-8"?>\n<finclude:abapFunctionGroupInclude xmlns:finclude="http://www.sap.com/adt/functions/fincludes" xmlns:adtcore="http://www.sap.com/adt/core" adtcore:name="ZINC" adtcore:type="FUGR/I" adtcore:description="d">\n  <adtcore:containerRef adtcore:uri="/sap/bc/adt/functions/groups/zfg" adtcore:type="FUGR/F" adtcore:name="ZFG"/>\n</finclude:abapFunctionGroupInclude>',
            headers: {
              Accept: 'application/xml',
              'Content-Type': 'application/xml',
            },
          },
        ],
      },
      'without description': {
        thrown: undefined,
        failed: undefined,
        sent: [
          {
            method: 'PUT',
            url: '/sap/bc/adt/functions/groups/zfg/includes/zinc?lockHandle=L',
            params: undefined,
            data: '<?xml version="1.0" encoding="UTF-8"?>\n<finclude:abapFunctionGroupInclude xmlns:finclude="http://www.sap.com/adt/functions/fincludes" xmlns:adtcore="http://www.sap.com/adt/core" adtcore:name="ZINC" adtcore:type="FUGR/I" adtcore:description="ZINC">\n  <adtcore:containerRef adtcore:uri="/sap/bc/adt/functions/groups/zfg" adtcore:type="FUGR/F" adtcore:name="ZFG"/>\n</finclude:abapFunctionGroupInclude>',
            headers: {
              Accept: 'application/xml',
              'Content-Type': 'application/xml',
            },
          },
        ],
      },
    },
  'a member sends the same request with an optional field given or absent getFunctionModule().create 1':
    {
      given: {
        thrown: undefined,
        failed: undefined,
        sent: [
          {
            method: 'POST',
            url: '/sap/bc/adt/functions/groups/zfg/fmodules',
            params: undefined,
            data: '<?xml version="1.0" encoding="UTF-8"?>\n<fmodule:abapFunctionModule xmlns:fmodule="http://www.sap.com/adt/functions/fmodules" xmlns:adtcore="http://www.sap.com/adt/core" adtcore:description="d" adtcore:name="ZFM" adtcore:type="FUGR/FF">\n  <adtcore:containerRef adtcore:name="ZFG" adtcore:type="FUGR/F" adtcore:uri="/sap/bc/adt/functions/groups/zfg"/>\n</fmodule:abapFunctionModule>',
            headers: {
              Accept: 'application/xml',
              'Content-Type': 'application/xml',
            },
          },
        ],
      },
      'without description': {
        thrown: undefined,
        failed: "Cannot read properties of undefined (reading 'length')",
        sent: [],
      },
    },
  'a member sends the same request with an optional field given or absent getInterface().create 1':
    {
      given: {
        thrown: undefined,
        failed: undefined,
        sent: [
          {
            method: 'POST',
            url: '/sap/bc/adt/oo/interfaces',
            params: undefined,
            data: '<?xml version="1.0" encoding="UTF-8"?><intf:abapInterface xmlns:intf="http://www.sap.com/adt/oo/interfaces" xmlns:adtcore="http://www.sap.com/adt/core" adtcore:description="d" adtcore:name="ZIF" adtcore:type="INTF/OI">\n\n\n\n  <adtcore:packageRef adtcore:name="P"/>\n\n\n\n</intf:abapInterface>',
            headers: {
              Accept: 'application/xml',
              'Content-Type': 'application/xml',
            },
          },
        ],
      },
      'without description': {
        thrown: undefined,
        failed: "Cannot read properties of undefined (reading 'length')",
        sent: [],
      },
    },
  'a member sends the same request with an optional field given or absent getMessageClass().create 1':
    {
      given: {
        thrown: undefined,
        failed: undefined,
        sent: [
          {
            method: 'POST',
            url: '/sap/bc/adt/messageclass',
            params: undefined,
            data: '<?xml version="1.0" encoding="UTF-8"?><mc:messageClass xmlns:mc="http://www.sap.com/adt/MessageClass" xmlns:adtcore="http://www.sap.com/adt/core" adtcore:name="ZMC" adtcore:description="d" adtcore:type="MSAG/N"><adtcore:packageRef adtcore:name="P"/></mc:messageClass>',
            headers: {
              Accept: 'application/xml',
              'Content-Type': 'application/xml',
            },
          },
        ],
      },
      'without description': {
        thrown: undefined,
        failed: undefined,
        sent: [
          {
            method: 'POST',
            url: '/sap/bc/adt/messageclass',
            params: undefined,
            data: '<?xml version="1.0" encoding="UTF-8"?><mc:messageClass xmlns:mc="http://www.sap.com/adt/MessageClass" xmlns:adtcore="http://www.sap.com/adt/core" adtcore:name="ZMC" adtcore:type="MSAG/N"><adtcore:packageRef adtcore:name="P"/></mc:messageClass>',
            headers: {
              Accept: 'application/xml',
              'Content-Type': 'application/xml',
            },
          },
        ],
      },
    },
  'a member sends the same request with an optional field given or absent getMetadataExtension().create 1':
    {
      given: {
        thrown: undefined,
        failed: undefined,
        sent: [
          {
            method: 'POST',
            url: '/sap/bc/adt/ddic/ddlx/sources',
            params: undefined,
            data: '<?xml version="1.0" encoding="UTF-8"?><ddlxsources:ddlxSource xmlns:ddlxsources="http://www.sap.com/adt/ddic/ddlxsources" xmlns:adtcore="http://www.sap.com/adt/core" adtcore:description="d" adtcore:name="ZMDE" adtcore:type="DDLX/EX">\n    <adtcore:packageRef adtcore:name="P"/>\n\n</ddlxsources:ddlxSource>',
            headers: {
              Accept: 'application/xml',
              'Content-Type': 'application/xml',
            },
          },
        ],
      },
      'without description': {
        thrown: undefined,
        failed: "Cannot read properties of undefined (reading 'length')",
        sent: [],
      },
    },
  'a member sends the same request with an optional field given or absent getPackage().validate 1':
    {
      given: {
        thrown: undefined,
        failed: undefined,
        sent: [
          {
            method: 'POST',
            url: '/sap/bc/adt/packages/validation?objname=ZPKG&packagename=ZSUP&description=d&packagetype=development&checkmode=basic',
            params: undefined,
            data: undefined,
            headers: {
              Accept: 'application/vnd.sap.as+xml',
            },
          },
        ],
      },
      'without superPackage': {
        thrown: undefined,
        failed: undefined,
        sent: [
          {
            method: 'POST',
            url: '/sap/bc/adt/packages/validation?objname=ZPKG&description=d&packagetype=development&checkmode=basic',
            params: undefined,
            data: undefined,
            headers: {
              Accept: 'application/vnd.sap.as+xml',
            },
          },
        ],
      },
    },
  'a member sends the same request with an optional field given or absent getPackage().create 1':
    {
      given: {
        thrown: undefined,
        failed: undefined,
        sent: [
          {
            method: 'POST',
            url: '/sap/bc/adt/packages',
            params: undefined,
            data: '<?xml version="1.0" encoding="UTF-8"?>\n<pak:package xmlns:pak="http://www.sap.com/adt/packages" xmlns:adtcore="http://www.sap.com/adt/core" adtcore:description="d" adtcore:name="ZPKG" adtcore:type="DEVC/K" adtcore:version="active">\n  <adtcore:packageRef adtcore:name="ZPKG"/>\n  <pak:attributes pak:isEncapsulated="false" pak:packageType="development" pak:recordChanges="false"/>\n  <pak:superPackage adtcore:name="ZSUP"/>\n  <pak:applicationComponent/>\n  <pak:transport>\n    <pak:softwareComponent pak:name="LOCAL"/>\n    <pak:transportLayer/>\n  </pak:transport>\n  <pak:translation/>\n  <pak:useAccesses/>\n  <pak:packageInterfaces/>\n  <pak:subPackages/>\n</pak:package>',
            headers: {
              Accept: 'application/xml',
              'Content-Type': 'application/xml',
            },
          },
        ],
      },
      'without superPackage': {
        thrown: undefined,
        failed: undefined,
        sent: [
          {
            method: 'POST',
            url: '/sap/bc/adt/packages',
            params: undefined,
            data: '<?xml version="1.0" encoding="UTF-8"?>\n<pak:package xmlns:pak="http://www.sap.com/adt/packages" xmlns:adtcore="http://www.sap.com/adt/core" adtcore:description="d" adtcore:name="ZPKG" adtcore:type="DEVC/K" adtcore:version="active">\n  <adtcore:packageRef adtcore:name="ZPKG"/>\n  <pak:attributes pak:isEncapsulated="false" pak:packageType="development" pak:recordChanges="false"/>\n  <pak:superPackage/>\n  <pak:applicationComponent/>\n  <pak:transport>\n    <pak:softwareComponent pak:name="LOCAL"/>\n    <pak:transportLayer/>\n  </pak:transport>\n  <pak:translation/>\n  <pak:useAccesses/>\n  <pak:packageInterfaces/>\n  <pak:subPackages/>\n</pak:package>',
            headers: {
              Accept: 'application/xml',
              'Content-Type': 'application/xml',
            },
          },
        ],
      },
    },
  'a member sends the same request with an optional field given or absent getPackage().updateMetadata 1':
    {
      given: {
        thrown: undefined,
        failed: undefined,
        sent: [
          {
            method: 'PUT',
            url: '/sap/bc/adt/packages/zpkg?lockHandle=L',
            params: undefined,
            data: undefined,
            headers: {
              Accept: 'application/xml',
              'Content-Type': 'application/xml',
            },
          },
        ],
      },
      'without superPackage': {
        thrown: undefined,
        failed: undefined,
        sent: [
          {
            method: 'PUT',
            url: '/sap/bc/adt/packages/zpkg?lockHandle=L',
            params: undefined,
            data: undefined,
            headers: {
              Accept: 'application/xml',
              'Content-Type': 'application/xml',
            },
          },
        ],
      },
    },
  'a member sends the same request with an optional field given or absent getScalarFunction().create 1':
    {
      given: {
        thrown: undefined,
        failed: undefined,
        sent: [
          {
            method: 'POST',
            url: '/sap/bc/adt/ddic/dsfd/sources',
            params: undefined,
            data: '<?xml version="1.0" encoding="UTF-8"?><blue:blueSource xmlns:blue="http://www.sap.com/wbobj/blue" xmlns:adtcore="http://www.sap.com/adt/core" adtcore:description="d" adtcore:name="ZSF" adtcore:type="DSFD/SCF">\n  <adtcore:packageRef adtcore:name="P"/>\n</blue:blueSource>',
            headers: {
              Accept: 'application/xml',
              'Content-Type': 'application/xml',
            },
          },
        ],
      },
      'without description': {
        thrown: undefined,
        failed: undefined,
        sent: [
          {
            method: 'POST',
            url: '/sap/bc/adt/ddic/dsfd/sources',
            params: undefined,
            data: '<?xml version="1.0" encoding="UTF-8"?><blue:blueSource xmlns:blue="http://www.sap.com/wbobj/blue" xmlns:adtcore="http://www.sap.com/adt/core" adtcore:description="ZSF" adtcore:name="ZSF" adtcore:type="DSFD/SCF">\n  <adtcore:packageRef adtcore:name="P"/>\n</blue:blueSource>',
            headers: {
              Accept: 'application/xml',
              'Content-Type': 'application/xml',
            },
          },
        ],
      },
    },
  'a member sends the same request with an optional field given or absent getScalarFunctionImplementation().create 1':
    {
      given: {
        thrown: undefined,
        failed: undefined,
        sent: [
          {
            method: 'POST',
            url: '/sap/bc/adt/ddic/dsfi',
            params: undefined,
            data: '<?xml version="1.0" encoding="UTF-8"?><blue:blueSource xmlns:blue="http://www.sap.com/wbobj/blue" xmlns:adtcore="http://www.sap.com/adt/core" adtcore:description="d" adtcore:name="ZSFI" adtcore:type="DSFI/SFI">\n  <adtcore:packageRef adtcore:name="P"/>\n  <blue:additionalCreationProperties>\n    <adtcore:content adtcore:encoding="base64" adtcore:type="application/vnd.sap.adt.serverdriven.content.v1+json">eyJzY2FsYXJGdW5jdGlvbk5hbWUiOiJaU0YiLCJlbmdpbmVWYWx1ZSI6InNxbEVuZ2luZSJ9</adtcore:content>\n  </blue:additionalCreationProperties>\n</blue:blueSource>',
            headers: {
              Accept: 'application/xml',
              'Content-Type': 'application/xml',
            },
          },
        ],
      },
      'without description': {
        thrown: undefined,
        failed: undefined,
        sent: [
          {
            method: 'POST',
            url: '/sap/bc/adt/ddic/dsfi',
            params: undefined,
            data: '<?xml version="1.0" encoding="UTF-8"?><blue:blueSource xmlns:blue="http://www.sap.com/wbobj/blue" xmlns:adtcore="http://www.sap.com/adt/core" adtcore:description="ZSFI" adtcore:name="ZSFI" adtcore:type="DSFI/SFI">\n  <adtcore:packageRef adtcore:name="P"/>\n  <blue:additionalCreationProperties>\n    <adtcore:content adtcore:encoding="base64" adtcore:type="application/vnd.sap.adt.serverdriven.content.v1+json">eyJzY2FsYXJGdW5jdGlvbk5hbWUiOiJaU0YiLCJlbmdpbmVWYWx1ZSI6InNxbEVuZ2luZSJ9</adtcore:content>\n  </blue:additionalCreationProperties>\n</blue:blueSource>',
            headers: {
              Accept: 'application/xml',
              'Content-Type': 'application/xml',
            },
          },
        ],
      },
    },
  'a member sends the same request with an optional field given or absent getServiceBinding().create 1':
    {
      given: {
        thrown: undefined,
        failed: undefined,
        sent: [
          {
            method: 'POST',
            url: '/sap/bc/adt/businessservices/bindings',
            params: undefined,
            data: '<?xml version="1.0" encoding="UTF-8"?><srvb:serviceBinding xmlns:srvb="http://www.sap.com/adt/ddic/ServiceBindings" xmlns:adtcore="http://www.sap.com/adt/core" adtcore:description="d" adtcore:name="ZSB" adtcore:type="SRVB/SVB">\n  <adtcore:packageRef adtcore:name="P"/>\n  <srvb:services srvb:name="ZS">\n    <srvb:content srvb:version="0001">\n      <srvb:serviceDefinition adtcore:name="ZSD"/>\n    </srvb:content>\n  </srvb:services>\n  <srvb:binding srvb:category="0" srvb:type="ODATA" srvb:version="V4">\n    <srvb:implementation adtcore:name=""/>\n  </srvb:binding>\n</srvb:serviceBinding>',
            headers: {
              Accept: 'application/xml',
              'Content-Type': 'application/xml',
            },
          },
        ],
      },
      'without description': {
        thrown: undefined,
        failed: "Cannot read properties of undefined (reading 'length')",
        sent: [],
      },
      'without serviceName': {
        thrown: undefined,
        failed: "Cannot read properties of undefined (reading 'toUpperCase')",
        sent: [],
      },
      'without serviceVersion': {
        thrown: undefined,
        failed: 'value is not iterable',
        sent: [],
      },
      'without serviceDefinitionName': {
        thrown: undefined,
        failed: "Cannot read properties of undefined (reading 'toUpperCase')",
        sent: [],
      },
      'without bindingVariant': {
        thrown: undefined,
        failed:
          "Cannot destructure property 'bindingType' of '(0 , types_1.resolveBindingVariant)(...)' as it is undefined.",
        sent: [],
      },
    },
  'a member sends the same request with an optional field given or absent getStructure().create 1':
    {
      given: {
        thrown: undefined,
        failed: undefined,
        sent: [
          {
            method: 'POST',
            url: '/sap/bc/adt/ddic/structures',
            params: undefined,
            data: '<?xml version="1.0" encoding="UTF-8"?><blue:blueSource xmlns:blue="http://www.sap.com/wbobj/blue" xmlns:adtcore="http://www.sap.com/adt/core" adtcore:description="d" adtcore:name="ZST" adtcore:type="TABL/DS">\n  <adtcore:packageRef adtcore:name="P"/>\n</blue:blueSource>',
            headers: {
              Accept: 'application/xml',
              'Content-Type': 'application/xml',
            },
          },
        ],
      },
      'without description': {
        thrown: undefined,
        failed: "Cannot read properties of undefined (reading 'length')",
        sent: [],
      },
    },
  'a member sends the same request with an optional field given or absent getRequest().create 1':
    {
      given: {
        thrown: undefined,
        failed: undefined,
        sent: [
          {
            method: 'POST',
            url: '/sap/bc/adt/cts/transportrequests',
            params: undefined,
            data: '<?xml version="1.0" encoding="ASCII"?>\n<tm:root xmlns:tm="http://www.sap.com/cts/adt/tm" tm:useraction="newrequest">\n  <tm:request tm:desc="d" tm:type="K" tm:target="LOCAL" tm:cts_project="">\n    <tm:task tm:owner="OWNER"/>\n  </tm:request>\n</tm:root>',
            headers: {
              Accept: 'application/xml',
              'Content-Type': 'application/xml',
            },
          },
        ],
      },
      'without owner': {
        thrown: undefined,
        failed: undefined,
        sent: [
          {
            method: 'POST',
            url: '/sap/bc/adt/cts/transportrequests',
            params: undefined,
            data: '<?xml version="1.0" encoding="ASCII"?>\n<tm:root xmlns:tm="http://www.sap.com/cts/adt/tm" tm:useraction="newrequest">\n  <tm:request tm:desc="d" tm:type="K" tm:target="LOCAL" tm:cts_project="">\n    <tm:task tm:owner=""/>\n  </tm:request>\n</tm:root>',
            headers: {
              Accept: 'application/xml',
              'Content-Type': 'application/xml',
            },
          },
        ],
      },
    },
  'a member sends the same request with an optional field given or absent getPackage().create with and without a master system 1':
    {
      given: {
        thrown: undefined,
        failed: undefined,
        sent: [
          {
            method: 'POST',
            url: '/sap/bc/adt/packages',
            params: undefined,
            data: '<?xml version="1.0" encoding="UTF-8"?>\n<pak:package xmlns:pak="http://www.sap.com/adt/packages" xmlns:adtcore="http://www.sap.com/adt/core" adtcore:description="d" adtcore:name="ZPKG" adtcore:type="DEVC/K" adtcore:version="active" adtcore:masterSystem="SYS">\n  <adtcore:packageRef adtcore:name="ZPKG"/>\n  <pak:attributes pak:isEncapsulated="false" pak:packageType="development" pak:recordChanges="false"/>\n  <pak:superPackage adtcore:name="ZSUP"/>\n  <pak:applicationComponent/>\n  <pak:transport>\n    <pak:softwareComponent pak:name="LOCAL"/>\n    <pak:transportLayer/>\n  </pak:transport>\n  <pak:translation/>\n  <pak:useAccesses/>\n  <pak:packageInterfaces/>\n  <pak:subPackages/>\n</pak:package>',
            headers: {
              Accept: 'application/xml',
              'Content-Type': 'application/xml',
            },
          },
        ],
      },
      absent: {
        thrown: undefined,
        failed: undefined,
        sent: [
          {
            method: 'POST',
            url: '/sap/bc/adt/packages',
            params: undefined,
            data: '<?xml version="1.0" encoding="UTF-8"?>\n<pak:package xmlns:pak="http://www.sap.com/adt/packages" xmlns:adtcore="http://www.sap.com/adt/core" adtcore:description="d" adtcore:name="ZPKG" adtcore:type="DEVC/K" adtcore:version="active">\n  <adtcore:packageRef adtcore:name="ZPKG"/>\n  <pak:attributes pak:isEncapsulated="false" pak:packageType="development" pak:recordChanges="false"/>\n  <pak:superPackage adtcore:name="ZSUP"/>\n  <pak:applicationComponent/>\n  <pak:transport>\n    <pak:softwareComponent pak:name="LOCAL"/>\n    <pak:transportLayer/>\n  </pak:transport>\n  <pak:translation/>\n  <pak:useAccesses/>\n  <pak:packageInterfaces/>\n  <pak:subPackages/>\n</pak:package>',
            headers: {
              Accept: 'application/xml',
              'Content-Type': 'application/xml',
            },
          },
        ],
      },
    },
};
