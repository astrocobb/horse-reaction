// Contact-form health check.
// Sends a clearly marked test message through the same Resend key and
// from/to addresses the contact form action uses (app/utils/server/contact-email.server.ts).
//
// Weekly run: goes to CONTACT_TO_EMAIL, proving mail reaches the real inbox.
// Daily run:  sets FORM_TEST_TO_EMAIL, so it goes only to that address and the
//             contact inbox isn't sent a test every day.
//
// Run inside the production container, where the env vars and
// node_modules live:
//   ssh <host> 'docker exec -i -w /app huskydrilling node --input-type=module -' < scripts/form-test.mjs
//
// Exits non-zero on failure so the GitHub Actions run fails and emails the repo owner.
import { Resend } from 'resend'

const required = [ 'RESEND_API_KEY', 'CONTACT_FROM_EMAIL', 'CONTACT_TO_EMAIL' ]
const missing = required.filter(key => !process.env[key])
if (missing.length) {
  console.error(`Missing env vars: ${ missing.join(', ') }`)
  process.exit(1)
}

const sentAt = new Date().toLocaleString('en-US', { timeZone: 'America/Denver', dateStyle: 'full', timeStyle: 'short' })

const override = process.env.FORM_TEST_TO_EMAIL?.trim()
const cadence = override ? 'daily' : 'weekly'
const to = override ? [ override ] : process.env.CONTACT_TO_EMAIL.split(',').map(address => address.trim())

const title = `${ cadence === 'daily' ? 'Daily' : 'Weekly' } contact form check`
const note = `This is the automated ${ cadence } test of the huskydrilling.com contact form. If you got this, the form's email delivery is working. No action needed.`

const { data, error } = await new Resend(process.env.RESEND_API_KEY).emails.send({
  from: `"Husky Website" <${ process.env.CONTACT_FROM_EMAIL }>`,
  to,
  subject: `[TEST] ${ title }`,
  html: renderHtml(),
  text: [
    `Automated test from huskydrilling.com`,
    ``,
    `Check:  ${ title }`,
    `Sent:   ${ sentAt }`,
    `Result: Email delivery is working`,
    ``,
    note
  ].join('\n')
})

if (error) {
  console.error('Test email failed:', error.name, error.message)
  process.exit(1)
}
console.log(`Test email sent: ${ data.id }`)

// Same "basalt and rust" layout as the quote-request email in
// app/utils/server/contact-email.server.ts: masthead, log rows, note box, footer.
// It is copied rather than imported because this script is piped into the
// production container, which holds only the build output and node_modules.
// If that template's look changes, change this one to match.
// No Call/Reply buttons: there is nobody to answer, and rust is for call/quote actions.
function renderHtml() {
  const label = `width:120px; padding:12px 0; font-family:'Archivo', Arial, Helvetica, sans-serif; font-size:12px; line-height:1.6; font-weight:600; letter-spacing:1px; text-transform:uppercase; color:#65707a;`
  const value = `padding:12px 0; font-family:'Archivo', Arial, Helvetica, sans-serif; font-size:16px; line-height:1.5; color:#182230;`

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="color-scheme" content="light dark">
  <meta name="supported-color-schemes" content="light dark">
  <title>${ title }</title>
  <style>
    @import url('https://fonts.googleapis.com/css2?family=Archivo:wght@400;600&family=Rokkitt:wght@600;700&display=swap');
    body { margin: 0; padding: 0; }
    a { color: inherit; }
    @media (max-width: 600px) {
      .shell { width: 100% !important; }
      .pad { padding-left: 20px !important; padding-right: 20px !important; }
      .label { display: block !important; width: auto !important; padding-bottom: 2px !important; border-bottom: 0 !important; }
      .value { display: block !important; padding-top: 0 !important; border-top: 0 !important; }
    }
    /* Dark palette from app.css .dark, for clients that honor prefers-color-scheme (Apple Mail, iOS Mail) */
    @media (prefers-color-scheme: dark) {
      .bg-paper { background: #0e151b !important; }
      .bg-surface { background: #171f26 !important; border-color: #2f3942 !important; }
      .bg-band { background: #03060a !important; }
      .bg-note { background: #0a0f14 !important; border-color: #4a545d !important; }
      .t-ink { color: #eaeff3 !important; }
      .t-faint { color: #8a949b !important; }
      .rule { border-color: #2f3942 !important; }
    }
  </style>
</head>
<body class="bg-paper" style="margin:0; padding:0; background:#f0f4f7;">
  <!-- Preheader (inbox preview text) -->
  <div style="display:none; max-height:0; overflow:hidden; mso-hide:all;">
    ${ note }
  </div>

  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" class="bg-paper" style="background:#f0f4f7;">
    <tr>
      <td align="center" style="padding:32px 12px;">

        <table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" class="shell" style="width:600px; max-width:600px;">

          <!-- Masthead: basalt band, slab wordmark, rust rule like the rig livery -->
          <tr>
            <td class="bg-band pad" style="background:#182230; padding:26px 36px 22px 36px;">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
                <tr>
                  <td style="font-family:'Rokkitt', Georgia, 'Times New Roman', serif; font-size:30px; line-height:1; font-weight:700; letter-spacing:3px; color:#f0f4f7;">
                    HUSKY
                  </td>
                  <td align="right" style="font-family:'Archivo', Arial, Helvetica, sans-serif; font-size:11px; line-height:1.4; letter-spacing:1.5px; text-transform:uppercase; color:#a9b4bd;">
                    Well &amp; Pump Service
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          <tr>
            <td style="background:#ae4024; height:4px; line-height:4px; font-size:0;">&nbsp;</td>
          </tr>

          <!-- Card -->
          <tr>
            <td class="bg-surface pad" style="background:#fcfdfe; border:1px solid #c7cfd5; border-top:0; padding:32px 36px 36px 36px;">

              <p class="t-faint" style="margin:0 0 6px 0; font-family:'Archivo', Arial, Helvetica, sans-serif; font-size:12px; line-height:1.4; font-weight:600; letter-spacing:1.5px; text-transform:uppercase; color:#65707a;">
                Automated test &middot; huskydrilling.com
              </p>
              <h1 class="t-ink" style="margin:0 0 26px 0; font-family:'Rokkitt', Georgia, 'Times New Roman', serif; font-size:28px; line-height:1.2; font-weight:700; color:#182230;">
                ${ title }
              </h1>

              <!-- Log: label / value rows, like the driller's log on the site -->
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse;">
                <tr>
                  <td class="label rule t-faint" width="120" valign="top" style="${ label } border-top:1px solid #939da6;">
                    Check
                  </td>
                  <td class="value rule t-ink" valign="top" style="${ value } border-top:1px solid #939da6; font-weight:600;">
                    ${ cadence === 'daily' ? 'Daily' : 'Weekly' }
                  </td>
                </tr>
                <tr>
                  <td class="label rule t-faint" width="120" valign="top" style="${ label } border-top:1px solid #c7cfd5;">
                    Sent
                  </td>
                  <td class="value rule t-ink" valign="top" style="${ value } border-top:1px solid #c7cfd5; font-variant-numeric:tabular-nums;">
                    ${ sentAt }
                  </td>
                </tr>
                <tr>
                  <td class="label rule t-faint" width="120" valign="top" style="${ label } border-top:1px solid #c7cfd5; border-bottom:1px solid #939da6;">
                    Result
                  </td>
                  <td class="value rule t-ink" valign="top" style="${ value } border-top:1px solid #c7cfd5; border-bottom:1px solid #939da6;">
                    Email delivery is working
                  </td>
                </tr>
              </table>

              <!-- Note -->
              <p class="t-faint" style="margin:28px 0 10px 0; font-family:'Archivo', Arial, Helvetica, sans-serif; font-size:12px; line-height:1.4; font-weight:600; letter-spacing:1px; text-transform:uppercase; color:#65707a;">
                Note
              </p>
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
                <tr>
                  <td class="bg-note t-ink" style="background:#f0f4f7; border-left:3px solid #939da6; padding:16px 20px; font-family:'Archivo', Arial, Helvetica, sans-serif; font-size:16px; line-height:1.65; color:#182230;">${ note }</td>
                </tr>
              </table>

            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td class="pad t-faint" style="padding:20px 36px 0 36px; font-family:'Archivo', Arial, Helvetica, sans-serif; font-size:12px; line-height:1.6; color:#65707a;">
              Sent by the scheduled contact form test for <a href="https://huskydrilling.com" class="t-faint" style="color:#65707a; text-decoration:underline;">huskydrilling.com</a>.
            </td>
          </tr>

        </table>

      </td>
    </tr>
  </table>
</body>
</html>`
}
