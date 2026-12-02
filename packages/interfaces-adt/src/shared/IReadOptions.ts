/**
 * The version of an object a read asks ADT for (`?version=`): `active`,
 * `inactive` or `workingArea`. Measured on S/4HANA 2025 for a table type's
 * metadata (2026-11-01): ADT takes all three, answers the active document for
 * an object with no inactive version, and refuses any other value with `400`.
 */
export type AdtReadVersion = 'active' | 'inactive' | 'workingArea';

/**
 * Shared read options for ADT source/metadata operations
 */
export interface IReadOptions {
  withLongPolling?: boolean;
  accept?: string;
  version?: AdtReadVersion;
  /**
   * The `ETag` of an answer the caller holds; sent as `If-None-Match`. SAP
   * answers `304` with no body when what it holds still carries that `ETag`, and
   * the whole answer otherwise. A `304` reaches the caller as a result with
   * `notModified` set (`IAdtResult.notModified`). Absent: the read is sent
   * without `If-None-Match`.
   *
   * Measured on premise and in the cloud: `304` with no body for a program, a
   * program include, an interface, a function group, a function module, a
   * function group's includes and a class's local includes (definitions,
   * implementations, macros, test classes); programs on premise only, the cloud
   * has none. A class's own
   * `source/main` answers `200` with the whole body — in the cloud always, on
   * premise for some classes. The class's metadata (`/oo/classes/<name>`) answers
   * `304` on both, and its `ETag` ends with the `ETag` of the class's source.
   */
  ifNoneMatch?: string | undefined;
}
