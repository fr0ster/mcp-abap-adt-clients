/**
 * The values the snapshots of `parserReadings.test.ts` held, keyed as Jest keyed
 * them (spec §6.7; helpers/expectedSnapshot.ts). Written once from the
 * received values; Jest checks, in that test, that each one serialises to the
 * stored snapshot byte for byte. Nothing rewrites this file.
 */
export const EXPECTED: Readonly<Record<string, unknown>> = {
  'the parser readings answer as before sapErrorIn 1': {
    'answers/activate-group-text-elements-function-group-s4-2025--01-activate.body.txt':
      undefined,
    'answers/activation-class-basis-740--01-activation.body.txt': undefined,
    'answers/activation-class-basis-740--02-inactiveobjects.body.xml':
      undefined,
    'answers/activation-class-basis-740--03-inactiveobjects.body.xml':
      undefined,
    'answers/activation-class-text-elements-s4-2025--01-inactiveobjects.body.xml':
      undefined,
    'answers/activation-class-text-elements-s4-2025--02-activate.body.xml':
      undefined,
    'answers/activation-class-text-elements-s4-2025--03-inactiveobjects.body.xml':
      undefined,
    'answers/activation-class-transportable-s4-2025--01-activation.body.xml':
      undefined,
    'answers/activation-class-transportable-s4-2025--02-inactiveobjects.body.xml':
      undefined,
    'answers/activation-class-transportable-s4-2025--03-inactiveobjects.body.xml':
      undefined,
    'answers/activation-group-alone-s4-2025--01-activation.body.xml': undefined,
    'answers/activation-group-alone-s4-2025--02-inactiveobjects.body.xml':
      undefined,
    'answers/activation-group-alone-s4-2025--03-inactiveobjects.body.xml':
      undefined,
    'answers/activation-group-alone-s4-2025--04-activation.body.xml': undefined,
    'answers/activation-group-alone-s4-2025--05-inactiveobjects.body.xml':
      undefined,
    'answers/activation-group-alone-s4-2025--06-inactiveobjects.body.xml':
      undefined,
    'answers/activation-group-second-step-s4-2025--01-activation.body.xml':
      undefined,
    'answers/activation-group-second-step-s4-2025--02-activation.body.xml':
      undefined,
    'answers/activation-group-second-step-s4-2025--03-inactiveobjects.body.xml':
      undefined,
    'answers/activation-group-second-step-s4-2025--04-inactiveobjects.body.xml':
      undefined,
    'answers/activation-nothing-to-activate--01-activation.body.xml': undefined,
    'answers/activation-preaudit-still-inactive-751--01-activation.body.xml':
      undefined,
    'answers/activation-reactivate-active-s4-2025--01-activation.body.xml':
      undefined,
    'answers/activation-reactivate-active-s4-2025--02-inactiveobjects.body.xml':
      undefined,
    'answers/activation-reactivate-active-s4-2025--03-activation.body.xml':
      undefined,
    'answers/activation-reactivate-active-s4-2025--04-inactiveobjects.body.xml':
      undefined,
    'answers/activation-reactivate-active-s4-2025--05-inactiveobjects.body.xml':
      undefined,
    'answers/activation-runs-absent-751--01-activation.body.txt': undefined,
    'answers/activation-still-inactive--01-activation.body.xml': undefined,
    'answers/activation-success-verdict--01-activation.body.xml': undefined,
    'answers/activation-sync-activated-751--01-activation.body.txt': undefined,
    'answers/activation-table-data-class-refused-abap-cloud--01-activate.body.xml':
      undefined,
    'answers/activation-table-data-class-refused-s4-2025--01-activate.body.xml':
      undefined,
    'answers/atc-worklist-class-abap-cloud--01-customizing.body.xml': undefined,
    'answers/atc-worklist-class-abap-cloud--02-worklist-create.body.txt':
      undefined,
    'answers/atc-worklist-class-abap-cloud--03-run.body.xml': undefined,
    'answers/atc-worklist-class-abap-cloud--04-worklist.body.xml': undefined,
    'answers/atc-worklist-class-s4-2025--01-customizing.body.xml': undefined,
    'answers/atc-worklist-class-s4-2025--02-worklist-create.body.txt':
      undefined,
    'answers/atc-worklist-class-s4-2025--03-run.body.xml': undefined,
    'answers/atc-worklist-class-s4-2025--04-worklist.body.xml': undefined,
    'answers/batch-get-parts-abap-cloud--01-batch.body.txt': undefined,
    'answers/batch-get-parts-s4-2025--01-batch.body.txt': undefined,
    'answers/check-success-verdict--01-checkrun.body.xml': undefined,
    'answers/create-class--01-oo-classes.body.txt': undefined,
    'answers/create-dataelement--01-ddic-dataelements.body.xml': undefined,
    'answers/create-domain--01-ddic-domains.body.xml': undefined,
    'answers/delete-success--01-deletion-delete.body.xml': undefined,
    'answers/deletion-check-allows--01-deletion-check.body.xml': undefined,
    'answers/lock-success--01-lock.body.xml': undefined,
    'answers/navigate-form-abap-cloud--01-target.body.xml': undefined,
    'answers/navigate-form-s4-2025--01-target.body.xml': undefined,
    'answers/navigate-local-class-abap-cloud--01-target.body.xml': undefined,
    'answers/navigate-local-class-with-source-two-includes-abap-cloud--01-target.body.xml':
      undefined,
    'answers/navigate-local-class-without-source-two-includes-abap-cloud--01-target.body.xml':
      undefined,
    'answers/navigate-local-class-with-source-s4-2025--01-target.body.xml':
      undefined,
    'answers/navigate-local-class-with-source-two-includes-s4-2025--01-target.body.xml':
      undefined,
    'answers/navigate-local-class-without-source-s4-2025--01-target.body.xml':
      undefined,
    'answers/navigate-local-method-definition-refused-abap-cloud--01-target.body.xml':
      {
        message: 'SAP refused the request: Object INVALIDATE not found',
        adtType: 'uriMappingError',
        namespace: 'com.sap.adt',
      },
    'answers/navigate-local-method-definition-s4-2025--01-target.body.xml':
      undefined,
    'answers/navigate-local-method-implementation-abap-cloud--01-target.body.xml':
      undefined,
    'answers/navigate-module-abap-cloud--01-target.body.xml': undefined,
    'answers/navigate-type-abap-cloud--01-target.body.xml': undefined,
    'answers/read-application-job-catalog-definition-abap-cloud--01-object.body.txt':
      undefined,
    'answers/read-application-job-catalog-definition-abap-cloud--02-source.body.txt':
      undefined,
    'answers/read-application-job-catalog-definition-s4-2025--01-object.body.txt':
      undefined,
    'answers/read-application-job-catalog-definition-s4-2025--02-source.body.txt':
      undefined,
    'answers/read-application-job-template-definition-abap-cloud--01-object.body.txt':
      undefined,
    'answers/read-application-job-template-definition-abap-cloud--02-source.body.txt':
      undefined,
    'answers/read-application-job-template-definition-s4-2025--01-object.body.txt':
      undefined,
    'answers/read-application-job-template-definition-s4-2025--02-source.body.txt':
      undefined,
    'answers/read-application-log-definition-abap-cloud--01-object.body.txt':
      undefined,
    'answers/read-application-log-definition-abap-cloud--02-source.body.txt':
      undefined,
    'answers/read-application-log-definition-s4-2025--01-object.body.txt':
      undefined,
    'answers/read-application-log-definition-s4-2025--02-source.body.txt':
      undefined,
    'answers/read-behavior-pool-implementations--01-read-source.body.txt':
      undefined,
    'answers/read-class-source-text--01-read-source.body.txt': undefined,
    'answers/read-elementinfo-srvd--01-elementinfo.body.xml': undefined,
    'answers/read-elementinfo-srvd-no-alias--01-elementinfo.body.xml':
      undefined,
    'answers/read-elementinfo-srvd-unknown--01-elementinfo.body.xml': undefined,
    'answers/read-elementinfo-structure--01-elementinfo.body.xml': undefined,
    'answers/read-elementinfo-structure-append--01-elementinfo.body.xml':
      undefined,
    'answers/read-elementinfo-structure-named-include--01-elementinfo.body.xml':
      undefined,
    'answers/read-elementinfo-structure-unknown--01-elementinfo.body.xml':
      undefined,
    'answers/read-empty-package-contents--01-nodestructure.body.txt': undefined,
    'answers/read-empty-package-contents--02-nodestructure.body.txt': undefined,
    'answers/read-function-module-source-text--01-read-source.body.txt':
      undefined,
    'answers/read-keyword-documentation-no-hit-abap-cloud--01-query.body.txt':
      undefined,
    'answers/read-keyword-documentation-no-hit-s4-2025--01-query.body.txt':
      undefined,
    'answers/read-keyword-documentation-query-abap-cloud--01-query.body.txt':
      undefined,
    'answers/read-keyword-documentation-query-s4-2025--01-query.body.txt':
      undefined,
    'answers/read-keyword-documentation-topic-abap-cloud--01-topic.body.txt':
      undefined,
    'answers/read-keyword-documentation-topic-link-abap-cloud--01-topic.body.txt':
      undefined,
    'answers/read-keyword-documentation-topic-link-s4-2025--01-topic.body.txt':
      undefined,
    'answers/read-keyword-documentation-topic-s4-2025--01-topic.body.txt':
      undefined,
    'answers/read-metadata-behavior-definition--01-behaviordefinitions-zmcpshriroot.body.xml':
      undefined,
    'answers/read-metadata-class--01-classes-zbpmcpshriroot.body.xml':
      undefined,
    'answers/read-metadata-ddl--01-sources-zmcpshriroot.body.xml': undefined,
    'answers/read-metadata-function-group--01-groups-zmcpshrfgrp.body.xml':
      undefined,
    'answers/read-metadata-function-module--01-fmodules-zmcpshrfm.body.xml':
      undefined,
    'answers/read-metadata-package--01-packages-zmcpshrpkg.body.xml': undefined,
    'answers/read-metadata-service-definition--01-sources-zmcpshrsrvd01.body.xml':
      undefined,
    'answers/read-metadata-structure--01-structures-zmcpshrstru.body.xml':
      undefined,
    'answers/read-object-tree-structure--01-nodestructure.body.xml': undefined,
    'answers/read-object-tree-structure--02-nodestructure.body.xml': undefined,
    'answers/read-object-tree-structure--03-nodestructure.body.xml': undefined,
    'answers/read-object-tree-structure--04-nodestructure.body.xml': undefined,
    'answers/read-object-tree-structure--05-nodestructure.body.xml': undefined,
    'answers/read-object-tree-structure--06-nodestructure.body.xml': undefined,
    'answers/read-object-tree-structure--07-nodestructure.body.xml': undefined,
    'answers/read-object-tree-structure--08-nodestructure.body.xml': undefined,
    'answers/read-outline-class--01-objectstructure.body.xml': undefined,
    'answers/read-outline-function-group--01-objectstructure.body.xml':
      undefined,
    'answers/read-outline-interface--01-objectstructure.body.xml': undefined,
    'answers/read-outline-local-class--01-objectstructure.body.xml': undefined,
    'answers/read-outline-program--01-objectstructure.body.xml': undefined,
    'answers/read-outline-program-abap-cloud--01-objectstructure.body.xml':
      undefined,
    'answers/read-outline-include-abap-cloud--01-objectstructure.body.xml':
      undefined,
    'answers/read-package-contents-structure--01-nodestructure.body.xml':
      undefined,
    'answers/read-table-metadata-structure--01-tables-zmcpshrrtabl.body.xml':
      undefined,
    'answers/read-table-settings-abap-cloud--01-settings.body.txt': undefined,
    'answers/read-table-settings-s4-2025--01-settings.body.txt': undefined,
    'answers/read-text-headings-column-empty-s4-2025--01-headings.body.txt':
      undefined,
    'answers/read-text-headings-s4-2025--01-headings.body.txt': undefined,
    'answers/read-text-selections-abap-cloud--01-selections.body.txt':
      undefined,
    'answers/read-text-selections-ddic-s4-2025--01-selections.body.txt':
      undefined,
    'answers/read-text-selections-placeholders-s4-2025--01-selections.body.txt':
      undefined,
    'answers/read-text-selections-s4-2025--01-selections.body.txt': undefined,
    'answers/read-text-symbols-empty-s4-2025--01-symbols.body.txt': undefined,
    'answers/read-text-symbols-letter-key-s4-2025--01-symbols.body.txt':
      undefined,
    'answers/read-text-symbols-s4-2025--01-symbols.body.txt': undefined,
    'answers/read-text-symbols-umlauts-s4-2025--01-symbols.body.txt': undefined,
    'answers/read-transport-list-structure--01-cts-transportrequests.body.xml':
      undefined,
    'answers/read-where-used-list-message-s4-2025--01-informationsystem-usagereferences.body.xml':
      undefined,
    'answers/read-where-used-list-structure--01-informationsystem-usagereferences.body.xml':
      undefined,
    'answers/refusal-activation-fails--01-activation.body.xml': undefined,
    'answers/refusal-application-job-catalog-absent-abap-cloud--01-object.body.txt':
      {
        message:
          'SAP refused the request: Error while importing object ZZNOOBJ from the database',
        adtType: 'ExceptionResourceNotFound',
        namespace: 'com.sap.adt',
      },
    'answers/refusal-application-job-catalog-absent-abap-cloud--02-source.body.txt':
      {
        message:
          'SAP refused the request: Inactive version for SAJC ZZNOOBJ does not exist',
        adtType: 'ExceptionResourceNotFound',
        namespace: 'com.sap.adt',
      },
    'answers/refusal-application-job-catalog-absent-s4-2025--01-object.body.txt':
      {
        message:
          'SAP refused the request: Error while importing object ZZNOOBJ from the database',
        adtType: 'ExceptionResourceNotFound',
        namespace: 'com.sap.adt',
      },
    'answers/refusal-application-job-catalog-absent-s4-2025--02-source.body.txt':
      {
        message:
          'SAP refused the request: Inactive version for SAJC ZZNOOBJ does not exist',
        adtType: 'ExceptionResourceNotFound',
        namespace: 'com.sap.adt',
      },
    'answers/refusal-application-job-template-absent-abap-cloud--01-object.body.txt':
      {
        message:
          'SAP refused the request: Error while importing object ZZNOOBJ from the database',
        adtType: 'ExceptionResourceNotFound',
        namespace: 'com.sap.adt',
      },
    'answers/refusal-application-job-template-absent-abap-cloud--02-source.body.txt':
      {
        message:
          'SAP refused the request: Inactive version for SAJT ZZNOOBJ does not exist',
        adtType: 'ExceptionResourceNotFound',
        namespace: 'com.sap.adt',
      },
    'answers/refusal-application-job-template-absent-s4-2025--01-object.body.txt':
      {
        message:
          'SAP refused the request: Error while importing object ZZNOOBJ from the database',
        adtType: 'ExceptionResourceNotFound',
        namespace: 'com.sap.adt',
      },
    'answers/refusal-application-job-template-absent-s4-2025--02-source.body.txt':
      {
        message:
          'SAP refused the request: Inactive version for SAJT ZZNOOBJ does not exist',
        adtType: 'ExceptionResourceNotFound',
        namespace: 'com.sap.adt',
      },
    'answers/refusal-application-log-absent-abap-cloud--01-object.body.txt': {
      message: 'SAP refused the request: Object directory entry was not found',
      adtType: 'ExceptionResourceNotFound',
      namespace: 'com.sap.adt',
    },
    'answers/refusal-application-log-absent-abap-cloud--02-source.body.txt': {
      message:
        'SAP refused the request: Inactive version for APLO ZZNOOBJ does not exist',
      adtType: 'ExceptionResourceNotFound',
      namespace: 'com.sap.adt',
    },
    'answers/refusal-application-log-absent-s4-2025--01-object.body.txt': {
      message: 'SAP refused the request: Object directory entry was not found',
      adtType: 'ExceptionResourceNotFound',
      namespace: 'com.sap.adt',
    },
    'answers/refusal-application-log-absent-s4-2025--02-source.body.txt': {
      message:
        'SAP refused the request: Inactive version for APLO ZZNOOBJ does not exist',
      adtType: 'ExceptionResourceNotFound',
      namespace: 'com.sap.adt',
    },
    'answers/refusal-application-log-name-21-abap-cloud--01-object.body.txt':
      undefined,
    'answers/refusal-application-log-name-21-abap-cloud--02-source.body.txt':
      undefined,
    'answers/refusal-check-nonexistent-object--01-checkrun.body.xml': undefined,
    'answers/refusal-delete-refused--01-deletion-delete.body.xml': undefined,
    'answers/refusal-deletion-check-refuses--01-deletion-check.body.xml':
      undefined,
    'answers/refusal-keyword-documentation-version-1-abap-cloud--01-topic.body.txt':
      undefined,
    'answers/refusal-keyword-documentation-version-1-s4-2025--01-topic.body.txt':
      undefined,
    'answers/refusal-lock-held-by-other--01-lock.body.xml': {
      message:
        'SAP refused the request: User SAPUSER01 is currently editing ZMCP_BLD_ANSCH01',
      adtType: 'ExceptionResourceNoAccess',
      namespace: 'com.sap.adt',
    },
    'answers/refusal-object-not-found--01-read-source.body.xml': {
      message:
        'SAP refused the request: Resource CLASS ZMCP_BLD_NOPE_CLS99 does not exist.',
      adtType: 'ExceptionResourceNotFound',
      namespace: 'com.sap.adt',
    },
    'answers/refusal-package-not-found-contents-empty--01-nodestructure.body.txt':
      undefined,
    'answers/refusal-package-not-found-hierarchy-direct--01-nodestructure.body.txt':
      undefined,
    'answers/refusal-package-not-found-objectslist-empty--01-nodestructure.body.txt':
      undefined,
    'answers/refusal-package-not-found-tree--01-packages-zmcpbldnopkg9x.body.xml':
      {
        message:
          'SAP refused the request: Error while importing object ZMCP_BLD_NOPKG9X from the database',
        adtType: 'ExceptionResourceNotFound',
        namespace: 'com.sap.adt',
      },
    'answers/refusal-syntax-check--01-checkrun.body.xml': undefined,
    'answers/refusal-table-settings-no-description-s4-2025--01-update.body.txt':
      {
        message:
          'SAP refused the request: The description is missing for ZMCP_TS_8C74',
        adtType: 'ExceptionInvalidData',
        namespace: 'com.sap.adt',
      },
    'answers/refusal-text-heading-key-unknown-s4-2025--01-update.body.txt': {
      message: 'SAP refused the request: Invalid key COLUMNHEADER_5 defined',
      adtType: 'ExceptionResourceNotAcceptable',
      namespace: 'com.sap.adt',
    },
    'answers/refusal-text-selection-key-too-long-s4-2025--01-update.body.txt': {
      message: 'SAP refused the request: Key P_ABCDEFGH exceeds 8 characters',
      adtType: 'ExceptionResourceNotAcceptable',
      namespace: 'com.sap.adt',
    },
    'answers/refusal-text-selection-too-long-s4-2025--01-update.body.txt': {
      message:
        'SAP refused the request: Length of text symbol P_FLAG exceeds 30 characters',
      adtType: 'ExceptionResourceNotAcceptable',
      namespace: 'com.sap.adt',
    },
    'answers/refusal-text-symbol-key-four-chars-s4-2025--01-update.body.txt': {
      message:
        'SAP refused the request: Cannot parse the source code, due to invalid syntax',
      adtType: 'ExceptionResourceNotAcceptable',
      namespace: 'com.sap.adt',
    },
    'answers/refusal-unittest-run-failing--01-abapunit-runs.body.txt':
      undefined,
    'answers/refusal-unittest-run-failing--02-runs-fa53c505dd7b1fd1abb859f1193d5d44.body.xml':
      undefined,
    'answers/refusal-unittest-run-failing--03-results-fa53c505dd7b1fd1abb859f1193d5d44.body.xml':
      undefined,
    'answers/refusal-validation-name-taken-class--01-validation-objectname.body.xml':
      {
        message:
          'SAP refused the request: Class ZBP_MCP_SHR_I_ROOT already exists',
        adtType: 'InvalidClifName',
        namespace: 'com.sap.adt',
      },
    'answers/refusal-validation-name-taken-ddl--01-ddl-validation.body.xml':
      undefined,
    'answers/refusal-validation-name-taken-domain--01-domains-validation.body.xml':
      {
        message:
          'SAP refused the request: Domain with the name MANDT already exists',
        adtType: 'InvalidObjName',
        namespace: 'com.sap.adt',
      },
    'answers/refusal-validation-name-taken-functiongroup--01-functions-validation.body.xml':
      undefined,
    'answers/refusal-validation-name-taken-table--01-tables-validation.body.xml':
      {
        message:
          'SAP refused the request: Database Table with the name ZMCP_SHR_RTABL already exists',
        adtType: 'InvalidObjName',
        namespace: 'com.sap.adt',
      },
    'answers/refusal-write-not-locked--01-update-source.body.xml': {
      message:
        'SAP refused the request: Resource CLASS ZMCP_BLD_ANSCH01 is not locked (invalid lock handle: ZZ_INVALID_LOCK_HANDLE_0001)',
      adtType: 'ExceptionResourceInvalidLockHandle',
      namespace: 'com.sap.adt',
    },
    'answers/text-elements-function-group-abap-cloud--01-update.body.txt':
      undefined,
    'answers/text-elements-function-group-abap-cloud--02-inactiveobjects.body.xml':
      undefined,
    'answers/text-elements-function-group-abap-cloud--03-activate.body.xml':
      undefined,
    'answers/text-elements-function-group-abap-cloud--04-inactiveobjects.body.xml':
      undefined,
    'answers/type-group-cycle-abap-cloud--01-before.body.xml': {
      message: 'SAP refused the request: %_CZTG3A does not exist',
      adtType: 'ExceptionResourceNotFound',
      namespace: 'com.sap.adt',
    },
    'answers/type-group-cycle-abap-cloud--04-validate-taken.body.xml': {
      message: 'SAP refused the request: SLIS already exists',
      adtType: 'InvalidTypeGroupName',
      namespace: 'com.sap.adt',
    },
    'answers/type-group-cycle-abap-cloud--05-validate-long.body.xml': {
      message:
        'SAP refused the request: Select a name for the type group with a maximum of five characters',
      adtType: 'InvalidTypeGroupName',
      namespace: 'com.sap.adt',
    },
    'answers/type-group-cycle-abap-cloud--06-validate-typedg.body.xml': {
      message: 'SAP refused the request: An exception was raised',
      adtType: 'InvalidTypeGroupName',
      namespace: 'com.sap.adt',
    },
    'answers/type-group-cycle-abap-cloud--07-create.body.xml': {
      message:
        'SAP refused the request: You are not authorized to make changes (authorization object S_DEVELOP)',
      adtType: 'ExceptionResourceNoAuthorization',
      namespace: 'com.sap.adt',
    },
    'answers/type-group-cycle-abap-cloud--08-after-create.body.xml': {
      message: 'SAP refused the request: %_CZTG3A does not exist',
      adtType: 'ExceptionResourceNotFound',
      namespace: 'com.sap.adt',
    },
    'answers/type-group-cycle-s4-2025--01-before.body.xml': {
      message: 'SAP refused the request: %_CZTG3A does not exist',
      adtType: 'ExceptionResourceNotFound',
      namespace: 'com.sap.adt',
    },
    'answers/type-group-cycle-s4-2025--04-validate-taken.body.xml': {
      message: 'SAP refused the request: SLIS already exists',
      adtType: 'InvalidTypeGroupName',
      namespace: 'com.sap.adt',
    },
    'answers/type-group-cycle-s4-2025--05-validate-long.body.xml': {
      message:
        'SAP refused the request: Select a name for the type group of not more than 5 characters',
      adtType: 'InvalidTypeGroupName',
      namespace: 'com.sap.adt',
    },
    'answers/type-group-cycle-s4-2025--06-validate-typedg.body.xml': {
      message: 'SAP refused the request: An exception was raised',
      adtType: 'InvalidTypeGroupName',
      namespace: 'com.sap.adt',
    },
    'answers/type-group-cycle-s4-2025--08-after-create.body.xml': undefined,
    'answers/type-group-cycle-s4-2025--09-meta-inactive.body.xml': undefined,
    'answers/type-group-cycle-s4-2025--10-source-inactive.body.txt': undefined,
    'answers/type-group-cycle-s4-2025--11-source-longpoll.body.txt': undefined,
    'answers/type-group-cycle-s4-2025--12-lock.body.xml': undefined,
    'answers/type-group-cycle-s4-2025--15-activate.body.xml': undefined,
    'answers/type-group-cycle-s4-2025--16-meta-active.body.xml': undefined,
    'answers/type-group-cycle-s4-2025--17-source-active.body.txt': undefined,
    'answers/type-group-cycle-s4-2025--18-versions.body.xml': undefined,
    'answers/type-group-cycle-s4-2025--19-version-source.body.txt': undefined,
    'answers/type-group-cycle-s4-2025--20-final-lock.body.xml': undefined,
    'answers/type-group-cycle-s4-2025--23-after-delete.body.xml': {
      message: 'SAP refused the request: %_CZTG3A does not exist',
      adtType: 'ExceptionResourceNotFound',
      namespace: 'com.sap.adt',
    },
    'answers/type-group-reads-abap-cloud--01-meta-abap-v3.body.xml': undefined,
    'answers/type-group-reads-abap-cloud--02-meta-abap-v2.body.xml': undefined,
    'answers/type-group-reads-abap-cloud--03-meta-abap-none.body.xml':
      undefined,
    'answers/type-group-reads-abap-cloud--04-source-abap.body.txt': undefined,
    'answers/type-group-reads-abap-cloud--05-versions-abap.body.xml': undefined,
    'answers/type-group-reads-abap-cloud--06-quicksearch.body.xml': undefined,
    'answers/type-group-reads-abap-cloud--07-meta-slis-v3.body.xml': undefined,
    'answers/type-group-reads-abap-cloud--08-objectstructure.body.txt':
      undefined,
    'answers/type-group-reads-abap-cloud--09-collection.body.xml': {
      message:
        'SAP refused the request: Parameter typegroupname could not be found.',
      adtType: 'ExceptionParameterNotFound',
      namespace: 'com.sap.adt',
    },
    'answers/type-group-reads-abap-cloud--10-validation-get.body.xml': {
      message:
        'SAP refused the request: Resource controller does not support method GET',
      adtType: 'ExceptionMethodNotSupported',
      namespace: 'com.sap.adt',
    },
    'answers/type-group-reads-abap-cloud--11-quicksearch-Z.body.xml': undefined,
    'answers/type-group-reads-abap-cloud--12-version-source.body.txt':
      undefined,
    'answers/type-group-reads-abap-cloud--13-source-version-active.body.txt':
      undefined,
    'answers/type-group-reads-abap-cloud--14-meta-version-active.body.xml':
      undefined,
    'answers/type-group-reads-abap-cloud--15-meta-upper.body.xml': undefined,
    'answers/type-group-reads-abap-cloud--16-source-upper.body.txt': undefined,
    'answers/type-group-reads-abap-cloud--17-source-longpoll.body.txt':
      undefined,
    'answers/type-group-reads-s4-2025--01-meta-abap-v3.body.xml': undefined,
    'answers/type-group-reads-s4-2025--02-meta-abap-v2.body.xml': undefined,
    'answers/type-group-reads-s4-2025--03-meta-abap-none.body.xml': undefined,
    'answers/type-group-reads-s4-2025--04-source-abap.body.txt': undefined,
    'answers/type-group-reads-s4-2025--05-versions-abap.body.xml': undefined,
    'answers/type-group-reads-s4-2025--06-objectstructure.body.txt': undefined,
    'answers/type-group-reads-s4-2025--07-meta-slis-v3.body.xml': undefined,
    'answers/type-group-reads-s4-2025--08-collection.body.xml': {
      message:
        'SAP refused the request: Parameter typegroupname could not be found.',
      adtType: 'ExceptionParameterNotFound',
      namespace: 'com.sap.adt',
    },
    'answers/type-group-reads-s4-2025--09-validation-get.body.xml': {
      message:
        'SAP refused the request: Resource controller does not support method GET',
      adtType: 'ExceptionMethodNotSupported',
      namespace: 'com.sap.adt',
    },
    'answers/type-group-reads-s4-2025--10-quicksearch.body.xml': undefined,
    'answers/unittest-run-passing--01-abapunit-runs.body.txt': undefined,
    'answers/unittest-run-passing--02-runs-fa53c505dd7b1fd1abb8599833a05d44.body.xml':
      undefined,
    'answers/unittest-run-passing--03-results-fa53c505dd7b1fd1abb8599833a05d44.body.xml':
      undefined,
    'answers/unlock-success--01-unlock.body.txt': undefined,
    'answers/update-source-success--01-lock.body.xml': undefined,
    'answers/update-source-success--02-update-source.body.txt': undefined,
    'answers/update-source-success--03-unlock.body.txt': undefined,
    'answers/validation-name-free-class--01-validation-objectname.body.xml':
      undefined,
    'answers/validation-name-free-ddl--01-ddl-validation.body.xml': undefined,
    'answers/validation-name-free-table--01-tables-validation.body.xml':
      undefined,
    'answers/where-used-scope-class-abap-cloud--01-usagereferences-scope.body.xml':
      undefined,
    'answers/where-used-scope-class-s4-2025--01-usagereferences-scope.body.xml':
      undefined,
    'answers/write-table-settings-s4-2025--01-update.body.txt': undefined,
    'answers/write-text-headings-s4-2025--01-update.body.txt': undefined,
    'answers/write-text-selections-ddic-s4-2025--01-update.body.txt': undefined,
    'answers/write-text-selections-s4-2025--01-update.body.txt': undefined,
    'answers/write-text-symbols-abap-cloud--01-update.body.txt': undefined,
    'answers/write-text-symbols-function-group-s4-2025--01-update.body.txt':
      undefined,
    'debugger/debugger-conversation--01-breakpoints-set.body.xml': undefined,
    'debugger/debugger-conversation--04-listen.body.xml': undefined,
    'debugger/debugger-conversation--05-attach.body.xml': undefined,
    'debugger/debugger-conversation--06-stack.body.xml': undefined,
    'debugger/debugger-conversation--07-children-root.body.xml': undefined,
    'debugger/debugger-conversation--08-children-root-again.body.xml':
      undefined,
    'debugger/debugger-conversation--09-children-me-parameters-locals.body.xml':
      undefined,
    'debugger/debugger-conversation--10-variables-by-name.body.xml': undefined,
    'debugger/debugger-conversation--11-children-ls-row.body.xml': undefined,
    'debugger/debugger-conversation--13-children-lt-rows-1-2-120.body.xml':
      undefined,
    'debugger/debugger-conversation--17-stepinto.body.xml': undefined,
    'debugger/debugger-conversation--18-stack-after-stepinto.body.xml':
      undefined,
    'debugger/debugger-conversation--19-variables-in-double.body.xml':
      undefined,
    'debugger/debugger-conversation--20-stepreturn.body.xml': undefined,
    'debugger/debugger-conversation--21-stack-after-stepreturn.body.xml':
      undefined,
    'debugger/debugger-conversation--22-stepover.body.xml': undefined,
    'debugger/debugger-conversation--23-stack-after-stepover.body.xml':
      undefined,
    'debugger/debugger-conversation--24-stepruntoline-no-uri.body.xml': {
      message: 'SAP refused the request: Parameter uri could not be found.',
      adtType: 'ExceptionParameterNotFound',
      namespace: 'com.sap.adt',
    },
    'debugger/debugger-conversation--25-stepruntoline-after-release.body.xml': {
      message: 'SAP refused the request: Debugging session has been terminated',
      adtType: 'AdiFailed',
      namespace: 'com.sap.adt',
    },
    'debugger/debugger-conversation--26-stack-after-stepruntoline.body.xml': {
      message: 'SAP refused the request: An exception was raised',
      adtType: 'AdtFailed',
      namespace: 'com.sap.adt',
    },
    'debugger/debugger-conversation--27-variables-at-write.body.xml': {
      message: 'SAP refused the request: An exception was raised',
      adtType: 'AdiFailed',
      namespace: 'com.sap.adt',
    },
    'debugger/debugger-conversation--28-detach-method-detach.body.xml': {
      message: "SAP refused the request: Unknown method ''",
      adtType: 'ExceptionInvalidData',
      namespace: 'com.sap.adt',
    },
    'debugger/debugger-conversation--29-stepcontinue.body.xml': {
      message:
        'SAP refused the request: Data is invalid and could not be converted',
      adtType: 'ExceptionInvalidData',
      namespace: 'com.sap.adt',
    },
    'debugger/debugger-conversation--30-stack-after-the-end.body.xml': {
      message: 'SAP refused the request: An exception was raised',
      adtType: 'AdtFailed',
      namespace: 'com.sap.adt',
    },
    'debugger/debugger-conversation--32-breakpoints-clear.body.xml': undefined,
    'debugger/debugger-kinds-and-exception--01-kind-statement-message.body.xml':
      undefined,
    'debugger/debugger-kinds-and-exception--02-kind-statement-with-condition.body.xml':
      undefined,
    'debugger/debugger-kinds-and-exception--03-kind-message-e-type.body.xml':
      undefined,
    'debugger/debugger-kinds-and-exception--04-kind-message-with-condition.body.xml':
      undefined,
    'debugger/debugger-kinds-and-exception--05-kind-exception-with-condition.body.xml':
      undefined,
    'debugger/debugger-kinds-and-exception--06-kind-exception-superclass.body.xml':
      undefined,
    'debugger/debugger-kinds-and-exception--07-kind-exception-unknown-class.body.xml':
      undefined,
    'debugger/debugger-kinds-and-exception--08-kind-badi.body.xml': undefined,
    'debugger/debugger-kinds-and-exception--09-kind-method.body.xml': undefined,
    'debugger/debugger-kinds-and-exception--10-kind-line-in-other-method-include.body.xml':
      undefined,
    'debugger/debugger-kinds-and-exception--11-kinds-clear.body.xml': undefined,
    'debugger/debugger-kinds-and-exception--12-exception-bp-set.body.xml':
      undefined,
    'debugger/debugger-kinds-and-exception--13-listen.body.xml': undefined,
    'debugger/debugger-kinds-and-exception--14-attach.body.xml': undefined,
    'debugger/debugger-kinds-and-exception--15-stack-at-exception.body.xml':
      undefined,
    'debugger/debugger-kinds-and-exception--16-exception-variables.body.xml':
      undefined,
    'debugger/debugger-kinds-and-exception--17-stepcontinue.body.xml': {
      message: 'SAP refused the request: An exception was raised',
      adtType: 'AdiFailed',
      namespace: 'com.sap.adt',
    },
    'debugger/debugger-kinds-and-exception--19-breakpoints-clear.body.xml':
      undefined,
    'debugger/debugger-message-and-objects--01-kinds-accept.body.xml': {
      message: "SAP refused the request: Attribute 'msgTy' expected",
      adtType: 'ExceptionInvalidData',
      namespace: 'com.sap.adt',
    },
    'debugger/debugger-message-and-objects--02-kinds-clear.body.xml': undefined,
    'debugger/debugger-message-and-objects--03-message-bp-set.body.xml':
      undefined,
    'debugger/debugger-message-and-objects--04-listen.body.xml': undefined,
    'debugger/debugger-message-and-objects--05-attach.body.xml': undefined,
    'debugger/debugger-message-and-objects--06-stack-at-message.body.xml':
      undefined,
    'debugger/debugger-message-and-objects--07-tree-depth-0.body.xml':
      undefined,
    'debugger/debugger-message-and-objects--08-tree-depth-1.body.xml':
      undefined,
    'debugger/debugger-message-and-objects--09-tree-depth-2.body.xml':
      undefined,
    'debugger/debugger-message-and-objects--10-tree-depth-3.body.xml':
      undefined,
    'debugger/debugger-message-and-objects--11-variables-by-path.body.xml':
      undefined,
    'debugger/debugger-message-and-objects--12-exception-bp-set.body.xml':
      undefined,
    'debugger/debugger-message-and-objects--13-stepcontinue-to-exception.body.xml':
      {
        message: 'SAP refused the request: An exception was raised',
        adtType: 'AdiFailed',
        namespace: 'com.sap.adt',
      },
    'debugger/debugger-message-and-objects--14-stack-at-exception.body.xml': {
      message: 'SAP refused the request: An exception was raised',
      adtType: 'AdtFailed',
      namespace: 'com.sap.adt',
    },
    'debugger/debugger-message-and-objects--15-stepcontinue.body.xml': {
      message:
        'SAP refused the request: Data is invalid and could not be converted',
      adtType: 'ExceptionInvalidData',
      namespace: 'com.sap.adt',
    },
    'debugger/debugger-message-and-objects--17-breakpoints-clear.body.xml':
      undefined,
    'debugger/debugger-run-to-line--01-breakpoints-set.body.xml': undefined,
    'debugger/debugger-run-to-line--02-listen.body.xml': undefined,
    'debugger/debugger-run-to-line--03-attach.body.xml': undefined,
    'debugger/debugger-run-to-line--04-stack.body.xml': undefined,
    'debugger/debugger-run-to-line--05-stepruntoline.body.xml': undefined,
    'debugger/debugger-run-to-line--06-stack-after-stepruntoline.body.xml':
      undefined,
    'debugger/debugger-run-to-line--07-variables-at-write.body.xml': undefined,
    'debugger/debugger-run-to-line--08-stepcontinue.body.xml': {
      message: 'SAP refused the request: An exception was raised',
      adtType: 'AdiFailed',
      namespace: 'com.sap.adt',
    },
    'debugger/debugger-run-to-line--09-stack-after-the-end.body.xml': {
      message: 'SAP refused the request: An exception was raised',
      adtType: 'AdtFailed',
      namespace: 'com.sap.adt',
    },
    'debugger/debugger-run-to-line--11-breakpoints-clear.body.xml': undefined,
    'debugger/debugger-terminate--01-terminate-debuggee.body.xml': {
      message: 'SAP refused the request: An exception was raised',
      adtType: 'AdiFailed',
      namespace: 'com.sap.adt',
    },
    'debugger/memory-snapshot-list--01-list-of-the-user.body.xml': undefined,
    'debugger/memory-snapshot-list--02-list-of-a-user-with-none.body.xml':
      undefined,
    empty: undefined,
    'not xml': undefined,
    'an exception with text elements': {
      message: 'SAP refused the request: said',
      adtType: 'T',
      namespace: 'N',
    },
    'an exception with message only': {
      message: 'SAP refused the request: m',
      adtType: undefined,
      namespace: undefined,
    },
    'an exception, text root': {
      message:
        'SAP refused the request with an ADT exception document (no message element could be read; see `document`)',
      adtType: undefined,
      namespace: undefined,
    },
    'a conflict, one entry': {
      message:
        'SAP refused the request with an ADT exception document (no message element could be read; see `document`)',
      adtType: undefined,
      namespace: undefined,
    },
    'a conflict, two entries': {
      message:
        'SAP refused the request with an ADT exception document (no message element could be read; see `document`)',
      adtType: undefined,
      namespace: undefined,
    },
    'a conflict, an entry with an element': {
      message:
        'SAP refused the request with an ADT exception document (no message element could be read; see `document`)',
      adtType: undefined,
      namespace: undefined,
    },
    'a lock result': undefined,
    'a lock result, no handle': undefined,
    'system information': undefined,
    'system information, an array': undefined,
    'system information, a string': undefined,
    'system information, broken': undefined,
  },
  'the parser readings answer as before readListenerConflict 1': {
    'answers/activate-group-text-elements-function-group-s4-2025--01-activate.body.txt':
      undefined,
    'answers/activation-class-basis-740--01-activation.body.txt': undefined,
    'answers/activation-class-basis-740--02-inactiveobjects.body.xml':
      undefined,
    'answers/activation-class-basis-740--03-inactiveobjects.body.xml':
      undefined,
    'answers/activation-class-text-elements-s4-2025--01-inactiveobjects.body.xml':
      undefined,
    'answers/activation-class-text-elements-s4-2025--02-activate.body.xml':
      undefined,
    'answers/activation-class-text-elements-s4-2025--03-inactiveobjects.body.xml':
      undefined,
    'answers/activation-class-transportable-s4-2025--01-activation.body.xml':
      undefined,
    'answers/activation-class-transportable-s4-2025--02-inactiveobjects.body.xml':
      undefined,
    'answers/activation-class-transportable-s4-2025--03-inactiveobjects.body.xml':
      undefined,
    'answers/activation-group-alone-s4-2025--01-activation.body.xml': undefined,
    'answers/activation-group-alone-s4-2025--02-inactiveobjects.body.xml':
      undefined,
    'answers/activation-group-alone-s4-2025--03-inactiveobjects.body.xml':
      undefined,
    'answers/activation-group-alone-s4-2025--04-activation.body.xml': undefined,
    'answers/activation-group-alone-s4-2025--05-inactiveobjects.body.xml':
      undefined,
    'answers/activation-group-alone-s4-2025--06-inactiveobjects.body.xml':
      undefined,
    'answers/activation-group-second-step-s4-2025--01-activation.body.xml':
      undefined,
    'answers/activation-group-second-step-s4-2025--02-activation.body.xml':
      undefined,
    'answers/activation-group-second-step-s4-2025--03-inactiveobjects.body.xml':
      undefined,
    'answers/activation-group-second-step-s4-2025--04-inactiveobjects.body.xml':
      undefined,
    'answers/activation-nothing-to-activate--01-activation.body.xml': undefined,
    'answers/activation-preaudit-still-inactive-751--01-activation.body.xml':
      undefined,
    'answers/activation-reactivate-active-s4-2025--01-activation.body.xml':
      undefined,
    'answers/activation-reactivate-active-s4-2025--02-inactiveobjects.body.xml':
      undefined,
    'answers/activation-reactivate-active-s4-2025--03-activation.body.xml':
      undefined,
    'answers/activation-reactivate-active-s4-2025--04-inactiveobjects.body.xml':
      undefined,
    'answers/activation-reactivate-active-s4-2025--05-inactiveobjects.body.xml':
      undefined,
    'answers/activation-runs-absent-751--01-activation.body.txt': undefined,
    'answers/activation-still-inactive--01-activation.body.xml': undefined,
    'answers/activation-success-verdict--01-activation.body.xml': undefined,
    'answers/activation-sync-activated-751--01-activation.body.txt': undefined,
    'answers/activation-table-data-class-refused-abap-cloud--01-activate.body.xml':
      undefined,
    'answers/activation-table-data-class-refused-s4-2025--01-activate.body.xml':
      undefined,
    'answers/atc-worklist-class-abap-cloud--01-customizing.body.xml': undefined,
    'answers/atc-worklist-class-abap-cloud--02-worklist-create.body.txt':
      undefined,
    'answers/atc-worklist-class-abap-cloud--03-run.body.xml': undefined,
    'answers/atc-worklist-class-abap-cloud--04-worklist.body.xml': undefined,
    'answers/atc-worklist-class-s4-2025--01-customizing.body.xml': undefined,
    'answers/atc-worklist-class-s4-2025--02-worklist-create.body.txt':
      undefined,
    'answers/atc-worklist-class-s4-2025--03-run.body.xml': undefined,
    'answers/atc-worklist-class-s4-2025--04-worklist.body.xml': undefined,
    'answers/batch-get-parts-abap-cloud--01-batch.body.txt': undefined,
    'answers/batch-get-parts-s4-2025--01-batch.body.txt': undefined,
    'answers/check-success-verdict--01-checkrun.body.xml': undefined,
    'answers/create-class--01-oo-classes.body.txt': undefined,
    'answers/create-dataelement--01-ddic-dataelements.body.xml': undefined,
    'answers/create-domain--01-ddic-domains.body.xml': undefined,
    'answers/delete-success--01-deletion-delete.body.xml': undefined,
    'answers/deletion-check-allows--01-deletion-check.body.xml': undefined,
    'answers/lock-success--01-lock.body.xml': undefined,
    'answers/navigate-form-abap-cloud--01-target.body.xml': undefined,
    'answers/navigate-form-s4-2025--01-target.body.xml': undefined,
    'answers/navigate-local-class-abap-cloud--01-target.body.xml': undefined,
    'answers/navigate-local-class-with-source-two-includes-abap-cloud--01-target.body.xml':
      undefined,
    'answers/navigate-local-class-without-source-two-includes-abap-cloud--01-target.body.xml':
      undefined,
    'answers/navigate-local-class-with-source-s4-2025--01-target.body.xml':
      undefined,
    'answers/navigate-local-class-with-source-two-includes-s4-2025--01-target.body.xml':
      undefined,
    'answers/navigate-local-class-without-source-s4-2025--01-target.body.xml':
      undefined,
    'answers/navigate-local-method-definition-refused-abap-cloud--01-target.body.xml':
      undefined,
    'answers/navigate-local-method-definition-s4-2025--01-target.body.xml':
      undefined,
    'answers/navigate-local-method-implementation-abap-cloud--01-target.body.xml':
      undefined,
    'answers/navigate-module-abap-cloud--01-target.body.xml': undefined,
    'answers/navigate-type-abap-cloud--01-target.body.xml': undefined,
    'answers/read-application-job-catalog-definition-abap-cloud--01-object.body.txt':
      undefined,
    'answers/read-application-job-catalog-definition-abap-cloud--02-source.body.txt':
      undefined,
    'answers/read-application-job-catalog-definition-s4-2025--01-object.body.txt':
      undefined,
    'answers/read-application-job-catalog-definition-s4-2025--02-source.body.txt':
      undefined,
    'answers/read-application-job-template-definition-abap-cloud--01-object.body.txt':
      undefined,
    'answers/read-application-job-template-definition-abap-cloud--02-source.body.txt':
      undefined,
    'answers/read-application-job-template-definition-s4-2025--01-object.body.txt':
      undefined,
    'answers/read-application-job-template-definition-s4-2025--02-source.body.txt':
      undefined,
    'answers/read-application-log-definition-abap-cloud--01-object.body.txt':
      undefined,
    'answers/read-application-log-definition-abap-cloud--02-source.body.txt':
      undefined,
    'answers/read-application-log-definition-s4-2025--01-object.body.txt':
      undefined,
    'answers/read-application-log-definition-s4-2025--02-source.body.txt':
      undefined,
    'answers/read-behavior-pool-implementations--01-read-source.body.txt':
      undefined,
    'answers/read-class-source-text--01-read-source.body.txt': undefined,
    'answers/read-elementinfo-srvd--01-elementinfo.body.xml': undefined,
    'answers/read-elementinfo-srvd-no-alias--01-elementinfo.body.xml':
      undefined,
    'answers/read-elementinfo-srvd-unknown--01-elementinfo.body.xml': undefined,
    'answers/read-elementinfo-structure--01-elementinfo.body.xml': undefined,
    'answers/read-elementinfo-structure-append--01-elementinfo.body.xml':
      undefined,
    'answers/read-elementinfo-structure-named-include--01-elementinfo.body.xml':
      undefined,
    'answers/read-elementinfo-structure-unknown--01-elementinfo.body.xml':
      undefined,
    'answers/read-empty-package-contents--01-nodestructure.body.txt': undefined,
    'answers/read-empty-package-contents--02-nodestructure.body.txt': undefined,
    'answers/read-function-module-source-text--01-read-source.body.txt':
      undefined,
    'answers/read-keyword-documentation-no-hit-abap-cloud--01-query.body.txt':
      undefined,
    'answers/read-keyword-documentation-no-hit-s4-2025--01-query.body.txt':
      undefined,
    'answers/read-keyword-documentation-query-abap-cloud--01-query.body.txt':
      undefined,
    'answers/read-keyword-documentation-query-s4-2025--01-query.body.txt':
      undefined,
    'answers/read-keyword-documentation-topic-abap-cloud--01-topic.body.txt':
      undefined,
    'answers/read-keyword-documentation-topic-link-abap-cloud--01-topic.body.txt':
      undefined,
    'answers/read-keyword-documentation-topic-link-s4-2025--01-topic.body.txt':
      undefined,
    'answers/read-keyword-documentation-topic-s4-2025--01-topic.body.txt':
      undefined,
    'answers/read-metadata-behavior-definition--01-behaviordefinitions-zmcpshriroot.body.xml':
      undefined,
    'answers/read-metadata-class--01-classes-zbpmcpshriroot.body.xml':
      undefined,
    'answers/read-metadata-ddl--01-sources-zmcpshriroot.body.xml': undefined,
    'answers/read-metadata-function-group--01-groups-zmcpshrfgrp.body.xml':
      undefined,
    'answers/read-metadata-function-module--01-fmodules-zmcpshrfm.body.xml':
      undefined,
    'answers/read-metadata-package--01-packages-zmcpshrpkg.body.xml': undefined,
    'answers/read-metadata-service-definition--01-sources-zmcpshrsrvd01.body.xml':
      undefined,
    'answers/read-metadata-structure--01-structures-zmcpshrstru.body.xml':
      undefined,
    'answers/read-object-tree-structure--01-nodestructure.body.xml': undefined,
    'answers/read-object-tree-structure--02-nodestructure.body.xml': undefined,
    'answers/read-object-tree-structure--03-nodestructure.body.xml': undefined,
    'answers/read-object-tree-structure--04-nodestructure.body.xml': undefined,
    'answers/read-object-tree-structure--05-nodestructure.body.xml': undefined,
    'answers/read-object-tree-structure--06-nodestructure.body.xml': undefined,
    'answers/read-object-tree-structure--07-nodestructure.body.xml': undefined,
    'answers/read-object-tree-structure--08-nodestructure.body.xml': undefined,
    'answers/read-outline-class--01-objectstructure.body.xml': undefined,
    'answers/read-outline-function-group--01-objectstructure.body.xml':
      undefined,
    'answers/read-outline-interface--01-objectstructure.body.xml': undefined,
    'answers/read-outline-local-class--01-objectstructure.body.xml': undefined,
    'answers/read-outline-program--01-objectstructure.body.xml': undefined,
    'answers/read-outline-program-abap-cloud--01-objectstructure.body.xml':
      undefined,
    'answers/read-outline-include-abap-cloud--01-objectstructure.body.xml':
      undefined,
    'answers/read-package-contents-structure--01-nodestructure.body.xml':
      undefined,
    'answers/read-table-metadata-structure--01-tables-zmcpshrrtabl.body.xml':
      undefined,
    'answers/read-table-settings-abap-cloud--01-settings.body.txt': undefined,
    'answers/read-table-settings-s4-2025--01-settings.body.txt': undefined,
    'answers/read-text-headings-column-empty-s4-2025--01-headings.body.txt':
      undefined,
    'answers/read-text-headings-s4-2025--01-headings.body.txt': undefined,
    'answers/read-text-selections-abap-cloud--01-selections.body.txt':
      undefined,
    'answers/read-text-selections-ddic-s4-2025--01-selections.body.txt':
      undefined,
    'answers/read-text-selections-placeholders-s4-2025--01-selections.body.txt':
      undefined,
    'answers/read-text-selections-s4-2025--01-selections.body.txt': undefined,
    'answers/read-text-symbols-empty-s4-2025--01-symbols.body.txt': undefined,
    'answers/read-text-symbols-letter-key-s4-2025--01-symbols.body.txt':
      undefined,
    'answers/read-text-symbols-s4-2025--01-symbols.body.txt': undefined,
    'answers/read-text-symbols-umlauts-s4-2025--01-symbols.body.txt': undefined,
    'answers/read-transport-list-structure--01-cts-transportrequests.body.xml':
      undefined,
    'answers/read-where-used-list-message-s4-2025--01-informationsystem-usagereferences.body.xml':
      undefined,
    'answers/read-where-used-list-structure--01-informationsystem-usagereferences.body.xml':
      undefined,
    'answers/refusal-activation-fails--01-activation.body.xml': undefined,
    'answers/refusal-application-job-catalog-absent-abap-cloud--01-object.body.txt':
      undefined,
    'answers/refusal-application-job-catalog-absent-abap-cloud--02-source.body.txt':
      undefined,
    'answers/refusal-application-job-catalog-absent-s4-2025--01-object.body.txt':
      undefined,
    'answers/refusal-application-job-catalog-absent-s4-2025--02-source.body.txt':
      undefined,
    'answers/refusal-application-job-template-absent-abap-cloud--01-object.body.txt':
      undefined,
    'answers/refusal-application-job-template-absent-abap-cloud--02-source.body.txt':
      undefined,
    'answers/refusal-application-job-template-absent-s4-2025--01-object.body.txt':
      undefined,
    'answers/refusal-application-job-template-absent-s4-2025--02-source.body.txt':
      undefined,
    'answers/refusal-application-log-absent-abap-cloud--01-object.body.txt':
      undefined,
    'answers/refusal-application-log-absent-abap-cloud--02-source.body.txt':
      undefined,
    'answers/refusal-application-log-absent-s4-2025--01-object.body.txt':
      undefined,
    'answers/refusal-application-log-absent-s4-2025--02-source.body.txt':
      undefined,
    'answers/refusal-application-log-name-21-abap-cloud--01-object.body.txt':
      undefined,
    'answers/refusal-application-log-name-21-abap-cloud--02-source.body.txt':
      undefined,
    'answers/refusal-check-nonexistent-object--01-checkrun.body.xml': undefined,
    'answers/refusal-delete-refused--01-deletion-delete.body.xml': undefined,
    'answers/refusal-deletion-check-refuses--01-deletion-check.body.xml':
      undefined,
    'answers/refusal-keyword-documentation-version-1-abap-cloud--01-topic.body.txt':
      undefined,
    'answers/refusal-keyword-documentation-version-1-s4-2025--01-topic.body.txt':
      undefined,
    'answers/refusal-lock-held-by-other--01-lock.body.xml': undefined,
    'answers/refusal-object-not-found--01-read-source.body.xml': undefined,
    'answers/refusal-package-not-found-contents-empty--01-nodestructure.body.txt':
      undefined,
    'answers/refusal-package-not-found-hierarchy-direct--01-nodestructure.body.txt':
      undefined,
    'answers/refusal-package-not-found-objectslist-empty--01-nodestructure.body.txt':
      undefined,
    'answers/refusal-package-not-found-tree--01-packages-zmcpbldnopkg9x.body.xml':
      undefined,
    'answers/refusal-syntax-check--01-checkrun.body.xml': undefined,
    'answers/refusal-table-settings-no-description-s4-2025--01-update.body.txt':
      undefined,
    'answers/refusal-text-heading-key-unknown-s4-2025--01-update.body.txt':
      undefined,
    'answers/refusal-text-selection-key-too-long-s4-2025--01-update.body.txt':
      undefined,
    'answers/refusal-text-selection-too-long-s4-2025--01-update.body.txt':
      undefined,
    'answers/refusal-text-symbol-key-four-chars-s4-2025--01-update.body.txt':
      undefined,
    'answers/refusal-unittest-run-failing--01-abapunit-runs.body.txt':
      undefined,
    'answers/refusal-unittest-run-failing--02-runs-fa53c505dd7b1fd1abb859f1193d5d44.body.xml':
      undefined,
    'answers/refusal-unittest-run-failing--03-results-fa53c505dd7b1fd1abb859f1193d5d44.body.xml':
      undefined,
    'answers/refusal-validation-name-taken-class--01-validation-objectname.body.xml':
      undefined,
    'answers/refusal-validation-name-taken-ddl--01-ddl-validation.body.xml':
      undefined,
    'answers/refusal-validation-name-taken-domain--01-domains-validation.body.xml':
      undefined,
    'answers/refusal-validation-name-taken-functiongroup--01-functions-validation.body.xml':
      undefined,
    'answers/refusal-validation-name-taken-table--01-tables-validation.body.xml':
      undefined,
    'answers/refusal-write-not-locked--01-update-source.body.xml': undefined,
    'answers/text-elements-function-group-abap-cloud--01-update.body.txt':
      undefined,
    'answers/text-elements-function-group-abap-cloud--02-inactiveobjects.body.xml':
      undefined,
    'answers/text-elements-function-group-abap-cloud--03-activate.body.xml':
      undefined,
    'answers/text-elements-function-group-abap-cloud--04-inactiveobjects.body.xml':
      undefined,
    'answers/type-group-cycle-abap-cloud--01-before.body.xml': undefined,
    'answers/type-group-cycle-abap-cloud--04-validate-taken.body.xml':
      undefined,
    'answers/type-group-cycle-abap-cloud--05-validate-long.body.xml': undefined,
    'answers/type-group-cycle-abap-cloud--06-validate-typedg.body.xml':
      undefined,
    'answers/type-group-cycle-abap-cloud--07-create.body.xml': undefined,
    'answers/type-group-cycle-abap-cloud--08-after-create.body.xml': undefined,
    'answers/type-group-cycle-s4-2025--01-before.body.xml': undefined,
    'answers/type-group-cycle-s4-2025--04-validate-taken.body.xml': undefined,
    'answers/type-group-cycle-s4-2025--05-validate-long.body.xml': undefined,
    'answers/type-group-cycle-s4-2025--06-validate-typedg.body.xml': undefined,
    'answers/type-group-cycle-s4-2025--08-after-create.body.xml': undefined,
    'answers/type-group-cycle-s4-2025--09-meta-inactive.body.xml': undefined,
    'answers/type-group-cycle-s4-2025--10-source-inactive.body.txt': undefined,
    'answers/type-group-cycle-s4-2025--11-source-longpoll.body.txt': undefined,
    'answers/type-group-cycle-s4-2025--12-lock.body.xml': undefined,
    'answers/type-group-cycle-s4-2025--15-activate.body.xml': undefined,
    'answers/type-group-cycle-s4-2025--16-meta-active.body.xml': undefined,
    'answers/type-group-cycle-s4-2025--17-source-active.body.txt': undefined,
    'answers/type-group-cycle-s4-2025--18-versions.body.xml': undefined,
    'answers/type-group-cycle-s4-2025--19-version-source.body.txt': undefined,
    'answers/type-group-cycle-s4-2025--20-final-lock.body.xml': undefined,
    'answers/type-group-cycle-s4-2025--23-after-delete.body.xml': undefined,
    'answers/type-group-reads-abap-cloud--01-meta-abap-v3.body.xml': undefined,
    'answers/type-group-reads-abap-cloud--02-meta-abap-v2.body.xml': undefined,
    'answers/type-group-reads-abap-cloud--03-meta-abap-none.body.xml':
      undefined,
    'answers/type-group-reads-abap-cloud--04-source-abap.body.txt': undefined,
    'answers/type-group-reads-abap-cloud--05-versions-abap.body.xml': undefined,
    'answers/type-group-reads-abap-cloud--06-quicksearch.body.xml': undefined,
    'answers/type-group-reads-abap-cloud--07-meta-slis-v3.body.xml': undefined,
    'answers/type-group-reads-abap-cloud--08-objectstructure.body.txt':
      undefined,
    'answers/type-group-reads-abap-cloud--09-collection.body.xml': undefined,
    'answers/type-group-reads-abap-cloud--10-validation-get.body.xml':
      undefined,
    'answers/type-group-reads-abap-cloud--11-quicksearch-Z.body.xml': undefined,
    'answers/type-group-reads-abap-cloud--12-version-source.body.txt':
      undefined,
    'answers/type-group-reads-abap-cloud--13-source-version-active.body.txt':
      undefined,
    'answers/type-group-reads-abap-cloud--14-meta-version-active.body.xml':
      undefined,
    'answers/type-group-reads-abap-cloud--15-meta-upper.body.xml': undefined,
    'answers/type-group-reads-abap-cloud--16-source-upper.body.txt': undefined,
    'answers/type-group-reads-abap-cloud--17-source-longpoll.body.txt':
      undefined,
    'answers/type-group-reads-s4-2025--01-meta-abap-v3.body.xml': undefined,
    'answers/type-group-reads-s4-2025--02-meta-abap-v2.body.xml': undefined,
    'answers/type-group-reads-s4-2025--03-meta-abap-none.body.xml': undefined,
    'answers/type-group-reads-s4-2025--04-source-abap.body.txt': undefined,
    'answers/type-group-reads-s4-2025--05-versions-abap.body.xml': undefined,
    'answers/type-group-reads-s4-2025--06-objectstructure.body.txt': undefined,
    'answers/type-group-reads-s4-2025--07-meta-slis-v3.body.xml': undefined,
    'answers/type-group-reads-s4-2025--08-collection.body.xml': undefined,
    'answers/type-group-reads-s4-2025--09-validation-get.body.xml': undefined,
    'answers/type-group-reads-s4-2025--10-quicksearch.body.xml': undefined,
    'answers/unittest-run-passing--01-abapunit-runs.body.txt': undefined,
    'answers/unittest-run-passing--02-runs-fa53c505dd7b1fd1abb8599833a05d44.body.xml':
      undefined,
    'answers/unittest-run-passing--03-results-fa53c505dd7b1fd1abb8599833a05d44.body.xml':
      undefined,
    'answers/unlock-success--01-unlock.body.txt': undefined,
    'answers/update-source-success--01-lock.body.xml': undefined,
    'answers/update-source-success--02-update-source.body.txt': undefined,
    'answers/update-source-success--03-unlock.body.txt': undefined,
    'answers/validation-name-free-class--01-validation-objectname.body.xml':
      undefined,
    'answers/validation-name-free-ddl--01-ddl-validation.body.xml': undefined,
    'answers/validation-name-free-table--01-tables-validation.body.xml':
      undefined,
    'answers/where-used-scope-class-abap-cloud--01-usagereferences-scope.body.xml':
      undefined,
    'answers/where-used-scope-class-s4-2025--01-usagereferences-scope.body.xml':
      undefined,
    'answers/write-table-settings-s4-2025--01-update.body.txt': undefined,
    'answers/write-text-headings-s4-2025--01-update.body.txt': undefined,
    'answers/write-text-selections-ddic-s4-2025--01-update.body.txt': undefined,
    'answers/write-text-selections-s4-2025--01-update.body.txt': undefined,
    'answers/write-text-symbols-abap-cloud--01-update.body.txt': undefined,
    'answers/write-text-symbols-function-group-s4-2025--01-update.body.txt':
      undefined,
    'debugger/debugger-conversation--01-breakpoints-set.body.xml': undefined,
    'debugger/debugger-conversation--04-listen.body.xml': undefined,
    'debugger/debugger-conversation--05-attach.body.xml': undefined,
    'debugger/debugger-conversation--06-stack.body.xml': undefined,
    'debugger/debugger-conversation--07-children-root.body.xml': undefined,
    'debugger/debugger-conversation--08-children-root-again.body.xml':
      undefined,
    'debugger/debugger-conversation--09-children-me-parameters-locals.body.xml':
      undefined,
    'debugger/debugger-conversation--10-variables-by-name.body.xml': undefined,
    'debugger/debugger-conversation--11-children-ls-row.body.xml': undefined,
    'debugger/debugger-conversation--13-children-lt-rows-1-2-120.body.xml':
      undefined,
    'debugger/debugger-conversation--17-stepinto.body.xml': undefined,
    'debugger/debugger-conversation--18-stack-after-stepinto.body.xml':
      undefined,
    'debugger/debugger-conversation--19-variables-in-double.body.xml':
      undefined,
    'debugger/debugger-conversation--20-stepreturn.body.xml': undefined,
    'debugger/debugger-conversation--21-stack-after-stepreturn.body.xml':
      undefined,
    'debugger/debugger-conversation--22-stepover.body.xml': undefined,
    'debugger/debugger-conversation--23-stack-after-stepover.body.xml':
      undefined,
    'debugger/debugger-conversation--24-stepruntoline-no-uri.body.xml':
      undefined,
    'debugger/debugger-conversation--25-stepruntoline-after-release.body.xml':
      undefined,
    'debugger/debugger-conversation--26-stack-after-stepruntoline.body.xml':
      undefined,
    'debugger/debugger-conversation--27-variables-at-write.body.xml': undefined,
    'debugger/debugger-conversation--28-detach-method-detach.body.xml':
      undefined,
    'debugger/debugger-conversation--29-stepcontinue.body.xml': undefined,
    'debugger/debugger-conversation--30-stack-after-the-end.body.xml':
      undefined,
    'debugger/debugger-conversation--32-breakpoints-clear.body.xml': undefined,
    'debugger/debugger-kinds-and-exception--01-kind-statement-message.body.xml':
      undefined,
    'debugger/debugger-kinds-and-exception--02-kind-statement-with-condition.body.xml':
      undefined,
    'debugger/debugger-kinds-and-exception--03-kind-message-e-type.body.xml':
      undefined,
    'debugger/debugger-kinds-and-exception--04-kind-message-with-condition.body.xml':
      undefined,
    'debugger/debugger-kinds-and-exception--05-kind-exception-with-condition.body.xml':
      undefined,
    'debugger/debugger-kinds-and-exception--06-kind-exception-superclass.body.xml':
      undefined,
    'debugger/debugger-kinds-and-exception--07-kind-exception-unknown-class.body.xml':
      undefined,
    'debugger/debugger-kinds-and-exception--08-kind-badi.body.xml': undefined,
    'debugger/debugger-kinds-and-exception--09-kind-method.body.xml': undefined,
    'debugger/debugger-kinds-and-exception--10-kind-line-in-other-method-include.body.xml':
      undefined,
    'debugger/debugger-kinds-and-exception--11-kinds-clear.body.xml': undefined,
    'debugger/debugger-kinds-and-exception--12-exception-bp-set.body.xml':
      undefined,
    'debugger/debugger-kinds-and-exception--13-listen.body.xml': undefined,
    'debugger/debugger-kinds-and-exception--14-attach.body.xml': undefined,
    'debugger/debugger-kinds-and-exception--15-stack-at-exception.body.xml':
      undefined,
    'debugger/debugger-kinds-and-exception--16-exception-variables.body.xml':
      undefined,
    'debugger/debugger-kinds-and-exception--17-stepcontinue.body.xml':
      undefined,
    'debugger/debugger-kinds-and-exception--19-breakpoints-clear.body.xml':
      undefined,
    'debugger/debugger-message-and-objects--01-kinds-accept.body.xml':
      undefined,
    'debugger/debugger-message-and-objects--02-kinds-clear.body.xml': undefined,
    'debugger/debugger-message-and-objects--03-message-bp-set.body.xml':
      undefined,
    'debugger/debugger-message-and-objects--04-listen.body.xml': undefined,
    'debugger/debugger-message-and-objects--05-attach.body.xml': undefined,
    'debugger/debugger-message-and-objects--06-stack-at-message.body.xml':
      undefined,
    'debugger/debugger-message-and-objects--07-tree-depth-0.body.xml':
      undefined,
    'debugger/debugger-message-and-objects--08-tree-depth-1.body.xml':
      undefined,
    'debugger/debugger-message-and-objects--09-tree-depth-2.body.xml':
      undefined,
    'debugger/debugger-message-and-objects--10-tree-depth-3.body.xml':
      undefined,
    'debugger/debugger-message-and-objects--11-variables-by-path.body.xml':
      undefined,
    'debugger/debugger-message-and-objects--12-exception-bp-set.body.xml':
      undefined,
    'debugger/debugger-message-and-objects--13-stepcontinue-to-exception.body.xml':
      undefined,
    'debugger/debugger-message-and-objects--14-stack-at-exception.body.xml':
      undefined,
    'debugger/debugger-message-and-objects--15-stepcontinue.body.xml':
      undefined,
    'debugger/debugger-message-and-objects--17-breakpoints-clear.body.xml':
      undefined,
    'debugger/debugger-run-to-line--01-breakpoints-set.body.xml': undefined,
    'debugger/debugger-run-to-line--02-listen.body.xml': undefined,
    'debugger/debugger-run-to-line--03-attach.body.xml': undefined,
    'debugger/debugger-run-to-line--04-stack.body.xml': undefined,
    'debugger/debugger-run-to-line--05-stepruntoline.body.xml': undefined,
    'debugger/debugger-run-to-line--06-stack-after-stepruntoline.body.xml':
      undefined,
    'debugger/debugger-run-to-line--07-variables-at-write.body.xml': undefined,
    'debugger/debugger-run-to-line--08-stepcontinue.body.xml': undefined,
    'debugger/debugger-run-to-line--09-stack-after-the-end.body.xml': undefined,
    'debugger/debugger-run-to-line--11-breakpoints-clear.body.xml': undefined,
    'debugger/debugger-terminate--01-terminate-debuggee.body.xml': undefined,
    'debugger/memory-snapshot-list--01-list-of-the-user.body.xml': undefined,
    'debugger/memory-snapshot-list--02-list-of-a-user-with-none.body.xml':
      undefined,
    empty: undefined,
    'not xml': undefined,
    'an exception with text elements': undefined,
    'an exception with message only': undefined,
    'an exception, text root': undefined,
    'a conflict, one entry': {
      conflictText: 'held',
    },
    'a conflict, two entries': {
      conflictText: 'held',
      ideUser: 'U',
    },
    'a conflict, an entry with an element': undefined,
    'a lock result': undefined,
    'a lock result, no handle': undefined,
    'system information': undefined,
    'system information, an array': undefined,
    'system information, a string': undefined,
    'system information, broken': undefined,
  },
  'the parser readings answer as before lockHandleOf 1': {
    'answers/activate-group-text-elements-function-group-s4-2025--01-activate.body.txt':
      '',
    'answers/activation-class-basis-740--01-activation.body.txt': '',
    'answers/activation-class-basis-740--02-inactiveobjects.body.xml': '',
    'answers/activation-class-basis-740--03-inactiveobjects.body.xml': '',
    'answers/activation-class-text-elements-s4-2025--01-inactiveobjects.body.xml':
      '',
    'answers/activation-class-text-elements-s4-2025--02-activate.body.xml': '',
    'answers/activation-class-text-elements-s4-2025--03-inactiveobjects.body.xml':
      '',
    'answers/activation-class-transportable-s4-2025--01-activation.body.xml':
      '',
    'answers/activation-class-transportable-s4-2025--02-inactiveobjects.body.xml':
      '',
    'answers/activation-class-transportable-s4-2025--03-inactiveobjects.body.xml':
      '',
    'answers/activation-group-alone-s4-2025--01-activation.body.xml': '',
    'answers/activation-group-alone-s4-2025--02-inactiveobjects.body.xml': '',
    'answers/activation-group-alone-s4-2025--03-inactiveobjects.body.xml': '',
    'answers/activation-group-alone-s4-2025--04-activation.body.xml': '',
    'answers/activation-group-alone-s4-2025--05-inactiveobjects.body.xml': '',
    'answers/activation-group-alone-s4-2025--06-inactiveobjects.body.xml': '',
    'answers/activation-group-second-step-s4-2025--01-activation.body.xml': '',
    'answers/activation-group-second-step-s4-2025--02-activation.body.xml': '',
    'answers/activation-group-second-step-s4-2025--03-inactiveobjects.body.xml':
      '',
    'answers/activation-group-second-step-s4-2025--04-inactiveobjects.body.xml':
      '',
    'answers/activation-nothing-to-activate--01-activation.body.xml': '',
    'answers/activation-preaudit-still-inactive-751--01-activation.body.xml':
      '',
    'answers/activation-reactivate-active-s4-2025--01-activation.body.xml': '',
    'answers/activation-reactivate-active-s4-2025--02-inactiveobjects.body.xml':
      '',
    'answers/activation-reactivate-active-s4-2025--03-activation.body.xml': '',
    'answers/activation-reactivate-active-s4-2025--04-inactiveobjects.body.xml':
      '',
    'answers/activation-reactivate-active-s4-2025--05-inactiveobjects.body.xml':
      '',
    'answers/activation-runs-absent-751--01-activation.body.txt': '',
    'answers/activation-still-inactive--01-activation.body.xml': '',
    'answers/activation-success-verdict--01-activation.body.xml': '',
    'answers/activation-sync-activated-751--01-activation.body.txt': '',
    'answers/activation-table-data-class-refused-abap-cloud--01-activate.body.xml':
      '',
    'answers/activation-table-data-class-refused-s4-2025--01-activate.body.xml':
      '',
    'answers/atc-worklist-class-abap-cloud--01-customizing.body.xml': '',
    'answers/atc-worklist-class-abap-cloud--02-worklist-create.body.txt': '',
    'answers/atc-worklist-class-abap-cloud--03-run.body.xml': '',
    'answers/atc-worklist-class-abap-cloud--04-worklist.body.xml': '',
    'answers/atc-worklist-class-s4-2025--01-customizing.body.xml': '',
    'answers/atc-worklist-class-s4-2025--02-worklist-create.body.txt': '',
    'answers/atc-worklist-class-s4-2025--03-run.body.xml': '',
    'answers/atc-worklist-class-s4-2025--04-worklist.body.xml': '',
    'answers/batch-get-parts-abap-cloud--01-batch.body.txt': '',
    'answers/batch-get-parts-s4-2025--01-batch.body.txt': '',
    'answers/check-success-verdict--01-checkrun.body.xml': '',
    'answers/create-class--01-oo-classes.body.txt': '',
    'answers/create-dataelement--01-ddic-dataelements.body.xml': '',
    'answers/create-domain--01-ddic-domains.body.xml': '',
    'answers/delete-success--01-deletion-delete.body.xml': '',
    'answers/deletion-check-allows--01-deletion-check.body.xml': '',
    'answers/lock-success--01-lock.body.xml':
      'B92E65858E83454C783181344F429D4BFD8E395D',
    'answers/navigate-form-abap-cloud--01-target.body.xml': '',
    'answers/navigate-form-s4-2025--01-target.body.xml': '',
    'answers/navigate-local-class-abap-cloud--01-target.body.xml': '',
    'answers/navigate-local-class-with-source-two-includes-abap-cloud--01-target.body.xml':
      '',
    'answers/navigate-local-class-without-source-two-includes-abap-cloud--01-target.body.xml':
      '',
    'answers/navigate-local-class-with-source-s4-2025--01-target.body.xml': '',
    'answers/navigate-local-class-with-source-two-includes-s4-2025--01-target.body.xml':
      '',
    'answers/navigate-local-class-without-source-s4-2025--01-target.body.xml':
      '',
    'answers/navigate-local-method-definition-refused-abap-cloud--01-target.body.xml':
      '',
    'answers/navigate-local-method-definition-s4-2025--01-target.body.xml': '',
    'answers/navigate-local-method-implementation-abap-cloud--01-target.body.xml':
      '',
    'answers/navigate-module-abap-cloud--01-target.body.xml': '',
    'answers/navigate-type-abap-cloud--01-target.body.xml': '',
    'answers/read-application-job-catalog-definition-abap-cloud--01-object.body.txt':
      '',
    'answers/read-application-job-catalog-definition-abap-cloud--02-source.body.txt':
      '',
    'answers/read-application-job-catalog-definition-s4-2025--01-object.body.txt':
      '',
    'answers/read-application-job-catalog-definition-s4-2025--02-source.body.txt':
      '',
    'answers/read-application-job-template-definition-abap-cloud--01-object.body.txt':
      '',
    'answers/read-application-job-template-definition-abap-cloud--02-source.body.txt':
      '',
    'answers/read-application-job-template-definition-s4-2025--01-object.body.txt':
      '',
    'answers/read-application-job-template-definition-s4-2025--02-source.body.txt':
      '',
    'answers/read-application-log-definition-abap-cloud--01-object.body.txt':
      '',
    'answers/read-application-log-definition-abap-cloud--02-source.body.txt':
      '',
    'answers/read-application-log-definition-s4-2025--01-object.body.txt': '',
    'answers/read-application-log-definition-s4-2025--02-source.body.txt': '',
    'answers/read-behavior-pool-implementations--01-read-source.body.txt': '',
    'answers/read-class-source-text--01-read-source.body.txt': '',
    'answers/read-elementinfo-srvd--01-elementinfo.body.xml': '',
    'answers/read-elementinfo-srvd-no-alias--01-elementinfo.body.xml': '',
    'answers/read-elementinfo-srvd-unknown--01-elementinfo.body.xml': '',
    'answers/read-elementinfo-structure--01-elementinfo.body.xml': '',
    'answers/read-elementinfo-structure-append--01-elementinfo.body.xml': '',
    'answers/read-elementinfo-structure-named-include--01-elementinfo.body.xml':
      '',
    'answers/read-elementinfo-structure-unknown--01-elementinfo.body.xml': '',
    'answers/read-empty-package-contents--01-nodestructure.body.txt': '',
    'answers/read-empty-package-contents--02-nodestructure.body.txt': '',
    'answers/read-function-module-source-text--01-read-source.body.txt': '',
    'answers/read-keyword-documentation-no-hit-abap-cloud--01-query.body.txt':
      '',
    'answers/read-keyword-documentation-no-hit-s4-2025--01-query.body.txt': '',
    'answers/read-keyword-documentation-query-abap-cloud--01-query.body.txt':
      '',
    'answers/read-keyword-documentation-query-s4-2025--01-query.body.txt': '',
    'answers/read-keyword-documentation-topic-abap-cloud--01-topic.body.txt':
      '',
    'answers/read-keyword-documentation-topic-link-abap-cloud--01-topic.body.txt':
      '',
    'answers/read-keyword-documentation-topic-link-s4-2025--01-topic.body.txt':
      '',
    'answers/read-keyword-documentation-topic-s4-2025--01-topic.body.txt': '',
    'answers/read-metadata-behavior-definition--01-behaviordefinitions-zmcpshriroot.body.xml':
      '',
    'answers/read-metadata-class--01-classes-zbpmcpshriroot.body.xml': '',
    'answers/read-metadata-ddl--01-sources-zmcpshriroot.body.xml': '',
    'answers/read-metadata-function-group--01-groups-zmcpshrfgrp.body.xml': '',
    'answers/read-metadata-function-module--01-fmodules-zmcpshrfm.body.xml': '',
    'answers/read-metadata-package--01-packages-zmcpshrpkg.body.xml': '',
    'answers/read-metadata-service-definition--01-sources-zmcpshrsrvd01.body.xml':
      '',
    'answers/read-metadata-structure--01-structures-zmcpshrstru.body.xml': '',
    'answers/read-object-tree-structure--01-nodestructure.body.xml': '',
    'answers/read-object-tree-structure--02-nodestructure.body.xml': '',
    'answers/read-object-tree-structure--03-nodestructure.body.xml': '',
    'answers/read-object-tree-structure--04-nodestructure.body.xml': '',
    'answers/read-object-tree-structure--05-nodestructure.body.xml': '',
    'answers/read-object-tree-structure--06-nodestructure.body.xml': '',
    'answers/read-object-tree-structure--07-nodestructure.body.xml': '',
    'answers/read-object-tree-structure--08-nodestructure.body.xml': '',
    'answers/read-outline-class--01-objectstructure.body.xml': '',
    'answers/read-outline-function-group--01-objectstructure.body.xml': '',
    'answers/read-outline-interface--01-objectstructure.body.xml': '',
    'answers/read-outline-local-class--01-objectstructure.body.xml': '',
    'answers/read-outline-program--01-objectstructure.body.xml': '',
    'answers/read-outline-program-abap-cloud--01-objectstructure.body.xml': '',
    'answers/read-outline-include-abap-cloud--01-objectstructure.body.xml': '',
    'answers/read-package-contents-structure--01-nodestructure.body.xml': '',
    'answers/read-table-metadata-structure--01-tables-zmcpshrrtabl.body.xml':
      '',
    'answers/read-table-settings-abap-cloud--01-settings.body.txt': '',
    'answers/read-table-settings-s4-2025--01-settings.body.txt': '',
    'answers/read-text-headings-column-empty-s4-2025--01-headings.body.txt': '',
    'answers/read-text-headings-s4-2025--01-headings.body.txt': '',
    'answers/read-text-selections-abap-cloud--01-selections.body.txt': '',
    'answers/read-text-selections-ddic-s4-2025--01-selections.body.txt': '',
    'answers/read-text-selections-placeholders-s4-2025--01-selections.body.txt':
      '',
    'answers/read-text-selections-s4-2025--01-selections.body.txt': '',
    'answers/read-text-symbols-empty-s4-2025--01-symbols.body.txt': '',
    'answers/read-text-symbols-letter-key-s4-2025--01-symbols.body.txt': '',
    'answers/read-text-symbols-s4-2025--01-symbols.body.txt': '',
    'answers/read-text-symbols-umlauts-s4-2025--01-symbols.body.txt': '',
    'answers/read-transport-list-structure--01-cts-transportrequests.body.xml':
      '',
    'answers/read-where-used-list-message-s4-2025--01-informationsystem-usagereferences.body.xml':
      '',
    'answers/read-where-used-list-structure--01-informationsystem-usagereferences.body.xml':
      '',
    'answers/refusal-activation-fails--01-activation.body.xml': '',
    'answers/refusal-application-job-catalog-absent-abap-cloud--01-object.body.txt':
      '',
    'answers/refusal-application-job-catalog-absent-abap-cloud--02-source.body.txt':
      '',
    'answers/refusal-application-job-catalog-absent-s4-2025--01-object.body.txt':
      '',
    'answers/refusal-application-job-catalog-absent-s4-2025--02-source.body.txt':
      '',
    'answers/refusal-application-job-template-absent-abap-cloud--01-object.body.txt':
      '',
    'answers/refusal-application-job-template-absent-abap-cloud--02-source.body.txt':
      '',
    'answers/refusal-application-job-template-absent-s4-2025--01-object.body.txt':
      '',
    'answers/refusal-application-job-template-absent-s4-2025--02-source.body.txt':
      '',
    'answers/refusal-application-log-absent-abap-cloud--01-object.body.txt': '',
    'answers/refusal-application-log-absent-abap-cloud--02-source.body.txt': '',
    'answers/refusal-application-log-absent-s4-2025--01-object.body.txt': '',
    'answers/refusal-application-log-absent-s4-2025--02-source.body.txt': '',
    'answers/refusal-application-log-name-21-abap-cloud--01-object.body.txt':
      '',
    'answers/refusal-application-log-name-21-abap-cloud--02-source.body.txt':
      '',
    'answers/refusal-check-nonexistent-object--01-checkrun.body.xml': '',
    'answers/refusal-delete-refused--01-deletion-delete.body.xml': '',
    'answers/refusal-deletion-check-refuses--01-deletion-check.body.xml': '',
    'answers/refusal-keyword-documentation-version-1-abap-cloud--01-topic.body.txt':
      '',
    'answers/refusal-keyword-documentation-version-1-s4-2025--01-topic.body.txt':
      '',
    'answers/refusal-lock-held-by-other--01-lock.body.xml': '',
    'answers/refusal-object-not-found--01-read-source.body.xml': '',
    'answers/refusal-package-not-found-contents-empty--01-nodestructure.body.txt':
      '',
    'answers/refusal-package-not-found-hierarchy-direct--01-nodestructure.body.txt':
      '',
    'answers/refusal-package-not-found-objectslist-empty--01-nodestructure.body.txt':
      '',
    'answers/refusal-package-not-found-tree--01-packages-zmcpbldnopkg9x.body.xml':
      '',
    'answers/refusal-syntax-check--01-checkrun.body.xml': '',
    'answers/refusal-table-settings-no-description-s4-2025--01-update.body.txt':
      '',
    'answers/refusal-text-heading-key-unknown-s4-2025--01-update.body.txt': '',
    'answers/refusal-text-selection-key-too-long-s4-2025--01-update.body.txt':
      '',
    'answers/refusal-text-selection-too-long-s4-2025--01-update.body.txt': '',
    'answers/refusal-text-symbol-key-four-chars-s4-2025--01-update.body.txt':
      '',
    'answers/refusal-unittest-run-failing--01-abapunit-runs.body.txt': '',
    'answers/refusal-unittest-run-failing--02-runs-fa53c505dd7b1fd1abb859f1193d5d44.body.xml':
      '',
    'answers/refusal-unittest-run-failing--03-results-fa53c505dd7b1fd1abb859f1193d5d44.body.xml':
      '',
    'answers/refusal-validation-name-taken-class--01-validation-objectname.body.xml':
      '',
    'answers/refusal-validation-name-taken-ddl--01-ddl-validation.body.xml': '',
    'answers/refusal-validation-name-taken-domain--01-domains-validation.body.xml':
      '',
    'answers/refusal-validation-name-taken-functiongroup--01-functions-validation.body.xml':
      '',
    'answers/refusal-validation-name-taken-table--01-tables-validation.body.xml':
      '',
    'answers/refusal-write-not-locked--01-update-source.body.xml': '',
    'answers/text-elements-function-group-abap-cloud--01-update.body.txt': '',
    'answers/text-elements-function-group-abap-cloud--02-inactiveobjects.body.xml':
      '',
    'answers/text-elements-function-group-abap-cloud--03-activate.body.xml': '',
    'answers/text-elements-function-group-abap-cloud--04-inactiveobjects.body.xml':
      '',
    'answers/type-group-cycle-abap-cloud--01-before.body.xml': '',
    'answers/type-group-cycle-abap-cloud--04-validate-taken.body.xml': '',
    'answers/type-group-cycle-abap-cloud--05-validate-long.body.xml': '',
    'answers/type-group-cycle-abap-cloud--06-validate-typedg.body.xml': '',
    'answers/type-group-cycle-abap-cloud--07-create.body.xml': '',
    'answers/type-group-cycle-abap-cloud--08-after-create.body.xml': '',
    'answers/type-group-cycle-s4-2025--01-before.body.xml': '',
    'answers/type-group-cycle-s4-2025--04-validate-taken.body.xml': '',
    'answers/type-group-cycle-s4-2025--05-validate-long.body.xml': '',
    'answers/type-group-cycle-s4-2025--06-validate-typedg.body.xml': '',
    'answers/type-group-cycle-s4-2025--08-after-create.body.xml': '',
    'answers/type-group-cycle-s4-2025--09-meta-inactive.body.xml': '',
    'answers/type-group-cycle-s4-2025--10-source-inactive.body.txt': '',
    'answers/type-group-cycle-s4-2025--11-source-longpoll.body.txt': '',
    'answers/type-group-cycle-s4-2025--12-lock.body.xml':
      '0000000000000000000000000000000000000000',
    'answers/type-group-cycle-s4-2025--15-activate.body.xml': '',
    'answers/type-group-cycle-s4-2025--16-meta-active.body.xml': '',
    'answers/type-group-cycle-s4-2025--17-source-active.body.txt': '',
    'answers/type-group-cycle-s4-2025--18-versions.body.xml': '',
    'answers/type-group-cycle-s4-2025--19-version-source.body.txt': '',
    'answers/type-group-cycle-s4-2025--20-final-lock.body.xml':
      '0000000000000000000000000000000000000000',
    'answers/type-group-cycle-s4-2025--23-after-delete.body.xml': '',
    'answers/type-group-reads-abap-cloud--01-meta-abap-v3.body.xml': '',
    'answers/type-group-reads-abap-cloud--02-meta-abap-v2.body.xml': '',
    'answers/type-group-reads-abap-cloud--03-meta-abap-none.body.xml': '',
    'answers/type-group-reads-abap-cloud--04-source-abap.body.txt': '',
    'answers/type-group-reads-abap-cloud--05-versions-abap.body.xml': '',
    'answers/type-group-reads-abap-cloud--06-quicksearch.body.xml': '',
    'answers/type-group-reads-abap-cloud--07-meta-slis-v3.body.xml': '',
    'answers/type-group-reads-abap-cloud--08-objectstructure.body.txt': '',
    'answers/type-group-reads-abap-cloud--09-collection.body.xml': '',
    'answers/type-group-reads-abap-cloud--10-validation-get.body.xml': '',
    'answers/type-group-reads-abap-cloud--11-quicksearch-Z.body.xml': '',
    'answers/type-group-reads-abap-cloud--12-version-source.body.txt': '',
    'answers/type-group-reads-abap-cloud--13-source-version-active.body.txt':
      '',
    'answers/type-group-reads-abap-cloud--14-meta-version-active.body.xml': '',
    'answers/type-group-reads-abap-cloud--15-meta-upper.body.xml': '',
    'answers/type-group-reads-abap-cloud--16-source-upper.body.txt': '',
    'answers/type-group-reads-abap-cloud--17-source-longpoll.body.txt': '',
    'answers/type-group-reads-s4-2025--01-meta-abap-v3.body.xml': '',
    'answers/type-group-reads-s4-2025--02-meta-abap-v2.body.xml': '',
    'answers/type-group-reads-s4-2025--03-meta-abap-none.body.xml': '',
    'answers/type-group-reads-s4-2025--04-source-abap.body.txt': '',
    'answers/type-group-reads-s4-2025--05-versions-abap.body.xml': '',
    'answers/type-group-reads-s4-2025--06-objectstructure.body.txt': '',
    'answers/type-group-reads-s4-2025--07-meta-slis-v3.body.xml': '',
    'answers/type-group-reads-s4-2025--08-collection.body.xml': '',
    'answers/type-group-reads-s4-2025--09-validation-get.body.xml': '',
    'answers/type-group-reads-s4-2025--10-quicksearch.body.xml': '',
    'answers/unittest-run-passing--01-abapunit-runs.body.txt': '',
    'answers/unittest-run-passing--02-runs-fa53c505dd7b1fd1abb8599833a05d44.body.xml':
      '',
    'answers/unittest-run-passing--03-results-fa53c505dd7b1fd1abb8599833a05d44.body.xml':
      '',
    'answers/unlock-success--01-unlock.body.txt': '',
    'answers/update-source-success--01-lock.body.xml':
      '03244DD5957796C90869B37C814C63E409671564',
    'answers/update-source-success--02-update-source.body.txt': '',
    'answers/update-source-success--03-unlock.body.txt': '',
    'answers/validation-name-free-class--01-validation-objectname.body.xml': '',
    'answers/validation-name-free-ddl--01-ddl-validation.body.xml': '',
    'answers/validation-name-free-table--01-tables-validation.body.xml': '',
    'answers/where-used-scope-class-abap-cloud--01-usagereferences-scope.body.xml':
      '',
    'answers/where-used-scope-class-s4-2025--01-usagereferences-scope.body.xml':
      '',
    'answers/write-table-settings-s4-2025--01-update.body.txt': '',
    'answers/write-text-headings-s4-2025--01-update.body.txt': '',
    'answers/write-text-selections-ddic-s4-2025--01-update.body.txt': '',
    'answers/write-text-selections-s4-2025--01-update.body.txt': '',
    'answers/write-text-symbols-abap-cloud--01-update.body.txt': '',
    'answers/write-text-symbols-function-group-s4-2025--01-update.body.txt': '',
    'debugger/debugger-conversation--01-breakpoints-set.body.xml': '',
    'debugger/debugger-conversation--04-listen.body.xml': '',
    'debugger/debugger-conversation--05-attach.body.xml': '',
    'debugger/debugger-conversation--06-stack.body.xml': '',
    'debugger/debugger-conversation--07-children-root.body.xml': '',
    'debugger/debugger-conversation--08-children-root-again.body.xml': '',
    'debugger/debugger-conversation--09-children-me-parameters-locals.body.xml':
      '',
    'debugger/debugger-conversation--10-variables-by-name.body.xml': '',
    'debugger/debugger-conversation--11-children-ls-row.body.xml': '',
    'debugger/debugger-conversation--13-children-lt-rows-1-2-120.body.xml': '',
    'debugger/debugger-conversation--17-stepinto.body.xml': '',
    'debugger/debugger-conversation--18-stack-after-stepinto.body.xml': '',
    'debugger/debugger-conversation--19-variables-in-double.body.xml': '',
    'debugger/debugger-conversation--20-stepreturn.body.xml': '',
    'debugger/debugger-conversation--21-stack-after-stepreturn.body.xml': '',
    'debugger/debugger-conversation--22-stepover.body.xml': '',
    'debugger/debugger-conversation--23-stack-after-stepover.body.xml': '',
    'debugger/debugger-conversation--24-stepruntoline-no-uri.body.xml': '',
    'debugger/debugger-conversation--25-stepruntoline-after-release.body.xml':
      '',
    'debugger/debugger-conversation--26-stack-after-stepruntoline.body.xml': '',
    'debugger/debugger-conversation--27-variables-at-write.body.xml': '',
    'debugger/debugger-conversation--28-detach-method-detach.body.xml': '',
    'debugger/debugger-conversation--29-stepcontinue.body.xml': '',
    'debugger/debugger-conversation--30-stack-after-the-end.body.xml': '',
    'debugger/debugger-conversation--32-breakpoints-clear.body.xml': '',
    'debugger/debugger-kinds-and-exception--01-kind-statement-message.body.xml':
      '',
    'debugger/debugger-kinds-and-exception--02-kind-statement-with-condition.body.xml':
      '',
    'debugger/debugger-kinds-and-exception--03-kind-message-e-type.body.xml':
      '',
    'debugger/debugger-kinds-and-exception--04-kind-message-with-condition.body.xml':
      '',
    'debugger/debugger-kinds-and-exception--05-kind-exception-with-condition.body.xml':
      '',
    'debugger/debugger-kinds-and-exception--06-kind-exception-superclass.body.xml':
      '',
    'debugger/debugger-kinds-and-exception--07-kind-exception-unknown-class.body.xml':
      '',
    'debugger/debugger-kinds-and-exception--08-kind-badi.body.xml': '',
    'debugger/debugger-kinds-and-exception--09-kind-method.body.xml': '',
    'debugger/debugger-kinds-and-exception--10-kind-line-in-other-method-include.body.xml':
      '',
    'debugger/debugger-kinds-and-exception--11-kinds-clear.body.xml': '',
    'debugger/debugger-kinds-and-exception--12-exception-bp-set.body.xml': '',
    'debugger/debugger-kinds-and-exception--13-listen.body.xml': '',
    'debugger/debugger-kinds-and-exception--14-attach.body.xml': '',
    'debugger/debugger-kinds-and-exception--15-stack-at-exception.body.xml': '',
    'debugger/debugger-kinds-and-exception--16-exception-variables.body.xml':
      '',
    'debugger/debugger-kinds-and-exception--17-stepcontinue.body.xml': '',
    'debugger/debugger-kinds-and-exception--19-breakpoints-clear.body.xml': '',
    'debugger/debugger-message-and-objects--01-kinds-accept.body.xml': '',
    'debugger/debugger-message-and-objects--02-kinds-clear.body.xml': '',
    'debugger/debugger-message-and-objects--03-message-bp-set.body.xml': '',
    'debugger/debugger-message-and-objects--04-listen.body.xml': '',
    'debugger/debugger-message-and-objects--05-attach.body.xml': '',
    'debugger/debugger-message-and-objects--06-stack-at-message.body.xml': '',
    'debugger/debugger-message-and-objects--07-tree-depth-0.body.xml': '',
    'debugger/debugger-message-and-objects--08-tree-depth-1.body.xml': '',
    'debugger/debugger-message-and-objects--09-tree-depth-2.body.xml': '',
    'debugger/debugger-message-and-objects--10-tree-depth-3.body.xml': '',
    'debugger/debugger-message-and-objects--11-variables-by-path.body.xml': '',
    'debugger/debugger-message-and-objects--12-exception-bp-set.body.xml': '',
    'debugger/debugger-message-and-objects--13-stepcontinue-to-exception.body.xml':
      '',
    'debugger/debugger-message-and-objects--14-stack-at-exception.body.xml': '',
    'debugger/debugger-message-and-objects--15-stepcontinue.body.xml': '',
    'debugger/debugger-message-and-objects--17-breakpoints-clear.body.xml': '',
    'debugger/debugger-run-to-line--01-breakpoints-set.body.xml': '',
    'debugger/debugger-run-to-line--02-listen.body.xml': '',
    'debugger/debugger-run-to-line--03-attach.body.xml': '',
    'debugger/debugger-run-to-line--04-stack.body.xml': '',
    'debugger/debugger-run-to-line--05-stepruntoline.body.xml': '',
    'debugger/debugger-run-to-line--06-stack-after-stepruntoline.body.xml': '',
    'debugger/debugger-run-to-line--07-variables-at-write.body.xml': '',
    'debugger/debugger-run-to-line--08-stepcontinue.body.xml': '',
    'debugger/debugger-run-to-line--09-stack-after-the-end.body.xml': '',
    'debugger/debugger-run-to-line--11-breakpoints-clear.body.xml': '',
    'debugger/debugger-terminate--01-terminate-debuggee.body.xml': '',
    'debugger/memory-snapshot-list--01-list-of-the-user.body.xml': '',
    'debugger/memory-snapshot-list--02-list-of-a-user-with-none.body.xml': '',
    empty: '',
    'not xml': '',
    'an exception with text elements': '',
    'an exception with message only': '',
    'an exception, text root': '',
    'a conflict, one entry': '',
    'a conflict, two entries': '',
    'a conflict, an entry with an element': '',
    'a lock result': 'H1',
    'a lock result, no handle': '',
    'system information': '',
    'system information, an array': '',
    'system information, a string': '',
    'system information, broken': '',
  },
  'the parser readings answer as before getSystemInformation 1': {
    'answers/activate-group-text-elements-function-group-s4-2025--01-activate.body.txt':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/activation-class-basis-740--01-activation.body.txt':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/activation-class-basis-740--02-inactiveobjects.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/activation-class-basis-740--03-inactiveobjects.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/activation-class-text-elements-s4-2025--01-inactiveobjects.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/activation-class-text-elements-s4-2025--02-activate.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/activation-class-text-elements-s4-2025--03-inactiveobjects.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/activation-class-transportable-s4-2025--01-activation.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/activation-class-transportable-s4-2025--02-inactiveobjects.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/activation-class-transportable-s4-2025--03-inactiveobjects.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/activation-group-alone-s4-2025--01-activation.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/activation-group-alone-s4-2025--02-inactiveobjects.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/activation-group-alone-s4-2025--03-inactiveobjects.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/activation-group-alone-s4-2025--04-activation.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/activation-group-alone-s4-2025--05-inactiveobjects.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/activation-group-alone-s4-2025--06-inactiveobjects.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/activation-group-second-step-s4-2025--01-activation.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/activation-group-second-step-s4-2025--02-activation.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/activation-group-second-step-s4-2025--03-inactiveobjects.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/activation-group-second-step-s4-2025--04-inactiveobjects.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/activation-nothing-to-activate--01-activation.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/activation-preaudit-still-inactive-751--01-activation.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/activation-reactivate-active-s4-2025--01-activation.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/activation-reactivate-active-s4-2025--02-inactiveobjects.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/activation-reactivate-active-s4-2025--03-activation.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/activation-reactivate-active-s4-2025--04-inactiveobjects.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/activation-reactivate-active-s4-2025--05-inactiveobjects.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/activation-runs-absent-751--01-activation.body.txt':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/activation-still-inactive--01-activation.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/activation-success-verdict--01-activation.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/activation-sync-activated-751--01-activation.body.txt':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/activation-table-data-class-refused-abap-cloud--01-activate.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/activation-table-data-class-refused-s4-2025--01-activate.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/atc-worklist-class-abap-cloud--01-customizing.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/atc-worklist-class-abap-cloud--02-worklist-create.body.txt':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/atc-worklist-class-abap-cloud--03-run.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/atc-worklist-class-abap-cloud--04-worklist.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/atc-worklist-class-s4-2025--01-customizing.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/atc-worklist-class-s4-2025--02-worklist-create.body.txt':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/atc-worklist-class-s4-2025--03-run.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/atc-worklist-class-s4-2025--04-worklist.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/batch-get-parts-abap-cloud--01-batch.body.txt':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/batch-get-parts-s4-2025--01-batch.body.txt':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/check-success-verdict--01-checkrun.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/create-class--01-oo-classes.body.txt':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/create-dataelement--01-ddic-dataelements.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/create-domain--01-ddic-domains.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/delete-success--01-deletion-delete.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/deletion-check-allows--01-deletion-check.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/lock-success--01-lock.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/navigate-form-abap-cloud--01-target.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/navigate-form-s4-2025--01-target.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/navigate-local-class-abap-cloud--01-target.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/navigate-local-class-with-source-two-includes-abap-cloud--01-target.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/navigate-local-class-without-source-two-includes-abap-cloud--01-target.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/navigate-local-class-with-source-s4-2025--01-target.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/navigate-local-class-with-source-two-includes-s4-2025--01-target.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/navigate-local-class-without-source-s4-2025--01-target.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/navigate-local-method-definition-refused-abap-cloud--01-target.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/navigate-local-method-definition-s4-2025--01-target.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/navigate-local-method-implementation-abap-cloud--01-target.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/navigate-module-abap-cloud--01-target.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/navigate-type-abap-cloud--01-target.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/read-application-job-catalog-definition-abap-cloud--01-object.body.txt':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/read-application-job-catalog-definition-abap-cloud--02-source.body.txt':
      {
        present: true,
        info: {
          systemID: undefined,
          userName: undefined,
          userFullName: undefined,
          client: undefined,
          language: undefined,
        },
      },
    'answers/read-application-job-catalog-definition-s4-2025--01-object.body.txt':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/read-application-job-catalog-definition-s4-2025--02-source.body.txt':
      {
        present: true,
        info: {
          systemID: undefined,
          userName: undefined,
          userFullName: undefined,
          client: undefined,
          language: undefined,
        },
      },
    'answers/read-application-job-template-definition-abap-cloud--01-object.body.txt':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/read-application-job-template-definition-abap-cloud--02-source.body.txt':
      {
        present: true,
        info: {
          systemID: undefined,
          userName: undefined,
          userFullName: undefined,
          client: undefined,
          language: undefined,
        },
      },
    'answers/read-application-job-template-definition-s4-2025--01-object.body.txt':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/read-application-job-template-definition-s4-2025--02-source.body.txt':
      {
        present: true,
        info: {
          systemID: undefined,
          userName: undefined,
          userFullName: undefined,
          client: undefined,
          language: undefined,
        },
      },
    'answers/read-application-log-definition-abap-cloud--01-object.body.txt':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/read-application-log-definition-abap-cloud--02-source.body.txt': {
      present: true,
      info: {
        systemID: undefined,
        userName: undefined,
        userFullName: undefined,
        client: undefined,
        language: undefined,
      },
    },
    'answers/read-application-log-definition-s4-2025--01-object.body.txt':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/read-application-log-definition-s4-2025--02-source.body.txt': {
      present: true,
      info: {
        systemID: undefined,
        userName: undefined,
        userFullName: undefined,
        client: undefined,
        language: undefined,
      },
    },
    'answers/read-behavior-pool-implementations--01-read-source.body.txt':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/read-class-source-text--01-read-source.body.txt':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/read-elementinfo-srvd--01-elementinfo.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/read-elementinfo-srvd-no-alias--01-elementinfo.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/read-elementinfo-srvd-unknown--01-elementinfo.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/read-elementinfo-structure--01-elementinfo.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/read-elementinfo-structure-append--01-elementinfo.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/read-elementinfo-structure-named-include--01-elementinfo.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/read-elementinfo-structure-unknown--01-elementinfo.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/read-empty-package-contents--01-nodestructure.body.txt':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/read-empty-package-contents--02-nodestructure.body.txt':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/read-function-module-source-text--01-read-source.body.txt':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/read-keyword-documentation-no-hit-abap-cloud--01-query.body.txt':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/read-keyword-documentation-no-hit-s4-2025--01-query.body.txt':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/read-keyword-documentation-query-abap-cloud--01-query.body.txt':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/read-keyword-documentation-query-s4-2025--01-query.body.txt':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/read-keyword-documentation-topic-abap-cloud--01-topic.body.txt':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/read-keyword-documentation-topic-link-abap-cloud--01-topic.body.txt':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/read-keyword-documentation-topic-link-s4-2025--01-topic.body.txt':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/read-keyword-documentation-topic-s4-2025--01-topic.body.txt':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/read-metadata-behavior-definition--01-behaviordefinitions-zmcpshriroot.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/read-metadata-class--01-classes-zbpmcpshriroot.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/read-metadata-ddl--01-sources-zmcpshriroot.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/read-metadata-function-group--01-groups-zmcpshrfgrp.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/read-metadata-function-module--01-fmodules-zmcpshrfm.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/read-metadata-package--01-packages-zmcpshrpkg.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/read-metadata-service-definition--01-sources-zmcpshrsrvd01.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/read-metadata-structure--01-structures-zmcpshrstru.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/read-object-tree-structure--01-nodestructure.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/read-object-tree-structure--02-nodestructure.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/read-object-tree-structure--03-nodestructure.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/read-object-tree-structure--04-nodestructure.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/read-object-tree-structure--05-nodestructure.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/read-object-tree-structure--06-nodestructure.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/read-object-tree-structure--07-nodestructure.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/read-object-tree-structure--08-nodestructure.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/read-outline-class--01-objectstructure.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/read-outline-function-group--01-objectstructure.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/read-outline-interface--01-objectstructure.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/read-outline-local-class--01-objectstructure.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/read-outline-program--01-objectstructure.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/read-outline-program-abap-cloud--01-objectstructure.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/read-outline-include-abap-cloud--01-objectstructure.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/read-package-contents-structure--01-nodestructure.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/read-table-metadata-structure--01-tables-zmcpshrrtabl.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/read-table-settings-abap-cloud--01-settings.body.txt':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/read-table-settings-s4-2025--01-settings.body.txt':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/read-text-headings-column-empty-s4-2025--01-headings.body.txt':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/read-text-headings-s4-2025--01-headings.body.txt':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/read-text-selections-abap-cloud--01-selections.body.txt':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/read-text-selections-ddic-s4-2025--01-selections.body.txt':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/read-text-selections-placeholders-s4-2025--01-selections.body.txt':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/read-text-selections-s4-2025--01-selections.body.txt':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/read-text-symbols-empty-s4-2025--01-symbols.body.txt':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/read-text-symbols-letter-key-s4-2025--01-symbols.body.txt':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/read-text-symbols-s4-2025--01-symbols.body.txt':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/read-text-symbols-umlauts-s4-2025--01-symbols.body.txt':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/read-transport-list-structure--01-cts-transportrequests.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/read-where-used-list-message-s4-2025--01-informationsystem-usagereferences.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/read-where-used-list-structure--01-informationsystem-usagereferences.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/refusal-activation-fails--01-activation.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/refusal-application-job-catalog-absent-abap-cloud--01-object.body.txt':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/refusal-application-job-catalog-absent-abap-cloud--02-source.body.txt':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/refusal-application-job-catalog-absent-s4-2025--01-object.body.txt':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/refusal-application-job-catalog-absent-s4-2025--02-source.body.txt':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/refusal-application-job-template-absent-abap-cloud--01-object.body.txt':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/refusal-application-job-template-absent-abap-cloud--02-source.body.txt':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/refusal-application-job-template-absent-s4-2025--01-object.body.txt':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/refusal-application-job-template-absent-s4-2025--02-source.body.txt':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/refusal-application-log-absent-abap-cloud--01-object.body.txt':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/refusal-application-log-absent-abap-cloud--02-source.body.txt':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/refusal-application-log-absent-s4-2025--01-object.body.txt':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/refusal-application-log-absent-s4-2025--02-source.body.txt':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/refusal-application-log-name-21-abap-cloud--01-object.body.txt':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/refusal-application-log-name-21-abap-cloud--02-source.body.txt':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/refusal-check-nonexistent-object--01-checkrun.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/refusal-delete-refused--01-deletion-delete.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/refusal-deletion-check-refuses--01-deletion-check.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/refusal-keyword-documentation-version-1-abap-cloud--01-topic.body.txt':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/refusal-keyword-documentation-version-1-s4-2025--01-topic.body.txt':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/refusal-lock-held-by-other--01-lock.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/refusal-object-not-found--01-read-source.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/refusal-package-not-found-contents-empty--01-nodestructure.body.txt':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/refusal-package-not-found-hierarchy-direct--01-nodestructure.body.txt':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/refusal-package-not-found-objectslist-empty--01-nodestructure.body.txt':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/refusal-package-not-found-tree--01-packages-zmcpbldnopkg9x.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/refusal-syntax-check--01-checkrun.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/refusal-table-settings-no-description-s4-2025--01-update.body.txt':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/refusal-text-heading-key-unknown-s4-2025--01-update.body.txt':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/refusal-text-selection-key-too-long-s4-2025--01-update.body.txt':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/refusal-text-selection-too-long-s4-2025--01-update.body.txt':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/refusal-text-symbol-key-four-chars-s4-2025--01-update.body.txt':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/refusal-unittest-run-failing--01-abapunit-runs.body.txt':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/refusal-unittest-run-failing--02-runs-fa53c505dd7b1fd1abb859f1193d5d44.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/refusal-unittest-run-failing--03-results-fa53c505dd7b1fd1abb859f1193d5d44.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/refusal-validation-name-taken-class--01-validation-objectname.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/refusal-validation-name-taken-ddl--01-ddl-validation.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/refusal-validation-name-taken-domain--01-domains-validation.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/refusal-validation-name-taken-functiongroup--01-functions-validation.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/refusal-validation-name-taken-table--01-tables-validation.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/refusal-write-not-locked--01-update-source.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/text-elements-function-group-abap-cloud--01-update.body.txt':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/text-elements-function-group-abap-cloud--02-inactiveobjects.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/text-elements-function-group-abap-cloud--03-activate.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/text-elements-function-group-abap-cloud--04-inactiveobjects.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/type-group-cycle-abap-cloud--01-before.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/type-group-cycle-abap-cloud--04-validate-taken.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/type-group-cycle-abap-cloud--05-validate-long.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/type-group-cycle-abap-cloud--06-validate-typedg.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/type-group-cycle-abap-cloud--07-create.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/type-group-cycle-abap-cloud--08-after-create.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/type-group-cycle-s4-2025--01-before.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/type-group-cycle-s4-2025--04-validate-taken.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/type-group-cycle-s4-2025--05-validate-long.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/type-group-cycle-s4-2025--06-validate-typedg.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/type-group-cycle-s4-2025--08-after-create.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/type-group-cycle-s4-2025--09-meta-inactive.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/type-group-cycle-s4-2025--10-source-inactive.body.txt':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/type-group-cycle-s4-2025--11-source-longpoll.body.txt':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/type-group-cycle-s4-2025--12-lock.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/type-group-cycle-s4-2025--15-activate.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/type-group-cycle-s4-2025--16-meta-active.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/type-group-cycle-s4-2025--17-source-active.body.txt':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/type-group-cycle-s4-2025--18-versions.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/type-group-cycle-s4-2025--19-version-source.body.txt':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/type-group-cycle-s4-2025--20-final-lock.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/type-group-cycle-s4-2025--23-after-delete.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/type-group-reads-abap-cloud--01-meta-abap-v3.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/type-group-reads-abap-cloud--02-meta-abap-v2.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/type-group-reads-abap-cloud--03-meta-abap-none.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/type-group-reads-abap-cloud--04-source-abap.body.txt':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/type-group-reads-abap-cloud--05-versions-abap.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/type-group-reads-abap-cloud--06-quicksearch.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/type-group-reads-abap-cloud--07-meta-slis-v3.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/type-group-reads-abap-cloud--08-objectstructure.body.txt':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/type-group-reads-abap-cloud--09-collection.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/type-group-reads-abap-cloud--10-validation-get.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/type-group-reads-abap-cloud--11-quicksearch-Z.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/type-group-reads-abap-cloud--12-version-source.body.txt':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/type-group-reads-abap-cloud--13-source-version-active.body.txt':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/type-group-reads-abap-cloud--14-meta-version-active.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/type-group-reads-abap-cloud--15-meta-upper.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/type-group-reads-abap-cloud--16-source-upper.body.txt':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/type-group-reads-abap-cloud--17-source-longpoll.body.txt':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/type-group-reads-s4-2025--01-meta-abap-v3.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/type-group-reads-s4-2025--02-meta-abap-v2.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/type-group-reads-s4-2025--03-meta-abap-none.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/type-group-reads-s4-2025--04-source-abap.body.txt':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/type-group-reads-s4-2025--05-versions-abap.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/type-group-reads-s4-2025--06-objectstructure.body.txt':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/type-group-reads-s4-2025--07-meta-slis-v3.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/type-group-reads-s4-2025--08-collection.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/type-group-reads-s4-2025--09-validation-get.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/type-group-reads-s4-2025--10-quicksearch.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/unittest-run-passing--01-abapunit-runs.body.txt':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/unittest-run-passing--02-runs-fa53c505dd7b1fd1abb8599833a05d44.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/unittest-run-passing--03-results-fa53c505dd7b1fd1abb8599833a05d44.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/unlock-success--01-unlock.body.txt':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/update-source-success--01-lock.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/update-source-success--02-update-source.body.txt':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/update-source-success--03-unlock.body.txt':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/validation-name-free-class--01-validation-objectname.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/validation-name-free-ddl--01-ddl-validation.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/validation-name-free-table--01-tables-validation.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/where-used-scope-class-abap-cloud--01-usagereferences-scope.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/where-used-scope-class-s4-2025--01-usagereferences-scope.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/write-table-settings-s4-2025--01-update.body.txt':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/write-text-headings-s4-2025--01-update.body.txt':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/write-text-selections-ddic-s4-2025--01-update.body.txt':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/write-text-selections-s4-2025--01-update.body.txt':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/write-text-symbols-abap-cloud--01-update.body.txt':
      'systeminformation answered 200 with a body that is not a JSON object',
    'answers/write-text-symbols-function-group-s4-2025--01-update.body.txt':
      'systeminformation answered 200 with a body that is not a JSON object',
    'debugger/debugger-conversation--01-breakpoints-set.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'debugger/debugger-conversation--04-listen.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'debugger/debugger-conversation--05-attach.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'debugger/debugger-conversation--06-stack.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'debugger/debugger-conversation--07-children-root.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'debugger/debugger-conversation--08-children-root-again.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'debugger/debugger-conversation--09-children-me-parameters-locals.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'debugger/debugger-conversation--10-variables-by-name.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'debugger/debugger-conversation--11-children-ls-row.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'debugger/debugger-conversation--13-children-lt-rows-1-2-120.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'debugger/debugger-conversation--17-stepinto.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'debugger/debugger-conversation--18-stack-after-stepinto.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'debugger/debugger-conversation--19-variables-in-double.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'debugger/debugger-conversation--20-stepreturn.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'debugger/debugger-conversation--21-stack-after-stepreturn.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'debugger/debugger-conversation--22-stepover.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'debugger/debugger-conversation--23-stack-after-stepover.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'debugger/debugger-conversation--24-stepruntoline-no-uri.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'debugger/debugger-conversation--25-stepruntoline-after-release.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'debugger/debugger-conversation--26-stack-after-stepruntoline.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'debugger/debugger-conversation--27-variables-at-write.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'debugger/debugger-conversation--28-detach-method-detach.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'debugger/debugger-conversation--29-stepcontinue.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'debugger/debugger-conversation--30-stack-after-the-end.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'debugger/debugger-conversation--32-breakpoints-clear.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'debugger/debugger-kinds-and-exception--01-kind-statement-message.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'debugger/debugger-kinds-and-exception--02-kind-statement-with-condition.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'debugger/debugger-kinds-and-exception--03-kind-message-e-type.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'debugger/debugger-kinds-and-exception--04-kind-message-with-condition.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'debugger/debugger-kinds-and-exception--05-kind-exception-with-condition.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'debugger/debugger-kinds-and-exception--06-kind-exception-superclass.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'debugger/debugger-kinds-and-exception--07-kind-exception-unknown-class.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'debugger/debugger-kinds-and-exception--08-kind-badi.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'debugger/debugger-kinds-and-exception--09-kind-method.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'debugger/debugger-kinds-and-exception--10-kind-line-in-other-method-include.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'debugger/debugger-kinds-and-exception--11-kinds-clear.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'debugger/debugger-kinds-and-exception--12-exception-bp-set.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'debugger/debugger-kinds-and-exception--13-listen.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'debugger/debugger-kinds-and-exception--14-attach.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'debugger/debugger-kinds-and-exception--15-stack-at-exception.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'debugger/debugger-kinds-and-exception--16-exception-variables.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'debugger/debugger-kinds-and-exception--17-stepcontinue.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'debugger/debugger-kinds-and-exception--19-breakpoints-clear.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'debugger/debugger-message-and-objects--01-kinds-accept.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'debugger/debugger-message-and-objects--02-kinds-clear.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'debugger/debugger-message-and-objects--03-message-bp-set.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'debugger/debugger-message-and-objects--04-listen.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'debugger/debugger-message-and-objects--05-attach.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'debugger/debugger-message-and-objects--06-stack-at-message.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'debugger/debugger-message-and-objects--07-tree-depth-0.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'debugger/debugger-message-and-objects--08-tree-depth-1.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'debugger/debugger-message-and-objects--09-tree-depth-2.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'debugger/debugger-message-and-objects--10-tree-depth-3.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'debugger/debugger-message-and-objects--11-variables-by-path.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'debugger/debugger-message-and-objects--12-exception-bp-set.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'debugger/debugger-message-and-objects--13-stepcontinue-to-exception.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'debugger/debugger-message-and-objects--14-stack-at-exception.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'debugger/debugger-message-and-objects--15-stepcontinue.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'debugger/debugger-message-and-objects--17-breakpoints-clear.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'debugger/debugger-run-to-line--01-breakpoints-set.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'debugger/debugger-run-to-line--02-listen.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'debugger/debugger-run-to-line--03-attach.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'debugger/debugger-run-to-line--04-stack.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'debugger/debugger-run-to-line--05-stepruntoline.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'debugger/debugger-run-to-line--06-stack-after-stepruntoline.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'debugger/debugger-run-to-line--07-variables-at-write.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'debugger/debugger-run-to-line--08-stepcontinue.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'debugger/debugger-run-to-line--09-stack-after-the-end.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'debugger/debugger-run-to-line--11-breakpoints-clear.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'debugger/debugger-terminate--01-terminate-debuggee.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'debugger/memory-snapshot-list--01-list-of-the-user.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'debugger/memory-snapshot-list--02-list-of-a-user-with-none.body.xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    empty:
      'systeminformation answered 200 with a body that is not a JSON object',
    'not xml':
      'systeminformation answered 200 with a body that is not a JSON object',
    'an exception with text elements':
      'systeminformation answered 200 with a body that is not a JSON object',
    'an exception with message only':
      'systeminformation answered 200 with a body that is not a JSON object',
    'an exception, text root':
      'systeminformation answered 200 with a body that is not a JSON object',
    'a conflict, one entry':
      'systeminformation answered 200 with a body that is not a JSON object',
    'a conflict, two entries':
      'systeminformation answered 200 with a body that is not a JSON object',
    'a conflict, an entry with an element':
      'systeminformation answered 200 with a body that is not a JSON object',
    'a lock result':
      'systeminformation answered 200 with a body that is not a JSON object',
    'a lock result, no handle':
      'systeminformation answered 200 with a body that is not a JSON object',
    'system information': {
      present: true,
      info: {
        systemID: 'ABC',
        userName: 'U',
        userFullName: undefined,
        client: '100',
        language: undefined,
      },
    },
    'system information, an array':
      'systeminformation answered 200 with a body that is not a JSON object',
    'system information, a string':
      'systeminformation answered 200 with a body that is not a JSON object',
    'system information, broken':
      'systeminformation answered 200 with a body that is not a JSON object',
  },
};
