// Privacy Policy — written against the app's actual data practices (EU-hosted
// product analytics that store nothing on the device; no data sale; self-service
// account deletion + full data export). Keep this in lockstep with
// the product: #177 added the PostHog/Sentry sub-processor entries, #180/#181
// the export + tracker-data language. If practices change, this page changes in
// the same PR.
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { pageTitle } from '../pageMeta'
import LegalLayout from '../marketing/LegalLayout'
import { CONTACT_EMAIL } from '../marketing/links'

export default function PrivacyPage({ auth }) {
  useDocumentTitle(pageTitle('/privacy'))

  return (
    <LegalLayout auth={auth} title="Privacy Policy" updated="1 January 2027">
      <p>
        This policy explains what SpreadsheetMillionaire ("we", "us") collects, why,
        and what you can do about it. We've written it against what the product
        actually does today — not a generic template. If our practices change, this
        page changes with them.
      </p>
      <p>
        <strong>The short version:</strong> you can use every calculator without an
        account, and the numbers you type stay in your browser. We store your figures only
        when you create an account and save your work. We measure which features get used,
        without cookies, and we don't sell your data.
      </p>

      <h2>What we collect</h2>
      <h3>If you only use the calculators</h3>
      <p>
        No name, email or account. The calculators run entirely in your browser, and the
        numbers you type are not sent to us unless you sign in and explicitly save
        a calculation. Calculator inputs you don't save are held only in your own
        browser. If you save a calculation on your phone without an account, it is
        stored in that browser and not sent to us. We do record
        that a calculator was used, as described under "Usage analytics" below.
      </p>
      <h3>If you open a spreadsheet</h3>
      <p>
        The net worth page reads your file inside your browser. The file, its name and the
        amounts in it are not sent to us. If you choose "Remember this on this device", the
        account names and balances are kept in your browser's storage until you turn that off,
        close them on the page, or your browser clears them.
      </p>
      <h3>If you create an account</h3>
      <ul>
        <li><strong>Your email address</strong> — used to identify your account, send the
          one-time welcome email, and send password-reset links if you request one.</li>
        <li><strong>Your password</strong> — stored only as a bcrypt hash. We never store,
          log, or have access to your plaintext password.</li>
        <li><strong>Saved calculations</strong> — the inputs you choose to save, stored
          against your account so you can reload and rename them. These are the numbers
          you entered into a calculator; we don't enrich them with anything else.</li>
        <li><strong>Tracker entries</strong> — if you use the trackers (net worth,
          income &amp; expenses), the figures you enter there: asset and liability values,
          holdings, property details, transactions, and snapshots. Like saved
          calculations, they exist only so the app can show them back to you; we don't
          enrich, analyse, or share them.</li>
      </ul>

      <h2>Cookies and browser storage</h2>
      <p>
        We use one cookie: the session cookie that keeps you signed in and protects forms.
        Your browser also keeps your starred calculators, the inputs you were about to save
        while you sign in, the calculations you save without an account, the calculator you
        opened last, the steps you ticked on "This month", whether you closed the install
        hint, the balances from a spreadsheet if you asked it to remember them, and a copy of
        the app's own files so the calculators work offline. Our analytics store nothing on your device, neither cookies
        nor browser storage, which is why we don't show a consent banner.
      </p>

      <h2>Usage analytics</h2>
      <p>
        We use PostHog, hosted in the EU, to see which features help. It receives a few
        named events, such as a calculator being used, a spreadsheet being opened, an account being created or the
        first tracker entry, together with technical details: the page address, your
        browser and device type, and the IP address your browser connects from. When you
        are signed in, events are linked to your internal account number, never to your
        email.
      </p>
      <p>
        It never receives the figures you enter. We don't record your screen, your clicks
        or your keystrokes. The legal basis is our legitimate interest in improving the
        service (Art. 6(1)(f) GDPR). You can object at any time by writing to the address
        below.
      </p>

      <h2>Where your data is stored and who processes it</h2>
      <p>
        We keep the moving parts deliberately small. The third parties below process
        data strictly to run the service:
      </p>
      <ul>
        <li><strong>Neon (PostgreSQL)</strong> — hosts the database holding your account and
          your saved calculations.</li>
        <li><strong>Upstash (Redis)</strong> — stores your login session so you stay signed
          in across requests.</li>
        <li><strong>Resend</strong> — sends transactional email only: the welcome email and
          password-reset emails. We do not send marketing email, and there is no mailing
          list to join.</li>
        <li><strong>Render</strong> and <strong>Vercel</strong> — run the application server
          and serve the site.</li>
        <li><strong>Sentry</strong> — captures crash and error diagnostics so we can fix
          bugs. It receives technical details of an error (stack trace, browser and page)
          — never your IP address, saved calculations, or account details — and only when
          something breaks. It is not analytics and does not track your behaviour.</li>
        <li><strong>PostHog (EU&nbsp;Cloud)</strong> — processes the usage events described
          under "Usage analytics" above.</li>
      </ul>

      <h2>What we don't do</h2>
      <ul>
        <li>No selling or renting of your personal data.</li>
        <li>No session recording and no keystroke capture.</li>
        <li>No marketing email.</li>
      </ul>

      <h2>Your rights and choices</h2>
      <p>
        We aim to honour the rights granted under the GDPR and similar laws, including
        for visitors in the EU:
      </p>
      <ul>
        <li><strong>Access and portability</strong> — download everything we store for
          your account — your account details, saved calculations, and tracker entries —
          as a single machine-readable JSON file, self-service from the settings page
          ("Your data"). Your saved data is also visible and reloadable in the app at
          any time.</li>
        <li><strong>Correction</strong> — update your email or password yourself from the
          settings page.</li>
        <li><strong>Deletion</strong> — deleting your account is self-service from settings,
          and it permanently removes your account and every row of data we hold for it:
          saved calculations, all tracker entries, and pending reset tokens. The deletion
          is verified against every table that stores your data before it completes. This
          is immediate and cannot be undone.</li>
      </ul>
      <p>
        If you need help exercising any of these rights, contact us at the address below.
      </p>

      <h2>Data retention</h2>
      <p>
        We keep your account, saved calculations, and tracker entries for as long as
        your account exists. When you delete your account, all of that data is removed
        in the same operation. Password-reset tokens are short-lived and single-use,
        and expired tokens are cleared automatically. Administrative audit records
        (which never contain your email or financial data) may be retained after
        deletion for accountability.
      </p>

      <h2>Children</h2>
      <p>
        SpreadsheetMillionaire is not directed at children, and we don't knowingly
        collect data from anyone under the age required by their local law to consent.
      </p>

      <h2>Changes to this policy</h2>
      <p>
        If we change how we handle data, we'll update this page and its "last updated"
        date. Continued use of the service after a change means you accept the updated
        policy.
      </p>

      <h2>Contact</h2>
      <p>
        Questions about privacy or your data? Email us at{' '}
        <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
      </p>
    </LegalLayout>
  )
}
