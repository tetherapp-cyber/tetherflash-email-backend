const express = require("express");
const bodyParser = require("body-parser");
const nodemailer = require("nodemailer");
const fs = require("fs");
const path = require("path");

require("dotenv").config();

const app = express();
app.use(bodyParser.json());

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});

app.post("/send-email", async (req, res) => {
  try {
    const { email, amount, address, txid, date } = req.body;

    const templatePath = path.join(__dirname, "email-template.html");
    let html = fs.readFileSync(templatePath, "utf8");

    html = html.replace("{{AMOUNT}}", amount);
    html = html.replace("{{ADDRESS}}", address);
    html = html.replace("{{TXID}}", txid);
    html = html.replace("{{DATE}}", date);

    await transporter.sendMail({
      from: "TetherFlash <" + process.env.EMAIL_USER + ">",
      to: email,
      subject: "Your TetherFlash Transaction Receipt",
      html: html
    });

    res.json({ success: true });
  } catch (err) {
    res.json({ success: false, error: err.toString() });
  }
});

app.listen(3000, () => console.log("Email backend running on port 3000"));
