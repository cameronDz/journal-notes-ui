import { isValidDate } from "./date";

const timing = {
  TEN_SECONDS: 10_000,
  ONE_MINUTE: 60_000,
  FIVE_MINUTES: 300_000,
  TWENTY_FIVE_MINUTES: 1_500_000,
};

const generateTimeString = (dateString: string | null = null) => {
  const date = getValidDate(dateString);
  return date.toISOString().split("T")[1].split(".")[0];
};

const getValidDate = (dateString: string | null = null) => {
  if (!dateString) {
    return new Date();
  }
  const date = new Date(dateString);
  if (!isValidDate(date)) {
    return new Date();
  }
  const offset = date.getTimezoneOffset() * 60_000;
  const utcDate = new Date(date.toUTCString());
  return new Date(utcDate.getTime() - offset);
};

export { generateTimeString, timing };
