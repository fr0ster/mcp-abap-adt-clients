/**
 * Program check operations
 */

import type { IAdtHeaders } from '@mcp-abap-adt/interfaces-adt';
import type {
  IAbapConnection,
  IAdtWireResponse,
} from '@mcp-abap-adt/interfaces-adt-connection';
import {
  type CheckRunVersion,
  runCheckRun,
  runWorkingAreaCheckRun,
} from '../../utils/checkRun';

/**
 * Check program syntax
 */
export async function checkProgram(
  connection: IAbapConnection,
  headers: IAdtHeaders,
  programName: string,
  version: CheckRunVersion = 'active',
  sourceCode?: string,
  artifactContentType?: string,
): Promise<IAdtWireResponse> {
  const response = await runCheckRun(
    connection,
    headers,
    { type: 'PROG/P', name: programName },
    version,
    'abapCheckRun',
    sourceCode,
    artifactContentType,
  );

  return response;
}

/**
 * Check a stored program naming no version: each part in the caller's
 * inactive version where it has one, in the active version otherwise.
 */
export async function checkProgramWorkingArea(
  connection: IAbapConnection,
  headers: IAdtHeaders,
  programName: string,
): Promise<IAdtWireResponse> {
  return runWorkingAreaCheckRun(connection, headers, {
    type: 'PROG/P',
    name: programName,
  });
}
