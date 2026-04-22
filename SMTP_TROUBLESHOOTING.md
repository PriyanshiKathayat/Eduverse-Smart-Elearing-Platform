# SMTP Gmail Configuration Troubleshooting

## ✅ What I Fixed

1. **Added connection verification** - Transporter now verifies on startup
2. **Added `.trim()` to credentials** - Removes any whitespace that might cause auth failures
3. **Added timeout configurations** - Prevents hanging connections
4. **Added detailed error logging** - Shows exactly what's failing
5. **Added email validation** - Checks recipient email format

---

## 🔍 Step 1: Verify Your Gmail Account

### Is 2-Factor Authentication (2FA) Enabled?

- **If YES**: You MUST use an App Password (not your regular Gmail password)
- **If NO**: You need to enable "Less secure app access" (not recommended)

### To Create a Gmail App Password:

1. Go to [myaccount.google.com](https://myaccount.google.com)
2. Click **Security** (left menu)
3. Scroll to **App passwords** (you may need to enable 2FA first)
4. Select **Mail** → **Windows Computer** (or your device)
5. Google generates a 16-character password
6. **Copy and paste it into `.env` as `GMAIL_PASS`** (remove any spaces)

---

## 🔧 Step 2: Update Your .env File

**Current configuration in `.env`:**

```env
GMAIL_USER=priyanshilohani9990@gmail.com
GMAIL_PASS=tzgtzvccrtucszrq  # Must be App Password from Google
GMAIL_FROM=priyanshilohani9990@gmail.com
```

**Things to check:**

- ✅ No spaces before/after the password
- ✅ It's exactly 16 characters (for App Passwords)
- ✅ `GMAIL_USER` and `GMAIL_FROM` are the same Gmail account
- ✅ All special characters are preserved correctly

---

## 🚀 Step 3: Test the Connection

### Manually verify SMTP works:

```javascript
// Temporary test file: backend/test-email.js
const dotenv = require("dotenv");
dotenv.config();
const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
  host: "smtp.gmail.com",
  port: 587,
  secure: false,
  auth: {
    user: process.env.GMAIL_USER,
    pass: process.env.GMAIL_PASS,
  },
});

transporter.verify((error, success) => {
  if (error) {
    console.log("❌ SMTP Connection Failed:");
    console.log(error.message);
  } else {
    console.log("✅ SMTP Connection Successful!");
    console.log("Ready to send emails");
  }
  process.exit(0);
});
```

**Run it:**

```bash
node backend/test-email.js
```

---

## 🐛 Common Issues & Solutions

### Issue 1: "Invalid login" or "Bad credentials"

**Causes:**

- Using regular Gmail password instead of App Password
- Spaces in password
- Wrong email address

**Solution:**

1. Disable 2FA and enable "Less secure app access", OR
2. Enable 2FA and create a 16-character App Password
3. Copy App Password WITHOUT spaces into `.env`

### Issue 2: "ECONNREFUSED" or "Connection timeout"

**Causes:**

- Wrong SMTP host (should be `smtp.gmail.com`)
- Wrong port (should be 587 for TLS)
- Firewall blocking port 587

**Solution:**

```env
HOST=smtp.gmail.com  # Exact spelling
PORT=587             # Not 465 or 25
SECURE=false         # For TLS with port 587
```

### Issue 3: "550 5.7.1 Gmail not allowed"

**Causes:**

- Account security restrictions
- Suspicious login activity

**Solution:**

1. Go to [myaccount.google.com/security](https://myaccount.google.com/security)
2. Check **Recent security events**
3. Allow the access if prompted
4. Verify App Password is set up

### Issue 4: "TLS required but not supported"

**Causes:**

- Using SSL instead of TLS
- Port/Security mismatch

**Solution:**

```env
port: 587
secure: false  # This enables TLS, not SSL
```

---

## ✨ Step 4: Enable Email Sending in Your App

The welcome email was commented out. Uncomment it in [backend/controllers/authController.js](backend/controllers/authController.js):

**Find this (around line 77):**

```javascript
/*try {
  await sendEmail(email, "Welcome to Smart E-Learning!", `Welcome ${name}!`, welcomeHTML);
} catch (err) {
  console.error("❌ Welcome email failed (non-critical):", err.message);
}*/
```

**Uncomment it:**

```javascript
try {
  await sendEmail(
    email,
    "Welcome to Smart E-Learning!",
    `Welcome ${name}!`,
    welcomeHTML,
  );
} catch (err) {
  console.error("❌ Welcome email failed (non-critical):", err.message);
}
```

---

## 📋 Checklist Before Testing

- [ ] Gmail 2FA is enabled
- [ ] Gmail App Password created (16 characters)
- [ ] `.env` file updated with correct App Password (no spaces)
- [ ] `GMAIL_USER` and `GMAIL_FROM` match your Gmail
- [ ] `emailService.js` updated with new configuration
- [ ] Test email verification runs successfully
- [ ] Welcome email uncommented in `authController.js`
- [ ] Server restarted after `.env` changes

---

## 📞 Still Having Issues?

Run this diagnostic to get detailed error info:

```javascript
// Save as: backend/diagnose-email.js
const nodemailer = require("nodemailer");
require("dotenv").config();

console.log("📋 EMAIL CONFIGURATION DIAGNOSTICS\n");
console.log("GMAIL_USER:", process.env.GMAIL_USER ? "✅ Set" : "❌ Missing");
console.log(
  "GMAIL_PASS:",
  process.env.GMAIL_PASS
    ? `✅ Set (${process.env.GMAIL_PASS.length} chars)`
    : "❌ Missing",
);
console.log("GMAIL_FROM:", process.env.GMAIL_FROM ? "✅ Set" : "❌ Missing");
console.log("\nAttempting SMTP connection...\n");

const transporter = nodemailer.createTransport({
  host: "smtp.gmail.com",
  port: 587,
  secure: false,
  auth: {
    user: process.env.GMAIL_USER,
    pass: process.env.GMAIL_PASS,
  },
});

transporter.verify((error, success) => {
  if (error) {
    console.log("❌ ERROR:", error.message);
    console.log("Error Code:", error.code);
  } else {
    console.log("✅ Connection successful!");
  }
  process.exit(0);
});
```

Run it:

```bash
node backend/diagnose-email.js
```
