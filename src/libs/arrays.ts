const hasItems = (arr: unknown) => {
  return Array.isArray(arr) && arr.length > 0;
};

export { hasItems };
