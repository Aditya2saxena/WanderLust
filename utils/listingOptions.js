const categories = [
  "Beach",
  "Mountain",
  "City",
  "Countryside",
  "Luxury",
  "Unique Stays",
];

const pageSizeOptions = [6, 9, 12, 18];
const defaultPageSize = 6;

function inferCategory({ title = "", description = "", location = "" }) {
  const content = `${title} ${description} ${location}`.toLowerCase();

  if (
    /(beach|ocean|coast|island|sea|shore|maldives|mykonos|cancun|bali|phuket|fiji)/.test(
      content
    )
  ) {
    return "Beach";
  }

  if (/(mountain|ski|cabin|banff|aspen|alps|lake|treehouse|forest)/.test(content)) {
    return "Mountain";
  }

  if (/(downtown|city|apartment|loft|penthouse|tokyo|miami|boston|amsterdam)/.test(content)) {
    return "City";
  }

  if (/(villa|luxury|private pool|opulent|exclusive|overwater|castle)/.test(content)) {
    return "Luxury";
  }

  if (/(historic|cottage|cotswolds|tuscany|charleston|brownstone|canal house)/.test(content)) {
    return "Countryside";
  }

  return "Unique Stays";
}

module.exports = {
  categories,
  defaultPageSize,
  inferCategory,
  pageSizeOptions,
};
