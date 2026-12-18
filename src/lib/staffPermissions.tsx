import { createContext, useContext, type ReactNode } from 'react';
import { Navigate, Outlet, useLocation, useParams } from 'react-router-dom';
import { extractRoles, useGetAdminRoles } from '@/api/api_controllers/adminController';
import { useAuth } from './auth';
import { estatePath } from './estateRoutes';
import { findStaffRole } from './sessionRole';
import { navItems } from './navigation';
import type { NavItem } from '@/types';
import LoadingState from '@/components/ui/LoadingState';

const viewPermissions: Record<string, string[]> = {
  '/': ['estate:view', 'dashboard:view'],
  '/dashboard': ['estate:view', 'dashboard:view'],
  '/management/users': ['estate-admin:view', 'user:view', 'users:view'],
  '/management/roles': ['role:view', 'platform-role:view'],
  '/management/logs': ['audit-log:view'],
  '/members': ['member:view', 'members:view', 'tenant:view'],
  '/members/join-requests': ['join-request:view'],
  '/maintainers': ['maintainers:view', 'maintainer:view'],
  '/real-estate/properties': ['property:view'],
  '/real-estate/units': ['unit:view'],
  '/maintenance': ['maintenance:view'],
  '/finance/invoices': ['invoice:view'],
  '/finance/expense': ['expense:view'],
  '/notice-board': ['notice:view'],
  '/visitors/guest-verification': ['guest:view', 'visitor:view'],
  '/visitors/staff-verification': ['staff:view'],
  '/estate-rules': ['estate-rules:view'],
  '/types': ['types:view', 'type:view'],
  '/email-notification': ['email-notification:view'],
  '/payment': ['billing:create', 'subscription:update'],
  '/payments/verify': ['billing:view', 'subscription:view'],
};

const sidebarPermissions: Record<string, string[]> = {
  '/maintainers': ['side-bar:maintainers'],
  '/maintenance': ['side-bar:maintenance'],
  '/notice-board': ['side-bar:notice'],
  '/visitors/guest-verification': ['side-bar:guest', 'side-bar:visitor'],
  '/visitors/staff-verification': ['side-bar:staff'],
  '/estate-rules': ['side-bar:estate-rules'],
};

const sectionPaths = new Set(['/management', '/real-estate', '/finance', '/visitors']);

type Access = {
  isManager: boolean;
  can: (...permissions: string[]) => boolean;
  canView: (path: string) => boolean;
  navigation: NavItem[];
  loading: boolean;
  failed: boolean;
};

const StaffPermissionsContext = createContext<Access | null>(null);

export function StaffPermissionsProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const { estateCode } = useParams();
  const isManager = user?.accountType === 'manager';
  const assignedHere = user?.roleEstateCode === estateCode;
  const embedded = assignedHere ? user?.permissions : undefined;
  const needsLookup = !isManager && assignedHere && Boolean(user?.roleId) && embedded === undefined;
  const roles = useGetAdminRoles({ page: 1, perPage: 100, enabled: needsLookup });
  const fetchedRole = needsLookup ? findStaffRole(extractRoles(roles.data), user?.roleId) : undefined;
  const grants = new Set(embedded ?? fetchedRole?.permissions);
  const can = (...required: string[]) => isManager || required.some((permission) => grants.has(permission));
  const canView = (path: string) =>
    path === '/settings' ||
    can(...(viewPermissions[path] ?? []), ...(sidebarPermissions[path] ?? []));
  const hasSidebarGrants = [...grants].some((grant) => grant.startsWith('side-bar:'));

  const filterNavigation = (items: NavItem[]): NavItem[] => items.flatMap((item) => {
    if (item.children) {
      const children = filterNavigation(item.children);
      return children.length ? [{ ...item, children }] : [];
    }
    const sidebar = sidebarPermissions[item.to];
    return canView(item.to) && (!hasSidebarGrants || !sidebar || can(...sidebar)) ? [item] : [];
  });

  return (
    <StaffPermissionsContext.Provider value={{
      isManager,
      can,
      canView,
      navigation: isManager ? navItems : filterNavigation(navItems),
      loading: needsLookup && roles.isLoading,
      failed: needsLookup && roles.isError,
    }}>
      {children}
    </StaffPermissionsContext.Provider>
  );
}

export function useStaffPermissions() {
  const access = useContext(StaffPermissionsContext);
  if (!access) throw new Error('StaffPermissionsProvider is required');
  return access;
}

export function StaffAction({ permissions, children }: { permissions: string[]; children: ReactNode }) {
  return useStaffPermissions().can(...permissions) ? children : null;
}

export function EstateContent() {
  const { isManager, canView, navigation, loading, failed } = useStaffPermissions();
  const { estateCode = '' } = useParams();
  const { pathname } = useLocation();
  const path = pathname.replace(/^\/[^/]+/, '').replace(/\/+$/, '').toLowerCase() || '/';

  if (isManager || path === '/settings') return <Outlet />;
  if (loading) return <LoadingState label="Loading permissions..." />;
  if (canView(path)) return <Outlet />;

  if (!failed && (path === '/' || sectionPaths.has(path))) {
    const routes = navigation.flatMap((item) => item.children ?? [item]);
    const target = routes.find((item) => path === '/'
      ? item.to !== '/'
      : item.to.startsWith(`${path}/`));
    if (target) return <Navigate to={estatePath(estateCode, target.to)} replace />;
  }

  return (
    <p role="status" className="rounded-xl border border-border bg-card p-4 text-sm">
      {failed ? 'Unable to load your staff role.' : 'Your staff role does not grant access to this page.'}
    </p>
  );
}
