import { dashboardHref } from "./roles";

export type BuyerProfile = {
  name: string;
  email: string;
  image: string;
  phone: string;
  bio: string;
  revision: number;
};

export type BuyerProfileState = { profile?: BuyerProfile; error?: string; conflict?: boolean };
export const buyerProfilePath = dashboardHref("buyer", "profile");
