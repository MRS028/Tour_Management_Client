import { Link } from "react-router";
import { LegalPage, type LegalSection } from "@/components/public/legal-page";
import { usePublicCompany } from "@/api/settings";
import { usePageMeta } from "@/hooks/usePageMeta";
import { LEGAL_UPDATED } from "@/lib/legal";

export default function Privacy() {
  usePageMeta({ title: "Privacy Policy", description: "What personal information TourPro collects, why, who it is shared with, how ID documents are protected and the choices you have." });
  const { data: c } = usePublicCompany();
  const name = c?.name ?? "TourPro";
  const email = c?.email ?? "hello@tourpro.app";

  const sections: LegalSection[] = [
    {
      id: "summary",
      title: "The short version",
      body: (
        <ul>
          <li>We collect what we need to run your trip: your contact details, your booking and the people travelling with you.</li>
          <li>Payments go through SSLCommerz. We never see your card number or wallet PIN.</li>
          <li>ID photos are stored privately, seen only by our verification team, and every look at them is logged.</li>
          <li>We don't sell your information, and we don't use advertising or tracking cookies.</li>
        </ul>
      ),
    },
    {
      id: "collect",
      title: "What we collect",
      body: (
        <>
          <h3>You give us</h3>
          <ul>
            <li><strong>Account:</strong> name, email, phone number, address, password (stored only as a secure hash) and profile photo if you add one. If you sign in with Google, we receive your name, email and Google profile photo.</li>
            <li><strong>Bookings:</strong> the tour, date, number of travelers and price, and for each co-traveler their name, age and gender, plus a phone number and ID number if you choose to add them.</li>
            <li><strong>ID verification:</strong> your NID number, photos of both sides of your NID and a selfie, when you choose or are asked to verify.</li>
            <li><strong>Messages:</strong> what you send through the contact form, reviews you post, and your chats with the assistant.</li>
          </ul>
          <h3>We receive</h3>
          <ul>
            <li><strong>From SSLCommerz:</strong> whether a payment succeeded, the transaction reference, amount and payment method (for example “bKash”). Not your card or wallet details.</li>
            <li><strong>Technical:</strong> your IP address and basic request details, used to keep the service secure (for example, to slow down repeated wrong passwords).</li>
          </ul>
        </>
      ),
    },
    {
      id: "use",
      title: "How we use it",
      body: (
        <ul>
          <li>To create your account, take bookings and payments, and send confirmations, invoices, reminders and refund updates.</li>
          <li>To run the trip: guides and partners need to know who is coming.</li>
          <li>To verify identity when the trip or the law requires it, and to prevent fraud.</li>
          <li>To answer your messages and run the assistant.</li>
          <li>To understand which tours work well, using totals rather than individual profiles.</li>
          <li>To meet legal duties such as keeping accounting records.</li>
        </ul>
      ),
    },
    {
      id: "id-verification",
      title: "ID documents",
      body: (
        <>
          <p>We treat NID photos and selfies with extra care:</p>
          <ul>
            <li>They are stored as private files with no public web address. They are never shown on your profile or to guides.</li>
            <li>Only our verification team can open them, through links that stop working after 10 minutes. Every time someone opens them, it is recorded.</li>
            <li>We use them only to check that you are who you say you are. One NID can verify only one account.</li>
            <li>If your ID is rejected and you send new photos, the old ones are deleted. You can ask us to delete your ID documents at any time; some tours may then need you to verify again.</li>
          </ul>
        </>
      ),
    },
    {
      id: "sharing",
      title: "Who we share it with",
      body: (
        <>
          <p>We share only what each party needs:</p>
          <ul>
            <li><strong>Your guide</strong> — the names, ages and contact numbers of the people in your booking, for tours they lead.</li>
            <li><strong>Hotels and transport partners</strong> — the names and ID details they are required to record.</li>
            <li><strong>SSLCommerz</strong> — your name, email, phone, address and the amount, to process payments and refunds.</li>
            <li><strong>Service providers</strong> who work for us: secure hosting and database, image storage (Cloudinary), email delivery, and an AI provider that processes assistant messages to write replies.</li>
            <li><strong>Authorities</strong> — when the law requires it, for example at checkposts or in response to a legal request.</li>
          </ul>
          <p>We never sell your personal information or share it for advertising.</p>
        </>
      ),
    },
    {
      id: "cookies",
      title: "Cookies and your device",
      body: (
        <>
          <p>We use only what the site needs to work:</p>
          <ul>
            <li><strong>Sign-in cookies</strong> (<code>accessToken</code>, <code>refreshToken</code>) keep you signed in. They can't be read by scripts on the page and are removed when you sign out.</li>
            <li><strong>On your device</strong> we remember your light/dark theme and whether the assistant has said hello.</li>
            <li><strong>For this browser tab only</strong>, your assistant chat, a promo code you picked and the email you are verifying. Chats are kept separately for each account and cleared when you sign out or close the tab.</li>
          </ul>
          <p>There are no analytics, advertising or third-party tracking cookies.</p>
        </>
      ),
    },
    {
      id: "retention",
      title: "How long we keep it",
      body: (
        <ul>
          <li>Account details: while your account is open.</li>
          <li>Bookings, payments and invoices: as long as the law requires for accounting and tax, even after an account is closed.</li>
          <li>ID documents: until you ask us to delete them or close your account, except where the law requires us to keep a record.</li>
          <li>Records of staff actions: one year.</li>
        </ul>
      ),
    },
    {
      id: "choices",
      title: "Your choices",
      body: (
        <ul>
          <li>See and update your details on your <Link to="/account/profile">profile</Link> page, and your verification status under ID verification.</li>
          <li>Turn notification types on or off in your settings. Emails about your own bookings and payments are always sent.</li>
          <li>
            Ask for a copy of your information, a correction, or for your account and ID documents to be deleted, by writing to <a href={`mailto:${email}`}>{email}</a>. We
            reply within 30 days.
          </li>
        </ul>
      ),
    },
    {
      id: "security",
      title: "Security",
      body: (
        <p>
          We use encrypted connections, store passwords only as secure hashes, limit repeated sign-in attempts, keep ID documents private and record what staff do in the admin
          area. No system is perfectly secure, so if you notice anything unusual on your account, change your password and tell us straight away.
        </p>
      ),
    },
    {
      id: "contact",
      title: "Changes and contact",
      body: (
        <>
          <p>
            If we change this policy, we'll update the date at the top. For important changes, we'll also tell you by email or when you sign in.
          </p>
          <p>
            Questions about your privacy? Write to <a href={`mailto:${email}`}>{email}</a>
            {c?.address ? ` or to ${name}, ${c.address}` : ""}. See also our <Link to="/terms">Terms of Service</Link>.
          </p>
        </>
      ),
    },
  ];

  return (
    <LegalPage
      title="Privacy Policy"
      updated={LEGAL_UPDATED}
      sibling={{ to: "/terms", label: "Read the Terms of Service" }}
      intro={<p>How {name} collects, uses and protects your personal information, and the choices you have.</p>}
      sections={sections}
    />
  );
}
