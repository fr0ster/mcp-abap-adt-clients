import type { Mock } from 'node:test';
import { describe, it } from 'node:test';
import type { IAbapConnection } from '@mcp-abap-adt/interfaces-adt-connection';
import { create as createBehaviorDefinition } from '../../../core/behaviorDefinition/create';
import { createMetadataExtension } from '../../../core/metadataExtension/create';
import { AdtPackage } from '../../../core/package/AdtPackage';
import { createPackage } from '../../../core/package/create';
import { packageDocuments } from '../../../core/package/types';
import { AdtProgram } from '../../../core/program/AdtProgram';
import { create as createProgram } from '../../../core/program/create';
import { programDocuments } from '../../../core/program/types';
import { AdtServiceBinding } from '../../../core/service/AdtService';
import { serviceDocuments } from '../../../core/service/types';
import { headersFor, headersOf } from '../../helpers/adtHeaders';
import { assertContains, assertNotContains } from '../../helpers/assertions';
import { callsOf, mockFn, resolves, returns } from '../../helpers/mockFn';

/**
 * Master/original language wiring (fr0ster/mcp-abap-adt#105).
 *
 * create payloads must carry the configured master language in BOTH
 * adtcore:language and adtcore:masterLanguage, and write neither when unset —
 * SAP then takes the logon language (fr0ster/mcp-abap-adt#348).
 * High-level handlers resolve config.masterLanguage ?? systemContext.masterLanguage.
 */
describe('masterLanguage on create', () => {
  function mockConnection() {
    return {
      makeAdtRequest: resolves(mockFn(), { status: 201, data: '' }),
      setSessionType: mockFn(),
      getSessionId: returns(mockFn(), 'sess'),
    } as unknown as IAbapConnection;
  }

  function bodyOf(connection: IAbapConnection): string {
    const call = callsOf(
      connection.makeAdtRequest as Mock<(...args: any[]) => any>,
    )[0][0];
    return String(call.data);
  }

  describe('low-level program create', () => {
    it('uses the given language for both language attributes', async () => {
      const c = mockConnection();
      await createProgram(c, headersFor('AdtProgram.create'), {
        programName: 'ZTEST',
        packageName: '$TMP',
        masterLanguage: 'ZH',
      });
      const body = bodyOf(c);
      assertContains(body, 'adtcore:language="ZH"');
      assertContains(body, 'adtcore:masterLanguage="ZH"');
    });

    it('writes no language when none is provided', async () => {
      const c = mockConnection();
      await createProgram(c, headersFor('AdtProgram.create'), {
        programName: 'ZTEST',
        packageName: '$TMP',
      });
      const body = bodyOf(c);
      assertNotContains(body, 'adtcore:language=');
      assertNotContains(body, 'adtcore:masterLanguage=');
    });
  });

  describe('low-level metadataExtension create', () => {
    it('uses the language for BOTH attributes (no hardcoded EN language)', async () => {
      const c = mockConnection();
      await createMetadataExtension(
        c,
        headersFor('AdtMetadataExtension.create'),
        {
          name: 'ZMDE',
          packageName: '$TMP',
          description: 'x',
          masterLanguage: 'ZH',
        },
      );
      const body = bodyOf(c);
      assertContains(body, 'adtcore:language="ZH"');
      assertContains(body, 'adtcore:masterLanguage="ZH"');
    });
  });

  describe('low-level behaviorDefinition create', () => {
    it('uses the language for both attributes, none otherwise', async () => {
      const c1 = mockConnection();
      await createBehaviorDefinition(
        c1,
        headersFor('AdtBehaviorDefinition.create'),
        {
          name: 'ZBDEF',
          package: '$TMP',
          description: 'x',
          implementationType: 'managed',
          language: 'ZH',
        } as never,
      );
      assertContains(bodyOf(c1), 'adtcore:masterLanguage="ZH"');
      assertContains(bodyOf(c1), 'adtcore:language="ZH"');

      const c2 = mockConnection();
      await createBehaviorDefinition(
        c2,
        headersFor('AdtBehaviorDefinition.create'),
        {
          name: 'ZBDEF',
          package: '$TMP',
          description: 'x',
          implementationType: 'managed',
        } as never,
      );
      assertNotContains(bodyOf(c2), 'adtcore:masterLanguage=');
    });
  });

  describe('ServiceBinding honours the global systemContext override', () => {
    /**
     * A catalogue the create's first step accepts.
     *
     * `create()` asks the system which binding variants it offers before
     * posting anything — a POST for a variant the system does not have answers
     * something a caller cannot act on. The generic mock above answers every
     * request with an empty body, which reads as "this system offers none", so
     * these two cases need a catalogue that lists ODATA V4.
     */
    const BINDING_TYPES =
      '<nameditem:namedItemList xmlns:nameditem="http://www.sap.com/adt/nameditems">' +
      '<nameditem:namedItem><nameditem:name>ODATA</nameditem:name>' +
      '<nameditem:description>1</nameditem:description>' +
      '<nameditem:data>ODATA V4</nameditem:data></nameditem:namedItem>' +
      '</nameditem:namedItemList>';

    function bindingConnection(): IAbapConnection {
      return {
        makeAdtRequest: mockFn(async (request: { url?: string }) =>
          String(request?.url ?? '').includes('bindingtypes')
            ? { status: 200, data: BINDING_TYPES }
            : { status: 201, data: '' },
        ),
        setSessionType: mockFn(),
        getSessionId: returns(mockFn(), 'sess'),
      } as unknown as IAbapConnection;
    }

    function bindingBody(connection: IAbapConnection): string {
      const call = callsOf(
        connection.makeAdtRequest as Mock<(...args: any[]) => any>,
      ).find((c) => String(c[0]?.data).includes('srvb:serviceBinding'));
      return String(call?.[0]?.data);
    }

    const baseParams = {
      bindingName: 'ZSB',
      packageName: '$TMP',
      description: 'x',
      serviceDefinitionName: 'ZSD',
      serviceName: 'ZSRV',
      serviceVersion: '0001',
      bindingVariant: 'ODATA_V4_UI',
    } as never;

    it('uses systemContext.masterLanguage (global option) when params omit it', async () => {
      const c = bindingConnection();
      const binding = new AdtServiceBinding(c, {
        systemContext: {
          masterLanguage: 'FR',
        },
        results: serviceDocuments,
      });
      // `createServiceBinding` is gone: it and `create` were one request under
      // two names, and the pair existed only because the second answered the
      // envelope. `create` is the member now.
      await binding.create(baseParams, {
        headers: headersOf(binding, 'create'),
      });
      assertContains(bindingBody(c), 'adtcore:masterLanguage="FR"');
    });

    it('explicit params.masterLanguage overrides the global option', async () => {
      const c = bindingConnection();
      const binding = new AdtServiceBinding(c, {
        systemContext: {
          masterLanguage: 'FR',
        },
        results: serviceDocuments,
      });
      await binding.create(
        {
          ...(baseParams as object),
          masterLanguage: 'ZH',
        } as never,
        { headers: headersOf(binding, 'create') },
      );
      assertContains(bindingBody(c), 'adtcore:masterLanguage="ZH"');
    });
  });

  describe('package create master language', () => {
    function pkgBody(connection: IAbapConnection): string {
      const call = callsOf(
        connection.makeAdtRequest as Mock<(...args: any[]) => any>,
      ).find((c) => String(c[0]?.data).includes('pak:package'));
      return String(call?.[0]?.data);
    }

    const baseParams = {
      package_name: 'ZAC_PKG_ML',
      super_package: 'ZLOCAL',
      description: 'master language probe',
      software_component: 'ZLOCAL',
      record_changes: false,
    };
    const baseConfig = {
      packageName: 'ZAC_PKG_ML',
      superPackage: 'ZLOCAL',
      description: 'master language probe',
      softwareComponent: 'ZLOCAL',
      responsible: 'TESTUSER',
    };

    it('high-level: config language in both attributes', async () => {
      const c = mockConnection();
      await new AdtPackage(c, {
        systemContext: {},
        results: packageDocuments,
      }).create(
        {
          ...baseConfig,
          masterLanguage: 'DE',
        } as never,
        {
          headers: headersOf(
            new AdtPackage(c, { systemContext: {}, results: packageDocuments }),
            'create',
          ),
        },
      );
      assertContains(pkgBody(c), 'adtcore:language="DE"');
      assertContains(pkgBody(c), 'adtcore:masterLanguage="DE"');
    });
    it('high-level: systemContext fallback', async () => {
      const c = mockConnection();
      await new AdtPackage(c, {
        systemContext: { masterLanguage: 'IT' },
        results: packageDocuments,
      }).create(
        {
          ...baseConfig,
        } as never,
        {
          headers: headersOf(
            new AdtPackage(c, {
              systemContext: { masterLanguage: 'IT' },
              results: packageDocuments,
            }),
            'create',
          ),
        },
      );
      assertContains(pkgBody(c), 'adtcore:language="IT"');
      assertContains(pkgBody(c), 'adtcore:masterLanguage="IT"');
    });
    it('high-level: config overrides systemContext', async () => {
      const c = mockConnection();
      await new AdtPackage(c, {
        systemContext: { masterLanguage: 'IT' },
        results: packageDocuments,
      }).create(
        {
          ...baseConfig,
          masterLanguage: 'FR',
        } as never,
        {
          headers: headersOf(
            new AdtPackage(c, {
              systemContext: { masterLanguage: 'IT' },
              results: packageDocuments,
            }),
            'create',
          ),
        },
      );
      assertContains(pkgBody(c), 'adtcore:language="FR"');
      assertContains(pkgBody(c), 'adtcore:masterLanguage="FR"');
    });
    it('high-level: neither set -> no language', async () => {
      const c = mockConnection();
      await new AdtPackage(c, {
        systemContext: {},
        results: packageDocuments,
      }).create({ ...baseConfig } as never, {
        headers: headersOf(
          new AdtPackage(c, { systemContext: {}, results: packageDocuments }),
          'create',
        ),
      });
      assertNotContains(pkgBody(c), 'adtcore:language=');
      assertNotContains(pkgBody(c), 'adtcore:masterLanguage=');
    });
    it('high-level: empty config falls through to systemContext', async () => {
      const c = mockConnection();
      await new AdtPackage(c, {
        systemContext: { masterLanguage: 'IT' },
        results: packageDocuments,
      }).create(
        {
          ...baseConfig,
          masterLanguage: '',
        } as never,
        {
          headers: headersOf(
            new AdtPackage(c, {
              systemContext: { masterLanguage: 'IT' },
              results: packageDocuments,
            }),
            'create',
          ),
        },
      );
      assertContains(pkgBody(c), 'adtcore:language="IT"');
      assertContains(pkgBody(c), 'adtcore:masterLanguage="IT"');
    });
    it('high-level: whitespace config falls through to systemContext', async () => {
      const c = mockConnection();
      await new AdtPackage(c, {
        systemContext: { masterLanguage: 'IT' },
        results: packageDocuments,
      }).create(
        {
          ...baseConfig,
          masterLanguage: '   ',
        } as never,
        {
          headers: headersOf(
            new AdtPackage(c, {
              systemContext: { masterLanguage: 'IT' },
              results: packageDocuments,
            }),
            'create',
          ),
        },
      );
      assertContains(pkgBody(c), 'adtcore:language="IT"');
      assertContains(pkgBody(c), 'adtcore:masterLanguage="IT"');
    });
    it('high-level: surrounding spaces are trimmed', async () => {
      const c = mockConnection();
      await new AdtPackage(c, {
        systemContext: {},
        results: packageDocuments,
      }).create(
        {
          ...baseConfig,
          masterLanguage: ' DE ',
        } as never,
        {
          headers: headersOf(
            new AdtPackage(c, { systemContext: {}, results: packageDocuments }),
            'create',
          ),
        },
      );
      assertContains(pkgBody(c), 'adtcore:language="DE"');
      assertContains(pkgBody(c), 'adtcore:masterLanguage="DE"');
    });
    it('low-level: blank -> no language, surrounding spaces trimmed', async () => {
      const c1 = mockConnection();
      await createPackage(c1, headersFor('AdtPackage.create'), {
        ...baseParams,
        master_language: '   ',
      } as never);
      assertNotContains(pkgBody(c1), 'adtcore:language=');
      assertNotContains(pkgBody(c1), 'adtcore:masterLanguage=');
      const c2 = mockConnection();
      await createPackage(c2, headersFor('AdtPackage.create'), {
        ...baseParams,
        master_language: ' DE ',
      } as never);
      assertContains(pkgBody(c2), 'adtcore:language="DE"');
      assertContains(pkgBody(c2), 'adtcore:masterLanguage="DE"');
    });
  });

  describe('high-level AdtProgram.create resolution', () => {
    it('uses systemContext.masterLanguage when config omits it', async () => {
      const c = mockConnection();
      const program = new AdtProgram(c, {
        systemContext: { masterLanguage: 'IT' },
        results: programDocuments,
      });
      await program.create(
        { programName: 'ZTEST', packageName: '$TMP' },
        { headers: headersOf(program, 'create') },
      );
      assertContains(bodyOf(c), 'adtcore:masterLanguage="IT"');
    });

    it('config.masterLanguage overrides systemContext', async () => {
      const c = mockConnection();
      const program = new AdtProgram(c, {
        systemContext: { masterLanguage: 'IT' },
        results: programDocuments,
      });
      await program.create(
        {
          programName: 'ZTEST',
          packageName: '$TMP',
          masterLanguage: 'FR',
        },
        { headers: headersOf(program, 'create') },
      );
      assertContains(bodyOf(c), 'adtcore:masterLanguage="FR"');
    });

    it('writes no language with none anywhere', async () => {
      const c = mockConnection();
      const program = new AdtProgram(c, {
        systemContext: {},
        results: programDocuments,
      });
      await program.create(
        { programName: 'ZTEST', packageName: '$TMP' },
        { headers: headersOf(program, 'create') },
      );
      assertNotContains(bodyOf(c), 'adtcore:masterLanguage=');
    });
  });
});
