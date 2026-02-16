const fs = require("fs");
const { google } = require("googleapis");

async function main() {
  try {
    // Load credentials
    const credentials = JSON.parse(fs.readFileSync("credentials.json"));
    const token = JSON.parse(fs.readFileSync("token.json"));

    const { client_id, client_secret, redirect_uris } = credentials.installed;

    // OAuth2 client
    const auth = new google.auth.OAuth2(
      client_id,
      client_secret,
      redirect_uris[0],
    );
    auth.setCredentials(token);

    // Gmail API
    const gmail = google.gmail({ version: "v1", auth });

    // Get account profile
    const res = await gmail.users.getProfile({ userId: "me" });
    console.log("✅ Authenticated as:", res.data.emailAddress);
  } catch (err) {
    console.error("❌ Error:", err.message);
  }
}

main();
