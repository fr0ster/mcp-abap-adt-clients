/**
 * FunctionGroup check operations
 */

import type { IAdtHeaders } from '@mcp-abap-adt/interfaces-adt';
import type {
  IAbapConnection,
  IAdtWireResponse,
} from '@mcp-abap-adt/interfaces-adt-connection';
import { runWorkingAreaCheckRun } from '../../utils/checkRun';

/**
 * Check function group code (syntax, compilation, rules)
 *
 * CheckRun validates everything: syntax, compilation errors, warnings, code quality rules.
 *
 * Can check:
 * - Existing active function group: provide functionGroupName, version='active', omit sourceCode
 * - Existing inactive function group: provide functionGroupName, version='inactive', omit sourceCode
 * - Hypothetical code: provide functionGroupName, sourceCode, version (object doesn't need to exist)
 *
 * @param connection - SAP connection
 * @param functionGroupName - Function group name
 * @param version - 'active' (activated version) or 'inactive' (saved but not activated)
 * @param sourceCode - Optional: source code to validate. If provided, validates hypothetical code without creating object
 * @returns Check result with errors/warnings
 */
export async function checkFunctionGroup(
  connection: IAbapConnection,
  headers: IAdtHeaders,
  functionGroupName: string,
  version: 'active' | 'inactive',
  sourceCode?: string,
): Promise<IAdtWireResponse> {
  const { runCheckRun, runCheckRunWithSource } = await import(
    '../../utils/checkRun'
  );

  let response: IAdtWireResponse;

  if (sourceCode) {
    // Validate hypothetical code (object doesn't need to exist)
    response = await runCheckRunWithSource(
      connection,
      headers,
      { type: 'FUGR/F', name: functionGroupName },
      sourceCode,
      version,
      'abapCheckRun',
    );
  } else {
    // Validate existing object in SAP (reads from system)
    response = await runCheckRun(
      connection,
      headers,
      { type: 'FUGR/F', name: functionGroupName },
      version,
      'abapCheckRun',
    );
  }

  return response;
}

/**
 * Check a stored function group naming no version: each part in the caller's
 * inactive version where it has one, in the active version otherwise.
 */
export async function checkFunctionGroupWorkingArea(
  connection: IAbapConnection,
  headers: IAdtHeaders,
  functionGroupName: string,
): Promise<IAdtWireResponse> {
  return runWorkingAreaCheckRun(connection, headers, {
    type: 'FUGR/F',
    name: functionGroupName,
  });
}
