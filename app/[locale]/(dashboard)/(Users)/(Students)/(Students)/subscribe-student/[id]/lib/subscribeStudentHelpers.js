
export const convertTo24Hour = (timeStr) => {
  if (!timeStr) return "";
  const cleaned = timeStr.trim();
  const match = cleaned.match(/^(\d{1,2}):(\d{2})(?:\s*([AP]M))?$/i);
  if (!match) return cleaned;
  let hours = parseInt(match[1], 10);
  const minutes = match[2];
  const modifier = match[3] ? match[3].toUpperCase() : null;

  if (modifier) {
    if (modifier === "PM" && hours < 12) hours += 12;
    if (modifier === "AM" && hours === 12) hours = 0;
  }
  return `${hours.toString().padStart(2, "0")}:${minutes}`;
};


export const generateSlotOptions = (slots, t) => {
  const slotOptions = [];
  (slots || []).forEach((slot, index) => {
    const startTime24 = convertTo24Hour(slot.start_time);
    const endTime24 = convertTo24Hour(slot.end_time);

    const [startH] = startTime24.split(":").map(Number);
    const [endH] = endTime24.split(":").map(Number);
    let duration = endH - startH;
    if (duration <= 0) duration += 24;

    if (duration === 2) {
      const midH = (startH + 1) % 24;
      const midTime24 = `${midH.toString().padStart(2, "0")}:00`;

      slotOptions.push({
        id: `${index}-full`,
        label: `${slot.start_time} - ${slot.end_time} (${t("Students.subscribe.fullTwoHours")})`,
        start_time: startTime24,
        hours: 2,
      });
      slotOptions.push({
        id: `${index}-h1`,
        label: `${slot.start_time} - ${midTime24} (${t("Students.subscribe.firstHour")})`,
        start_time: startTime24,
        hours: 1,
      });
      slotOptions.push({
        id: `${index}-h2`,
        label: `${midTime24} - ${slot.end_time} (${t("Students.subscribe.secondHour")})`,
        start_time: midTime24,
        hours: 1,
      });
    } else {
      slotOptions.push({
        id: `${index}-1h`,
        label: `${slot.start_time} - ${slot.end_time} (${t("Students.subscribe.oneHour")})`,
        start_time: startTime24,
        hours: duration > 0 ? duration : 1,
      });
    }
  });
  return slotOptions;
};
