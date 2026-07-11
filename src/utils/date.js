export const formatDateRange = (startDate, endDate) => {
  if (!startDate || !endDate) return "N/A";

  const start = new Date(startDate);
  const end = new Date(endDate);

  const sameDay = start.toDateString() === end.toDateString();
  const sameMonth = start.getMonth() === end.getMonth();
  const sameYear = start.getFullYear() === end.getFullYear();

  const formatOptions = { day: "numeric", month: "short" };
  const startTime = start.toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
  const endTime = end.toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });

  if (sameDay) {
    return `${start.toLocaleDateString(undefined, formatOptions)} ${startTime} to ${endTime}`;
  } else if (sameMonth && sameYear) {
    return `${start.toLocaleDateString(undefined, formatOptions)} ${startTime} to ${end.toLocaleDateString(
      undefined,
      formatOptions
    )} ${endTime}`;
  } else if (sameYear) {
    return `${start.toLocaleDateString(undefined, formatOptions)} ${startTime} - ${end.toLocaleDateString(
      undefined,
      formatOptions
    )} ${endTime} ${start.getFullYear()}`;
  } else {
    return `${start.toLocaleDateString(undefined, {
      day: "numeric",
      month: "short",
      year: "numeric",
    })} ${startTime} - ${end.toLocaleDateString(undefined, {
      day: "numeric",
      month: "short",
      year: "numeric",
    })} ${endTime}`;
  }
};

export const formatFullDateTime = (dateString) => {
  if (!dateString) return "N/A";
  const date = new Date(dateString);
  return date.toLocaleString([], {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
};
