import config from "@/config";

export type WorkspaceAppId =
  | "INBOX_APP"
  | "POS_OMS_APP"
  | "AUTOMATION_APP"
  | "CRM_APP"
  | "FINANCE_APP"
  | "ADMIN_APP";

export interface WorkspaceSidebarNavItem {
  id: string;
  labelKey: string;
  href: string;
  iconName:
    | "MessageSquare"
    | "Layers"
    | "Radio"
    | "Store"
    | "ShoppingBag"
    | "PackageCheck"
    | "Truck"
    | "LifeBuoy"
    | "RotateCcw"
    | "RefreshCw"
    | "Scale"
    | "Box"
    | "Boxes"
    | "Warehouse"
    | "ArrowLeftRight"
    | "Barcode"
    | "Factory"
    | "ClipboardList"
    | "Workflow"
    | "Sparkles"
    | "Tags"
    | "GitBranch"
    | "Clock"
    | "Megaphone"
    | "Bot"
    | "Activity"
    | "ShieldAlert"
    | "Filter"
    | "Users"
    | "PieChart"
    | "Wallet"
    | "TrendingUp"
    | "Award"
    | "BadgeDollarSign"
    | "Settings"
    | "Plug"
    | "Zap"
    | "UserCog"
    | "Shield"
    | "FileSearch";
  requiredPermissions?: string[];
  badgeKey?: "UNREAD_INBOX" | "ACTIVE_RULES" | "ONLINE_AI";
}

export interface WorkspaceSidebarGroup {
  id: string;
  titleKey: string;
  items: WorkspaceSidebarNavItem[];
}

export interface WorkspaceAppDefinition {
  id: WorkspaceAppId;
  shortLabelKey: string;
  titleKey: string;
  descriptionKey: string;
  defaultHref: string;
  shortcutIndex: number;
  accentClass: string;
  routePrefixes: string[];
  requiredAnyPermissions?: string[];
  sidebarGroups: WorkspaceSidebarGroup[];
}

export const WORKSPACE_APP_REGISTRY: WorkspaceAppDefinition[] = [
  {
    id: "INBOX_APP",
    shortLabelKey: "apps.inbox.shortLabel",
    titleKey: "apps.inbox.title",
    descriptionKey: "apps.inbox.description",
    defaultHref: config.routes.private.chat,
    shortcutIndex: 1,
    accentClass: "from-sky-500 to-blue-600",
    routePrefixes: ["/chat", "/livestream", "/contacts"],
    sidebarGroups: [
      {
        id: "inbox_channels",
        titleKey: "groups.omnichannelChat",
        items: [
          {
            id: "inbox_chat",
            labelKey: "nav.omnichannelInbox",
            href: config.routes.private.chat,
            iconName: "MessageSquare",
            badgeKey: "UNREAD_INBOX",
          },
          {
            id: "inbox_merged",
            labelKey: "nav.multiPageMerge",
            href: config.routes.private.multiPageMergeChat,
            iconName: "Layers",
          },
          {
            id: "inbox_livestream",
            labelKey: "nav.livestreamConsole",
            href: config.routes.private.livestreamConsole,
            iconName: "Radio",
          },
        ],
      },
      {
        id: "inbox_tools",
        titleKey: "groups.conversationTools",
        items: [
          {
            id: "inbox_filters",
            labelKey: "nav.savedContentFilters",
            href: config.routes.private.automationFilters,
            iconName: "Filter",
          },
          {
            id: "inbox_quick_replies",
            labelKey: "nav.quickReplies",
            href: config.routes.private.settingsQuickReplies,
            iconName: "Zap",
          },
        ],
      },
    ],
  },
  {
    id: "POS_OMS_APP",
    shortLabelKey: "apps.posOms.shortLabel",
    titleKey: "apps.posOms.title",
    descriptionKey: "apps.posOms.description",
    defaultHref: config.routes.private.orders,
    shortcutIndex: 2,
    accentClass: "from-emerald-500 to-teal-600",
    routePrefixes: ["/pos", "/orders", "/products", "/procurement"],
    sidebarGroups: [
      {
        id: "pos_orders",
        titleKey: "groups.ordersAndPos",
        items: [
          {
            id: "pos_counter",
            labelKey: "nav.posCounter",
            href: config.routes.private.posCounter,
            iconName: "Store",
          },
          {
            id: "oms_orders",
            labelKey: "nav.orderList",
            href: config.routes.private.orders,
            iconName: "ShoppingBag",
          },
          {
            id: "oms_packing",
            labelKey: "nav.packingStation",
            href: config.routes.private.orderPackingStation,
            iconName: "PackageCheck",
          },
          {
            id: "oms_handover",
            labelKey: "nav.carrierHandover",
            href: config.routes.private.orderHandoverOps,
            iconName: "Truck",
          },
          {
            id: "oms_rescue",
            labelKey: "nav.failedRescue",
            href: config.routes.private.orderFailedRescue,
            iconName: "LifeBuoy",
          },
          {
            id: "oms_returns",
            labelKey: "nav.returnVerification",
            href: config.routes.private.orderReturnVerification,
            iconName: "RotateCcw",
          },
          {
            id: "oms_rma",
            labelKey: "nav.rmaExchange",
            href: config.routes.private.orderRmaExchange,
            iconName: "RefreshCw",
          },
          {
            id: "oms_cod",
            labelKey: "nav.codReconciliation",
            href: config.routes.private.orderCodReconciliation,
            iconName: "Scale",
          },
        ],
      },
      {
        id: "catalog_warehouse",
        titleKey: "groups.catalogAndWarehouse",
        items: [
          {
            id: "cat_products",
            labelKey: "nav.products",
            href: config.routes.private.products,
            iconName: "Box",
          },
          {
            id: "cat_bundles",
            labelKey: "nav.bundles",
            href: config.routes.private.productBundles,
            iconName: "Boxes",
          },
          {
            id: "wh_inventory",
            labelKey: "nav.warehouseInventory",
            href: config.routes.private.warehouseInventory,
            iconName: "Warehouse",
          },
          {
            id: "wh_transfers",
            labelKey: "nav.warehouseTransfers",
            href: config.routes.private.warehouseTransfers,
            iconName: "ArrowLeftRight",
          },
          {
            id: "wh_serials",
            labelKey: "nav.serialImei",
            href: config.routes.private.serialImeiLookup,
            iconName: "Barcode",
          },
          {
            id: "proc_suppliers",
            labelKey: "nav.suppliers",
            href: config.routes.private.procurementSuppliers,
            iconName: "Factory",
          },
          {
            id: "proc_po",
            labelKey: "nav.purchaseOrders",
            href: config.routes.private.procurementPurchaseOrders,
            iconName: "ClipboardList",
          },
        ],
      },
    ],
  },
  {
    id: "AUTOMATION_APP",
    shortLabelKey: "apps.automation.shortLabel",
    titleKey: "apps.automation.title",
    descriptionKey: "apps.automation.description",
    defaultHref: config.routes.private.automationOverview,
    shortcutIndex: 3,
    accentClass: "from-violet-500 to-indigo-600",
    routePrefixes: ["/automation", "/ai-agents", "/settings/tags"],
    sidebarGroups: [
      {
        id: "automation_orchestration",
        titleKey: "groups.orchestrationCore",
        items: [
          {
            id: "auto_overview",
            labelKey: "nav.automationOverview",
            href: config.routes.private.automationOverview,
            iconName: "Workflow",
          },
          {
            id: "auto_rules",
            labelKey: "nav.automationRules",
            href: config.routes.private.automationRules,
            iconName: "Sparkles",
            badgeKey: "ACTIVE_RULES",
          },
          {
            id: "auto_tags",
            labelKey: "nav.tagWorkflowStudio",
            href: config.routes.private.settingsTags,
            iconName: "Tags",
          },
          {
            id: "auto_filters",
            labelKey: "nav.savedContentFilters",
            href: config.routes.private.automationFilters,
            iconName: "Filter",
          },
          {
            id: "auto_governance",
            labelKey: "nav.governanceMatrix",
            href: config.routes.private.automationGovernance,
            iconName: "ShieldAlert",
          },
          {
            id: "auto_traces",
            labelKey: "nav.executionTraces",
            href: config.routes.private.automationTraces,
            iconName: "Activity",
          },
        ],
      },
      {
        id: "bot_and_ai",
        titleKey: "groups.botcakeAndAi",
        items: [
          {
            id: "bot_flows",
            labelKey: "nav.botFlows",
            href: config.routes.private.botFlows,
            iconName: "GitBranch",
          },
          {
            id: "bot_sequences",
            labelKey: "nav.botSequences",
            href: config.routes.private.botSequences,
            iconName: "Clock",
          },
          {
            id: "bot_broadcasts",
            labelKey: "nav.botBroadcasts",
            href: config.routes.private.botBroadcasts,
            iconName: "Megaphone",
          },
          {
            id: "ai_agents",
            labelKey: "nav.aiAgentStudio",
            href: config.routes.private.aiAgents,
            iconName: "Bot",
            badgeKey: "ONLINE_AI",
          },
        ],
      },
    ],
  },
  {
    id: "CRM_APP",
    shortLabelKey: "apps.crm.shortLabel",
    titleKey: "apps.crm.title",
    descriptionKey: "apps.crm.description",
    defaultHref: config.routes.private.customersCrm,
    shortcutIndex: 4,
    accentClass: "from-amber-500 to-orange-600",
    routePrefixes: ["/customers"],
    sidebarGroups: [
      {
        id: "crm_customers",
        titleKey: "groups.customer360",
        items: [
          {
            id: "crm_list",
            labelKey: "nav.customerDirectory",
            href: config.routes.private.customersCrm,
            iconName: "Users",
          },
          {
            id: "crm_rfm",
            labelKey: "nav.rfmSegments",
            href: config.routes.private.customerRfmSegments,
            iconName: "PieChart",
          },
        ],
      },
    ],
  },
  {
    id: "FINANCE_APP",
    shortLabelKey: "apps.finance.shortLabel",
    titleKey: "apps.finance.title",
    descriptionKey: "apps.finance.description",
    defaultHref: config.routes.private.financeCashbook,
    shortcutIndex: 5,
    accentClass: "from-cyan-500 to-teal-600",
    routePrefixes: ["/finance", "/workforce"],
    sidebarGroups: [
      {
        id: "finance_books",
        titleKey: "groups.financeAndPnl",
        items: [
          {
            id: "fin_cashbook",
            labelKey: "nav.cashbook",
            href: config.routes.private.financeCashbook,
            iconName: "Wallet",
          },
          {
            id: "fin_pnl",
            labelKey: "nav.pnlStatement",
            href: config.routes.private.financePnL,
            iconName: "TrendingUp",
          },
        ],
      },
      {
        id: "workforce_kpi",
        titleKey: "groups.workforceAnalytics",
        items: [
          {
            id: "wf_perf",
            labelKey: "nav.workforcePerformance",
            href: config.routes.private.workforcePerformance,
            iconName: "Award",
          },
          {
            id: "wf_comm",
            labelKey: "nav.workforceCommissions",
            href: config.routes.private.workforceCommissions,
            iconName: "BadgeDollarSign",
          },
        ],
      },
    ],
  },
  {
    id: "ADMIN_APP",
    shortLabelKey: "apps.admin.shortLabel",
    titleKey: "apps.admin.title",
    descriptionKey: "apps.admin.description",
    defaultHref: config.routes.private.settings,
    shortcutIndex: 6,
    accentClass: "from-slate-600 to-slate-800",
    routePrefixes: ["/settings", "/onboarding"],
    sidebarGroups: [
      {
        id: "admin_workspace",
        titleKey: "groups.workspaceSettings",
        items: [
          {
            id: "set_general",
            labelKey: "nav.generalSettings",
            href: config.routes.private.settings,
            iconName: "Settings",
          },
          {
            id: "set_channels",
            labelKey: "nav.channelIntegrations",
            href: config.routes.private.settingsChannels,
            iconName: "Plug",
          },
          {
            id: "set_members",
            labelKey: "nav.membersAndShifts",
            href: config.routes.private.settingsMembers,
            iconName: "UserCog",
          },
          {
            id: "set_permissions",
            labelKey: "nav.iamPermissions",
            href: config.routes.private.settingsPermissions,
            iconName: "Shield",
          },
          {
            id: "set_audit",
            labelKey: "nav.securityAudit",
            href: config.routes.private.settingsSecurityAudit,
            iconName: "FileSearch",
          },
        ],
      },
    ],
  },
];

export function stripLocalePrefix(pathname: string): string {
  if (!pathname) return "/";
  const cleaned = pathname.replace(/^\/(vi|en)(?=\/|$)/, "");
  return cleaned.length > 0 ? cleaned : "/";
}

export function resolveWorkspaceAppByPath(
  pathname: string,
): WorkspaceAppId | null {
  const normalized = stripLocalePrefix(pathname);
  if (normalized === "/") return null;

  // Ưu tiên khớp tiền tố dài nhất trước (VD: /settings/tags thuộc AUTOMATION_APP thay vì ADMIN_APP)
  let bestMatch: { appId: WorkspaceAppId; prefixLength: number } | null = null;
  for (const app of WORKSPACE_APP_REGISTRY) {
    for (const prefix of app.routePrefixes) {
      if (normalized === prefix || normalized.startsWith(`${prefix}/`)) {
        if (!bestMatch || prefix.length > bestMatch.prefixLength) {
          bestMatch = { appId: app.id, prefixLength: prefix.length };
        }
      }
    }
  }
  return bestMatch?.appId ?? null;
}

export function getWorkspaceAppDefinition(
  appId: WorkspaceAppId,
): WorkspaceAppDefinition {
  return (
    WORKSPACE_APP_REGISTRY.find((item) => item.id === appId) ??
    WORKSPACE_APP_REGISTRY[0]
  );
}
