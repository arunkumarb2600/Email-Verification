const express = require("express");
const sgMail = require("@sendgrid/mail");
const { v4: uuidv4 } = require("uuid");
require("dotenv").config();

const app = express();
app.use(express.urlencoded({ extended: true }));
app.use(express.static("public"));

sgMail.setApiKey(process.env.SENDGRID_API_KEY);

// Temporary storage (for learning only)
const users = {};

app.post("/register", async (req, res) => {
  const email = req.body.email;
  const token = uuidv4();

  users[token] = email;

  const verifyLink = `http://localhost:3000/verify?token=${token}`;

  const msg = {
    to: email,
    from: process.env.FROM_EMAIL,
    subject: "Verify your email",
    html: `<p>Click to verify your email:</p>
           <a href="${verifyLink}">Verify Email</a>`,
  };

  try {
    await sgMail.send(msg);
    res.send("📧 Verification email sent! Check your inbox.");
  } catch (error) {
    console.error("SendGrid Error:", JSON.stringify(error.response?.body || error, null, 2));
    res.send(`❌ Error sending email: ${error.response?.body?.errors?.[0]?.message || error.message}`);
  }
});

app.get("/verify", (req, res) => {
  const token = req.query.token;

  if (users[token]) {
    delete users[token];
    res.sendFile(__dirname + "/public/verified.html");
  } else {
    res.send("❌ Invalid or expired token");
  }
});

app.listen(3000, () => {
  console.log("Server running on http://localhost:3000");
});
