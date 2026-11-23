export const getYAxisConfig = (colors) => ({
  labels: getLabel(colors),
});

export const getXAxisConfig = (colors) => ({
  categories: [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ],
  labels: getLabel(colors),
  axisBorder: {
    show: false,
  },
  axisTicks: {
    show: false,
  }

});

export const getLabel = (colors) => ({
  style: {
    colors: colors,
    fontFamily: "Inter",
  },
});

export const getGridConfig = (colors) => ({
  show: true,
  borderColor: colors,
  strokeDashArray: 10,
  position: "back",
});

const escapeXml = (unsafe) => {
  return String(unsafe || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
};

export const wrapTextToLines = (text, maxChars = 16) => {
  if (!text || typeof text !== "string") return [String(text || "")];
  if (text.length <= maxChars) return [text];

  const words = text.split(/\s+/).filter(Boolean);
  if (words.length <= 1) return [text];

  const lines = [];
  let currentLine = "";

  for (const word of words) {
    if (!currentLine) {
      currentLine = word;
    } else if ((currentLine + " " + word).length <= maxChars) {
      currentLine += " " + word;
    } else {
      lines.push(currentLine);
      currentLine = word;
    }
  }
  if (currentLine) {
    lines.push(currentLine);
  }
  return lines;
};

export const formatDonutCenterLabel = (val, isTotal, w, maxChars = 16) => {
  if (!val || typeof val !== "string") return String(val || "");
  const lines = wrapTextToLines(val, maxChars);

  if (typeof window !== "undefined") {
    const updateDom = () => {
      try {
        const baseEl =
          w?.globals?.dom?.baseEl ||
          (typeof document !== "undefined" ? document : null);
        if (!baseEl) return;

        const labelEl = baseEl.querySelector(".apexcharts-datalabel-label");
        if (!labelEl) return;

        if (lines.length > 1) {
          const x = labelEl.getAttribute("x") || "50%";
          const dyStart =
            lines.length === 2 ? "-0.55em" : lines.length === 3 ? "-1.1em" : "0em";

          labelEl.innerHTML = lines
            .map(
              (line, idx) =>
                `<tspan x="${x}" dy="${idx === 0 ? dyStart : "1.25em"}">${escapeXml(
                  line
                )}</tspan>`
            )
            .join("");
        } else {
          labelEl.textContent = val;
        }
      } catch (err) {
        // Fallback gracefully without breaking
      }
    };

    if (typeof queueMicrotask === "function") {
      queueMicrotask(updateDom);
    } else {
      setTimeout(updateDom, 0);
    }
  }

  return val;
};

