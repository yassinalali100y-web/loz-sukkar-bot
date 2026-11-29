
import "dotenv/config";
import express from "express";

import makeWASocket, {
  DisconnectReason,
  useMultiFileAuthState
} from "@whiskeysockets/baileys";

import { GoogleGenAI } from "@google/genai";

import { knowledgeBase } from "./knowledgeBase.js";
import { systemInstruction } from "./systemInstruction.js";

// ==================================
// 1. إعدادات المشروع
// ==================================

const PORT = process.env.PORT || 3000;
const WHATSAPP_NUMBER = process.env.WHATSAPP_NUMBER;
const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

if (!GEMINI_API_KEY) {
  throw new Error("GEMINI_API_KEY is missing!");
}

if (!WHATSAPP_NUMBER) {
  throw new Error("WHATSAPP_NUMBER is missing!");
}

// ==================================
// 2. إعداد Gemini
// ==================================

const ai = new GoogleGenAI({
  apiKey: GEMINI_API_KEY
});

// ==================================
// 3. خادم Render
// ==================================

const app = express();

app.get("/", (req, res) => {
  res.send("LOZ & SUKKAR BOT IS RUNNING 💙");
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

// ==================================
// 4. استخراج نص رسالة واتساب
// ==================================

function getMessageText(message) {
  const content = message.message;

  if (!content) return "";

  return (
    content.conversation ||
    content.extendedTextMessage?.text ||
    content.imageMessage?.caption ||
    content.videoMessage?.caption ||
    ""
  ).trim();
}

// ==================================
// 5. إرسال الرسالة إلى Gemini
// ==================================

async function generateAIResponse(customerMessage) {
  const prompt = `
${systemInstruction}

قاعدة معلومات مشروع لوز وسكر:
${JSON.stringify(knowledgeBase, null, 2)}

رسالة الزبون:
${customerMessage}

اكتب الرد المناسب للزبون وفق التعليمات وقاعدة المعلومات.
`;

  const response = await ai.models.generateContent({
    model: "gemini-3.8-flash",
    contents: prompt
  });

  return response.text?.trim() ||
    "صار في مشكلة بسيطة بتجهيز الرد، رح نتابع معك 💙";
}

// ==================================
// 6. الاتصال بواتساب
// ==================================

async function startWhatsApp() {
  console.log("Starting WhatsApp connection...");

  const { state, saveCreds } = await useMultiFileAuthState(
    "auth_info"
  );

  const sock = makeWASocket({
    auth: state,
    printQRInTerminal: false,
    markOnlineOnConnect: false
  });

  let pairingCodeRequested = false;

  // حفظ بيانات جلسة واتساب
  sock.ev.on("creds.update", saveCreds);

  // متابعة حالة الاتصال
  sock.ev.on("connection.update", async (update) => {
    const { connection, lastDisconnect } = update;

    if (
      connection === "connecting" &&
      !sock.authState.creds.registered &&
      !pairingCodeRequested
    ) {
      pairingCodeRequested = true;

      try {
        const code = await sock.requestPairingCode(
          WHATSAPP_NUMBER
        );

        console.log("--------------------------------");
        console.log("WHATSAPP PAIRING CODE:", code);
        console.log("--------------------------------");
        console.log("Keep this code private.");
      } catch (error) {
        console.error("Pairing code error:", error.message);
      }
    }

    if (connection === "open") {
      console.log("WhatsApp connected successfully 💙");
    }

    if (connection === "close") {
      const statusCode =
        lastDisconnect?.error?.output?.statusCode;

      const shouldReconnect =
        statusCode !== DisconnectReason.loggedOut;

      console.log("WhatsApp connection closed.");

      if (shouldReconnect) {
        console.log("Reconnecting in 5 seconds...");

        setTimeout(() => {
          startWhatsApp().catch(console.error);
        }, 5000);
      } else {
        console.log("WhatsApp logged out. New pairing required.");
      }
    }
  });

  // ==================================
  // 7. استقبال رسائل الزبائن
  // ==================================

  sock.ev.on("messages.upsert", async ({ messages, type }) => {
    if (type !== "notify") return;

    for (const message of messages) {
      try {
        const jid = message.key.remoteJid;

        // تجاهل الرسائل الصادرة من الحساب نفسه
        if (message.key.fromMe) continue;

        // تجاهل المجموعات وحالات واتساب
        if (!jid || jid.endsWith("@g.us")) continue;
        if (jid === "status@broadcast") continue;

        const customerMessage = getMessageText(message);

        // تجاهل الرسائل التي لا تحتوي على نص
        if (!customerMessage) continue;

        console.log("New customer message:", customerMessage);

        // توليد الرد
        const reply = await generateAIResponse(
          customerMessage
        );

        // إرسال الرد للزبون
        await sock.sendMessage(jid, {
          text: reply
        });

        console.log("Reply sent successfully.");

      } catch (error) {
        console.error("Message processing error:", error);
      }
    }
  });
}

// ==================================
// 8. تشغيل البوت
// ==================================

startWhatsApp().catch((error) => {
  console.error("Bot startup error:", error);
});
