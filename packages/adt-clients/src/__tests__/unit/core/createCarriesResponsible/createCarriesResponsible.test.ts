import { describe, it } from 'node:test';
import type { IAbapConnection } from '@mcp-abap-adt/interfaces-adt-connection';
import { AdtClient } from '../../../../clients/AdtClient';
import { create as createAccessControl } from '../../../../core/accessControl/create';
import { AdtBehaviorImplementation } from '../../../../core/behaviorImplementation/AdtBehaviorImplementation';
import { classDocuments } from '../../../../core/class/types';
import { AdtInclude } from '../../../../core/include/AdtInclude';
import { create as createInclude } from '../../../../core/include/create';
import { includeDocuments } from '../../../../core/include/types';
import { AdtMessageClass } from '../../../../core/messageClass/AdtMessageClass';
import { messageClassDocuments } from '../../../../core/messageClass/types';
import { create as createServiceDefinition } from '../../../../core/serviceDefinition/create';
import { create as createTransformation } from '../../../../core/transformation/create';
import { headersFor, headersOf } from '../../../helpers/adtHeaders';
import { assertContains, assertNotContains } from '../../../helpers/assertions';
import { each } from '../../../helpers/eachTitle';

// A create must carry the responsible person and the master system it has, and
// must not write an empty attribute for one it lacks.

function recorder(): { conn: IAbapConnection; bodies: string[] } {
  const bodies: string[] = [];
  const conn = {
    makeAdtRequest: async (o: { data?: unknown }) => {
      bodies.push(String(o.data ?? ''));
      return { status: 200, statusText: 'OK', headers: {}, data: '' };
    },
    setSessionType: () => {},
  } as unknown as IAbapConnection;
  return { conn, bodies };
}

const CTX = { responsible: 'DEVELOPER', masterSystem: 'SID' };

describe('message class create', () => {
  const config = {
    name: 'ZMC',
    description: 'd',
    packageName: 'ZPKG',
  };

  it('carries the context responsible and master system', async () => {
    const { conn, bodies } = recorder();
    await new AdtMessageClass(conn, {
      systemContext: CTX,
      results: messageClassDocuments,
    }).create(config, {
      headers: headersOf(
        new AdtMessageClass(conn, {
          systemContext: CTX,
          results: messageClassDocuments,
        }),
        'create',
      ),
    });
    assertContains(bodies[0], 'adtcore:responsible="DEVELOPER"');
    assertContains(bodies[0], 'adtcore:masterSystem="SID"');
  });

  it('writes neither attribute for an empty-string context', async () => {
    const { conn, bodies } = recorder();
    await new AdtMessageClass(conn, {
      systemContext: {
        responsible: '',
        masterSystem: '',
      },
      results: messageClassDocuments,
    }).create(config, {
      headers: headersOf(
        new AdtMessageClass(conn, {
          systemContext: {
            responsible: '',
            masterSystem: '',
          },
          results: messageClassDocuments,
        }),
        'create',
      ),
    });
    assertNotContains(bodies[0], 'adtcore:responsible');
    assertNotContains(bodies[0], 'adtcore:masterSystem');
  });

  it('writes neither attribute when the context has none', async () => {
    const { conn, bodies } = recorder();
    await new AdtMessageClass(conn, { results: messageClassDocuments }).create(
      config,
      {
        headers: headersOf(
          new AdtMessageClass(conn, { results: messageClassDocuments }),
          'create',
        ),
      },
    );
    assertNotContains(bodies[0], 'adtcore:responsible');
    assertNotContains(bodies[0], 'adtcore:masterSystem');
  });
});

each(describe, [
  [
    'service definition',
    (c: IAbapConnection, responsible?: string) =>
      createServiceDefinition(c, headersFor('AdtServiceDefinition.create'), {
        service_definition_name: 'ZSRVD',
        package_name: 'ZPKG',
        responsible,
      } as never),
  ],
  [
    'transformation',
    (c: IAbapConnection, responsible?: string) =>
      createTransformation(c, headersFor('AdtTransformation.create'), {
        transformation_name: 'ZXSLT',
        transformation_type: 'XSLT_Program',
        package_name: 'ZPKG',
        responsible,
      } as never),
  ],
  [
    'access control',
    (c: IAbapConnection, responsible?: string) =>
      createAccessControl(c, headersFor('AdtAccessControl.create'), {
        access_control_name: 'ZDCL',
        package_name: 'ZPKG',
        responsible,
      } as never),
  ],
])('%s create', (_name, run) => {
  it('writes no empty responsible attribute when there is none', async () => {
    const { conn, bodies } = recorder();
    await run(conn, undefined);
    assertNotContains(bodies[0], 'adtcore:responsible');
  });

  it('escapes the values it writes', async () => {
    const { conn, bodies } = recorder();
    await run(conn, 'A&"B');
    assertContains(bodies[0], 'adtcore:responsible="A&amp;&quot;B"');
  });

  it('writes the responsible person when set', async () => {
    const { conn, bodies } = recorder();
    await run(conn, 'DEVELOPER');
    assertContains(bodies[0], 'adtcore:responsible="DEVELOPER"');
  });
});

// A class create sends no adtcore:responsible: SAP stores that attribute as
// the class's creator (createdBy) and records the logon user as responsible
// whatever is sent. Measured on-premise 2026-10-04.
describe('class create', () => {
  const config = { className: 'ZCL_X', packageName: 'ZPKG', description: 'd' };

  it('sends no responsible from the system context', async () => {
    const { conn, bodies } = recorder();
    await new AdtClient(conn, undefined, { ...CTX } as never)
      .getClass()
      .create(config as never, {
        headers: headersOf(
          new AdtClient(conn, undefined, { ...CTX } as never).getClass(),
          'create',
        ),
      });
    assertNotContains(bodies[0], 'adtcore:responsible');
    assertContains(bodies[0], 'adtcore:masterSystem="SID"');
  });

  it('sends no responsible from the config', async () => {
    const { conn, bodies } = recorder();
    await new AdtClient(conn, undefined, { ...CTX } as never)
      .getClass()
      .create({ ...config, responsible: 'OTHER' } as never, {
        headers: headersOf(
          new AdtClient(conn, undefined, { ...CTX } as never).getClass(),
          'create',
        ),
      });
    assertNotContains(bodies[0], 'adtcore:responsible');
    assertNotContains(bodies[0], 'OTHER');
  });
});

describe('behavior implementation create through the client', () => {
  it('carries the client master system like a class create', async () => {
    const { conn, bodies } = recorder();
    const client = new AdtClient(conn, undefined, {
      ...CTX,
    } as never);
    await client.getBehaviorImplementation().create(
      {
        className: 'ZBP_I_X',
        packageName: 'ZPKG',
        description: 'd',
      } as never,
      { headers: headersOf(client.getBehaviorImplementation(), 'create') },
    );
    assertNotContains(bodies[0], 'adtcore:responsible');
    assertContains(bodies[0], 'adtcore:masterSystem="SID"');
  });

  it('the class itself, without a context, sends neither', async () => {
    const { conn, bodies } = recorder();
    await new AdtBehaviorImplementation(conn, {
      results: classDocuments,
    }).create(
      {
        className: 'ZBP_I_X',
        packageName: 'ZPKG',
        description: 'd',
      } as never,
      {
        headers: headersOf(
          new AdtBehaviorImplementation(conn, { results: classDocuments }),
          'create',
        ),
      },
    );
    assertNotContains(bodies[0], 'adtcore:responsible');
    assertNotContains(bodies[0], 'adtcore:masterSystem');
  });
});

describe('include create', () => {
  const config = { includeName: 'ZINC', packageName: 'ZPKG' };

  it('carries the context responsible and master system', async () => {
    const { conn, bodies } = recorder();
    await new AdtInclude(conn, {
      results: includeDocuments,
      systemContext: CTX,
    }).create(config, {
      headers: headersOf(
        new AdtInclude(conn, { results: includeDocuments, systemContext: CTX }),
        'create',
      ),
    });
    assertContains(bodies[0], 'adtcore:responsible="DEVELOPER"');
    assertContains(bodies[0], 'adtcore:masterSystem="SID"');
  });

  it('carries the client context when obtained through the client', async () => {
    const { conn, bodies } = recorder();
    await new AdtClient(conn, undefined, { ...CTX } as never)
      .getInclude()
      .create(config, {
        headers: headersOf(
          new AdtClient(conn, undefined, { ...CTX } as never).getInclude(),
          'create',
        ),
      });
    assertContains(bodies[0], 'adtcore:responsible="DEVELOPER"');
    assertContains(bodies[0], 'adtcore:masterSystem="SID"');
  });

  it('low-level create writes none when absent', async () => {
    const { conn, bodies } = recorder();
    await createInclude(conn, headersFor('AdtInclude.create'), {
      includeName: 'ZINC',
      packageName: 'ZPKG',
    });
    assertNotContains(bodies[0], 'adtcore:responsible');
  });
});
