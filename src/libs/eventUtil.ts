const handleFunction = <A extends unknown[]>(
  func: ((...args: A) => unknown) | null | undefined,
  ...args: A
) => {
  if (typeof func === "function") {
    func(...args);
  }
};

export { handleFunction };
