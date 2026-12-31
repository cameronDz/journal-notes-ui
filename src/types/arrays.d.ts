// Workaround for https://github.com/microsoft/TypeScript/issues/17002: the
// built-in type narrows a readonly array to any[].
interface ArrayConstructor {
  isArray(arg: unknown): arg is readonly unknown[];
}
