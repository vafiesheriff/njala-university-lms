const roleAliases = new Map([
  ["student", "student"],
  ["lecture", "lecturer"],
  ["lecturer", "lecturer"],
  ["administrator", "admin"],
  ["admin", "admin"],
]);

const normalizeRole = (role) => {
  if (typeof role !== "string") return null;
  return roleAliases.get(role.trim().toLowerCase()) || null;
};

export default normalizeRole;
