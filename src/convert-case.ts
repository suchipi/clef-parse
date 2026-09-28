export function convertToCamelCase(input: string): string {
  const parts = input
    .replace(/^-{1,2}/, "")
    .replace(/([\p{Ll}\p{N}])([\p{Lu}])/gu, "$1_$2")
    .replace(/([\p{Lu}]+)([\p{Lu}][\p{Ll}])/gu, "$1_$2")
    .split(/[^\p{L}\p{N}]+/u)
    .map((part) => part.toLowerCase());

  const [first, ...rest] = parts.filter(Boolean);
  const mappedParts = [
    first,
    ...rest.map((part) => part[0].toUpperCase() + part.slice(1)),
  ];
  return mappedParts.join("");
}
