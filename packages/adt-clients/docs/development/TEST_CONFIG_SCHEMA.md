# Test Config Schema

The integration tests read **a base plus an overlay**, merged by the loader
(`loadTestConfig` in `src/__tests__/helpers/test-helper.js`, built on
`scripts/lib/testConfigOverlay.js`):

- **base** — `src/__tests__/helpers/test-config.yaml.template`, tracked. Fixtures,
  test cases, object names, timeouts: everything shared. Never copy it.
- **overlay** — `src/__tests__/helpers/test-config.overlay.yaml`, gitignored. Only
  what differs per system. Nothing that names an installation is tracked: the
  forms under `src/__tests__/helpers/overlays/` (`onprem.yaml`, `cloud.yaml`) are
  empty, with a comment per key and only type-level answers.

This document summarizes the schema used by `BaseTester` and `TestConfigResolver`
(the merged result).

## Setting up

```bash
npm run test:init -- onprem      # or: cloud — copies the form to test-config.overlay.yaml
# fill in every <PLACEHOLDER> in src/__tests__/helpers/test-config.overlay.yaml
npm run check:config             # does the overlay fit the base?
```

`test:init` does not guess the system type and never overwrites an overlay.

**One overlay per system.** A checkout that runs against several systems keeps
one overlay for each, and `MCP_TEST_OVERLAY` names the one a run reads —
relative to the package's directory (`packages/adt-clients`), or absolute. The pattern
`src/__tests__/helpers/test-config.overlay.*.yaml` is gitignored:

```bash
MCP_TEST_OVERLAY=src/__tests__/helpers/test-config.overlay.<system>.yaml npm run test:init -- onprem
MCP_TEST_OVERLAY=src/__tests__/helpers/test-config.overlay.<system>.yaml npm run check:config
MCP_TEST_OVERLAY=src/__tests__/helpers/test-config.overlay.<system>.yaml \
  MCP_ENV_PATH=~/.config/mcp-abap-adt/sessions/<system>.env npm test -- <path>
```

`test:init`, `test-config:migrate`, `check:config` and the loader all read the
variable. A named overlay that does not exist is refused; the default
`test-config.overlay.yaml` is never read in its place. The overlay says what the
system holds; which system and which user a run reaches is `MCP_ENV_PATH`'s, so
a run names both.

**Migrating from the old full `test-config.yaml`.** A full local copy is no longer
read: the loader refuses to start while it exists, because a copy goes stale when
the base moves (a section realigned by hand once replaced three on-prem values with
template placeholders). Run `npm run test-config:migrate`: it reads the old file,
writes `test-config.overlay.yaml` with the allowed keys' values (it prints key
names, never values) and refuses to overwrite an existing overlay. Then delete the
old file. If the old file lacks a required key, nothing is written and the key is
named.

## The overlay

Keys are written **flat**: each key is a path into the base, one per line. A test
case inside a list is picked by its `name` in brackets.

```yaml
"environment.system": "onprem"
"environment.default_package": "ZMY_PKG"
"create_package.test_cases[adt_package].params.package_name": "ZMY_PKG"
```

Only the keys in `ALLOWED_OVERLAY_KEYS` (`scripts/lib/testConfigOverlay.js`) may
appear; anything else is refused by name. The list:

| Key | |
|---|---|
| `environment.system`, `.default_package`, `.default_transport`, `.default_master_system` | required |
| `environment.connection_type` — the wire, `"http"` or `"rfc"`: stated, never guessed (absent or another value is refused; until 44.0.0 absent was HTTP) | required |
| `environment.verify_lock_released`, `environment.read_message_class_after_create` — booleans: whether the second-session lock-release check, and the message class's read right after its create, are made on this system. On, any refusal (a 404 included) fails; off, nothing is sent and the run logs a line naming the key. The forms state `true` on premise, `false` on cloud: there a second session can meet a 404 for a new object (measured), on some runs only — a BTP trial passed with both `true` (2026-10-25) | required |
| `environment.validate_transformation_names` — boolean: whether the transformation flows validate the name (`/sap/bc/adt/xslt/validation`) before the create. On, any refusal (a 404 included) fails; off, nothing is sent and the run logs a line naming the key. The forms state `true`; `false` where the system has no such resource (a 404, measured on an on-premise system) | required |
| `environment.transport_search_configured` — boolean: whether the account holds a saved transport search configuration. On, the transport list case runs through the first one, and an empty list fails; off, the case is registered as skipped, its title saying the account has none. The forms state `true` on premise, `false` on cloud: a fresh ABAP Cloud account holds none | required |
| `shared_dependencies.package`, `.super_package`, `.software_component`, `.transport_layer`, `.record_changes` | required |
| `create_package.test_cases[adt_package].params.package_name`, `.software_component`, `.transport_layer` | required |
| `create_transport.test_cases[builder_transport].params.target_system` | required |
| `…[adt_scalar_function].params.scalar_function_name`, `…[adt_scalar_function_implementation].params.implementation_name`, `…[adt_append_structure].params.append_structure_name` | optional |
| `create_scalar_function…[adt_scalar_function].enabled`, `create_scalar_function_implementation…[adt_scalar_function_implementation].enabled`, `create_append_structure…[adt_append_structure].enabled`, `create_feature_toggle…[adt_feature_toggle].enabled`, `check_run…[class_check].enabled` — whether the case runs on this system; a refusal fails the test, it is never read as "not available here" | optional |
| `create_function_module…[adt_function_module].params.function_group_route`, `create_function_include…[adt_function_include].params.function_group_route` — `"shared"` (the base: the shared function group in the shared package) or `"default_package"` (the group in the case's or the default package, for a system with no shared package); the route's failure fails the test, the other route is never a recovery | optional |
| `atc_run…[adt_atc_run].enabled`, `.params.check_variant`, `.params.expected_message_id`, `.params.expected_priority`; `atc_object_kinds…[adt_atc_object_kinds].enabled`, `.params.check_variant` | optional |
| `type_groups.test_cases[adt_type_group].params.package_name`, `.transport_request` — the type group cycle's package and request (on premise only); a transportable package with its request (not a task) makes the create, the write and the delete carry `corrNr`, and adds a metadata read with long polling | optional |
| `enhancement.test_cases[program_host].params.program_name`, `[function_group_host].params.function_group_name`, `[include_host].params.include_name`, `.main_program` | optional |
| `run_abap_unit.test_cases[adt_abap_unit_class_run]`, `[adt_abap_unit_cds_run]`, `[adt_abap_unit_package_run]`: `.enabled`, `.params.package_name` — the generic ABAP Unit runner's live cases, off by default; the package is a local one (on premise a `$` package: a transportable one makes SAP generate a change-recording request) | optional |
| `create_package.test_cases[adt_package].params.record_changes` — `false` when the parent package is local, which takes no change recording (`TR 434`); the template's `true` is for a transportable parent | optional |
| `create_transport.test_cases[transport_object_list].enabled` — the request's object list (a live object's entry detached with `removeObject`); it needs a default package that takes a transport, so a system whose test package is local turns it off | optional |
| `if_match.test_cases[if_match_program]`, `[if_match_class]`, `[if_match_class_include]`, `[if_match_function_module]`, `[if_match_ddl]`, `[if_match_structure]`, `[if_match_domain]`: `.enabled`, `.params.package_name` — the write guard's live cases (`ifMatch`, sent as `If-Match`), one per write path, off by default; the package is `$TMP` on premise and, on the cloud, the test package that takes no transport. The program case is on premise only, the class case cloud only | optional |
| `conditional_read.test_cases[conditional_read_program]`, `[conditional_read_function_group]`, `[conditional_read_class]`, `[conditional_read_interface]`: `.enabled`, `.params.package_name`; `[conditional_read_delivered]`: `.enabled`, `.params.class_name`, `.params.interface_name` — the conditional read's live cases (`ifNoneMatch`, sent as `If-None-Match`), off by default; the package is `$TMP` on premise and, on the cloud, the test package that takes no transport. The program case is on premise only; the delivered case reads SAP's own objects and writes nothing | optional |
| `object_versions.test_cases[include_versions]`: `.enabled`, `.params.include_name`; `[function_group_versions]`: `.enabled`, `.params.function_group_name`; `[service_binding_versions]`: `.enabled`, `.params.binding_name`; `[class_enhancement_includes]`: `.enabled`, `.params.enhancement_name`; `[domain_versions]`: `.enabled`, `.params.domain_name`; `[data_element_versions]`: `.enabled`, `.params.data_element_name` — the version reads of existing objects (`getVersions`, `getVersionSource`), on premise only, off by default; each names an object of the system with a version history, and the class enhancement case an active class enhancement (ENHO/XH), whose `…E` and `…EIMP` includes are read. The domain and data element cases list the feed alone (SAP refuses an entry's content) and expect at least two entries. Read only: nothing is created or changed | optional |

**Required** keys are those whose base line carries `# ← CHANGE` and holds only a
placeholder: the overlay must state them (an empty string is a statement), and the
loader refuses an overlay without one, naming it. An **optional** key has a valid
default in the base. `testConfigOverlay.test.ts` keeps the list and the template's
`← CHANGE` markers in step: a required key without the marker, and a marked line
whose key is not in the list, both fail the unit tests.

**Values are typed** (the rules live next to each key in `ALLOWED_OVERLAY_KEYS`).
An empty entry (`key:` with nothing after it, YAML `null`) is refused for every
key, because a consumer that finds a value absent falls back to another key
(an empty `shared_dependencies.package` once meant "use `default_package`").
`record_changes` and the `enabled` flags must be real booleans (`"true"` in quotes
is refused), `expected_priority` an integer, `environment.system` one of `onprem` /
`cloud`, `connection_type` one of `rfc` / `http`. A string must be non-empty except
where `""` is a statement: `default_transport` and the transport layers (a local
package or a cloud system has none), `default_master_system` and `target_system`
(cloud), the shared `software_component` (cloud), and `check_variant` (`""` asks
the system for its nominated variant). Every invalid key is reported in one error.

**The merged result is checked too.** After the merge, no `<PLACEHOLDER>` may remain
in `environment`, in `shared_dependencies`, or in any param of an *enabled* test
case. So turning `atc_run` on (`enabled: true`) without a `check_variant` of your own
is refused: the base's `<CHECK_VARIANT>` would reach the system. A disabled case may
keep its placeholders.

Also refused, each with the key named: a value that is still a `<PLACEHOLDER>`, a
nested value (keys are flat), a path the base does not have, and an overlay that is
not YAML. With **no overlay** the base alone is loaded with a warning, its values
being placeholders: the integration tests then register as configuration defects
(`isTestConfigTemplate()`), not as skips.

## Top-Level Keys

- `test_settings` - global toggles and defaults.
- `environment` - default package/transport, cleanup settings.
- `standard_objects` - registry of existing SAP objects for read-only tests.
- `<handler_name>` - per-test definitions (e.g., `create_class`, `read_service_definition`).
  - runtime handlers include `runtime_dumps` and `execute_class`.
  - `runtime_memory_snapshots` is kept as TODO (disabled) until endpoint compatibility is finalized.

## test_settings

```yaml
test_settings:
  allow_406: false
  operation_delays:
    create: 3000
    update: 3000
    lock: 3000
    unlock: 3000
    activate: 3000
    delete: 3000
    default: 3000
```

## environment

```yaml
environment:
  default_package: "ZPKG"
  default_transport: ""
  skip_cleanup: false
  cleanup_after_test: true
```

A legacy system (SAP_BASIS 7.40, measured on 7.40 SP04) is not configured here: its overlay keys
(`environment.is_legacy`, `legacy_env.*`, `legacy_740.*`) belong to
`@mcp-abap-adt/adt-clients-legacy`, which registers them as an extension of this
loader. This package's `check:config` refuses them by name; the legacy
package's `check:config` reads an overlay that holds both kinds. See
[the legacy package's LIVE_TESTING.md](../../../adt-clients-legacy/docs/LIVE_TESTING.md#test-configuration-keys).

## shared_dependencies

Persistent objects created via `npm run shared:setup`, deleted via `npm run shared:teardown`.
Each item supports `available_in` to control which environments it is created/deleted on.

```yaml
shared_dependencies:
  package: "ZAC_SHR_PKG"
  transport_request: ""
  tables:
    - name: "ZAC_SHR_ITABL"
      source: "..."
  views:
    - name: "ZAC_SHR_CDSUT_DDLS"
      source: "..."
  access_controls:
    - name: "ZAC_SHR_AC01"
      source: "..."
  behavior_definitions:
    - name: "ZAC_SHR_BIMP_DDLS"
      source: "..."
  service_definitions:
    - name: "ZAC_SHR_SRVD01"
      source: "..."
  classes:
    - name: "ZAC_SHR_RUN01"
      source: "..."
  interfaces:
    - name: "ZAC_SHR_IF01"
      source: "..."
  function_groups:
    - name: "ZAC_SHR_FUGR"
  function_modules:
    - name: "Z_AC_SHR_FM01"
      function_group: "ZAC_SHR_FUGR"
      source: "..."
  programs:
    - name: "ZAC_SHR_PROG"
      available_in: ["onprem"]
```

Supported object types: `tables`, `views`, `access_controls`, `behavior_definitions`, `service_definitions`, `classes`, `interfaces`, `function_groups`, `function_modules`, `programs`.

## standard_objects

Used by read-only tests and shared utility tests. Each entry supports `available_in`.

```yaml
standard_objects:
  classes:
    - name: "ZAC_SHR_RUN01"
      available_in: ["onprem", "cloud"]
  interfaces:
    - name: "ZAC_SHR_IF01"
      available_in: ["onprem", "cloud"]
  service_definitions:
    - name: "ZAC_SHR_SRVD01"
      available_in: ["onprem", "cloud"]
  tables:
    - name: "T000"
      available_in: ["onprem"]
```

## Test Case Definition

Each handler has `test_cases` with `enabled`, `description`, and `params`:

```yaml
create_class:
  test_cases:
    - name: "adt_class"
      enabled: true
      description: "Create test class"
      params:
        class_name: "ZAC_CLS01"
        description: "Test"
        source_code: |
          CLASS ZAC_CLS01 DEFINITION.
```

Runtime examples:

```yaml
runtime_dumps:
  test_cases:
    - name: "adt_runtime_dumps"
      enabled: true
      params:
        top: 20
        inlinecount: "allpages"
        user: ""
        dump_id: ""

runtime_memory_snapshots:
  test_cases:
    - name: "adt_runtime_memory_snapshots"
      enabled: false
      params:
        user: ""
        original_user: ""
        snapshot_id: ""
```

### Common Params

- `package_name`, `transport_request`
- `operation_delays` (override per test)
- object-specific params (class_name, table_name, etc.)

## Available In

Use `available_in` to scope tests:

```yaml
available_in: ["onprem"]
```

## Activation Answers

What an activation answers on premise (`integration/shared/activationAnswers.test.ts`): discovery listing `/sap/bc/adt/activation/runs`; a class activated with the default, then again with `preauditRequested=false` (nothing to activate; the member sends the POST alone and the test reads the inactive list once, as a caller); a function group's reference alone with `true` (not activated, `stillInactive`), with `false` (the silent checklist, not activated), and the second step through `activateObjects`. Both objects are created and deleted by the test.

```yaml
activation_answers:
  test_cases:
    - name: "adt_activation_answers"
      enabled: true
      available_in: ["onprem"]
      params:
        class_name: "ZCL_AC_ACT751"
        function_group_name: "ZAC_FG_ACT751"
        description: "Activation answers test object"
```

## Object Parts

`checkWorkingArea()` and activation by the worklist's own references on premise (`integration/shared/objectParts.test.ts`). The objects are created and deleted by the test, under names of its own.

```yaml
object_parts:
  test_cases:
    - name: "adt_check_working_area"
      enabled: true
      available_in: ["onprem"]
      params:
        package_name: "$TMP"
        transport_request: ""
    - name: "adt_activate_listed_parts"
      enabled: true
      available_in: ["onprem"]
      params:
        package_name: "$TMP"
        transport_request: ""
```

## Group Activation

Tests multi-object activation (domain + data element + structure):

```yaml
group_activation:
  test_cases:
    - name: "adt_group_activation"
      enabled: true
      params:
        domain_name: "ZAC_DOM_GA01"
        data_element_name: "ZAC_DTEL_GA01"
        structure_name: "ZAC_STRU_GA01"
        structure_ddl_code: |
          define structure zac_stru_ga01 {
            mandt   : abap.clnt;
            ga_field : zac_dtel_ga01;
          }
```

The test includes pre-cleanup (delete leftovers from failed previous runs) and guaranteed unlock via try/finally.

## Notes

- `BaseTester` resolves params via `TestConfigResolver`.
- Read-only tests pull names from `standard_objects` if not provided in params.
- Shared dependencies use `available_in` to skip objects not available in certain environments (e.g. programs are not available on cloud).
- Setup/teardown scripts respect `available_in` — items are skipped if the current environment doesn't match.
