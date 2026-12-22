/**
 * ADT Clients — abapGit barrel
 * Covers: AdtAbapGitClient and the result set it is constructed with. Contract
 * types (IAdtAbapGitClient and friends) come from @mcp-abap-adt/interfaces-adt;
 * the facts reducer the client applies is its own (internal, not exported).
 */

export { AdtAbapGitClient } from './clients/AdtAbapGitClient';
export {
  type AbapGitDefaultFacts,
  type AbapGitFactsSlot,
  type AbapGitFactsSlotValue,
  type AbapGitStrategiesOf,
  type AbapGitValues,
  type AbapGitValuesOf,
  abapGitDocuments,
  abapGitFactsDefaults,
  type FactsReaders,
  type FactsValue,
  type IAbapGitFactsOf,
  type IAbapGitFactsResults,
  type IAbapGitResults,
} from './clients/abapGit/types';
