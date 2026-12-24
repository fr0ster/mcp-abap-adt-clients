/**
 * A call the variant does not serve does not compile (review focus 2 of the
 * ADT type codes plan). Each `@ts-expect-error` is a call the ADT type tables
 * refuse for the receiver's variant; `npm run test:check` fails when one of
 * them compiles, and the call beside it that the tables serve must compile.
 * The legacy override's checks are in `adt-clients-legacy`.
 *
 * Type-level: the checks sit in a function nothing calls. The one runtime
 * assertion keeps Jest from reporting an empty file.
 */

import assert from 'node:assert/strict';
import { it } from 'node:test';
import type { AdtApiWithIn, AdtOperation } from '@mcp-abap-adt/interfaces-adt';
import type { IAbapConnection } from '@mcp-abap-adt/interfaces-adt-connection';
import type { AdtClient } from '../../../clients/AdtClient';
import type {
  AdtClientCloud,
  AdtClientOnPrem,
} from '../../../clients/AdtClientVariants';
import type { AdtExecutor } from '../../../clients/AdtExecutor';
import { createAdtClient } from '../../../clients/createAdtClient';
import type {
  AdtModernVariant,
  AdtPerformingVariantsIn,
  IAdtServedOn,
} from '../../../clients/variant';
import type { AdobeFormValues, AdtAdobeForm } from '../../../core/adobeForm';
import { buildObjectUri } from '../../../utils/activationUtils';

async function variantGates(
  onprem: AdtClientOnPrem,
  cloud: AdtClientCloud,
  modern: AdtClient,
  basis740: AdtClient<'basis740'>,
  connection: IAbapConnection,
  fromConfig: AdtModernVariant,
  executor: AdtExecutor,
  executor740: AdtExecutor<'basis740'>,
): Promise<void> {
  // The executors and runners are gated by `run`, `profile` and the unit-test
  // operations: the modern variant runs, profiles and polls…
  await executor.getClassExecutor().run({ className: 'ZCL_GATE' });
  await executor.getClassTestRunner().getStatus('RUN');
  await executor.getFunctionModuleTestRunner().run('Z_FM_GATE');
  // …and 7.40 does none of it.
  // @ts-expect-error -- ADT_TYPES_BASIS_740's `CLAS/OC` lists no `run`
  await executor740.getClassExecutor().run({ className: 'ZCL_GATE' });
  // @ts-expect-error -- ADT_TYPES_BASIS_740's `CLAS/OC` lists no `unitTestStatus`
  await executor740.getClassTestRunner().getStatus('RUN');
  // @ts-expect-error -- ADT_TYPES_BASIS_740's `FUGR/FF` lists no `unitTestRun`
  await executor740.getFunctionModuleTestRunner().run('Z_FM_GATE');

  // A factory the variant lacks: 7.40's table has no `table`.
  onprem.getTable();
  cloud.getTable();
  modern.getTable();
  // @ts-expect-error -- ADT_TYPES_BASIS_740 serves no `table` API
  basis740.getTable();
  // @ts-expect-error -- ADT_TYPES_BASIS_740 serves no `package` API
  basis740.getPackage();

  // An operation the API lacks: a program include has no check — on any
  // variant.
  // @ts-expect-error -- `include` lists no `check`
  onprem.getInclude().check;
  // An include's main programs: both modern tables list `mainPrograms` since
  // interfaces-adt 34.2.0 (its cloud `PROG/I` row), so the modern default
  // serves it too.
  await onprem.getInclude().readMainPrograms({ includeName: 'ZGATE_INC' });
  await cloud.getInclude().readMainPrograms({ includeName: 'ZGATE_INC' });
  await modern.getInclude().readMainPrograms({ includeName: 'ZGATE_INC' });
  // The versions of an include, a function group and a service binding: only
  // ADT_TYPES_ONPREM lists them (interfaces-adt 34.5.0), so the cloud client
  // and the modern default are refused.
  await onprem.getInclude().getVersions({ includeName: 'ZGATE_INC' });
  await onprem.getInclude().getVersionSource('/x');
  await onprem.getFunctionGroup().getVersions({ functionGroupName: 'ZFG' });
  await onprem.getFunctionGroup().getVersionSource('/x');
  await onprem.getServiceBinding().getVersions({ bindingName: 'ZSB' });
  await onprem.getServiceBinding().getVersionSource('/x');
  // @ts-expect-error -- ADT_TYPES_CLOUD's `PROG/I` lists no `versions`
  await cloud.getInclude().getVersions({ includeName: 'ZGATE_INC' });
  // @ts-expect-error -- ADT_TYPES_CLOUD's `PROG/I` lists no `versions`
  await modern.getInclude().getVersionSource('/x');
  // @ts-expect-error -- ADT_TYPES_CLOUD's `FUGR/F` lists no `versions`
  await cloud.getFunctionGroup().getVersions({ functionGroupName: 'ZFG' });
  // @ts-expect-error -- ADT_TYPES_CLOUD's `FUGR/F` lists no `versions`
  await modern.getFunctionGroup().getVersionSource('/x');
  // @ts-expect-error -- ADT_TYPES_CLOUD's `SRVB/SVB` lists no `versions`
  await cloud.getServiceBinding().getVersions({ bindingName: 'ZSB' });
  // @ts-expect-error -- ADT_TYPES_CLOUD's `SRVB/SVB` lists no `versions`
  await modern.getServiceBinding().getVersionSource('/x');
  // ADT_TYPES_BASIS_740 lists `versions` for `PROG/I` and `FUGR/F` too
  // (interfaces-adt 34.7.0, measured on 7.40 SP04), not for `SRVB/SVB`.
  await basis740.getInclude().getVersions({ includeName: 'ZGATE_INC' });
  await basis740.getInclude().getVersionSource('/x');
  await basis740.getFunctionGroup().getVersions({ functionGroupName: 'ZFG' });
  await basis740.getFunctionGroup().getVersionSource('/x');
  // The version lists of a domain and a data element: only ADT_TYPES_ONPREM
  // lists `versionList` for them (interfaces-adt 34.6.0), and neither has a
  // `getVersionSource` — SAP refuses an entry's content.
  await onprem.getDomain().getVersions({ domainName: 'ZDO' });
  await onprem.getDataElement().getVersions({ dataElementName: 'ZDE' });
  // @ts-expect-error -- ADT_TYPES_CLOUD's `DOMA/DD` lists no `versionList`
  await cloud.getDomain().getVersions({ domainName: 'ZDO' });
  // @ts-expect-error -- ADT_TYPES_CLOUD's `DTEL/DE` lists no `versionList`
  await modern.getDataElement().getVersions({ dataElementName: 'ZDE' });
  // @ts-expect-error -- a domain's version content is refused: no member
  await onprem.getDomain().getVersionSource('/x');
  // @ts-expect-error -- a data element's version content is refused: no member
  await onprem.getDataElement().getVersionSource('/x');
  // …and one the API lacks on one variant: 7.40's `ddl` lists no `versions`.
  await onprem.getDdl().getVersions({ ddlName: 'ZI_GATE' });
  // @ts-expect-error -- ADT_TYPES_BASIS_740's `ddl` lists no `versions`
  await basis740.getDdl().getVersions({ ddlName: 'ZI_GATE' });

  // Type groups: on premise every member; on ABAP Cloud validation, the reads
  // and the versions, and no write (the cloud row of ADT_TYPES_CLOUD).
  const tg = { typeGroupName: 'ZTG' };
  const tgHeaders = { headers: { accept: 'a', contentType: 'c' } };
  const tgCreate = { typeGroupName: 'ZTG', packageName: 'ZPKG' };
  const tgWrite = { ...tgHeaders, lockHandle: 'L', source: 'TYPE-POOL ztg .' };
  const tgOnPrem = onprem.getTypeGroup();
  await tgOnPrem.create(tgCreate, tgHeaders);
  await tgOnPrem.update(tg, tgWrite);
  await tgOnPrem.lock(tg);
  await tgOnPrem.unlock(tg, 'L');
  await tgOnPrem.activate(tg, tgHeaders);
  await tgOnPrem.delete(tg, { ...tgHeaders, lockHandle: 'L' });
  // @ts-expect-error -- the delete runs under the caller's lock
  await tgOnPrem.delete(tg, tgHeaders);
  const tgCloud = cloud.getTypeGroup();
  await tgCloud.validate(tg);
  await tgCloud.readMetadata(tg);
  await tgCloud.read(tg);
  await tgCloud.getVersions(tg);
  await tgCloud.getVersionSource('/x');
  // @ts-expect-error -- ADT_TYPES_CLOUD's `TYPE/DG` lists no `create`
  await tgCloud.create(tgCreate, tgHeaders);
  // @ts-expect-error -- ADT_TYPES_CLOUD's `TYPE/DG` lists no `update`
  await tgCloud.update(tg, tgWrite);
  // @ts-expect-error -- ADT_TYPES_CLOUD's `TYPE/DG` lists no `lock`
  await tgCloud.lock(tg);
  // @ts-expect-error -- ADT_TYPES_CLOUD's `TYPE/DG` lists no `unlock`
  await tgCloud.unlock(tg, 'L');
  // @ts-expect-error -- ADT_TYPES_CLOUD's `TYPE/DG` lists no `activate`
  await tgCloud.activate(tg, tgHeaders);
  // @ts-expect-error -- ADT_TYPES_CLOUD's `TYPE/DG` lists no `delete`
  await tgCloud.delete(tg, { ...tgHeaders, lockHandle: 'L' });
  // @ts-expect-error -- ADT_TYPES_BASIS_740 serves no `typeGroup`
  basis740.getTypeGroup();

  // Adobe forms: on premise only. The cloud row has none, so neither the
  // factory nor the class compiles there.
  onprem.getAdobeForm();
  // @ts-expect-error -- ADT_TYPES_CLOUD serves no `adobeForm`
  cloud.getAdobeForm();
  // @ts-expect-error -- the modern client may be the cloud
  modern.getAdobeForm();
  // @ts-expect-error -- ADT_TYPES_BASIS_740 serves no `adobeForm`
  basis740.getAdobeForm();
  // @ts-expect-error -- an Adobe form handler is not typed for the cloud
  type CloudForm = AdtAdobeForm<AdobeFormValues, 'cloud'>;
  const cloudForm: CloudForm | undefined = undefined;
  assert.equal(cloudForm, undefined);

  // A metadata write: on premise only for a program, on both modern variants
  // for the other four, and on no 7.40 client, whose table lists none.
  const write = {
    headers: { accept: 'a', contentType: 'c' },
    lockHandle: 'L',
    source: '<x/>',
  };
  const program = { programName: 'ZGATE' };
  await onprem.getProgram().updateMetadata(program, write);
  const cloudProgram = cloud.getProgram();
  // @ts-expect-error -- ADT_TYPES_CLOUD's `PROG/P` lists no `updateMetadata`
  await cloudProgram.updateMetadata(program, write);
  const modernProgram = modern.getProgram();
  // @ts-expect-error -- the default variant is served what both tables list
  await modernProgram.updateMetadata(program, write);
  const fm = { functionGroupName: 'ZFG_GATE', functionModuleName: 'Z_FM' };
  await modern.getClass().updateMetadata({ className: 'ZCL_GATE' }, write);
  await modern.getInterface().updateMetadata({ interfaceName: 'ZIF' }, write);
  await modern.getFunctionModule().updateMetadata(fm, write);
  await modern.getDdl().updateMetadata({ ddlName: 'ZI_GATE' }, write);
  // The function group's is gated too, and every table lists it.
  const group = { functionGroupName: 'ZFG_GATE' };
  await modern.getFunctionGroup().updateMetadata(group, write);
  await cloud.getFunctionGroup().updateMetadata(group, write);
  await basis740.getFunctionGroup().updateMetadata(group, write);
  const class740 = basis740.getClass();
  // @ts-expect-error -- ADT_TYPES_BASIS_740's `CLAS/OC` lists no updateMetadata
  await class740.updateMetadata({ className: 'ZCL_GATE' }, write);
  const interface740 = basis740.getInterface();
  // @ts-expect-error -- ADT_TYPES_BASIS_740's `INTF/OI` lists no updateMetadata
  await interface740.updateMetadata({ interfaceName: 'ZIF' }, write);
  const fm740 = basis740.getFunctionModule();
  // @ts-expect-error -- ADT_TYPES_BASIS_740's `FUGR/FF` lists no updateMetadata
  await fm740.updateMetadata(fm, write);
  const ddl740 = basis740.getDdl();
  // @ts-expect-error -- ADT_TYPES_BASIS_740's `DDLS/DF` lists no updateMetadata
  await ddl740.updateMetadata({ ddlName: 'ZI_GATE' }, write);

  // The second batch: the eight on both modern variants, the include on
  // premise only, none on 7.40 — and the append structure, which shares
  // `TABL/DS` with the structure and has no `updateMetadata` of its own.
  await onprem
    .getAccessControl()
    .updateMetadata({ accessControlName: 'ZGATE' }, write);
  await cloud
    .getAccessControl()
    .updateMetadata({ accessControlName: 'ZGATE' }, write);
  await modern
    .getAccessControl()
    .updateMetadata({ accessControlName: 'ZGATE' }, write);
  // @ts-expect-error -- ADT_TYPES_BASIS_740 serves no `accessControl`: the factory is refused, so no member is reached
  basis740.getAccessControl();
  await onprem.getMetadataExtension().updateMetadata({ name: 'ZGATE' }, write);
  await cloud.getMetadataExtension().updateMetadata({ name: 'ZGATE' }, write);
  await modern.getMetadataExtension().updateMetadata({ name: 'ZGATE' }, write);
  // @ts-expect-error -- ADT_TYPES_BASIS_740 serves no `metadataExtension`: the factory is refused, so no member is reached
  basis740.getMetadataExtension();
  await onprem.getBehaviorDefinition().updateMetadata({ name: 'ZGATE' }, write);
  await cloud.getBehaviorDefinition().updateMetadata({ name: 'ZGATE' }, write);
  await modern.getBehaviorDefinition().updateMetadata({ name: 'ZGATE' }, write);
  // @ts-expect-error -- ADT_TYPES_BASIS_740 serves no `behaviorDefinition`: the factory is refused, so no member is reached
  basis740.getBehaviorDefinition();
  await onprem
    .getServiceDefinition()
    .updateMetadata({ serviceDefinitionName: 'ZGATE' }, write);
  await cloud
    .getServiceDefinition()
    .updateMetadata({ serviceDefinitionName: 'ZGATE' }, write);
  await modern
    .getServiceDefinition()
    .updateMetadata({ serviceDefinitionName: 'ZGATE' }, write);
  // @ts-expect-error -- ADT_TYPES_BASIS_740 serves no `serviceDefinition`: the factory is refused, so no member is reached
  basis740.getServiceDefinition();
  await onprem
    .getScalarFunction()
    .updateMetadata({ scalarFunctionName: 'ZGATE' }, write);
  await cloud
    .getScalarFunction()
    .updateMetadata({ scalarFunctionName: 'ZGATE' }, write);
  await modern
    .getScalarFunction()
    .updateMetadata({ scalarFunctionName: 'ZGATE' }, write);
  // @ts-expect-error -- ADT_TYPES_BASIS_740 serves no `scalarFunction`: the factory is refused, so no member is reached
  basis740.getScalarFunction();
  await onprem
    .getTransformation()
    .updateMetadata({ transformationName: 'ZGATE' }, write);
  await cloud
    .getTransformation()
    .updateMetadata({ transformationName: 'ZGATE' }, write);
  await modern
    .getTransformation()
    .updateMetadata({ transformationName: 'ZGATE' }, write);
  // @ts-expect-error -- ADT_TYPES_BASIS_740 serves no `transformation`: the factory is refused, so no member is reached
  basis740.getTransformation();
  await onprem.getTable().updateMetadata({ tableName: 'ZGATE' }, write);
  await cloud.getTable().updateMetadata({ tableName: 'ZGATE' }, write);
  await modern.getTable().updateMetadata({ tableName: 'ZGATE' }, write);
  // @ts-expect-error -- ADT_TYPES_BASIS_740 serves no `table`: the factory is refused, so no member is reached
  basis740.getTable();
  await onprem.getStructure().updateMetadata({ structureName: 'ZGATE' }, write);
  await cloud.getStructure().updateMetadata({ structureName: 'ZGATE' }, write);
  await modern.getStructure().updateMetadata({ structureName: 'ZGATE' }, write);
  // @ts-expect-error -- ADT_TYPES_BASIS_740 serves no `structure`: the factory is refused, so no member is reached
  basis740.getStructure();
  await onprem.getInclude().updateMetadata({ includeName: 'ZGATE' }, write);
  const cloudInclude = cloud.getInclude();
  // @ts-expect-error -- ADT_TYPES_CLOUD lists no `updateMetadata` for the include
  await cloudInclude.updateMetadata({ includeName: 'ZGATE' }, write);
  const modernInclude = modern.getInclude();
  // @ts-expect-error -- the default variant is served what both tables list
  await modernInclude.updateMetadata({ includeName: 'ZGATE' }, write);
  const include740 = basis740.getInclude();
  // @ts-expect-error -- ADT_TYPES_BASIS_740 lists no `updateMetadata` for its include
  await include740.updateMetadata({ includeName: 'ZGATE' }, write);
  // @ts-expect-error -- the append structure has no `updateMetadata`
  await onprem.getAppendStructure().updateMetadata({ name: 'ZGATE' }, write);
  // The service binding: both modern variants, no 7.40 factory.
  const binding = { bindingName: 'ZGATE' };
  await onprem.getServiceBinding().updateMetadata(binding, write);
  await cloud.getServiceBinding().updateMetadata(binding, write);
  await modern.getServiceBinding().updateMetadata(binding, write);
  // @ts-expect-error -- ADT_TYPES_BASIS_740 serves no `serviceBinding`: the factory is refused
  basis740.getServiceBinding();
  // A function group's source: every variant — 7.40's `FUGR/F` lists `read`
  // and `update` too since interfaces-adt 23.1.1 (measured on 7.40 SP04).
  const fg = { functionGroupName: 'ZFG_GATE' };
  await onprem.getFunctionGroup().read(fg);
  await cloud.getFunctionGroup().read(fg);
  await modern.getFunctionGroup().read(fg);
  await onprem.getFunctionGroup().update(fg, write);
  await cloud.getFunctionGroup().update(fg, write);
  await modern.getFunctionGroup().update(fg, write);
  const fgs740 = basis740.getFunctionGroup();
  await fgs740.read(fg);
  await fgs740.update(fg, write);

  // An operation one code of the API lacks: only `ENHO/XHH` reads source.
  await onprem
    .getEnhancement()
    .read({ enhancementName: 'ZENH_GATE', enhancementType: 'enhoxhh' });
  await onprem.getEnhancement().read({
    enhancementName: 'ZENH_GATE',
    // @ts-expect-error -- `ENHO/XHB` lists no `read`
    enhancementType: 'enhoxhb',
  });

  // A missing parent: a function module is addressed under its group.
  await onprem
    .getFunctionModule()
    .read({ functionGroupName: 'ZFG_GATE', functionModuleName: 'Z_FM_GATE' });
  // @ts-expect-error -- a function module's config names its group
  await onprem.getFunctionModule().read({ functionModuleName: 'Z_FM_GATE' });
  buildObjectUri('Z_FM_GATE', 'FUGR/FF', 'ZFG_GATE');
  // @ts-expect-error -- FUGR/FF is addressed under its parent
  buildObjectUri('Z_FM_GATE', 'FUGR/FF');

  // A 7.40 client is no modern one, so no upcast reopens a gate.
  // @ts-expect-error -- AdtClient<'basis740'> is not an AdtClient of the modern variant
  const upcast: AdtClient = basis740;
  void upcast;
  const narrowed: AdtClient = onprem;
  void narrowed;

  // `createAdtClient` answers the declared variant's client…
  const declared: AdtClientCloud = await createAdtClient(connection, {
    variant: 'cloud',
  });
  void declared;
  // …and, for a variant known only as modern, the default client.
  const configured: AdtClient = await createAdtClient(connection, {
    variant: fromConfig,
  });
  configured.getClass();
  // @ts-expect-error -- the default client is no 7.40 one
  const configuredAs740: AdtClient<'basis740'> = configured;
  void configuredAs740;

  // Both modern clients are the default client; the default is served what
  // both serve, and a generic modern client is held to the same.
  const both: AdtClient[] = [onprem, cloud];
  void both;
  const readsSource = <V extends AdtModernVariant>(client: AdtClient<V>) =>
    client.getClass().getVersions({ className: 'ZCL_GATE' });
  await readsSource(onprem);
  await readsSource(cloud);
  await readsSource(modern);
}

/**
 * The default variant's gates are the intersection of the two modern tables,
 * not their union. The real tables serve the same, so two synthetic ones show
 * it: `one` lists `check` for the class, `two` does not.
 */
interface ISyntheticCode<Ops extends readonly AdtOperation[]> {
  readonly parent: null;
  readonly nameMaxLength: 30;
  readonly operations: Ops;
  readonly evidence: 'system-description-synthetic--07-typestructure';
}
interface ISyntheticTables {
  one: {
    class: {
      kind: 'class';
      collection: '/sap/bc/adt/oo/classes';
      codes: { 'CLAS/OC': ISyntheticCode<readonly ['read', 'check']> };
    };
  };
  two: {
    class: {
      kind: 'class';
      collection: '/sap/bc/adt/oo/classes';
      codes: { 'CLAS/OC': ISyntheticCode<readonly ['read']> };
    };
  };
}

function intersection(
  ofBoth: IAdtServedOn<'one' | 'two'>,
  ofOne: IAdtServedOn<'one'>,
): void {
  const reads: IAdtServedOn<
    AdtPerformingVariantsIn<ISyntheticTables, 'class', 'read'>
  > = ofBoth;
  void reads;
  // @ts-expect-error -- `two` lists no `check`, so a receiver of both is refused
  const checksBoth: IAdtServedOn<
    AdtPerformingVariantsIn<ISyntheticTables, 'class', 'check'>
  > = ofBoth;
  void checksBoth;
  const checksOne: IAdtServedOn<
    AdtPerformingVariantsIn<ISyntheticTables, 'class', 'check'>
  > = ofOne;
  void checksOne;
  // interfaces-adt's own helper distributes over a union of tables: it would
  // answer `check` as served by both (listed for interfaces-adt 21.1.0).
  const distributes: AdtApiWithIn<
    ISyntheticTables['one'] | ISyntheticTables['two'],
    'check'
  > = 'class';
  void distributes;
}

it('the variant gates are type-checked by npm run test:check', () => {
  assert.equal(typeof variantGates, 'function');
  assert.equal(typeof intersection, 'function');
});
