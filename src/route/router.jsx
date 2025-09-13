import { createBrowserRouter } from "react-router-dom";
import RootLayout from "../layout/root";
import RequireAuth from "@/components/authentication/RequireAuth";
import Home from "../pages/home";
// import Analytics from "../pages/analytics";
import ReportsSales from "../pages/reports-sales";
import ReportsLeads from "../pages/reports-leads";
import ReportsProject from "../pages/reports-project";
import AppsChat from "../pages/apps-chat";
import LayoutApplications from "../layout/layoutApplications";
import AppsEmail from "../pages/apps-email";
import ReportsTimesheets from "../pages/reports-timesheets";
import LoginCover from "../pages/login-cover";
import AppsTasks from "../pages/apps-tasks";
import AppsNotes from "../pages/apps-notes";
import AppsCalender from "../pages/apps-calender";
import AppsStorage from "../pages/apps-storage";
import Proposalist from "../pages/proposal-list";
import CustomersList from "../pages/customers-list";
import ProposalView from "../pages/proposal-view";
import ProposalEdit from "../pages/proposal-edit";
import LeadsList from "../pages/leadsList";
import CustomersView from "../pages/customers-view";
import CustomersCreate from "../pages/customers-create";
import ProposalCreate from "../pages/proposal-create";
import LeadsView from "../pages/leads-view";
import LeadsCreate from "../pages/leads-create";
import PaymentList from "../pages/payment-list";
import PaymentView from "../pages/payment-view/";
import PaymentCreate from "../pages/payment-create";
import ProjectsList from "../pages/projects-list";
import ProjectsView from "../pages/projects-view";
import ProjectsCreate from "../pages/projects-create";
import OrdersList from "../pages/orders-list";
import OrdersCreate from "../pages/orders-create";
import OrdersView from "../pages/orders-view";
import OrdersMonth from "../pages/orders-month";
import OrderMeasurementsPrintPage from "../pages/orders-measurements-print";
import InvoicesList from "../pages/invoices-list";
import InventoryList from "../pages/inventory-list";
import InventoryCreate from "../pages/inventory-create";
import InvoicesCreate from "../pages/invoices-create";
import InvoicesView from "../pages/invoices-view";
import SettingsGaneral from "../pages/settings-ganeral";
import LayoutSetting from "../layout/layoutSetting";
import SettingsSeo from "../pages/settings-seo";
import SettingsTags from "../pages/settings-tags";
import SettingsEmail from "../pages/settings-email";
import SettingsTasks from "../pages/settings-tasks";
import SettingsLeads from "../pages/settings-leads";
import SettingsMiscellaneous from "../pages/settings-miscellaneous";
import SettingsRecaptcha from "../pages/settings-recaptcha";
import SettingsLocalization from "../pages/settings-localization";
import SettingsCustomers from "../pages/settings-customers";
import SettingsGateways from "../pages/settings-gateways";
import SettingsFinance from "../pages/settings-finance";
import SettingsSupport from "../pages/settings-support";
import LayoutAuth from "../layout/layoutAuth";
import LoginMinimal from "../pages/login-minimal";
import LoginCreative from "../pages/login-creative";
import RegisterCover from "../pages/register-cover";
import RegisterMinimal from "../pages/register-minimal";
import RegisterCreative from "../pages/register-creative";
import ResetCover from "../pages/reset-cover";
import ResetMinimal from "../pages/reset-minimal";
import ResetCreative from "../pages/reset-creative";
import ErrorCover from "../pages/error-cover";
import ErrorCreative from "../pages/error-creative";
import ErrorMinimal from "../pages/error-minimal";
import OtpCover from "../pages/otp-cover";
import OtpMinimal from "../pages/otp-minimal";
import OtpCreative from "../pages/otp-creative";
import MaintenanceCover from "../pages/maintenance-cover";
import MaintenanceMinimal from "../pages/maintenance-minimal";
import MaintenanceCreative from "../pages/maintenance-creative";
import HelpKnowledgebase from "../pages/help-knowledgebase";
import WidgetsLists from "../pages/widgets-lists";
import WidgetsTables from "../pages/widgets-tables";
import WidgetsCharts from "../pages/widgets-charts";
import WidgetsStatistics from "../pages/widgets-statistics";
import WidgetsMiscellaneous from "../pages/widgets-miscellaneous";
import SimpleTest from "../pages/SimpleTest";
import Dashboard from "../pages/dashboard/Dashboard";
import NCFPage from "../pages/ncf-settings";
import TestDashboardStats from "../pages/TestDashboardStats";
import TestSimpleStats from "../pages/TestSimpleStats";
import TestProxyStats from "../pages/TestProxyStats";
import AdminDashboard from "../pages/admin-dashboard";
import ManagerDashboard from "../pages/manager-dashboard";
import ContabilidadDashboard from "../pages/contabilidad-dashboard";
import OperadorDashboard from "../pages/operador-dashboard";

export const router = createBrowserRouter([
    {
        path: "/",
        element: <RootLayout />,
        children: [
            {
                path: "/",
                element: <RequireAuth><Home /></RequireAuth>
            },
            // {
            //     path: "/dashboards/analytics",
            //     element: <Analytics />
            // },
            {
                path: "/reports/sales",
                element: <ReportsSales />
            },
            {
                path: "/reports/leads",
                element: <ReportsLeads />
            },
            {
                path: "/reports/project",
                element: <ReportsProject />
            },
            {
                path: "/reports/timesheets",
                element: <ReportsTimesheets />
            },
            {
                path: "/proposal/list",
                element: <Proposalist />
            },
            {
                path: "/proposal/view",
                element: <ProposalView />
            },
            {
                path: "/proposal/edit",
                element: <ProposalEdit />
            },
            {
                path: "/proposal/create",
                element: <ProposalCreate />
            },
            {
                path: "/payment/list",
                element: <PaymentList />
            },
            {
                path: "/payment/view",
                element: <PaymentView />
            },
            {
                path: "/payment/create",
                element: <PaymentCreate />
            },
            {
                path: "/customers/list",
                element: <CustomersList />
            },
            {
                path: "/customers/view",
                element: <CustomersView />
            },
            {
                path: "/customers/create",
                element: <CustomersCreate />
            },
            {
                path: "/leads/list",
                element: <LeadsList />
            },
            {
                path: "/leads/view",
                element: <LeadsView />
            },
            {
                path: "/leads/create",
                element: <LeadsCreate />
            },
            {
                path: "/projects/list",
                element: <ProjectsList />
            },
            {
                path: "/projects/view",
                element: <ProjectsView />
            },
            {
                path: "/projects/create",
                element: <ProjectsCreate />
            },
            {
                path: "/orders/list",
                element: <OrdersList />
            },
            {
                path: "/orders/month",
                element: <OrdersMonth />
            },
            {
                path: "/inventory/list",
                element: <InventoryList />
            },
            {
                path: "/inventory/create",
                element: <InventoryCreate />
            },
            {
                path: "/inventory/edit/:id",
                element: <InventoryCreate />
            },
            {
                path: "/invoices/list",
                element: <InvoicesList />
            },
            {
                path: "/invoices/view",
                element: <InvoicesView />
            },
            {
                path: "/invoices/create",
                element: <InvoicesCreate />
            },
            {
                path: "/orders/view",
                element: <OrdersView />
            },
            {
                path: "/orders/create",
                element: <OrdersCreate />
            },
            {
                path: "/orders/print-measurements",
                element: <OrderMeasurementsPrintPage />
            },
            {
                path: "/widgets/lists",
                element: <WidgetsLists />
            },
            {
                path: "/widgets/tables",
                element: <WidgetsTables />
            },
            {
                path: "/widgets/charts",
                element: <WidgetsCharts/>
            },
            {
                path: "/widgets/statistics",
                element: <WidgetsStatistics/>
            },
            {
                path: "/widgets/miscellaneous",
                element: <WidgetsMiscellaneous/>
            },
            {
                path: "/ncf-settings",
                element: <NCFPage />
            },
            {
                path: "/help/knowledgebase",
                element: <HelpKnowledgebase />
            },
            {
                path: "/dashboard",
                element: <RequireAuth><Home /></RequireAuth>
            },
            {
                path: "/admin-dashboard",
                element: <RequireAuth><AdminDashboard /></RequireAuth>
            },
            {
                path: "/manager-dashboard",
                element: <RequireAuth><ManagerDashboard /></RequireAuth>
            },
            {
                path: "/contabilidad-dashboard",
                element: <RequireAuth><ContabilidadDashboard /></RequireAuth>
            },
            {
                path: "/operador-dashboard",
                element: <RequireAuth><OperadorDashboard /></RequireAuth>
            },
            {
                path: "/test-dashboard-stats",
                element: <TestDashboardStats />
            },
            {
                path: "/simple-test",
                element: <SimpleTest />
            },
            {
                path: "/test-simple-stats",
                element: <TestSimpleStats />
            },
            {
                path: "/test-proxy-stats",
                element: <TestProxyStats />
            },        ]
    },
    {
        path: "/applications",
        element: <LayoutApplications />,
        children: [
            {
                path: "chat",
                element: <AppsChat />
            },
            {
                path: "email",
                element: <AppsEmail />
            },
            {
                path: "tasks",
                element: <AppsTasks />
            },
            {
                path: "notes",
                element: <AppsNotes />
            },
            {
                path: "calender",
                element: <AppsCalender />
            },
            {
                path: "storage",
                element: <AppsStorage />
            },
        ]
    },
    {
        path: "/settings",
        element: <LayoutSetting />,
        children: [
            {
                path: "ganeral",
                element: <SettingsGaneral />
            },
            {
                path: "seo",
                element: <SettingsSeo />
            },
            {
                path: "tags",
                element: <SettingsTags />
            },
            {
                path: "email",
                element: <SettingsEmail />
            },
            {
                path: "tasks",
                element: <SettingsTasks />
            },
            {
                path: "leads",
                element: <SettingsLeads />
            },
            {
                path: "Support",
                element: <SettingsSupport />
            },
            {
                path: "finance",
                element: <SettingsFinance />
            },
            {
                path: "gateways",
                element: <SettingsGateways />
            },
            {
                path: "customers",
                element: <SettingsCustomers />
            },
            {
                path: "localization",
                element: <SettingsLocalization />
            },
            {
                path: "recaptcha",
                element: <SettingsRecaptcha />
            },
            {
                path: "miscellaneous",
                element: <SettingsMiscellaneous />
            },
        ]
    },
    {
        path: "/authentication",
        element: <LayoutAuth />,
        children: [
            {
                path: "login/cover",
                element: <LoginCover />
            },
            {
                path: "login/minimal",
                element: <LoginMinimal />
            },
            {
                path: "login/creative",
                element: <LoginCreative />
            },
            {
                path: "register/cover",
                element: <RegisterCover />
            },
            {
                path: "register/minimal",
                element: <RegisterMinimal />
            },
            {
                path: "register/creative",
                element: <RegisterCreative />
            },
            {
                path: "reset/cover",
                element: <ResetCover />
            },
            {
                path: "reset/minimal",
                element: <ResetMinimal />
            },
            {
                path: "reset/creative",
                element: <ResetCreative />
            },
            {
                path: "404/cover",
                element: <ErrorCover />
            },
            {
                path: "404/minimal",
                element: <ErrorMinimal />
            },
            {
                path: "404/creative",
                element: <ErrorCreative />
            },
            {
                path: "verify/cover",
                element: <OtpCover />
            },
            {
                path: "verify/minimal",
                element: <OtpMinimal />
            },
            {
                path: "verify/creative",
                element: <OtpCreative />
            },
            {
                path: "maintenance/cover",
                element: <MaintenanceCover />
            },
            {
                path: "maintenance/minimal",
                element: <MaintenanceMinimal />
            },
            {
                path: "maintenance/creative",
                element: <MaintenanceCreative />
            },
        ]
    },
    {
        path: "/test-simple",
        element: <SimpleTest />
    },
    {
        path: "/login",
        element: <Dashboard />
    }
])
