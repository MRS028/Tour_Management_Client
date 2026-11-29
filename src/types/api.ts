/** Types that mirror the backend Mongoose models (Backend/src/app/modules/*). */

export type Role = "SUPER_ADMIN" | "ADMIN" | "GUIDE" | "USER";
export type AccountStatus = "ACTIVE" | "INACTIVE" | "BLOCKED";

export interface Meta {
  page: number;
  limit: number;
  total: number;
  totalPage: number;
}

export interface Paginated<T> {
  data: T[];
  meta: Meta;
}

export interface User {
  _id: string;
  name: string;
  email: string;
  role: Role;
  phone?: string;
  address?: string;
  picture?: string;
  isVerified?: boolean;
  /** NID + selfie check (status only; the documents are never sent with the user) */
  identity?: { status: "none" | "pending" | "approved" | "rejected"; submittedAt?: string; reviewedAt?: string };
  isActive?: AccountStatus;
  isDeleted?: boolean;
  auths?: { provider: string; providerId: string }[];
  createdAt?: string;
  updatedAt?: string;
}

export interface Division {
  _id: string;
  name: string;
  slug: string;
  thumbnail: string;
  description?: string;
  tourCount?: number;
  minPrice?: number | null;
  createdAt?: string;
}

export interface TourType {
  _id: string;
  name: string;
  tourCount?: number;
  createdAt?: string;
}

export interface Tour {
  _id: string;
  title: string;
  slug: string;
  thumbnail?: string;
  description?: string;
  images: string[];
  location?: string;
  costFrom?: number;
  startDate?: string;
  endDate?: string;
  departureLocation?: string;
  arrivalLocation?: string;
  included?: string[];
  excluded?: string[];
  amenities?: string[];
  tourPlan?: string[];
  maxGuest?: number;
  minAge?: number;
  ratingAvg?: number;
  ratingCount?: number;
  /** only on the single-tour endpoint */
  seatsBooked?: number;
  seatsLeft?: number | null;
  /** populated: users with the GUIDE role leading this tour */
  guides?: Pick<User, "_id" | "name" | "picture">[];
  /** only on the single-tour endpoint: partner hotels and vehicle types */
  stays?: { _id: string; name: string; stars: number; location: string; image?: string; amenities?: string[] }[];
  transport?: string[];
  /** populated by the API */
  division: Pick<Division, "_id" | "name" | "slug" | "thumbnail">;
  tourType: Pick<TourType, "_id" | "name">;
  createdAt?: string;
}

export const BOOKING_STATUSES = ["pending", "confirmed", "completed", "cancelled", "failed"] as const;
export type BookingStatus = (typeof BOOKING_STATUSES)[number];

export const PAYMENT_STATUSES = ["pending", "unpaid", "paid", "cancelled", "success", "failed", "refunded"] as const;
export type PaymentStatus = (typeof PAYMENT_STATUSES)[number];

export interface Payment {
  _id: string;
  booking: string;
  transactionId: string;
  status: PaymentStatus;
  amount: number;
  invoiceUrl?: string;
  originalAmount?: number;
  discount?: number;
  couponCode?: string;
  refund?: { amount: number; status: "processing" | "refunded" | "cancelled"; requestedAt: string; refundedOn?: string; remarks?: string };
  createdAt?: string;
  updatedAt?: string;
}

export interface CoTraveler {
  name: string;
  age: number;
  gender: "male" | "female" | "other";
  phone?: string;
  idNumber?: string;
}

export interface Booking {
  _id: string;
  user: Pick<User, "_id" | "name" | "email" | "phone" | "address" | "picture"> | string;
  tour: Pick<Tour, "_id" | "title" | "slug" | "costFrom" | "thumbnail" | "startDate" | "endDate" | "location">;
  payment?: Payment;
  guestCount: number;
  coTravelers?: CoTraveler[];
  status: BookingStatus;
  createdAt: string;
  updatedAt: string;
}

export interface Stats {
  users: { total: number; verified: number; newThisMonth: number; growth: number; byRole: Partial<Record<Role, number>> };
  tours: { total: number; upcoming: number; divisions: number; tourTypes: number };
  bookings: { total: number; thisMonth: number; growth: number; byStatus: Record<BookingStatus, number> };
  revenue: { total: number; thisMonth: number; growth: number };
  monthly: { month: string; year: number; bookings: number; revenue: number }[];
  topTours: { _id: string; title: string; slug: string; thumbnail?: string; bookings: number; guests: number; revenue: number }[];
  recentBookings: Booking[];
}

/** Query params accepted by the backend QueryBuilder. */
export type ListParams = Record<string, string | number | undefined>;

export type NotificationType =
  | "booking_created"
  | "booking_paid"
  | "booking_payment_failed"
  | "booking_cancelled"
  | "booking_confirmed"
  | "booking_completed"
  | "user_registered"
  | "review_created"
  | "inquiry_created"
  | "guide_assigned"
  | "booking_refunded"
  | "identity_submitted"
  | "identity_reviewed";

export interface AppNotification {
  _id: string;
  recipient: string;
  type: NotificationType;
  title: string;
  message: string;
  link?: string;
  read: boolean;
  createdAt: string;
}

export type ReviewStatus = "published" | "hidden";

export interface Review {
  _id: string;
  user: Pick<User, "_id" | "name" | "picture"> & { email?: string };
  /** id on public/my lists, populated on the admin list and "me" */
  tour: string | Pick<Tour, "_id" | "title" | "slug" | "thumbnail">;
  booking?: string;
  rating: number;
  comment: string;
  status: ReviewStatus;
  reply?: { message: string; repliedAt: string };
  createdAt: string;
  updatedAt?: string;
}

export interface ReviewSummary {
  average: number;
  count: number;
  stars: Record<"1" | "2" | "3" | "4" | "5", number>;
}

export interface ReviewAdminStats {
  average: number;
  total: number;
  hidden: number;
  unreplied: number;
}

export const INQUIRY_TOPICS = ["Plan a new trip", "Existing booking", "Group or corporate tour", "Partnership", "Something else"] as const;
export type InquiryStatus = "new" | "read" | "replied" | "archived";

export interface Inquiry {
  _id: string;
  name: string;
  email: string;
  topic: (typeof INQUIRY_TOPICS)[number];
  message: string;
  status: InquiryStatus;
  user?: string;
  reply?: { message: string; repliedAt: string; by?: { _id: string; name: string } };
  createdAt: string;
}

/** GET /tour/guide/my-tours */
export interface GuideTour extends Pick<Tour, "_id" | "title" | "slug" | "thumbnail" | "images" | "location" | "startDate" | "endDate" | "maxGuest" | "departureLocation"> {
  travelers: number;
  roster: { bookingId: string; status: BookingStatus; guestCount: number; user: Pick<User, "_id" | "name" | "email" | "phone"> | null; coTravelers: CoTraveler[] }[];
}

/* ----------------------------- operations ----------------------------- */
export const VEHICLE_TYPES = ["AC coach", "Non-AC bus", "Microbus", "Jeep (chander gari)", "Launch cabin", "Speedboat", "Sedan"] as const;
export type VehicleType = (typeof VEHICLE_TYPES)[number];
export type VehicleStatus = "available" | "on_trip" | "maintenance";
type TourRef = Pick<Tour, "_id" | "title" | "slug" | "startDate" | "endDate">;

export interface Vehicle {
  _id: string;
  name: string;
  type: VehicleType;
  plate: string;
  capacity: number;
  driverName?: string;
  driverPhone?: string;
  base: string;
  status: VehicleStatus;
  nextServiceAt?: string;
  notes?: string;
  tours: TourRef[];
}

export interface Departure extends Pick<Tour, "_id" | "title" | "slug" | "startDate" | "endDate" | "departureLocation" | "maxGuest"> {
  travelers: number;
  seats: number;
  covered: boolean;
  vehicles: Pick<Vehicle, "_id" | "name" | "type" | "plate" | "capacity" | "status" | "driverName" | "driverPhone">[];
}

export type HotelStatus = "active" | "paused";
export interface Hotel {
  _id: string;
  name: string;
  division: Pick<Division, "_id" | "name">;
  location: string;
  stars: number;
  ratePerNight: number;
  roomsContracted: number;
  contactName?: string;
  contactPhone?: string;
  amenities: string[];
  image?: string;
  status: HotelStatus;
  contractEndsAt?: string;
  tours: TourRef[];
}

/* ------------------------------- coupons ------------------------------- */
export type CouponType = "percent" | "fixed";

export interface Coupon {
  _id: string;
  code: string;
  title: string;
  description?: string;
  type: CouponType;
  value: number;
  maxDiscount?: number;
  minSpend?: number;
  startsAt?: string;
  endsAt?: string;
  usageLimit?: number;
  perUserLimit: number;
  tours: Pick<Tour, "_id" | "title" | "slug">[];
  divisions: Pick<Division, "_id" | "name">[];
  isPublic: boolean;
  active: boolean;
  /** admin list only */
  uses?: number;
  discountGiven?: number;
}

/** GET /coupon/offers */
export interface PublicOffer extends Pick<Coupon, "_id" | "code" | "title" | "description" | "type" | "value" | "maxDiscount" | "minSpend" | "endsAt" | "divisions"> {
  tours: Pick<Tour, "_id" | "title" | "slug" | "thumbnail" | "images">[];
  spotsLeft: number | null;
}

export interface PricePreview {
  subtotal: number;
  discount: number;
  total: number;
  coupon?: { code: string; title: string };
}
