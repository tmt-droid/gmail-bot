const fs = require("fs");
const { google } = require("googleapis");

// --- Gmail authentication ---
const credentials = JSON.parse(fs.readFileSync("credentials.json"));
const token = JSON.parse(fs.readFileSync("token.json"));

const { client_id, client_secret, redirect_uris } = credentials.installed;
const auth = new google.auth.OAuth2(client_id, client_secret, redirect_uris[0]);
auth.setCredentials(token);

const gmail = google.gmail({ version: "v1", auth });

// --- Your display name / alias ---
const FROM_NAME = "URGENT INFORMATION !!!"; // Change this to your name/alias
const FROM_EMAIL = "urgentinformation388@gmail.com"; // Change to your Gmail account

// --- Read message template ---
const messageTemplate = fs.readFileSync("message.txt", "utf8");

// --- Read your file with all blocks ---
const raw = fs.readFileSync("peopleBlocks.txt", "utf8");

// Split into blocks by double newline (empty line between each person)
const blocks = raw.split(/\n\s*\n/);

// --- Parse blocks safely ---
const recipients = [];

blocks.forEach((block, index) => {
  const lines = block
    .trim()
    .split("\n")
    .map((l) => l.trim()) // trim each line
    .filter((l) => l !== ""); // remove empty lines

  if (lines.length < 2) {
    console.warn(`⚠ Block #${index + 1} is malformed, skipping:\n${block}`);
    return; // skip this block
  }

  const subject = lines[0]; // first line = subject
  const secondLine = lines[1]; // second line = name + email
  const parts = secondLine.split(/\s+/);
  const firstName = parts[0];
  const email = parts[parts.length - 1];

  recipients.push({ firstName, email, subject });
});

// --- Make email with alias ---
function makeEmail(to, subject, body) {
  const message = [
    `From: ${FROM_NAME} <${FROM_EMAIL}>`,
    `To: ${to}`,
    `Subject: ${subject}`,
    "",
    body,
  ].join("\n");

  return Buffer.from(message)
    .toString("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

// --- Send one email ---
async function sendEmail(to, subject, body) {
  await gmail.users.messages.send({
    userId: "me",
    requestBody: { raw: makeEmail(to, subject, body) },
  });
  console.log(`✅ Email sent to ${to}`);
}

// --- Send all emails ---
async function sendBulkEmails() {
  for (const recipient of recipients) {
    const personalizedMessage = messageTemplate.replace(
      /{{firstName}}/g,
      recipient.firstName,
    );

    await sendEmail(recipient.email, recipient.subject, personalizedMessage);

    // small delay to avoid Gmail throttling
    await new Promise((resolve) => setTimeout(resolve, 2000));
  }
  console.log("✅ All emails sent successfully");
}

// --- Run ---
sendBulkEmails();
