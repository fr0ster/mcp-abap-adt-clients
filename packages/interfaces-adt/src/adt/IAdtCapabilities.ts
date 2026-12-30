/**
 * Capability atoms — one small interface per operation, and nothing above them.
 *
 * There is no composite. `IAdtObject`, `IAdtCrud`, `IAdtModifiable` and
 * `IAdtSourceObject` were removed in 29.0.0 because they forced one result type
 * on members that answer different things: a create does not answer what a read
 * answers, and a type saying they do was saying something untrue about ADT. A
 * handler declares the atoms it honours, so a consumer reading it learns what
 * that object can do and what comes back, rather than what the fattest object
 * could do.
 *
 * **Each atom names its own result, and one resource.**
 * `IAdtCreatable<TConfig, TCreated>`, `IAdtUpdatable<TConfig, TUpdated>`, and so
 * on. Reading and writing come in pairs — `IAdtReadable`/`IAdtMetadataReadable`
 * and `IAdtUpdatable`/`IAdtMetadataUpdatable` — because an object has up to two
 * resources, a source and its own document, and which it has is a property of
 * the type. One atom carrying both made eight of them answer `read` and
 * `readMetadata` with the identical request; they were split in 36.0.0.
 *
 * The grain comes from ADT itself: a lock and its unlock are one operation seen
 * from two ends, so the pair is honoured or refused whole. A version list and
 * the content behind its entries were taken for such a pair too, and on most
 * types are one (`IAdtVersionable`); a domain and a data element showed they
 * are not — SAP served their list and refused an entry's content, measured on premise — so the
 * list is its own atom, `IAdtVersionListable` (34.6.0). `update` and `delete` were
 * taken for a third such pair until 15.0.0 and are not one: nothing in ADT ties
 * changing an object to removing it.
 *
 * **Nothing here throws.** Until 30.0.0 four members did — `lock`, `unlock`,
 * `getVersions` and `getVersionSource` — on the grounds that they answer a lock
 * handle, nothing, a version list and a source string and so have no failure
 * half. That premise was false: a lock refused because another user holds it is
 * a 403, and a version resource a system does not expose is a 404. They answer
 * like everything else, and decision 20 says why — a thrown error is invisible
 * to the compiler, so a consumer never learns from the type that a failure path
 * exists.
 */
import type { AdtReadVersion } from '../shared/IReadOptions';
import type { IAdtHeaders } from './IAdtContentTypes';
import type {
  IAdtActivationOptions,
  IAdtAnalyseOptions,
  IAdtCreateOptions,
  IAdtOperationOptions,
  IAdtUpdateOptions,
  IAnalyse,
} from './IAdtObject';
import type { IAdtError, IAdtResponse } from './IAdtResponse';

/**
 * What a member that *identifies* an object takes: the config with every field
 * optional except `TRequired`, the keys that address the object. Those are the
 * object's own name, the parent it is addressed under where it has one
 * (`functionGroupName` for a function module, `className` for a local class
 * include), and a field the member sends, such as a local include's `source` on
 * `validate` and `check`. `read({ className })` has no business demanding a
 * package, and `read({})` cannot address anything.
 *
 * **A required key is a string, never `undefined`.** The keys are taken with
 * `undefined` excluded, so `source?: string | undefined` becomes `source:
 * string`. An implementation reads them without a check or a cast.
 *
 * `TRequired` has no default (32.0.0). Until then the atoms' last parameter was
 * `TParent`, defaulting to `never`, and the identity was then `Partial<TConfig>`
 * itself: a member could be called without the name it sends, and an
 * implementation cast the name to `string` to send it. An atom is now named with
 * the keys that address the object, or it does not compile.
 */
export type AdtObjectIdentity<
  TConfig,
  TRequired extends keyof TConfig,
> = Partial<Omit<TConfig, TRequired>> & {
  [K in TRequired]-?: Exclude<TConfig[K], undefined>;
};

/**
 * The write options a member may require besides its lock handle.
 *
 * `source`: sent only where the write's body is the caller's source or
 * document; a write from a typed config (text elements, table settings, a
 * message class message) requires no `source`.
 *
 * `originalLanguage`: the object's original language, sent as the write's
 * `sap-language`; two ASCII letters, from the object's metadata. A member
 * whose body it builds from a typed config may require it (table settings
 * among them).
 */
export type AdtUpdateOptionKey = 'source' | 'originalLanguage';

/**
 * The write options `TRequiredOptions` names, each a string that must be
 * given. `never` (the default) requires none.
 */
export type AdtRequiredUpdateOptions<
  TRequiredOptions extends AdtUpdateOptionKey,
> = { readonly [K in TRequiredOptions]-?: string };

/**
 * A write under the caller's lock: the handle `lock` answered, required (C7 of
 * adt-clients #304, 32.0.0). A member sends one request, so it never locks or
 * unlocks for itself; the caller locks, writes and unlocks, each a member of
 * its own.
 */
export interface IAdtLockedWrite {
  readonly lockHandle: string;
}

/**
 * A write that takes no lock at all — a service binding's publication job, a
 * transport request's document. It refuses a lock handle rather than ignore one.
 */
export interface IAdtLockFreeWrite {
  readonly lockHandle?: never;
}

/**
 * Bring an object into existence.
 *
 * Separate from the mutation atoms because creation and mutation do not travel
 * together: a unit-test run is created and never updated.
 */
export interface IAdtCreatable<TConfig, TCreated> {
  /**
   * Create the object — **the POST, and nothing after it.**
   *
   * This used to say "with full operation chain: validate, create, check,
   * lock, check(inactive), update, unlock, activate". It is one request.
   * Validating a name, checking the result, locking, writing source and
   * activating are members of their own, and a caller composes them in the
   * order they want: which of six requests failed is knowable that way and was
   * not before.
   *
   * **It does not take the object's source.** The field it excludes is
   * `source`, which is what a config calls its payload where it has one;
   * before the
   * renaming it was `sourceCode`, and leaving the exclusion pointing at the
   * old name would have re-opened the hole it was added to close — a create
   * accepting a payload the endpoint drops. This used to say `sourceCode`
   * applied "where this object's create endpoint carries a body: a DDL source,
   * a table and a program are created from their source". None of the three
   * is: measured across all 27 create implementations in
   * `@mcp-abap-adt/adt-clients`, every one posts a metadata document and not
   * one carries source. So the field is off the member — `config` without it,
   * and {@link IAdtCreateOptions} in place of the write options — because a
   * value that cannot be honoured is worse accepted than refused. Passing it
   * used to compile, run, answer ok and leave an empty object behind.
   *
   * The source is `update`'s, after `lock`.
   *
   * @param config - Object configuration, source excluded
   * @param options - `analyse` for what counts as a failure
   * @returns whatever this implementation’s reading makes of the answer
   */
  create<E extends IAdtError>(
    config: Omit<TConfig, 'source'> & { source?: never },
    options: { headers: IAdtHeaders } & IAdtCreateOptions<E> & {
        analyse: IAnalyse<E>;
      },
  ): Promise<IAdtResponse<TCreated, E | IAdtError>>;
  create(
    config: Omit<TConfig, 'source'> & { source?: never },
    options: { headers: IAdtHeaders } & IAdtCreateOptions,
  ): Promise<IAdtResponse<TCreated>>;
}

/** Obtain a representation of an object — its source, or the metadata about it. */
/**
 * The object has a **source** — an ABAP text, a DDL, a JSON body — at its own
 * `source/main`, and it can be read.
 *
 * One member, because the atom names one resource. It used to name two, and its
 * own documentation confessed what that cost: *"For objects without source code
 * (Domain, DataElement), this returns metadata XML"* and *"readMetadata may
 * delegate to read() as read() already returns metadata"*. Eight types were
 * measured doing exactly that — `read` and `readMetadata` issuing the identical
 * request — which is one endpoint behind two members, the thing decision 16
 * exists to prevent.
 *
 * A domain has no source. It composes {@link IAdtMetadataReadable} and nothing
 * else, and that omission is the statement.
 */
export interface IAdtReadable<
  TConfig,
  TSource,
  TRequired extends keyof TConfig,
> {
  /**
   * Read the object's source.
   *
   * @param config - Object identification (name, etc.)
   * @param version - 'active', 'inactive' or 'workingArea'
   * @param options - `withLongPolling` waits for the object to become
   *                  available, which is what a read straight after a create or
   *                  an activation needs; `ifNoneMatch` asks SAP to answer `304` when the
   *                  caller's copy is current (`IReadOptions.ifNoneMatch`,
   *                  `IAdtResult.notModified`); `analyse` for the verdict
   * @returns whatever this implementation's reading makes of the answer
   */
  read<E extends IAdtError>(
    config: AdtObjectIdentity<TConfig, TRequired>,
    version: AdtReadVersion | undefined,
    options: {
      withLongPolling?: boolean;
      ifNoneMatch?: string | undefined;
    } & IAdtOperationOptions<E> & {
        analyse: IAnalyse<E>;
      },
  ): Promise<IAdtResponse<TSource, E | IAdtError>>;
  read(
    config: AdtObjectIdentity<TConfig, TRequired>,
    version?: AdtReadVersion,
    options?: {
      withLongPolling?: boolean;
      ifNoneMatch?: string | undefined;
    } & IAdtOperationOptions,
  ): Promise<IAdtResponse<TSource>>;
}

/**
 * The object has a **document of its own** — the `adtcore` XML describing it:
 * package, responsible, description, its type's own fields — and it can be read.
 *
 * Almost everything has one; a few things are only this. A domain, a data
 * element, a package and a table type *are* their document, and for them this
 * is the whole of reading.
 */
export interface IAdtMetadataReadable<
  TConfig,
  TMetadata,
  TRequired extends keyof TConfig,
> {
  /**
   * Read the object's own document.
   *
   * @param config - Object identification (name, etc.)
   * @param options - `withLongPolling`, `version` and `ifNoneMatch` as for
   *                  {@link IAdtReadable.read}; `analyse` for the verdict
   * @returns whatever this implementation's reading makes of the answer
   */
  readMetadata<E extends IAdtError>(
    config: AdtObjectIdentity<TConfig, TRequired>,
    options: {
      withLongPolling?: boolean;
      version?: AdtReadVersion;
      ifNoneMatch?: string | undefined;
    } & IAdtOperationOptions<E> & { analyse: IAnalyse<E> },
  ): Promise<IAdtResponse<TMetadata, E | IAdtError>>;
  readMetadata(
    config: AdtObjectIdentity<TConfig, TRequired>,
    options?: {
      withLongPolling?: boolean;
      version?: AdtReadVersion;
      ifNoneMatch?: string | undefined;
    } & IAdtOperationOptions,
  ): Promise<IAdtResponse<TMetadata>>;
}

/** The object hosts enhancements: what is implemented in it, and where it can be enhanced. */
export interface IAdtEnhancementHost<
  TConfig,
  TElements,
  TOptions,
  TRequired extends keyof TConfig,
> {
  /**
   * …/source/main/enhancements/elements — the enhancement implementations in
   * the object's source.
   */
  readEnhancementElements<E extends IAdtError>(
    config: AdtObjectIdentity<TConfig, TRequired>,
    options: IAdtOperationOptions<E> & { analyse: IAnalyse<E> },
  ): Promise<IAdtResponse<TElements, E | IAdtError>>;
  readEnhancementElements(
    config: AdtObjectIdentity<TConfig, TRequired>,
    options?: IAdtOperationOptions,
  ): Promise<IAdtResponse<TElements>>;

  /**
   * …/enhancements/options — the places in the object that can be enhanced.
   */
  readEnhancementOptions<E extends IAdtError>(
    config: AdtObjectIdentity<TConfig, TRequired>,
    options: IAdtOperationOptions<E> & { analyse: IAnalyse<E> },
  ): Promise<IAdtResponse<TOptions, E | IAdtError>>;
  readEnhancementOptions(
    config: AdtObjectIdentity<TConfig, TRequired>,
    options?: IAdtOperationOptions,
  ): Promise<IAdtResponse<TOptions>>;
}

/**
 * An include's enhancement elements and options.
 *
 * `context` is the include's main program by name (`SAPLSVIM` for an include
 * of function group SVIM). A name, not an ADT uri: the implementation owns the
 * address and sends it as `?context=<the program's uri>`, which SAP answered
 * 200; without it, both reads answered 400 ED/258 "No main program for include
 * … found" (on premise, 2026-10-15). It remains optional: an include with a single
 * main program is unmeasured.
 */
export interface IAdtIncludeEnhancementHost<
  TConfig,
  TElements,
  TOptions,
  TRequired extends keyof TConfig,
> {
  /**
   * …/source/main/enhancements/elements — the enhancement implementations in
   * the object's source. `context` is an include's main program by name —
   * `SAPLSVIM` for an include of function group SVIM; without it an include
   * answered 400 ED/258 (on premise, 2026-10-15).
   */
  readEnhancementElements<E extends IAdtError>(
    config: AdtObjectIdentity<TConfig, TRequired>,
    options: { context?: string } & IAdtOperationOptions<E> & {
        analyse: IAnalyse<E>;
      },
  ): Promise<IAdtResponse<TElements, E | IAdtError>>;
  readEnhancementElements(
    config: AdtObjectIdentity<TConfig, TRequired>,
    options?: { context?: string } & IAdtOperationOptions,
  ): Promise<IAdtResponse<TElements>>;

  /**
   * …/enhancements/options — the places in the object that can be enhanced.
   * `context` as for {@link IAdtIncludeEnhancementHost.readEnhancementElements}.
   */
  readEnhancementOptions<E extends IAdtError>(
    config: AdtObjectIdentity<TConfig, TRequired>,
    options: { context?: string } & IAdtOperationOptions<E> & {
        analyse: IAnalyse<E>;
      },
  ): Promise<IAdtResponse<TOptions, E | IAdtError>>;
  readEnhancementOptions(
    config: AdtObjectIdentity<TConfig, TRequired>,
    options?: { context?: string } & IAdtOperationOptions,
  ): Promise<IAdtResponse<TOptions>>;
}

/**
 * An include's main programs.
 * `…/programs/includes/{name}/mainprograms` answers them as
 * `adtcore:objectReferences`, one `adtcore:objectReference` (uri, type, name)
 * each — a program (`PROG/P`), or for an include of a function group the group
 * (`FUGR/F`: `LSVIMTOP` answered `SVIM`) — and none for an include no program
 * includes directly (on premise, 2026-11-02). The include's enhancement reads take a
 * program name as `context` ({@link IAdtIncludeEnhancementHost}: `SAPLSVIM`
 * for `LSVIMTOP`), not the group this read answers.
 */
export interface IAdtMainProgramsReadable<
  TConfig,
  TPrograms,
  TRequired extends keyof TConfig,
> {
  readMainPrograms<E extends IAdtError>(
    config: AdtObjectIdentity<TConfig, TRequired>,
    options: IAdtOperationOptions<E> & { analyse: IAnalyse<E> },
  ): Promise<IAdtResponse<TPrograms, E | IAdtError>>;
  readMainPrograms(
    config: AdtObjectIdentity<TConfig, TRequired>,
    options?: IAdtOperationOptions,
  ): Promise<IAdtResponse<TPrograms>>;
}

/**
 * The object's **source** can be written.
 *
 * **The config is the identity, with the keys the write needs** (32.0.0). Until
 * then `TConfig` was taken as given, and implementations passed
 * `Partial<IClassConfig>`, so a write could be called without the name it
 * writes. Now `TRequired` names the keys, as on every identifying atom: the
 * object's name, and anything else the write sends — a service binding's
 * publication names the protocol that selects its endpoint.
 *
 * **The lock handle is required** ({@link IAdtLockedWrite}). A write is one
 * request under the caller's lock, and a member never locks or unlocks for
 * itself. A write that takes no lock at all is {@link IAdtLockFreeUpdatable}.
 *
 * **`source` is required where the member sends it.** `TRequiredOptions` names
 * it ({@link AdtUpdateOptionKey}); a write from a typed config names nothing.
 *
 * `update` writes the source, which is what makes the name mean the same thing
 * across the types that have one. A domain has no source to write; it composes
 * {@link IAdtMetadataUpdatable} instead, and the member it offers says what it
 * writes.
 *
 * **A service binding's publication is not this atom.** It is a job,
 * `POST …/publishjobs`, that changes the binding's state and takes no lock, so
 * since 32.0.0 it is {@link IAdtLockFreeUpdatable}.
 */
export interface IAdtUpdatable<
  TConfig,
  TUpdated,
  TRequired extends keyof TConfig,
  TRequiredOptions extends AdtUpdateOptionKey = never,
> {
  /**
   * Write what the object has — **the write, and nothing around it.**
   *
   * For the types that have a source, that is the source; for a type written
   * from a typed config, its document. A service binding's publication job
   * takes no lock, so it is {@link IAdtLockFreeUpdatable}, not this atom.
   *
   * This used to say "with full operation chain: lock, check(inactive),
   * update, unlock, check, activate (optional)". It is one request, and the
   * lock is the caller’s: `lock` and `unlock` are members, `lockHandle` goes
   * in the options, and how long a lock is held is a policy no library can
   * choose for every caller of a shared connection.
   *
   * A call without `lockHandle` does not compile. Locking is the caller's.
   *
   * @param config - the identity, with the keys this write needs (`TRequired`)
   * @param options - `source` for the body, `lockHandle` for
   *                  the lock the caller took, `analyse` for the verdict
   * @returns whatever this implementation’s reading makes of the answer
   */
  update<E extends IAdtError>(
    config: AdtObjectIdentity<TConfig, TRequired>,
    options: { headers: IAdtHeaders } & IAdtUpdateOptions<E> &
      IAdtLockedWrite &
      AdtRequiredUpdateOptions<TRequiredOptions> & {
        analyse: IAnalyse<E>;
      },
  ): Promise<IAdtResponse<TUpdated, E | IAdtError>>;
  update(
    config: AdtObjectIdentity<TConfig, TRequired>,
    options: { headers: IAdtHeaders } & IAdtUpdateOptions &
      IAdtLockedWrite &
      AdtRequiredUpdateOptions<TRequiredOptions>,
  ): Promise<IAdtResponse<TUpdated>>;
}

/**
 * The object's **own document** can be written.
 *
 * Three types offer this beside {@link IAdtUpdatable}, because they have two
 * writable resources and ADT keeps them apart: a function include, a scalar
 * function implementation and a feature toggle each answer a document at their
 * own URL and a source at `source/main`. Eight more offer *only* this — a
 * domain, a data element, a package, a table type and their neighbours are
 * their document, and writing them is writing it.
 *
 * The same rule as reading, and for the same reason: the member is named for
 * the resource it addresses, so a caller never has to know which kind of object
 * it is holding to know what `update` will write.
 */
export interface IAdtMetadataUpdatable<
  TConfig,
  TMetadataUpdated,
  TRequired extends keyof TConfig,
  TRequiredOptions extends AdtUpdateOptionKey = never,
> {
  /**
   * Write the object's own document.
   *
   * One request, and the lock handle is passed as given — see
   * {@link IAdtUpdatable.update}, which this mirrors in everything but the
   * resource it addresses.
   *
   * @param config - Object configuration with updates
   * @param options - `source` for the body, `lockHandle` for the lock the
   *                  caller took, `analyse` for the verdict
   * @returns whatever this implementation's reading makes of the answer
   */
  updateMetadata<E extends IAdtError>(
    config: AdtObjectIdentity<TConfig, TRequired>,
    options: { headers: IAdtHeaders } & IAdtUpdateOptions<E> &
      IAdtLockedWrite &
      AdtRequiredUpdateOptions<TRequiredOptions> & {
        analyse: IAnalyse<E>;
      },
  ): Promise<IAdtResponse<TMetadataUpdated, E | IAdtError>>;
  updateMetadata(
    config: AdtObjectIdentity<TConfig, TRequired>,
    options: { headers: IAdtHeaders } & IAdtUpdateOptions &
      IAdtLockedWrite &
      AdtRequiredUpdateOptions<TRequiredOptions>,
  ): Promise<IAdtResponse<TMetadataUpdated>>;
}

/**
 * A write that takes **no lock** — its own atom, so the locked write's
 * `lockHandle` stays required (32.0.0).
 *
 * Two writes in ADT are of this kind: a service binding's publication job
 * (`POST …/publishjobs`, which changes the binding's state) and a transport
 * request's own document. Neither is preceded by a lock, so a lock handle is
 * refused here rather than demanded or ignored.
 */
export interface IAdtLockFreeUpdatable<
  TConfig,
  TUpdated,
  TRequired extends keyof TConfig,
  TRequiredOptions extends AdtUpdateOptionKey = never,
> {
  update<E extends IAdtError>(
    config: AdtObjectIdentity<TConfig, TRequired>,
    options: { headers: IAdtHeaders } & IAdtUpdateOptions<E> &
      IAdtLockFreeWrite &
      AdtRequiredUpdateOptions<TRequiredOptions> & {
        analyse: IAnalyse<E>;
      },
  ): Promise<IAdtResponse<TUpdated, E | IAdtError>>;
  update(
    config: AdtObjectIdentity<TConfig, TRequired>,
    options: { headers: IAdtHeaders } & IAdtUpdateOptions &
      IAdtLockFreeWrite &
      AdtRequiredUpdateOptions<TRequiredOptions>,
  ): Promise<IAdtResponse<TUpdated>>;
}

/** The document-write counterpart of {@link IAdtLockFreeUpdatable}. */
export interface IAdtLockFreeMetadataUpdatable<
  TConfig,
  TMetadataUpdated,
  TRequired extends keyof TConfig,
  TRequiredOptions extends AdtUpdateOptionKey = never,
> {
  updateMetadata<E extends IAdtError>(
    config: AdtObjectIdentity<TConfig, TRequired>,
    options: { headers: IAdtHeaders } & IAdtUpdateOptions<E> &
      IAdtLockFreeWrite &
      AdtRequiredUpdateOptions<TRequiredOptions> & {
        analyse: IAnalyse<E>;
      },
  ): Promise<IAdtResponse<TMetadataUpdated, E | IAdtError>>;
  updateMetadata(
    config: AdtObjectIdentity<TConfig, TRequired>,
    options: { headers: IAdtHeaders } & IAdtUpdateOptions &
      IAdtLockFreeWrite &
      AdtRequiredUpdateOptions<TRequiredOptions>,
  ): Promise<IAdtResponse<TMetadataUpdated>>;
}

export interface IAdtDeletable<
  TConfig,
  TDeleted,
  TRequired extends keyof TConfig,
  TChecked = string,
> {
  /**
   * Delete the object. One request, and it is the deletion.
   *
   * **It does not ask first.** {@link IAdtDeletable.checkDeletion} is the
   * question, and it is a separate request answering a separate thing — "is
   * anything still pointing at this?" An implementation that ran it inside this
   * member gave a caller no way to skip it and no way to read what it said, so
   * the two stand side by side and the caller orders them.
   *
   * Deleting without asking is allowed: the server answers its own refusal. What
   * a caller gives up is the *reason* — the check's document names what still
   * references the object, and the deletion's does not.
   *
   * @param config - Object identification
   * @param options - `analyse` for the verdict
   * @returns whatever this implementation's reading makes of the answer
   */
  delete<E extends IAdtError>(
    config: AdtObjectIdentity<TConfig, TRequired>,
    options: { headers: IAdtHeaders } & IAdtOperationOptions<E> & {
        analyse: IAnalyse<E>;
      },
  ): Promise<IAdtResponse<TDeleted, E | IAdtError>>;
  delete(
    config: AdtObjectIdentity<TConfig, TRequired>,
    options: { headers: IAdtHeaders } & IAdtOperationOptions,
  ): Promise<IAdtResponse<TDeleted>>;

  /**
   * Ask whether the object can be deleted *now*.
   *
   * Almost anything that was created can be deleted; what varies is the moment.
   * Something still references it, a transport holds it, it is locked by another
   * user — and every one of those is a fact about the server at this instant,
   * not about the object's kind. Only the server knows, so the member's whole
   * job is to ask it.
   *
   * That is why it lives here rather than in an atom of its own: it is not a
   * separate capability, it is the question that belongs to deleting. A type
   * that can be deleted can be asked whether it can be deleted right now.
   *
   * One request, like every other member, and the answer is a document rather
   * than a status — ADT reports a refusal inside a 200. An implementation does
   * not read it (decision 36): the refusal reaches a caller as a failure only
   * through the `analyse` they pass with the call.
   *
   * @param config - Object identification
   * @param options - `analyse` for the verdict
   * @returns whatever this implementation's reading makes of the answer
   */
  checkDeletion<E extends IAdtError>(
    config: AdtObjectIdentity<TConfig, TRequired>,
    options: { headers: IAdtHeaders } & IAdtOperationOptions<E> & {
        analyse: IAnalyse<E>;
      },
  ): Promise<IAdtResponse<TChecked, E | IAdtError>>;
  checkDeletion(
    config: AdtObjectIdentity<TConfig, TRequired>,
    options: { headers: IAdtHeaders } & IAdtOperationOptions,
  ): Promise<IAdtResponse<TChecked>>;
}

/**
 * An object deleted by a `DELETE` on its own address, **under the caller's
 * lock**, with no deletion check beside it.
 *
 * {@link IAdtDeletable} pairs `delete` with `checkDeletion` and its `delete`
 * takes no lock handle. A type group (`TYPE/DG`) is deleted otherwise: lock,
 * `DELETE …/{name}?lockHandle=…`, unlock, as measured on S/4HANA 2025. The
 * deletion check is not offered for it, so this atom carries `delete` alone,
 * with the handle required by type as on every locked write
 * ({@link IAdtLockedWrite}).
 */
export interface IAdtLockedDeletable<
  TConfig,
  TDeleted,
  TRequired extends keyof TConfig,
> {
  /**
   * Delete the object under the caller's lock. One request.
   *
   * @param config - Object identification
   * @param options - `lockHandle` for the lock the caller took, `analyse` for
   *                  the verdict
   * @returns whatever this implementation's reading makes of the answer
   */
  delete<E extends IAdtError>(
    config: AdtObjectIdentity<TConfig, TRequired>,
    options: { headers: IAdtHeaders } & IAdtOperationOptions<E> &
      IAdtLockedWrite & {
        analyse: IAnalyse<E>;
      },
  ): Promise<IAdtResponse<TDeleted, E | IAdtError>>;
  delete(
    config: AdtObjectIdentity<TConfig, TRequired>,
    options: { headers: IAdtHeaders } & IAdtOperationOptions & IAdtLockedWrite,
  ): Promise<IAdtResponse<TDeleted>>;
}

/**
 * What a layout member sends beside the identity: the form's source as the
 * caller read it.
 *
 * An Adobe form's layout (`SFPF/5F`) is reached through the ADT actions of its
 * server-driven framework, `…/actions/download` and `…/actions/upload`, and
 * each action's body carries the form's current `source/main` (a JSON
 * document) as its model instance (measured on S/4HANA 2025, 2026-12-24). A
 * member is one request, so reading that source is the caller's `read`, and
 * its answer is passed here as it came; the implementation encodes it.
 *
 * The action `downloadxsd` (the form's data schema, {@link IAdtSchemaReadable})
 * carries the same model instance (measured on premise, 2026-12-24).
 *
 * The model version (`model_version`): `readLayout` and `readSchema` take
 * `version` (`active` or `inactive`; `workingArea` is not measured for the
 * actions and not offered), absent meaning the one each sent before the
 * option existed — `inactive` for `readLayout`, `active` for `readSchema`.
 * `updateLayout` always sends `inactive`: an upload writes the inactive
 * version. Measured on premise (2026-12-24) on an active form: `download`
 * with `active` answers the active layout; with `inactive` and no inactive
 * version, `422`, `BLUE_AFF_MESSAGES` `000` "The model could not be
 * retrieved from the database".
 *
 * Open, not measured: what `upload` does with a source older than the form's
 * current one, and `readSchema` with `inactive`.
 */
export interface IAdtLayoutModel {
  readonly modelSource: string;
}

/**
 * The object has a **layout** of its own beside its source — an Adobe form's
 * XDP — and it can be read.
 *
 * Its own atom, because the layout is neither the source (`source/main`, read
 * by {@link IAdtReadable}) nor the object's document
 * ({@link IAdtMetadataReadable}): ADT serves it only through the action
 * `download`, a `POST` whose answer carries the XDP. A form with no layout
 * answers an empty one. Whether the action serves a form SAP delivers is not
 * measured in this shape (in earlier research, on such a form, a `GET` on the
 * action answered `405` and a `POST` of another shape `406`); whatever SAP
 * answers is the member's answer.
 */
export interface IAdtLayoutReadable<
  TConfig,
  TLayout,
  TRequired extends keyof TConfig,
> {
  /**
   * Read the layout — the `download` action, one request.
   *
   * @param config - Object identification
   * @param options - `modelSource` for the form's source as read (of the
   *                  version read), `version` for the layout's version
   *                  (`active` or `inactive`; absent: `inactive`), `analyse`
   *                  for the verdict. Measured on an active form: `active`
   *                  answers the active layout; `inactive` with no inactive
   *                  version, `422` "The model could not be retrieved from
   *                  the database"
   * @returns whatever this implementation's reading makes of the answer
   */
  readLayout<E extends IAdtError>(
    config: AdtObjectIdentity<TConfig, TRequired>,
    options: { headers: IAdtHeaders } & IAdtOperationOptions<E> &
      IAdtLayoutModel & { version?: Exclude<AdtReadVersion, 'workingArea'> } & {
        analyse: IAnalyse<E>;
      },
  ): Promise<IAdtResponse<TLayout, E | IAdtError>>;
  readLayout(
    config: AdtObjectIdentity<TConfig, TRequired>,
    options: { headers: IAdtHeaders } & IAdtOperationOptions &
      IAdtLayoutModel & { version?: Exclude<AdtReadVersion, 'workingArea'> },
  ): Promise<IAdtResponse<TLayout>>;
}

/**
 * The object's **layout** can be written — an Adobe form's XDP, through the
 * action `upload`.
 *
 * A write under the caller's lock ({@link IAdtLockedWrite}): the handle
 * `lock` answered is required by type. **The handle is part of a uniform write
 * contract, by the owner's decision (2026-12-24)**, not a rule measured of
 * ADT: whether ADT enforces the lock on `upload` is not measured — in earlier
 * research the upload was accepted with no lock at all, and on S/4HANA 2025
 * (2026-12-24) under a lock without the handle sent, the layout read back
 * byte for byte. An implementation that finds no lock needed may make its
 * `lock` and `unlock` no-ops; the caller's sequence stays the same.
 *
 * **An active Adobe form** takes an upload only into its inactive version.
 * SAP's behaviour, measured on premise (2026-12-24): `lock` →
 * `updateMetadata` (the `blue:blueSource` document, which opens the inactive
 * version with a copy of the active layout) → `updateLayout` → `unlock` →
 * `activate` replaces the layout. Uploaded straight onto the active form, SAP
 * answers `422` `BLUE_AFF_MESSAGES` `000` "The model could not be retrieved
 * from the database"; after a source write instead of the metadata write, the
 * upload answers `200` "The file is uploaded successfully" and writes
 * nothing, and the activation answers `E SWB_TOOL(004)` "Please upload layout
 * and click Save/Check".
 */
export interface IAdtLayoutUpdatable<
  TConfig,
  TLayoutUpdated,
  TRequired extends keyof TConfig,
> {
  /**
   * Write the layout — the `upload` action, one request.
   *
   * @param config - Object identification
   * @param options - `layout` for the XDP to write, sent as its **UTF-8**
   *                  bytes: nothing reads its XML declaration and nothing
   *                  transcodes it, so the declaration must say UTF-8
   *                  (`encoding="utf-8"`) or name no encoding — one declaring
   *                  another reaches SAP saying what its bytes are not;
   *                  `modelSource` for the form's source as read,
   *                  `lockHandle` for the lock the caller took, `analyse`
   *                  for the verdict
   * @returns whatever this implementation's reading makes of the answer
   */
  updateLayout<E extends IAdtError>(
    config: AdtObjectIdentity<TConfig, TRequired>,
    options: { headers: IAdtHeaders } & IAdtOperationOptions<E> &
      IAdtLayoutModel &
      IAdtLockedWrite & { readonly layout: string; analyse: IAnalyse<E> },
  ): Promise<IAdtResponse<TLayoutUpdated, E | IAdtError>>;
  updateLayout(
    config: AdtObjectIdentity<TConfig, TRequired>,
    options: { headers: IAdtHeaders } & IAdtOperationOptions &
      IAdtLayoutModel &
      IAdtLockedWrite & { readonly layout: string },
  ): Promise<IAdtResponse<TLayoutUpdated>>;
}

/**
 * The object has a **data schema** derived from it — an Adobe form's XSD, the
 * structure of the data its data provider supplies — and it can be read.
 *
 * Its own atom, because the schema is neither the source, the document nor
 * the layout: ADT serves it only through the action `downloadxsd`, a `POST`
 * whose body carries the form's source as its model instance
 * ({@link IAdtLayoutModel}) and whose answer carries the XSD, encoded as the
 * `download` action's answer carries the XDP (measured on premise,
 * 2026-12-24, on a `$TMP` form whose data provider was set and which was
 * activated: the answer was `status="OK"` and held a `schema` element naming
 * the data provider's entity). The action is sent with the `model_version`
 * `version` names — `active` when absent, the measured one; `inactive` is
 * not measured; what it answers for a form never
 * activated, or with no data provider, is not measured — whatever SAP answers
 * is the member's answer.
 */
export interface IAdtSchemaReadable<
  TConfig,
  TSchema,
  TRequired extends keyof TConfig,
> {
  /**
   * Read the data schema — the `downloadxsd` action, one request.
   *
   * @param config - Object identification
   * @param options - `modelSource` for the form's source as read (the
   *                  active one, as measured), `version` for the model
   *                  version (`active` or `inactive`; absent: `active`, the
   *                  measured one), `analyse` for the verdict
   * @returns whatever this implementation's reading makes of the answer
   */
  readSchema<E extends IAdtError>(
    config: AdtObjectIdentity<TConfig, TRequired>,
    options: { headers: IAdtHeaders } & IAdtOperationOptions<E> &
      IAdtLayoutModel & { version?: Exclude<AdtReadVersion, 'workingArea'> } & {
        analyse: IAnalyse<E>;
      },
  ): Promise<IAdtResponse<TSchema, E | IAdtError>>;
  readSchema(
    config: AdtObjectIdentity<TConfig, TRequired>,
    options: { headers: IAdtHeaders } & IAdtOperationOptions &
      IAdtLayoutModel & { version?: Exclude<AdtReadVersion, 'workingArea'> },
  ): Promise<IAdtResponse<TSchema>>;
}

export interface IAdtValidatable<
  TConfig,
  TValidated,
  TRequired extends keyof TConfig,
> {
  /**
   * Validate object configuration before creation
   * @param config - Object configuration
   * @returns State with validation result
   */
  validate<E extends IAdtError>(
    config: AdtObjectIdentity<TConfig, TRequired>,
    options: IAdtOperationOptions<E> & { analyse: IAnalyse<E> },
  ): Promise<IAdtResponse<TValidated, E | IAdtError>>;
  validate(
    config: AdtObjectIdentity<TConfig, TRequired>,
    options?: IAdtOperationOptions,
  ): Promise<IAdtResponse<TValidated>>;
}

export interface IAdtCheckable<
  TConfig,
  TChecked,
  TRequired extends keyof TConfig,
> {
  /**
   * Check object (syntax, consistency, etc.)
   * @param config - Object identification
   * @param status - Optional status to check ('active', 'inactive', 'deletion')
   * @returns State with check result
   */
  check<E extends IAdtError>(
    config: AdtObjectIdentity<TConfig, TRequired>,
    status: string | undefined,
    options: { headers: IAdtHeaders } & IAdtOperationOptions<E> & {
        analyse: IAnalyse<E>;
      },
  ): Promise<IAdtResponse<TChecked, E | IAdtError>>;
  check(
    config: AdtObjectIdentity<TConfig, TRequired>,
    status: string | undefined,
    options: { headers: IAdtHeaders } & IAdtOperationOptions,
  ): Promise<IAdtResponse<TChecked>>;
}

/**
 * The object can be checked in the state its caller sees — each part in the
 * caller's inactive version where there is one, in the active version
 * otherwise — by a check run that names no version.
 *
 * **Why beside {@link IAdtCheckable}.** `check` always names a version. A
 * program and a function group are a main program and includes, separate
 * objects, each active, inactive or in the worklist on its own; the function
 * modules of a group are too. Measured on premise (S/4HANA 2025, 2026-12-30,
 * one user, own objects in a local package): `chkrun:version` selects the
 * version of the main program alone, and the caller's other inactive parts are
 * taken whatever it says. So `inactive` with no inactive main program answers
 * a false error ("The REPORT/PROGRAM statement is missing, or the program type
 * is INCLUDE."), `active` misses an error in an inactive main program, and
 * with the attribute omitted SAP was right in every state measured. Not
 * measured: another user's inactive parts, another release, ABAP cloud.
 *
 * SAP reported one error per run, so a named part is not the only wrong one.
 */
export interface IAdtWorkingAreaCheckable<
  TConfig,
  TChecked,
  TRequired extends keyof TConfig,
> {
  /**
   * Check the object as its caller sees it: one check run that states no
   * version — `workingArea` is not sent either.
   *
   * @param config - What names the object, and nothing else: unsaved source is
   *                 `check`'s; without a version it was not measured
   * @param options - `headers`, the timeout, and `analyse` for the verdict
   * @returns the check run's answer, as `check`'s
   */
  checkWorkingArea<E extends IAdtError>(
    config: Pick<AdtObjectIdentity<TConfig, TRequired>, TRequired>,
    options: { headers: IAdtHeaders } & IAdtOperationOptions<E> & {
        analyse: IAnalyse<E>;
      },
  ): Promise<IAdtResponse<TChecked, E | IAdtError>>;
  checkWorkingArea(
    config: Pick<AdtObjectIdentity<TConfig, TRequired>, TRequired>,
    options: { headers: IAdtHeaders } & IAdtOperationOptions,
  ): Promise<IAdtResponse<TChecked>>;
}

export interface IAdtActivatable<
  TConfig,
  TActivated,
  TRequired extends keyof TConfig,
> {
  /**
   * Activate object
   * @param config - Object identification
   * @returns State with activation result
   */
  activate<E extends IAdtError>(
    config: AdtObjectIdentity<TConfig, TRequired>,
    options: { headers: IAdtHeaders } & IAdtActivationOptions<E> & {
        analyse: IAnalyse<E>;
      },
  ): Promise<IAdtResponse<TActivated, E | IAdtError>>;
  activate(
    config: AdtObjectIdentity<TConfig, TRequired>,
    options: { headers: IAdtHeaders } & IAdtActivationOptions,
  ): Promise<IAdtResponse<TActivated>>;
}

export interface IAdtLockable<TConfig, TRequired extends keyof TConfig> {
  /**
   * Lock object for modification
   * Sets connection to stateful mode before locking.
   *
   * @param config - Object identification
   * @returns the lock handle that `unlock` and `update` must be given
   *
   * A refusal — another user holds the lock — is a failure in the answer, not
   * an exception. The pair migrated together, because a lock and its unlock are
   * one operation seen from two ends.
   */
  lock<E extends IAdtError>(
    config: AdtObjectIdentity<TConfig, TRequired>,
    options: IAdtAnalyseOptions<E> & { analyse: IAnalyse<E> },
  ): Promise<IAdtResponse<string, E | IAdtError>>;
  lock(
    config: AdtObjectIdentity<TConfig, TRequired>,
    options?: IAdtAnalyseOptions,
  ): Promise<IAdtResponse<string>>;

  /**
   * Unlock object
   * Sets connection to stateless mode after unlocking.
   * Must use the same session and lock handle from lock() operation.
   *
   * @param config - Object identification
   * @param lockHandle - Lock handle returned from lock() operation
   * @returns nothing to read, and the answer says whether it happened
   */
  unlock<E extends IAdtError>(
    config: AdtObjectIdentity<TConfig, TRequired>,
    lockHandle: string,
    options: IAdtAnalyseOptions<E> & { analyse: IAnalyse<E> },
  ): Promise<IAdtResponse<void, E | IAdtError>>;
  unlock(
    config: AdtObjectIdentity<TConfig, TRequired>,
    lockHandle: string,
    options?: IAdtAnalyseOptions,
  ): Promise<IAdtResponse<void>>;
}

/**
 * The version list alone: `getVersions`, for a type whose feed SAP serves and
 * whose entries' content it refuses — on premise a domain's and a data
 * element's (`versionList` in the type tables; their content answered `403`
 * `ExceptionActionNotSupported` — for a data element "Request version for DTEL
 * is not supported" — for every revision and `Accept` tried, one object of
 * each, SAP_BASIS 816, measured 2026-12-14). An entry
 * still says who changed the object, when, and under which request.
 * `IAdtVersionable` declares the same `getVersions` with the content beside
 * it; a type implements one of the two, as its table row lists `versionList`
 * or `versions`.
 */
export interface IAdtVersionListable<
  TConfig,
  TVersions,
  TRequired extends keyof TConfig,
> {
  /**
   * List the version history of this object — of its source, or for a type
   * with no source (a service binding) of its document. Identity is passed per
   * call (the implementations are stateless factories) — e.g.
   * `getVersions({ className: 'ZCL_X' })`.
   * An object with no version resource — SAP answers 404 or 406, or the type
   * has none at all — is a failure in the answer, and the strategy names it
   * in {@link IAdtError.code} as `AdtObjectErrorCodes.UNSUPPORTED_OPERATION`, so
   * a consumer branches on it without a cast. Not an exception: a caller asking
   * a type it did not choose is the normal case here, and a normal case belongs
   * in the return type.
   */
  getVersions<E extends IAdtError>(
    config: AdtObjectIdentity<TConfig, TRequired>,
    options: IAdtAnalyseOptions<E> & { analyse: IAnalyse<E> },
  ): Promise<IAdtResponse<TVersions, E | IAdtError>>;
  getVersions(
    config: AdtObjectIdentity<TConfig, TRequired>,
    options?: IAdtAnalyseOptions,
  ): Promise<IAdtResponse<TVersions>>;
}

/**
 * The version list and the content behind its entries (`versions` in the type
 * tables). Its `getVersions` is {@link IAdtVersionListable}'s, declared again
 * rather than inherited: no contract extends another (decision 23).
 */
export interface IAdtVersionable<
  TConfig,
  TVersions,
  TSource,
  TRequired extends keyof TConfig,
> {
  /**
   * List the version history of this object — of its source, or for a type
   * with no source (a service binding) of its document. Identity is passed per
   * call (the implementations are stateless factories) — e.g.
   * `getVersions({ className: 'ZCL_X' })`.
   * An object with no version resource — SAP answers 404 or 406, or the type
   * has none at all — is a failure in the answer, and the strategy names it
   * in {@link IAdtError.code} as `AdtObjectErrorCodes.UNSUPPORTED_OPERATION`, so
   * a consumer branches on it without a cast. Not an exception: a caller asking
   * a type it did not choose is the normal case here, and a normal case belongs
   * in the return type.
   */
  getVersions<E extends IAdtError>(
    config: AdtObjectIdentity<TConfig, TRequired>,
    options: IAdtAnalyseOptions<E> & { analyse: IAnalyse<E> },
  ): Promise<IAdtResponse<TVersions, E | IAdtError>>;
  getVersions(
    config: AdtObjectIdentity<TConfig, TRequired>,
    options?: IAdtAnalyseOptions,
  ): Promise<IAdtResponse<TVersions>>;

  /**
   * Fetch the content of a specific version: what `contentUri` answers, in
   * the media type that resource answers in — not necessarily the object's own
   * document's. Measured on premise (2026-12-14): an include's and a function
   * group's version content is `text/plain` source (on SAP_BASIS 7.40 SP04
   * too); a service binding's is
   * `application/json`, while the binding's own document is XML. `TSource` is
   * what the implementation reads it as.
   * @param contentUri the opaque, complete `contentUri` from a getVersions() entry.
   *
   * Answers like its pair above: a version resource that cannot be read is a
   * failure in the answer.
   */
  getVersionSource<E extends IAdtError>(
    contentUri: string,
    options: IAdtAnalyseOptions<E> & { analyse: IAnalyse<E> },
  ): Promise<IAdtResponse<TSource, E | IAdtError>>;
  getVersionSource(
    contentUri: string,
    options?: IAdtAnalyseOptions,
  ): Promise<IAdtResponse<TSource>>;
}

/**
 * `IAdtSearchable` was here until 30.0.0.
 *
 * Searching is not something an object does to itself, and the question already
 * had a home: {@link IAdtInformationSystem.search}, over
 * `/repository/informationsystem/search`. Declaring it here as well made one
 * endpoint two members across two files — decision 16 — and gave a consumer two
 * places to look for one answer.
 *
 * Not to be confused with `IAdtObjectSearch`, which 40.0.0 added in
 * `IAdtUtilities.ts`. That one is the information system's own member, split
 * out of the bundle so an implementation can offer the search without offering
 * the where-used pair. Same subject, different layer — which is why it did not
 * reuse this name.
 */

export interface IAdtTransportAware<
  TConfig,
  TTransport,
  TRequired extends keyof TConfig,
> {
  /**
   * Read transport request information for the object
   * @param config - Object identification
   * @param options - Optional read options
   * @param options.withLongPolling - If true, adds ?withLongPolling=true to wait for object to become available
   *                                  Useful after create/activate operations to wait until object is ready
   * @returns State with transport result
   */
  readTransport<E extends IAdtError>(
    config: AdtObjectIdentity<TConfig, TRequired>,
    options: { withLongPolling?: boolean } & IAdtOperationOptions<E> & {
        analyse: IAnalyse<E>;
      },
  ): Promise<IAdtResponse<TTransport, E | IAdtError>>;
  readTransport(
    config: AdtObjectIdentity<TConfig, TRequired>,
    options?: { withLongPolling?: boolean } & IAdtOperationOptions,
  ): Promise<IAdtResponse<TTransport>>;
}
