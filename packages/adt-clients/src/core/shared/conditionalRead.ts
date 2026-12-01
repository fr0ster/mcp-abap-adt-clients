/**
 * What a read sent with `ifNoneMatch` adds to its request
 * (`IReadOptions.ifNoneMatch`, interfaces-adt 34.2.1).
 *
 * The `ETag` the caller holds goes as `If-None-Match`, and the request admits
 * a `304` (`admitNotModified`, interfaces-adt-connection 5.3.1), so the
 * connection hands SAP's "not modified" back as an answer instead of throwing
 * it. Without the option nothing is added: a `304` stays a refusal there.
 *
 * Every request function of a conditional reader merges this into its
 * request — the headers beside its own `Accept`, the admission as a field —
 * so the rest of the request is the same with the option and without it.
 */

/** The part of a request a conditional read adds. */
export interface IConditionalRead {
  readonly headers?: Record<string, string>;
  readonly admitNotModified?: true;
}

/** Whether the read is sent with `ifNoneMatch`. */
export function isConditionalRead(
  options: { ifNoneMatch?: string | undefined } | undefined,
): boolean {
  return options?.ifNoneMatch !== undefined;
}

/**
 * The `If-None-Match` header and the `304` admission for a read sent with
 * `ifNoneMatch`; nothing for one sent without it.
 */
export function conditionalRead(
  options: { ifNoneMatch?: string | undefined } | undefined,
): IConditionalRead {
  const ifNoneMatch = options?.ifNoneMatch;
  if (ifNoneMatch === undefined) return {};
  return {
    headers: { 'If-None-Match': ifNoneMatch },
    admitNotModified: true,
  };
}
