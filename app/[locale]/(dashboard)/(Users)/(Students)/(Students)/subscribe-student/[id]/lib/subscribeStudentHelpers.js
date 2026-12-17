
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

export const parseTimeToMinutes = (timeStr) => {
  const time24 = convertTo24Hour(timeStr);
  const [h, m] = time24.split(":").map(Number);
  if (Number.isNaN(h) || Number.isNaN(m)) return 0;
  return h * 60 + m;
};

export const computeEndTime = (startTime, hours = 1) => {
  const start24 = convertTo24Hour(startTime);
  const [h, m] = start24.split(":").map(Number);
  if (Number.isNaN(h) || Number.isNaN(m)) return start24;
  const totalMinutes = h * 60 + m + Number(hours || 1) * 60;
  const endH = Math.floor((totalMinutes / 60) % 24);
  const endM = totalMinutes % 60;
  return `${endH.toString().padStart(2, "0")}:${endM.toString().padStart(2, "0")}`;
};

export const doSessionsOverlap = (sessionA, sessionB) => {
  if (!sessionA?.date || !sessionB?.date || sessionA.date !== sessionB.date) {
    return false;
  }
  const startA = parseTimeToMinutes(sessionA.start_time);
  const startB = parseTimeToMinutes(sessionB.start_time);
  const endA = startA + Number(sessionA.hours || 1) * 60;
  const endB = startB + Number(sessionB.hours || 1) * 60;
  return startA < endB && startB < endA;
};
