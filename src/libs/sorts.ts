type SortableNote = {
  createdDate?: Date | string;
  createdTime?: string;
  publishDate?: Date | string;
  title?: string;
};

const order = {
  neutral: 0,
  firstValueGreater: -1,
  secondValueGreater: 1,
};

const sortByDate = (a: Date | string = "", b: Date | string = "") => {
  let sortValue = sortByBooleanValues(a, b);
  if (!sortValue) {
    const aTime = new Date(a).getTime();
    const bTime = new Date(b).getTime();
    sortValue = sortNaNValues(aTime, bTime);
    if (!sortValue) {
      if (aTime > bTime) {
        sortValue = order.firstValueGreater;
      } else if (aTime < bTime) {
        sortValue = order.secondValueGreater;
      }
    }
  }
  return sortValue;
};

// @ts-expect-error -- "" stands in for a missing note: "".createdDate is undefined
const sortByCreatedDate = (a: SortableNote = "", b: SortableNote = "") => {
  const aValue = a?.createdDate || "";
  const bValue = b?.createdDate || "";
  let val = sortByDate(aValue, bValue);
  if (val === order.neutral) {
    const aTime = a?.createdTime || "";
    const bTime = b?.createdTime || "";
    if (aTime && bTime) {
      val = sortByDate(`${aValue} ${aTime}`, `${bValue} ${bTime}`);
    }
  }
  return val;
};

const sortByReverseCreatedDate = (a: SortableNote, b: SortableNote) => {
  return sortByCreatedDate(b, a);
};

const sortByPublishDate = (a: SortableNote, b: SortableNote) => {
  const aValue = a?.publishDate || "";
  const bValue = b?.publishDate || "";
  return sortByDate(aValue, bValue);
};

const sortByReversePublishDate = (a: SortableNote, b: SortableNote) => {
  return sortByPublishDate(b, a);
};

const sortByReverseTitle = (a: SortableNote, b: SortableNote) => {
  const aValue = a?.title || "";
  const bValue = b?.title || "";
  let sortValue = sortByBooleanValues(bValue, aValue);
  if (sortValue === order.neutral) {
    if (aValue < bValue) {
      sortValue = order.secondValueGreater;
    } else if (aValue > bValue) {
      sortValue = order.firstValueGreater;
    }
  }
  return sortValue;
};

const sortByTitle = (a: SortableNote, b: SortableNote) => {
  return sortByReverseTitle(b, a);
};

const sortByBooleanValues = (a: unknown, b: unknown) => {
  let sortValue = order.neutral;
  if (!!a !== !!b) {
    sortValue = a ? order.firstValueGreater : order.secondValueGreater;
  }
  return sortValue;
};

const sortNaNValues = (a: number, b: number) => {
  let sortValue = order.neutral;
  if (!isNaN(a) && isNaN(b)) {
    sortValue = order.firstValueGreater;
  } else if (isNaN(a) && !isNaN(b)) {
    sortValue = order.secondValueGreater;
  }
  return sortValue;
};

const isNaN = (value: unknown) => {
  return typeof value === "number" && value !== value;
};

export type { SortableNote };
export {
  sortByCreatedDate,
  sortByPublishDate,
  sortByTitle,
  sortByReverseCreatedDate,
  sortByReversePublishDate,
  sortByReverseTitle,
};
