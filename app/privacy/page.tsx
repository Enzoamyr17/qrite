import type { Metadata } from "next";
import { Prose } from "../Prose";

export const metadata: Metadata = { title: "Privacy · QR Letter" };

export default function Privacy() {
  return (
    <Prose title="Privacy policy" updated="9 December 2026">
      <h2>The short version</h2>
      <p>
        QR Letter has no accounts, no database and no analytics. Your letter is packed into the QR code and its link. It is never sent to or
        stored on our server. <strong>But unless you lock it with a passphrase, a letter is public: anyone who has the code or the link can read it.</strong>
      </p>

      <h2>Letters are public unless locked</h2>
      <ul>
        <li>The whole letter is inside the QR code and its link. Anyone who scans the code, sees a photo of it, or gets the link can read it.</li>
        <li>QR scanner apps, messaging apps, browsers and cloud backups may keep a copy of the link, and with it the letter. We can&apos;t control or erase those copies.</li>
        <li>Once shared, a letter can&apos;t be edited, recalled or deleted, by you or by us, because we never had a copy.</li>
        <li>Don&apos;t put anything in a letter that you wouldn&apos;t want a stranger to read, such as passwords, addresses or financial details.</li>
      </ul>

      <h2>Locked letters</h2>
      <p>
        If you add a passphrase, the letter is encrypted in your browser before the code is made, and only someone with the passphrase can open it.
        We never see the passphrase. A short or common passphrase can be guessed by anyone who has the code, so use the generated one or a long one,
        and send it separately from the code. If the passphrase is lost, the letter can&apos;t be recovered.
      </p>

      <h2>What stays on your device</h2>
      <p>
        While you write, your draft (text, signature and style choices) is saved in your browser&apos;s local storage so it survives a reload. It never
        leaves your device. Passphrases are never saved. Use &quot;Clear draft&quot; or clear your browser data to remove it, especially on a shared device.
      </p>

      <h2>What our hosting provider sees</h2>
      <p>
        The site is hosted on Netlify. Like any web host, Netlify receives standard request information such as your IP address, browser type and
        the page requested, and may keep it in short-lived logs for security and operations. The letter itself is in the part of the link after the
        &quot;#&quot;, which browsers never send to the server, so Netlify never receives it. See Netlify&apos;s privacy policy for details.
      </p>

      <h2>No tracking</h2>
      <p>We don&apos;t use cookies, analytics, advertising, error trackers or any third-party scripts. Fonts are served from this site, not from Google.</p>

      <h2>If the service changes</h2>
      <p>
        Codes work only while this site exists at its current address. If the site is shut down and someone else later takes over the address, they
        could serve a different page to people who scan old codes, and that page could read the letter in the link. Don&apos;t rely on QR Letter for
        anything that must stay private for a long time.
      </p>

      <h2>Children</h2>
      <p>QR Letter is not directed at children under 13, and we don&apos;t knowingly collect information from anyone, of any age.</p>

      <h2>Changes</h2>
      <p>We may update this policy. The date at the top shows the latest version.</p>

      <h2>Contact</h2>
      <p>[CONTACT EMAIL]</p>
    </Prose>
  );
}
