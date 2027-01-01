const generateDateString = () => {
  return new Date().toISOString().split("T")[0];
};

const getDateDisplay = (dateString: string | null = null) => {
  if (!dateString) {
    return "";
  }
  let display = "";
  const date = new Date(dateString);
  if (isValidDate(date)) {
    const year = date.getUTCFullYear();
    const day = date.getUTCDate();
    const month = dateFullMonths[date.getUTCMonth()];
    display = `${month} ${day}, ${year}`;
  }
  return display;
};

const isValidDate = (date: Date | null = null) => {
  return date instanceof Date && !Number.isNaN(date.getTime());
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

export { getDateDisplay, generateDateString, isValidDate };
