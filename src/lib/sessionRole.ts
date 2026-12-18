export function readSessionClaims(token: string) {
  try {
    const payload = token.split('.')[1];
    const claims = JSON.parse(atob(payload.replace(/-/g, '+').replace(/_/g, '/')));
    return {
      userType: typeof claims.userType === 'string' ? claims.userType : undefined,
      estateCode: typeof claims.estateCode === 'string' ? claims.estateCode : undefined,
      roleId: typeof claims.roleId === 'string' ? claims.roleId : undefined,
    };
  } catch {
    return {};
  }
}

type StaffRole = {
  id?: string;
  name?: string;
  permissions?: unknown;
  isDeleted?: boolean;
};

export function findStaffRole(value: unknown, roleId?: string) {
  const roles: StaffRole[] = Array.isArray(value) ? value : [value];
  const active = roles.filter((role) => role && typeof role === 'object' && !role.isDeleted);
  const matches = roleId ? active.filter((role) => role.id === roleId) : active;
  if (matches.length !== 1) return undefined;
  const role = matches[0];
  return {
    id: role.id,
    name: typeof role.name === 'string' ? role.name : '',
    permissions: Array.isArray(role.permissions)
      ? role.permissions.filter((grant): grant is string => typeof grant === 'string')
      : undefined,
  };
}
