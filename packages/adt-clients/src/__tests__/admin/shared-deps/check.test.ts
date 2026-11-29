/**
 * Config consistency checker for shared dependencies.
 *
 * Pure offline validation — no SAP connection required.
 * All checks are driven by shared_dependencies config — no hardcoded prefixes.
 *
 * Verifies:
 *   1. dep_* params resolve to entries in shared_dependencies
 *   2. Param values matching shared_dependencies names are defined there
 *   3. Shared view/bdef DDL cross-references to tables are defined
 *   4. Orphan shared deps (defined but never referenced) produce warnings
 *
 * Run:  npm run shared:check
 */

import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

const {
  loadTestConfig,
  getSharedDependenciesConfig,
} = require('../../helpers/test-helper');

/** Map dep_* param names to shared_dependencies section names */
const DEP_PARAM_MAP: Record<string, string> = {
  dep_table_name: 'tables',
  dep_view_name: 'views',
  dep_bdef_name: 'behavior_definitions',
};

/** Map generic param names to shared_dependencies section names */
const PARAM_TO_TYPE: Record<string, string> = {
  table_name: 'tables',
  ddl_name: 'views',
  access_control_name: 'access_controls',
  function_group_name: 'function_groups',
  function_module_name: 'function_modules',
  include_name: 'function_group_includes',
  program_name: 'programs',
  class_name: 'classes',
  interface_name: 'interfaces',
  service_definition_name: 'service_definitions',
};

/** Get all names (upper-cased) from a shared_dependencies section */
function getSharedNames(
  sharedConfig: Record<string, any>,
  type: string,
): string[] {
  const items = sharedConfig[type];
  if (!Array.isArray(items)) return [];
  return items.map((item: any) => String(item.name).toUpperCase());
}

/** All shared_dependencies sections */
const ALL_SECTIONS = [
  'domains',
  'data_elements',
  'structures',
  'tables',
  'views',
  'access_controls',
  'behavior_definitions',
  'service_definitions',
  'service_bindings',
  'classes',
  'interfaces',
  'function_groups',
  'function_modules',
  'function_group_includes',
  'programs',
];

/** Build a set of ALL shared dependency names across all sections */
function buildAllSharedNamesSet(
  sharedConfig: Record<string, any>,
): Set<string> {
  const allNames = new Set<string>();
  for (const section of ALL_SECTIONS) {
    for (const name of getSharedNames(sharedConfig, section)) {
      allNames.add(name);
    }
  }
  return allNames;
}

/** Collect all test case param values across all handler sections */
function collectAllTestCaseParams(config: Record<string, any>): Array<{
  handler: string;
  testCase: string;
  paramKey: string;
  paramValue: string;
}> {
  const results: Array<{
    handler: string;
    testCase: string;
    paramKey: string;
    paramValue: string;
  }> = [];

  for (const [handlerKey, handlerValue] of Object.entries(config)) {
    if (
      !handlerValue ||
      typeof handlerValue !== 'object' ||
      !('test_cases' in handlerValue)
    ) {
      continue;
    }

    const testCases = (handlerValue as any).test_cases;
    if (!Array.isArray(testCases)) continue;

    for (const tc of testCases) {
      const params = tc.params;
      if (!params || typeof params !== 'object') continue;

      for (const [paramKey, paramValue] of Object.entries(params)) {
        if (typeof paramValue === 'string' && paramValue.trim()) {
          results.push({
            handler: handlerKey,
            testCase: tc.name || 'unnamed',
            paramKey,
            paramValue: paramValue.trim(),
          });
        }
      }
    }
  }

  return results;
}

describe('Config: shared_dependencies consistency', () => {
  const config = loadTestConfig();
  const sharedConfig = getSharedDependenciesConfig();

  it('should have shared_dependencies section', () => {
    assert.ok(sharedConfig);
  });

  it('dep_* params should resolve to shared_dependencies entries', () => {
    if (!sharedConfig) return;

    const allParams = collectAllTestCaseParams(config);
    const errors: string[] = [];

    for (const { handler, testCase, paramKey, paramValue } of allParams) {
      const targetType = DEP_PARAM_MAP[paramKey];
      if (!targetType) continue;

      const sharedNames = getSharedNames(sharedConfig, targetType);
      if (!sharedNames.includes(paramValue.toUpperCase())) {
        errors.push(
          `${handler}.${testCase}: ${paramKey}="${paramValue}" not found in shared_dependencies.${targetType}`,
        );
      }
    }

    if (errors.length > 0) {
      assert.fail(`Unresolved dep_* references:\n  ${errors.join('\n  ')}`);
    }
  });

  it('param values referencing shared objects should exist in shared_dependencies', () => {
    if (!sharedConfig) return;

    const allSharedNames = buildAllSharedNamesSet(sharedConfig);
    const allParams = collectAllTestCaseParams(config);
    const errors: string[] = [];

    for (const { handler, testCase, paramKey, paramValue } of allParams) {
      const targetType = PARAM_TO_TYPE[paramKey];
      if (!targetType) continue;

      const upperValue = paramValue.toUpperCase();

      // Only check values that match a known shared dependency name
      if (!allSharedNames.has(upperValue)) continue;

      // Value matches a shared name — verify it's in the correct section
      const sectionNames = getSharedNames(sharedConfig, targetType);
      if (!sectionNames.includes(upperValue)) {
        errors.push(
          `${handler}.${testCase}: ${paramKey}="${paramValue}" matches a shared dependency but not found in shared_dependencies.${targetType}`,
        );
      }
    }

    if (errors.length > 0) {
      assert.fail(
        `Mismatched shared dependency references:\n  ${errors.join('\n  ')}`,
      );
    }
  });

  it('shared view/bdef/access_control DDL should only reference objects defined in shared_dependencies', () => {
    if (!sharedConfig) return;

    const sharedTableNames = getSharedNames(sharedConfig, 'tables');
    const sharedViewNames = getSharedNames(sharedConfig, 'views');
    const allSharedNames = buildAllSharedNamesSet(sharedConfig);
    const errors: string[] = [];

    // Check view DDL: "select from <table>"
    const views = sharedConfig.views || [];
    for (const view of views) {
      if (typeof view.source !== 'string') continue;
      const matches = view.source.match(/select\s+from\s+(\w+)/gi) || [];
      for (const match of matches) {
        const tableName = match
          .replace(/select\s+from\s+/i, '')
          .trim()
          .toUpperCase();
        if (!allSharedNames.has(tableName)) continue; // not a shared object — skip
        if (!sharedTableNames.includes(tableName)) {
          errors.push(
            `shared_dependencies.views.${view.name}: DDL references "${tableName}" not in shared_dependencies.tables`,
          );
        }
      }
    }

    // Check bdef DDL: "persistent table <table>"
    const bdefs = sharedConfig.behavior_definitions || [];
    for (const bdef of bdefs) {
      if (typeof bdef.source !== 'string') continue;
      const matches = bdef.source.match(/persistent\s+table\s+(\w+)/gi) || [];
      for (const match of matches) {
        const tableName = match
          .replace(/persistent\s+table\s+/i, '')
          .trim()
          .toUpperCase();
        if (!allSharedNames.has(tableName)) continue;
        if (!sharedTableNames.includes(tableName)) {
          errors.push(
            `shared_dependencies.behavior_definitions.${bdef.name}: DDL references "${tableName}" not in shared_dependencies.tables`,
          );
        }
      }
    }

    // Check access control DDL: "grant select on <view>"
    const accessControls = sharedConfig.access_controls || [];
    for (const ac of accessControls) {
      if (typeof ac.source !== 'string') continue;
      const matches = ac.source.match(/grant\s+select\s+on\s+(\w+)/gi) || [];
      for (const match of matches) {
        const ddlName = match
          .replace(/grant\s+select\s+on\s+/i, '')
          .trim()
          .toUpperCase();
        if (!allSharedNames.has(ddlName)) continue;
        if (!sharedViewNames.includes(ddlName)) {
          errors.push(
            `shared_dependencies.access_controls.${ac.name}: DDL references "${ddlName}" not in shared_dependencies.views`,
          );
        }
      }
    }

    if (errors.length > 0) {
      assert.fail(`Unresolved DDL references:\n  ${errors.join('\n  ')}`);
    }
  });

  it('should warn about orphan shared dependencies (defined but never referenced)', () => {
    if (!sharedConfig) return;

    const allSharedNames = buildAllSharedNamesSet(sharedConfig);
    const allParams = collectAllTestCaseParams(config);

    // Collect all referenced names that match a shared dependency
    const referencedNames = new Set<string>();
    for (const { paramValue } of allParams) {
      const upper = paramValue.toUpperCase();
      if (allSharedNames.has(upper)) {
        referencedNames.add(upper);
      }
    }

    // Also collect names referenced via DDL source in shared views
    for (const view of sharedConfig.views || []) {
      if (typeof view.source !== 'string') continue;
      for (const m of view.source.match(/select\s+from\s+(\w+)/gi) || []) {
        const name = m
          .replace(/select\s+from\s+/i, '')
          .trim()
          .toUpperCase();
        if (allSharedNames.has(name)) referencedNames.add(name);
      }
    }

    // Also collect names referenced via bdef DDL (persistent table, root entity)
    for (const bdef of sharedConfig.behavior_definitions || []) {
      if (typeof bdef.source === 'string') {
        for (const m of bdef.source.match(/persistent\s+table\s+(\w+)/gi) ||
          []) {
          const name = m
            .replace(/persistent\s+table\s+/i, '')
            .trim()
            .toUpperCase();
          if (allSharedNames.has(name)) referencedNames.add(name);
        }
      }
      if (typeof bdef.root_entity === 'string') {
        const name = bdef.root_entity.toUpperCase();
        if (allSharedNames.has(name)) referencedNames.add(name);
      }
    }

    // Also collect names referenced via access control DDL (grant select on <view>)
    for (const ac of sharedConfig.access_controls || []) {
      if (typeof ac.source !== 'string') continue;
      for (const m of ac.source.match(/grant\s+select\s+on\s+(\w+)/gi) || []) {
        const name = m
          .replace(/grant\s+select\s+on\s+/i, '')
          .trim()
          .toUpperCase();
        if (allSharedNames.has(name)) referencedNames.add(name);
      }
    }

    const orphans: string[] = [];
    for (const type of ALL_SECTIONS) {
      for (const name of getSharedNames(sharedConfig, type)) {
        if (!referencedNames.has(name)) {
          orphans.push(`shared_dependencies.${type}: ${name}`);
        }
      }
    }

    if (orphans.length > 0) {
      console.warn(
        `Orphan shared dependencies (defined but never referenced):\n  ${orphans.join('\n  ')}`,
      );
    }
  });
});
