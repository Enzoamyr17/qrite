import type { Metadata } from "next";
import { Prose } from "../Prose";

export const metadata: Metadata = { title: "Terms · QR Letter" };

export default function Terms() {
  return (
    <Prose title="Terms and conditions" updated="9 December 2026">
      <p>By using QR Letter you agree to these terms. If you don&apos;t agree, please don&apos;t use the site.</p>

      <h2>What QR Letter is</h2>
      <p>
        A free tool that turns a letter you write into a QR code and link. The letter is stored only inside that code and link. We don&apos;t host,
        store, review or moderate letters, because we never receive them.
      </p>

      <h2>Letters are public</h2>
      <ul>
        <li>Unless you lock it with a passphrase, anyone who has the code or link can read your letter.</li>
        <li>Letters can&apos;t be edited, recalled or deleted once shared, by you or by us.</li>
        <li>A locked letter is only as safe as its passphrase. If the passphrase is lost, the letter can&apos;t be recovered.</li>
      </ul>

      <h2>Your responsibility</h2>
      <p>You are solely responsible for what you write and who you share it with. You agree not to use QR Letter to create or share content that:</p>
      <ul>
        <li>is illegal, or infringes someone else&apos;s rights;</li>
        <li>harasses, threatens, or impersonates anyone;</li>
        <li>tries to scam, phish or trick people, for example by pretending to be a bank, a company or this site;</li>
        <li>contains other people&apos;s private information without their permission.</li>
      </ul>

      <h2>Letters written by others</h2>
      <p>
        Every letter is written by whoever made the code, not by QR Letter. We don&apos;t check, endorse or verify letters, including the signature. Be
        careful with any letter that asks you to call a number, visit a website, send money or share information.
      </p>

      <h2>No warranty</h2>
      <p>
        QR Letter is provided &quot;as is&quot;, free of charge, without warranties of any kind. We don&apos;t guarantee that every code will scan, that the
        site will always be available, or that codes will keep working forever. Test a printed code before you give it away.
      </p>

      <h2>Limitation of liability</h2>
      <p>
        To the extent the law allows, we are not liable for any loss or damage arising from your use of QR Letter, from letters written by others, or
        from the site being unavailable or discontinued.
      </p>

      <h2>Changes</h2>
      <p>We may change these terms or the service at any time. The date at the top shows the latest version.</p>

      <h2>Contact</h2>
      <p>[CONTACT EMAIL]</p>
    </Prose>
  );
}
