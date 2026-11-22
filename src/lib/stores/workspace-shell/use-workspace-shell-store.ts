import { createPersistedStore } from "@/lib/stores/create-persisted-store";
import type { WorkspaceAppId } from "@/types/workspace-shell";

export interface WorkspaceShellStoreState {
  activeAppId: WorkspaceAppId | null;
  isSidebarCollapsed: boolean;
  isMobileDrawerOpen: boolean;
  lastVisitedRouteByApp: Partial<Record<WorkspaceAppId, string>>;

  setActiveAppId: (appId: WorkspaceAppId | null) => void;
  toggleSidebarCollapsed: () => void;
  setSidebarCollapsed: (collapsed: boolean) => void;
  setMobileDrawerOpen: (open: boolean) => void;
  recordRouteForApp: (appId: WorkspaceAppId, route: string) => void;
}

export const useWorkspaceShellStore =
  createPersistedStore<WorkspaceShellStoreState>(
    (set) => ({
      activeAppId: null,
      isSidebarCollapsed: false,
      isMobileDrawerOpen: false,
      lastVisitedRouteByApp: {},

      setActiveAppId: (appId) => {
        set((s) => {
          s.activeAppId = appId;
        });
      },

      toggleSidebarCollapsed: () => {
        set((s) => {
          s.isSidebarCollapsed = !s.isSidebarCollapsed;
        });
      },

      setSidebarCollapsed: (collapsed) => {
        set((s) => {
          s.isSidebarCollapsed = collapsed;
        });
      },

      setMobileDrawerOpen: (open) => {
        set((s) => {
          s.isMobileDrawerOpen = open;
        });
      },

      recordRouteForApp: (appId, route) => {
        set((s) => {
          s.lastVisitedRouteByApp[appId] = route;
        });
      },
    }),
    "pancake-workspace-shell-storage",
    {
      partialize: (state) =>
        ({
          isSidebarCollapsed: state.isSidebarCollapsed,
          lastVisitedRouteByApp: state.lastVisitedRouteByApp,
        }) as WorkspaceShellStoreState & {
          _hasHydrated: boolean;
          setHasHydrated: (status: boolean) => void;
        },
    },
  );
