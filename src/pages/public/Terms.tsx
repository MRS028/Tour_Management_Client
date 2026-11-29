import { Link } from "react-router";
import { LegalPage, type LegalSection } from "@/components/public/legal-page";
import { usePublicCompany } from "@/api/settings";
import { usePageMeta } from "@/hooks/usePageMeta";
import { LEGAL_UPDATED } from "@/lib/legal";

export default function Terms() {
  usePageMeta({ title: "Terms of Service", description: "The terms for booking and travelling with TourPro: accounts, bookings, payment, cancellations, refunds and conduct on tours." });
  const { data: c } = usePublicCompany();
  const name = c?.name ?? "TourPro";
  const email = c?.email ?? "hello@tourpro.app";

  const sections: LegalSection[] = [
    {
      id: "about",
      title: "About these terms",
      body: (
        <>
          <p>
            These terms are an agreement between you and {name}
            {c?.address ? `, ${c.address}` : ""} (“{name}”, “we”, “us”). They apply when you use this website, create an account, talk to our assistant or book a tour.
          </p>
          <p>
            By creating an account or making a booking you accept these terms and our <Link to="/privacy">Privacy Policy</Link>. If you don't agree, please don't use the
            service.
          </p>
        </>
      ),
    },
    {
      id: "account",
      title: "Your account",
      body: (
        <ul>
          <li>You must be at least 18 to create an account. Children can travel when an adult adds them to a booking as co-travelers.</li>
          <li>Give your real name, a working email address and phone number, and keep them up to date. We use them to reach you about your trip.</li>
          <li>Keep your password private. You are responsible for bookings made from your account. Tell us straight away if you think someone else has used it.</li>
          <li>We may suspend an account that is used for fraud, abuse of staff or other travelers, or repeated breaches of these terms.</li>
        </ul>
      ),
    },
    {
      id: "booking",
      title: "Booking a tour",
      body: (
        <>
          <ul>
            <li>Prices are per person in Bangladeshi Taka (৳). What each tour includes — transport, stays, meals, guide — is listed on its page.</li>
            <li>
              The final price is always calculated by our system when you book. A promo code is applied only if it is valid for that tour, date and group size; codes have no
              cash value and can't be combined.
            </li>
            <li>When you book, your seats are held as <strong>pending</strong>. The booking is confirmed only after the payment is verified.</li>
            <li>
              For every person travelling with you, you must give their name, age and gender. This information has to be accurate: guides, hotels and checkposts rely on it.
              Some tours have a minimum age, and we can't accept bookings that don't meet it.
            </li>
            <li>
              We may ask you to verify your identity (your NID and a selfie) before booking. When we require it, a booking can be made only after your ID has been approved.
            </li>
            <li>Seats are limited. If a tour fills up while you are booking, we can't hold more seats than are available.</li>
          </ul>
        </>
      ),
    },
    {
      id: "payment",
      title: "Payment",
      body: (
        <>
          <p>
            Payments are processed by <strong>SSLCommerz</strong>, a licensed payment gateway in Bangladesh, using bKash, Nagad, cards or the other methods it offers. We
            never see or store your card number or wallet PIN.
          </p>
          <ul>
            <li>A booking counts as paid only when SSLCommerz confirms the payment to us. If the payment page doesn't open, your booking stays pending and you can pay later from My bookings.</li>
            <li>An invoice is emailed to you and can be downloaded from My bookings once the payment is confirmed.</li>
            <li>Bank or wallet fees charged by your own provider are not refunded by us.</li>
          </ul>
        </>
      ),
    },
    {
      id: "cancellations",
      title: "Cancellations and refunds",
      body: (
        <>
          <h3>If you cancel</h3>
          <ul>
            <li>An unpaid booking can be cancelled at any time from My bookings, at no cost.</li>
            <li>
              To cancel a paid booking, contact us at <a href={`mailto:${email}`}>{email}</a>. How much we can refund depends on how close to departure you cancel and on
              costs we have already paid to hotels and transport. We will tell you the amount before we start the refund.
            </li>
          </ul>
          <h3>If we cancel or change a tour</h3>
          <ul>
            <li>
              We may change or cancel a tour because of weather, safety warnings, government restrictions or too few travelers. If we cancel, you can choose a full refund or
              another date or tour.
            </li>
            <li>During a trip, the guide may change the order of the itinerary or skip a stop for safety. We'll replace it with something similar where we can.</li>
          </ul>
          <h3>How refunds are paid</h3>
          <p>Refunds go back through SSLCommerz to the card or wallet you paid with. They usually arrive within 7–10 working days, depending on your bank.</p>
        </>
      ),
    },
    {
      id: "on-tour",
      title: "On the tour",
      body: (
        <ul>
          <li>Carry a valid photo ID (NID, passport or birth certificate for children). Hotels, the forest department and checkposts in some areas ask for it.</li>
          <li>Follow your guide's safety instructions, including on boats, hills and in water. Life jackets are provided where they are needed.</li>
          <li>Be on time. We can't hold transport for late travelers, and missed parts of a tour are not refunded.</li>
          <li>Respect local communities, places of worship and nature. Illegal drugs and harassment are not tolerated; anyone involved may be removed from the tour without a refund.</li>
          <li>Tell us about health conditions or dietary needs when you book, so the guide can plan for them.</li>
        </ul>
      ),
    },
    {
      id: "reviews",
      title: "Reviews and messages",
      body: (
        <ul>
          <li>You can review a tour after you have taken it. Reviews must be honest, about your own experience, and free of abuse or other people's personal details.</li>
          <li>We may reply to reviews and hide ones that break these rules. We don't edit what you wrote.</li>
          <li>By posting a review, you let us show it on this website.</li>
        </ul>
      ),
    },
    {
      id: "assistant",
      title: "The TourPro assistant",
      body: (
        <>
          <p>
            The chat assistant uses artificial intelligence to answer questions and prepare bookings, payments, cancellations and messages. It can make mistakes, so check the
            tour, date, number of travelers and price before you confirm.
          </p>
          <p>
            The assistant never books, pays or cancels on its own: it shows a button, and nothing happens until you press it. The tour page, your booking and your invoice are
            the official record, not the chat.
          </p>
        </>
      ),
    },
    {
      id: "liability",
      title: "Responsibility",
      body: (
        <>
          <p>
            We plan and run our tours with care, and we are responsible for the services we provide. Some services — such as hotels, boats and transport — are provided by
            partners; we choose them carefully but are not responsible for their own failures beyond what the law requires.
          </p>
          <p>
            We are not responsible for losses caused by events outside our control, such as natural disasters, strikes or government action, or for personal belongings you
            take on the trip. We recommend travel insurance for longer trips. Nothing in these terms limits your rights under Bangladeshi consumer protection law.
          </p>
        </>
      ),
    },
    {
      id: "changes",
      title: "Changes, law and contact",
      body: (
        <>
          <p>
            We may update these terms. The date at the top shows when they last changed; bookings already made follow the terms that applied when you booked. These terms are
            governed by the laws of Bangladesh, and disputes will be handled by the courts of Dhaka.
          </p>
          <p>
            Questions? Write to <a href={`mailto:${email}`}>{email}</a>
            {c?.phone ? `, call ${c.phone}` : ""} or use our <Link to="/contact">contact page</Link>.
          </p>
        </>
      ),
    },
  ];

  return (
    <LegalPage
      title="Terms of Service"
      updated={LEGAL_UPDATED}
      sibling={{ to: "/privacy", label: "Read the Privacy Policy" }}
      intro={<p>The rules for booking and travelling with {name}, in plain language. Please read them before your first booking.</p>}
      sections={sections}
    />
  );
}
