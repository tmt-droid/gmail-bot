const fs = require("fs");
const { google } = require("googleapis");
const readline = require("readline");

// Load OAuth client info
const credentials = JSON.parse(fs.readFileSync("credentials.json"));
const { client_id, client_secret, redirect_uris } = credentials.installed;

// ✅ Step 1: Set scopes
const SCOPES = [
  "https://www.googleapis.com/auth/gmail.send", // send emails
  "https://www.googleapis.com/auth/gmail.readonly", // read profile
];

// Create OAuth2 client
const auth = new google.auth.OAuth2(client_id, client_secret, redirect_uris[0]);

// Generate authorization URL
const authUrl = auth.generateAuthUrl({
  access_type: "offline",
  scope: SCOPES,
});

console.log("1️⃣ Visit this URL in your browser to authorize the bot:");
console.log(authUrl);

console.log(
  "\n2️⃣ After granting access, copy the code from the page and paste it below:",
);

// Read code from terminal
const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

rl.question("Enter the code here: ", async (code) => {
  try {
    const { tokens } = await auth.getToken(code);
    auth.setCredentials(tokens);

    // Save new token.json with correct scopes
    fs.writeFileSync("token.json", JSON.stringify(tokens, null, 2));
    console.log("✅ New token.json created with proper scopes!");
  } catch (err) {
    console.error("❌ Error getting token:", err.message);
  }
  rl.close();
});
