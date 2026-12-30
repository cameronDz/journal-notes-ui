const generateDateString = () => {
  return new Date().toISOString().split("T")[0];
};

const getFullTimeStampString = () => {
  const currDate = new Date();
  const yyyyMMdd = getYear(currDate) + getMonth(currDate) + getDay(currDate);
  const hhmmss =
    padNumber(currDate.getHours()) +
    padNumber(currDate.getMinutes()) +
    padNumber(currDate.getSeconds());
  return yyyyMMdd + hhmmss + currDate.getMilliseconds();
};

/**
 * formatted date
 * @param {*} dateString string value of UTC date as "YYYY-MM-DD"
 * @returns UTC display of date as "MMMM DD, YYYY"
 */
const getDateDisplay = (dateString: string | null = null) => {
  let display = "";
  // @ts-expect-error -- new Date(null) is the epoch; the dateString check below
  // discards it.
  const date = new Date(dateString);
  if (dateString && isValidDate(date)) {
    const year = date.getUTCFullYear();
    const day = date.getUTCDate();
    const month = dateFullMonths[date.getUTCMonth()];
    display = `${month} ${day}, ${year}`;
  }
  return display;
};

const getYear = (date: Date) => {
  return date.getFullYear();
};

const getMonth = (date: Date) => {
  return padNumber(date.getMonth() + 1);
};

const getDay = (date: Date) => {
  return padNumber(date.getDate());
};

const padNumber = (value: number) => {
  return `${value}`.padStart(2, "0");
};

// isValidDate(null) throws: typeof null is "object". Every caller passes a
// Date, and fixing it changes behaviour, so it is left for its own PR.
const isValidDate = (date: Date | null = null) => {
  return (
    typeof date === "object" &&
    // @ts-expect-error -- date may be null, see above
    typeof date.getTime === "function" &&
    // @ts-expect-error -- date may be null, see above
    date.getTime() === date.getTime()
  );
};

const dateFullMonths: Record<number, string> = {
  0: "January",
  1: "February",
  2: "March",
  3: "April",
  4: "May",
  5: "June",
  6: "July",
  7: "August",
  8: "September",
  9: "October",
  10: "November",
  11: "December",
};

export {
  getDateDisplay,
  generateDateString,
  getFullTimeStampString,
  isValidDate,
};
