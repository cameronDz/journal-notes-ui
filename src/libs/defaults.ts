const defaultUniqueArray = <T>(arr?: T[] | null) => {
  return [...new Set(Array.isArray(arr) ? arr : [])];
};

const defaultEmptyObject = <T extends object>(obj?: T | null): Partial<T> => {
  return !!obj && typeof obj === "object" && !Array.isArray(obj) ? obj : {};
};

const defaultEmptyString = (str?: unknown) => {
  return !!str && typeof str === "string" ? str : "";
};

const defaultEventEmptyString = (
  evt?: { target?: { value?: unknown } | null } | null,
) => {
  const str = evt?.target?.value;
  return defaultEmptyString(str);
};

export {
  defaultEmptyObject,
  defaultEmptyString,
  defaultEventEmptyString,
  defaultUniqueArray,
};
