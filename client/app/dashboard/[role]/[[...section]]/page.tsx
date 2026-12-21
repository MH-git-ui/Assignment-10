import { ArrowUpRight, LayoutDashboard } from "lucide-react";
import { headers } from "next/headers";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { AccountAvatar, AccountDetails } from "../../../../components/account-details";
import { SignOutButton } from "../../../../components/sign-out-button";
import { getAccount } from "../../../../lib/auth-server";
import { loginHref } from "../../../../lib/auth-return";
import { dashboardHref, isRole, roleLabels } from "../../../../lib/roles";
import { RegistrationNotice } from "../../../profile/registration-notice";
import { DashboardUnavailable } from "../../dashboard-message";
import { dashboardSections } from "../../dashboard-routes";
import { AdminApplications } from "../../seller-applications/admin-applications";
import { AdminUserDetails, AdminUsers } from "../../admin-users/admin-users";
import { AdminOrderDetails, AdminOrders } from "../../admin-orders/admin-orders";
import { AdminPaymentDetails, AdminPayments } from "../../admin-payments/admin-payments";
import { AdminReviews } from "../../admin-reviews/admin-reviews";
import { AdminOverview } from "../../admin-overview/overview";
import { AdminCategories } from "../../admin-categories/admin-categories";
import { adminCategoriesPath } from "../../../../lib/admin-categories";
import { readUserFilters } from "../../../../lib/admin-users";
import { readAdminOrderFilters } from "../../../../lib/admin-orders";
import { readAdminPaymentFilters, readPaymentPath } from "../../../../lib/admin-payments";
import { adminReviewsHref, readAdminReviewFilters } from "../../../../lib/admin-reviews";
import { AddProduct } from "../../add-product/add-product";
import { ManagedProducts } from "../../product-management/managed-products";
import { ManagedProductDetails } from "../../product-management/managed-product-detail";
import { EditProduct } from "../../product-management/edit-product";
import { readProductFilters } from "../../../../lib/product-management";
import { MyPurchases, PurchaseDetails, purchasesHref } from "../../purchases/my-purchases";
import { BuyerOverview } from "../../purchases/overview";
import { BuyerProfilePanel } from "../../buyer-profile/profile";
import { MyReviews, ReviewEditor } from "../../reviews/my-reviews";
import { myReviewsHref, readReviewPage } from "../../../../lib/product-reviews";
import { SellerEarnings, SellerSales } from "../../seller-reports/reports";
import { SellerOverview } from "../../seller-reports/overview";
import { SellerReviews } from "../../reviews/seller-reviews";
import { SellerProfilePanel } from "../../seller-profile/seller-profile";
import { sellerProfilePath } from "../../../../lib/seller-profile";
import { readSellerReviewFilters, sellerReportHref, sellerReviewsHref } from "../../../../lib/seller-reports";

type DashboardProps = {
  params: Promise<{ role: string; section?: string[] }>;
  searchParams: Promise<{ welcome?: string; status?: string; page?: string; q?: string; product?: string; rating?: string }>;
};

export default async function RoleDashboard({ params, searchParams }: DashboardProps) {
  const [{ role, section }, { welcome, status, page, q, product, rating }, requestHeaders] = await Promise.all([params, searchParams, headers()]);
  if (!isRole(role)) notFound();

  const path = section?.join("/") || "";
  const sections = dashboardSections[role];
  const editProduct = role === "seller" && section?.length === 3 && section[2] === "edit";
  const productId = role !== "buyer" && section && (section.length === 2 || editProduct) && section[0] === "products" && /^[a-f\d]{24}$/i.test(section[1]) ? section[1] : undefined;
  const orderId = role === "buyer" && section?.length === 2 && section[0] === "purchases" && /^[a-f\d]{24}$/i.test(section[1]) ? section[1] : undefined;
  const userId = role === "admin" && section?.length === 2 && section[0] === "users" && /^[a-f\d]{24}$/i.test(section[1]) ? section[1] : undefined;
  const manageUsers = role === "admin" && path === "users";
  const manageOrders = role === "admin" && path === "orders";
  const adminOrderId = role === "admin" && section?.length === 2 && section[0] === "orders" && /^[a-f\d]{24}$/i.test(section[1]) ? section[1] : undefined;
  const managePayments = role === "admin" && path === "payments";
  const paymentKey = role === "admin" && section?.length === 3 && section[0] === "payments" ? readPaymentPath(section[1], section[2]) : undefined;
  const reviewProductId = role === "buyer" && section?.length === 2 && section[0] === "reviews" && /^[a-f\d]{24}$/i.test(section[1]) ? section[1] : undefined;
  const purchases = role === "buyer" && path === "purchases";
  const myReviews = role === "buyer" && path === "reviews";
  const sellerProfile = role === "seller" && path === "profile";
  const buyerProfile = role === "buyer" && path === "profile";
  const sellerReviews = role === "seller" && path === "reviews";
  const manageReviews = role === "admin" && path === "reviews";
  const manageCategories = role === "admin" && path === "categories";
  const sellerReport = role === "seller" && (path === "sales" || path === "earnings") ? path : undefined;
  const numericPage = typeof page === "string" && /^[1-9]\d{0,5}$/.test(page) ? Number(page) : 1;
  const reviewPage = readReviewPage(page);
  const sellerReviewFilters = readSellerReviewFilters(product, rating);
  const current = sections.find((item) => item.path === (productId ? "products" : orderId ? "purchases" : userId ? "users" : adminOrderId ? "orders" : paymentKey ? "payments" : reviewProductId ? "reviews" : path));
  if (!current) notFound();

  const session = await getAccount(requestHeaders.get("cookie"), role);
  if (session.status === "guest") {
    if (orderId || reviewProductId || manageUsers || userId || manageOrders || adminOrderId || managePayments || paymentKey) redirect(loginHref(dashboardHref(role, path)));
    if (purchases) redirect(loginHref(purchasesHref(numericPage)));
    if (myReviews) redirect(loginHref(myReviewsHref(reviewPage)));
    if (sellerReviews) redirect(loginHref(sellerReviewsHref(sellerReviewFilters, reviewPage)));
    if (manageReviews) redirect(loginHref(adminReviewsHref(readAdminReviewFilters(status, page))));
    if (manageCategories) redirect(loginHref(adminCategoriesPath));
    if (sellerReport) redirect(loginHref(sellerReportHref(sellerReport, numericPage)));
    if (sellerProfile) redirect(loginHref(sellerProfilePath));
    if (buyerProfile) redirect(loginHref(dashboardHref("buyer", "profile")));
    redirect("/login");
  }
  if (session.status === "forbidden") redirect("/unauthorized");
  if (session.status === "unavailable") return <DashboardUnavailable href={dashboardHref(role, path)} />;

  const { user } = session;
  const overview = path === "";
  const profile = path === "profile";
  const sellerApplications = role === "admin" && path === "sellers";
  const addProduct = role === "seller" && path === "products/add";
  const manageProducts = role !== "buyer" && path === "products";
  const filters = readProductFilters(status, q, page);

  return (
    <section className="dashboard" aria-labelledby="dashboard-heading">
      <aside className="dashboard-sidebar">
        <div className="dashboard-sidebar-title">
          <LayoutDashboard size={20} aria-hidden="true" /> {roleLabels[role]} dashboard
        </div>
        <nav className="dashboard-nav" aria-label={`${roleLabels[role]} dashboard navigation`}>
          {sections.map(({ path, label }) => (
            <Link href={dashboardHref(role, path)} key={path} aria-current={path === current.path ? "page" : undefined}>
              {label}
            </Link>
          ))}
        </nav>
        <div className="dashboard-sidebar-account">
          <AccountAvatar user={user} />
          <div><strong>{user.name}</strong><span>{roleLabels[role]}</span></div>
        </div>
      </aside>
      <div className="dashboard-main">
        <div className="dashboard-topbar">
          <span>{current.label}</span>
          <div>
            <Link href={role === "admin" ? "/profile" : dashboardHref(role, "profile")}>My account</Link>
            <SignOutButton />
          </div>
        </div>
        <div className="dashboard-content">
          {welcome === "1" && overview && <RegistrationNotice />}
          <h1 id="dashboard-heading">{overview && role !== "admin" ? `Welcome, ${user.name}` : productId ? (editProduct ? "Edit product" : "Product details") : orderId || adminOrderId ? "Order details" : userId ? "User details" : paymentKey ? "Payment validation" : reviewProductId ? "Product review" : current.label}</h1>
          {overview && (
            <>
              {role === "admin" && <AdminOverview cookie={requestHeaders.get("cookie")} />}
              {role === "seller" && <SellerOverview cookie={requestHeaders.get("cookie")} />}
              {role === "buyer" && <BuyerOverview cookie={requestHeaders.get("cookie")} />}
              <section className="dashboard-panel" aria-labelledby="dashboard-account-heading">
                <h2 id="dashboard-account-heading">Your account</h2>
                <AccountDetails user={user} />
                <Link className="dashboard-message-link" href={role === "admin" ? "/profile" : dashboardHref(role, "profile")}>View profile <ArrowUpRight size={16} aria-hidden="true" /></Link>
              </section>
              {role === "buyer" && <>
                <Link className="dashboard-browse" href="/explore">Explore digital products <ArrowUpRight size={18} aria-hidden="true" /></Link>
                <Link className="dashboard-browse" href="/cart">View shopping cart <ArrowUpRight size={18} aria-hidden="true" /></Link>
                <Link className="dashboard-browse" href="/become-a-seller">Become a seller <ArrowUpRight size={18} aria-hidden="true" /></Link>
              </>}
            </>
          )}
          {sellerProfile && <SellerProfilePanel cookie={requestHeaders.get("cookie")} accountEmail={user.email} />}
          {buyerProfile && <BuyerProfilePanel cookie={requestHeaders.get("cookie")} />}
          {profile && !sellerProfile && !buyerProfile && (
            <section className="dashboard-panel" aria-label="Account information">
              <AccountAvatar user={user} />
              <AccountDetails user={user} />
            </section>
          )}
          {sellerApplications && <AdminApplications cookie={requestHeaders.get("cookie")} statusParam={status} pageParam={page} />}
          {manageUsers && <AdminUsers cookie={requestHeaders.get("cookie")} adminId={user.id} filters={readUserFilters(q, page)} />}
          {userId && <AdminUserDetails id={userId} cookie={requestHeaders.get("cookie")} adminId={user.id} filters={readUserFilters(q, page)} />}
          {manageOrders && <AdminOrders cookie={requestHeaders.get("cookie")} filters={readAdminOrderFilters(status, q, page)} />}
          {adminOrderId && <AdminOrderDetails id={adminOrderId} cookie={requestHeaders.get("cookie")} filters={readAdminOrderFilters(status, q, page)} />}
          {managePayments && <AdminPayments cookie={requestHeaders.get("cookie")} filters={readAdminPaymentFilters(status, q, page)} />}
          {paymentKey && <AdminPaymentDetails paymentKey={paymentKey} cookie={requestHeaders.get("cookie")} filters={readAdminPaymentFilters(status, q, page)} />}
          {manageReviews && <AdminReviews cookie={requestHeaders.get("cookie")} filters={readAdminReviewFilters(status, page)} />}
          {manageCategories && <AdminCategories cookie={requestHeaders.get("cookie")} />}
          {addProduct && <AddProduct cookie={requestHeaders.get("cookie")} />}
          {manageProducts && <ManagedProducts role={role} cookie={requestHeaders.get("cookie")} filters={filters} />}
          {productId && editProduct && <EditProduct cookie={requestHeaders.get("cookie")} filters={filters} id={productId} />}
          {productId && !editProduct && role !== "buyer" && <ManagedProductDetails role={role} cookie={requestHeaders.get("cookie")} filters={filters} id={productId} />}
          {purchases && <MyPurchases cookie={requestHeaders.get("cookie")} page={numericPage} />}
          {orderId && <PurchaseDetails cookie={requestHeaders.get("cookie")} id={orderId} />}
          {myReviews && <MyReviews cookie={requestHeaders.get("cookie")} page={reviewPage} />}
          {reviewProductId && <ReviewEditor cookie={requestHeaders.get("cookie")} productId={reviewProductId} />}
          {sellerReport === "sales" && <SellerSales cookie={requestHeaders.get("cookie")} page={numericPage} />}
          {sellerReport === "earnings" && <SellerEarnings cookie={requestHeaders.get("cookie")} page={numericPage} />}
          {sellerReviews && <SellerReviews cookie={requestHeaders.get("cookie")} filters={sellerReviewFilters} page={reviewPage} />}
          {!overview && !profile && !sellerApplications && !manageUsers && !userId && !manageOrders && !adminOrderId && !managePayments && !paymentKey && !manageReviews && !manageCategories && !addProduct && !manageProducts && !productId && !purchases && !orderId && !myReviews && !reviewProductId && !sellerReport && !sellerReviews && (
            <div className="dashboard-panel dashboard-pending">
              <p>{current.label} will be available when this feature is built.</p>
              <Link className="dashboard-message-link" href={dashboardHref(role)}>Back to overview</Link>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
