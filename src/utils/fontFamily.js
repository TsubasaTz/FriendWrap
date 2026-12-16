const fontStacks = {
  Poppins: "'Poppins', 'Trebuchet MS', system-ui, sans-serif",
  'Trebuchet MS': "'Trebuchet MS', system-ui, sans-serif",
  Arial: 'Arial, Helvetica, sans-serif',
  Georgia: "Georgia, 'Times New Roman', serif",
};

// Keep live slide rendering and downloaded images on the same font stacks.
export function getFontFamilyStack(fontFamily) {
  return fontStacks[fontFamily] || fontStacks['Trebuchet MS'];
}
