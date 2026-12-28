/**
 * Escapes regex metacharacters and caps length to prevent ReDoS / unsafe MongoDB regex queries.
 */
export const escapeRegex = (value = '', maxLength = 100) => {
  const str = String(value).trim().slice(0, maxLength);
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
};
