const latestArticle = <T extends { createdDate?: Date | string }>(
  articles?: (T | null | undefined)[] | null,
) => {
  return (
    Array.isArray(articles) &&
    articles.length > 0 &&
    articles.reduce((prev, curr) => {
      let isPrevGreater = false;
      if (!prev || !curr) {
        return prev || curr;
      } else if (!!prev.createdDate && !curr.createdDate) {
        isPrevGreater = true;
      } else if (!prev.createdDate && !!curr.createdDate) {
        isPrevGreater = false;
      } else {
        isPrevGreater =
          // @ts-expect-error -- both dates may be missing: new Date(undefined)
          // is an Invalid Date, and comparing two of them is false.
          new Date(prev.createdDate) > new Date(curr.createdDate);
      }
      return isPrevGreater ? prev : curr;
    })
  );
};

export { latestArticle };
