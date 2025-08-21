export const getToday = () => {
  const today = new Date();

  const options: Intl.DateTimeFormatOptions = {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  };

  const formatted = today.toLocaleDateString("en-EN", options);

  return formatted.replace(",", ".").split(",");
};
