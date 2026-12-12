export interface ParsedSpecialDate {
  occasion: string;
  formattedDate: string;
  weekday: string;
  shortDate: string;
  daysTogether: number | null;
}

export function formatSpecialDate(raw: string): ParsedSpecialDate | null {
  if (!raw || !raw.trim()) return null;

  const [datePart, occasionPart] = raw.split("|").map((s) => s.trim());
  const occasion = occasionPart || "Special Day";

  // Parse YYYY-MM-DD safely in UTC to avoid timezone off-by-one shifts
  const match = datePart.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) {
    return {
      occasion,
      formattedDate: datePart,
      weekday: "",
      shortDate: datePart,
      daysTogether: null,
    };
  }

  const year = Number(match[1]);
  const month = Number(match[2]) - 1;
  const day = Number(match[3]);
  const dateObj = new Date(Date.UTC(year, month, day));

  const now = new Date();
  const todayUtc = Date.UTC(
    now.getUTCFullYear(),
    now.getUTCMonth(),
    now.getUTCDate()
  );
  const diffDays = Math.floor((todayUtc - dateObj.getTime()) / 86_400_000);
  const daysTogether = diffDays > 0 ? diffDays : null;

  const weekday = dateObj.toLocaleDateString("en-IN", {
    weekday: "long",
    timeZone: "UTC",
  });
  const dayMonthYear = dateObj.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
  const shortDate = dateObj.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });

  return {
    occasion,
    formattedDate: `${weekday}, ${dayMonthYear}`,
    weekday,
    shortDate,
    daysTogether,
  };
}
