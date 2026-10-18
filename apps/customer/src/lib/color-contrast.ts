export type ContrastTextColor = "#000000" | "#FFFFFF";

function getRelativeLuminance(hex: string): number | null {
  if (!/^#[0-9a-fA-F]{6}$/.test(hex)) {
    return null;
  }

  const rgb = hex
    .slice(1)
    .match(/.{2}/g)!
    .map((value) => parseInt(value, 16) / 255);

  const linear = rgb.map((value) =>
    value <= 0.04045
      ? value / 12.92
      : Math.pow((value + 0.055) / 1.055, 2.4),
  );

  return (
    0.2126 * linear[0] +
    0.7152 * linear[1] +
    0.0722 * linear[2]
  );
}

export function getContrastingTextColor(
  background: string,
): ContrastTextColor {
  const luminance = getRelativeLuminance(background);

  if (luminance === null) {
    return "#FFFFFF";
  }

  const whiteContrast = 1.05 / (luminance + 0.05);
  const blackContrast = (luminance + 0.05) / 0.05;

  return whiteContrast >= blackContrast ? "#FFFFFF" : "#000000";
}
