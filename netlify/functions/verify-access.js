const crypto = require("node:crypto");

function verifyTelegramInitData(initData, botToken, maxAgeSeconds = 86400) {
  if (typeof initData !== "string" || !initData || initData.length > 8192) {
    throw new Error("Missing or invalid Telegram initData.");
  }

  const params = new URLSearchParams(initData);
  const receivedHash = params.get("hash");
  if (!receivedHash || !/^[a-f0-9]{64}$/i.test(receivedHash)) {
    throw new Error("Telegram signature is missing.");
  }

  params.delete("hash");
  const dataCheckString = [...params.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([key, value]) => `${key}=${value}`)
    .join("\n");

  const secretKey = crypto
    .createHmac("sha256", "WebAppData")
    .update(botToken)
    .digest();

  const calculatedHash = crypto
    .createHmac("sha256", secretKey)
    .update(dataCheckString)
    .digest();

  const suppliedHash = Buffer.from(receivedHash, "hex");
  if (
    suppliedHash.length !== calculatedHash.length ||
    !crypto.timingSafeEqual(suppliedHash, calculatedHash)
  ) {
    throw new Error("Telegram signature validation failed.");
  }

  const authDate = Number(params.get("auth_date"));
  const now = Math.floor(Date.now() / 1000);
  if (!Number.isFinite(authDate) || authDate > now + 60 || now - authDate > maxAgeSeconds) {
    throw new Error("Telegram login data has expired.");
  }

  let user;
  try {
    user = JSON.parse(params.get("user") || "null");
  } catch {
    throw new Error("Telegram user data is invalid.");
  }
  if (!user || !Number.isSafeInteger(Number(user.id))) {
    throw new Error("Telegram user ID is missing.");
  }
  return String(user.id);
}

exports.handler = async (event) => {
  const headers = {
    "Content-Type": "application/json",
    "Cache-Control": "no-store",
    "Access-Control-Allow-Origin": process.env.SITE_URL || "*",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
  };

  if (event.httpMethod === "OPTIONS") {
    return { statusCode: 204, headers, body: "" };
  }
  if (event.httpMethod !== "POST") {
    return { statusCode: 405, headers, body: JSON.stringify({ allowed: false, message: "Method not allowed." }) };
  }

  const botToken = process.env.TELEGRAM_BOT_TOKEN;
  const channelId = process.env.TELEGRAM_CHANNEL_ID;
  if (!botToken || !channelId) {
    console.error("Missing TELEGRAM_BOT_TOKEN or TELEGRAM_CHANNEL_ID.");
    return { statusCode: 500, headers, body: JSON.stringify({ allowed: false, message: "Server configuration is incomplete." }) };
  }

  try {
    const payload = JSON.parse(event.body || "{}");
    const userId = verifyTelegramInitData(payload.initData, botToken);

    const telegramResponse = await fetch(
      `https://api.telegram.org/bot${botToken}/getChatMember`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ chat_id: channelId, user_id: userId }),
      }
    );

    const telegramData = await telegramResponse.json();
    if (!telegramResponse.ok || !telegramData.ok) {
      console.error("Telegram getChatMember failed:", telegramData.description || telegramResponse.status);
      return { statusCode: 502, headers, body: JSON.stringify({ allowed: false, message: "Telegram membership service is temporarily unavailable." }) };
    }

    const member = telegramData.result;
    const allowed =
      member.status === "creator" ||
      member.status === "administrator" ||
      member.status === "member" ||
      (member.status === "restricted" && member.is_member === true);

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({
        allowed,
        message: allowed ? "VIP Active" : "သတ်မှတ်ထားသော Private Channel သို့ ဝင်ရောက်ရန် လိုအပ်ပါသည်။",
      }),
    };
  } catch (error) {
    console.error("Access verification error:", error.message);
    const clientMessage = /initData|signature|Telegram login|user ID|expired/i.test(error.message)
      ? "Telegram အတည်ပြုချက် မမှန်ကန်ပါ။ Telegram App မှ ပြန်ဖွင့်ပေးပါ။"
      : "Access စစ်ဆေးရာတွင် ပြဿနာရှိနေပါသည်။ ခဏအကြာ ပြန်ကြိုးစားပါ။";
    return {
      statusCode: 401,
      headers,
      body: JSON.stringify({ allowed: false, message: clientMessage }),
    };
  }
};
