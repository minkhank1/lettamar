/**
 * Telegram /start webhook for the LETTAMAR Telegram Mini App.
 * Required Netlify environment variables:
 *   TELEGRAM_BOT_TOKEN
 *   SITE_URL (e.g. https://your-site.netlify.app)
 * Optional:
 *   TELEGRAM_WEBHOOK_SECRET (must match the secret_token used in setWebhook)
 */

exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, headers: { Allow: 'POST' }, body: 'Method Not Allowed' };
  }

  const token = process.env.TELEGRAM_BOT_TOKEN;
  const siteUrl = (process.env.SITE_URL || '').replace(/\/$/, '');
  const expectedSecret = process.env.TELEGRAM_WEBHOOK_SECRET;
  const receivedSecret = event.headers?.['x-telegram-bot-api-secret-token']
    || event.headers?.['X-Telegram-Bot-Api-Secret-Token'];

  if (!token || !siteUrl) {
    console.error('Missing TELEGRAM_BOT_TOKEN or SITE_URL');
    return { statusCode: 500, body: 'Server configuration error' };
  }

  if (expectedSecret && receivedSecret !== expectedSecret) {
    console.warn('Rejected Telegram webhook: secret token mismatch');
    return { statusCode: 401, body: 'Unauthorized' };
  }

  let update;
  try {
    update = JSON.parse(event.body || '{}');
  } catch {
    return { statusCode: 400, body: 'Invalid JSON' };
  }

  const message = update.message;
  const text = message?.text || '';
  const chatId = message?.chat?.id;

  // Ignore updates that are not /start messages.
  if (!chatId || !/^\/start(?:@\w+)?(?:\s|$)/i.test(text)) {
    return { statusCode: 200, body: 'OK' };
  }

  const webAppUrl = `${siteUrl}/`;
  const welcomeText = [
    'မင်္ဂလာပါ 👋',
    '',
    'LETTAMAR မှ ကြိုဆိုပါတယ်။',
    'Web App ကိုဖွင့်ရန် အောက်ပါ Button ကိုနှိပ်ပါ။',
    'VPN အသုံးပြုပေးပါ'
  ].join('\n');

  try {
    const telegramResponse = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId,
        text: welcomeText,
        reply_markup: {
          inline_keyboard: [[
            { text: '▶ Open LETTAMAR', web_app: { url: webAppUrl } }
          ]]
        }
      })
    });

    const result = await telegramResponse.json();
    if (!telegramResponse.ok || !result.ok) {
      console.error('Telegram sendMessage failed:', result.description || telegramResponse.status);
      return { statusCode: 502, body: 'Telegram API request failed' };
    }

    return { statusCode: 200, body: 'OK' };
  } catch (error) {
    console.error('Telegram webhook error:', error.message);
    return { statusCode: 500, body: 'Webhook processing failed' };
  }
};
