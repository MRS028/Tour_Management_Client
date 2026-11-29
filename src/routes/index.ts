import { lazy } from "react";
import App from "@/App";
import { createBrowserRouter, redirect } from "react-router";

// Dashboard pages are code-split (rendered inside AdminLayout's <Suspense>).
const page = (load: () => Promise<{ default: React.ComponentType }>) => lazy(load);

const NotFound = page(() => import("@/pages/dashboard/NotFound"));
const Overview = page(() => import("@/pages/dashboard/Overview"));
const Tours = page(() => import("@/pages/dashboard/Tours"));
const Destinations = page(() => import("@/pages/dashboard/Destinations"));
const Bookings = page(() => import("@/pages/dashboard/Bookings"));
const Customers = page(() => import("@/pages/dashboard/Customers"));
const CustomerDetail = page(() => import("@/pages/dashboard/CustomerDetail"));
const Guides = page(() => import("@/pages/dashboard/Guides"));
const Transportation = page(() => import("@/pages/dashboard/Transportation"));
const Hotels = page(() => import("@/pages/dashboard/Hotels"));
const Payments = page(() => import("@/pages/dashboard/Payments"));
const Reviews = page(() => import("@/pages/dashboard/Reviews"));
const Inbox = page(() => import("@/pages/dashboard/Inbox"));
const OffersAdmin = page(() => import("@/pages/dashboard/Offers"));
const Reports = page(() => import("@/pages/dashboard/Reports"));
const Settings = page(() => import("@/pages/dashboard/Settings"));
const Verifications = page(() => import("@/pages/dashboard/Verifications"));
const ActivityLog = page(() => import("@/pages/dashboard/ActivityLog"));

export const router = createBrowserRouter([
  {
    Component: App,
    path: "/",
    children: [
      { index: true, lazy: () => import("@/pages/public/Home").then((m) => ({ Component: m.default })) },
      { path: "tours", lazy: () => import("@/pages/public/PublicTours").then((m) => ({ Component: m.default })) },
      { path: "tours/:slug", lazy: () => import("@/pages/public/TourDetail").then((m) => ({ Component: m.default })) },
      { path: "destinations", lazy: () => import("@/pages/public/PublicDestinations").then((m) => ({ Component: m.default })) },
      { path: "contact", lazy: () => import("@/pages/public/Contact").then((m) => ({ Component: m.default })) },
      { path: "about", lazy: () => import("@/pages/About").then((m) => ({ Component: m.default })) },
      { path: "offers", lazy: () => import("@/pages/public/Offers").then((m) => ({ Component: m.default })) },
      { path: "terms", lazy: () => import("@/pages/public/Terms").then((m) => ({ Component: m.default })) },
      { path: "privacy", lazy: () => import("@/pages/public/Privacy").then((m) => ({ Component: m.default })) },
      // SSLCommerz redirects here after payment (see SSL_COMMERZ_*_FRONTEND_URL in Backend/.env)
      { path: "payment/success", lazy: () => import("@/pages/public/PaymentResult").then((m) => ({ Component: m.PaymentSuccess })) },
      { path: "payment/fail", lazy: () => import("@/pages/public/PaymentResult").then((m) => ({ Component: m.PaymentFail })) },
      { path: "payment/cancel", lazy: () => import("@/pages/public/PaymentResult").then((m) => ({ Component: m.PaymentCancel })) },
      // signed-in traveler area
      {
        path: "account",
        lazy: () => import("@/components/account/account-layout").then((m) => ({ Component: m.default })),
        children: [
          { index: true, loader: () => redirect("/account/bookings") },
          { path: "bookings", lazy: () => import("@/pages/account/MyBookings").then((m) => ({ Component: m.default })) },
          { path: "profile", lazy: () => import("@/pages/account/Profile").then((m) => ({ Component: m.default })) },
          { path: "security", lazy: () => import("@/pages/account/Security").then((m) => ({ Component: m.default })) },
          { path: "verification", lazy: () => import("@/pages/account/Verification").then((m) => ({ Component: m.default })) },
          { path: "guide-tours", lazy: () => import("@/pages/account/GuideTours").then((m) => ({ Component: m.default })) },
        ],
      },
    ],
  },
  {
    // the admin shell is loaded by the router itself, so no Suspense is needed above it
    lazy: () => import("@/components/layout/AdminLayout").then((m) => ({ Component: m.default })),
    path: "/admin",
    children: [
      { index: true, Component: Overview },
      { path: "tours", Component: Tours },
      { path: "destinations", Component: Destinations },
      { path: "bookings", Component: Bookings },
      { path: "customers", Component: Customers },
      { path: "customers/:id", Component: CustomerDetail },
      { path: "guides", Component: Guides },
      { path: "transportation", Component: Transportation },
      { path: "hotels", Component: Hotels },
      { path: "payments", Component: Payments },
      { path: "reviews", Component: Reviews },
      { path: "inbox", Component: Inbox },
      { path: "offers", Component: OffersAdmin },
      { path: "reports", Component: Reports },
      { path: "verifications", Component: Verifications },
      { path: "activity", Component: ActivityLog },
      { path: "settings", Component: Settings },
      // old link kept working
      { path: "analytics", loader: () => redirect("/admin/reports") },
      { path: "*", Component: NotFound },
    ],
  },
  {
    lazy: () => import("@/pages/Login").then((m) => ({ Component: m.LoginForm })),
    path: "/login",
  },
  {
    lazy: () => import("@/pages/Register").then((m) => ({ Component: m.RegisterForm })),
    path: "/register",
  },
  {
    lazy: () => import("@/pages/VerifyEmail").then((m) => ({ Component: m.default })),
    path: "/verify-email",
  },
  {
    lazy: () => import("@/pages/ForgotPassword").then((m) => ({ Component: m.default })),
    path: "/forgot-password",
  },
  {
    lazy: () => import("@/pages/ResetPassword").then((m) => ({ Component: m.default })),
    path: "/reset-password",
  }
]);
