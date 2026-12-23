const productPath = /^\/products\/[a-f\d]{24}$/i;
const checkoutSelection = /^\/checkout\?(?:product|order)=[a-f\d]{24}$/i;
const purchasesPath = /^\/dashboard\/buyer\/purchases(?:\/[a-f\d]{24}|\?page=[1-9]\d{0,5})?$/i;
const reviewsPath = /^\/dashboard\/buyer\/reviews(?:\/[a-f\d]{24}|\?page=[1-9]\d{0,5})?$/i;
const sellerReportPath = /^\/dashboard\/seller\/(?:sales|earnings)(?:\?page=[1-9]\d{0,5})?$/;
const adminUsersPath = /^\/dashboard\/admin\/users(?:\/[a-f\d]{24})?$/i;
const adminOrdersPath = /^\/dashboard\/admin\/orders(?:\/[a-f\d]{24})?$/i;
const adminPaymentsPath = /^\/dashboard\/admin\/payments(?:\/[a-f\d]{24}\/[a-f\d]{8}-[a-f\d]{4}-4[a-f\d]{3}-[89ab][a-f\d]{3}-[a-f\d]{12})?$/i;
const adminReviewsPath = /^\/dashboard\/admin\/reviews(?:\?(?:status=(?:active|removed)(?:&page=[1-9]\d{0,5})?|page=[1-9]\d{0,5}))?$/;
const sellerReviewPath = /^\/dashboard\/seller\/reviews(?:\?(?:product=[a-f\d]{24}(?:&rating=[1-5])?(?:&page=[1-9]\d{0,5})?|rating=[1-5](?:&page=[1-9]\d{0,5})?|page=[1-9]\d{0,5}))?$/;
const paymentReturn = /^\/payment\/(?:success|failed|cancelled)\?order=[a-f\d]{24}(?:&session_id=cs_[a-z\d_]{1,250}|&attempt=[a-f\d]{8}-[a-f\d]{4}-[a-f\d]{4}-[a-f\d]{4}-[a-f\d]{12})?$/i;

export function readAuthReturnTo(value: unknown) {
  if (typeof value !== "string") return undefined;
  if (["/become-a-seller", "/cart", "/checkout", "/dashboard/buyer/profile", "/dashboard/seller/profile", "/dashboard/admin/categories"].includes(value) || productPath.test(value) || checkoutSelection.test(value) || paymentReturn.test(value) || purchasesPath.test(value) || reviewsPath.test(value) || sellerReportPath.test(value) || sellerReviewPath.test(value) || adminUsersPath.test(value) || adminOrdersPath.test(value) || adminPaymentsPath.test(value) || adminReviewsPath.test(value)) return value;
  return undefined;
}

export function loginHref(destination: string) {
  return `/login?next=${encodeURIComponent(destination)}`;
}
