const latestArticle = <T extends { createdDate?: Date | string }>(
  articles?: (T | null | undefined)[] | null,
) => {
  return (
    Array.isArray(articles) &&
    articles.length > 0 &&
    articles.reduce((prev, curr) => {
      if (!prev || !curr) {
        return prev || curr;
      }
      if (!prev.createdDate) {
        return curr;
      }
      if (!curr.createdDate) {
        return prev;
      }
      const isPrevGreater =
        new Date(prev.createdDate) > new Date(curr.createdDate);
      return isPrevGreater ? prev : curr;
    })
  );
};

export { latestArticle };
