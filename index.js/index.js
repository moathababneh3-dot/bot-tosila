const { Client, LocalAuth } = require('whatsapp-web.js');
const qrcode = require('qrcode-terminal');
const express = require('express');
const app = express();

app.get('/', (req, res) => res.send('Bot Tosila شغال ✅'));
app.listen(process.env.PORT || 3000, () => console.log('Server شغال'));

const client = new Client({
    authStrategy: new LocalAuth(),
    puppeteer: {
        headless: true,
        args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage', '--disable-gpu']
    }
});

client.on('qr', async (qr) => {
    try {
        const code = await client.requestPairingCode('962775582329');
        console.log('PAIRING CODE: ' + code);
    } catch (e) {
        console.log('QR FALLBACK');
        qrcode.generate(qr, { small: true });
    }
});
    console.log('امسح الكود QR:');
    qrcode.generate(qr, { small: true });
});

client.on('ready', () => console.log('البوت جاهز ✅'));

const drivers = [];
const orders = {};

client.on('message', async msg => {
    const text = msg.body.trim();
    const from = msg.from;
    const lower = text.toLowerCase();

    if (lower === 'hi' || lower === 'مرحبا' || lower === 'هلا' || text === '1') {
        return msg.reply(
`أهلاً فيك في *توصيلة* 🚕
اختر:
*1* - اطلب توصيلة
*2* - تسجيل كسائق
*3* - الاسعار
اكتب رقم الاختيار`
        );
    }

    if (text === '2') {
        if (!drivers.includes(from)) drivers.push(from);
        return msg.reply('تم تسجيلك كسائق ✅\nلما يجي طلب رح نبعثلك. اكتب *متاح* عشان تستقبل طلبات.');
    }

    if (text === '3') {
        return msg.reply('💰 *الاسعار:*\nداخل عمان: من 2 لـ 5 دنانير حسب المسافة\nخارج عمان: حسب الاتفاق\nاكتب *1* لطلب توصيلة');
    }

    if (text === '1' || lower.includes('بدي توصيلة') || lower.includes('توصيلة')) {
        orders[from] = 'wait_from';
        return msg.reply('وين انت موجود هسا؟ ابعتلي موقعك او اسم المنطقة 📍');
    }

    if (orders[from] === 'wait_from') {
        orders[from] = 'wait_to';
        orders[from + '_from'] = text;
        return msg.reply('تمام، ولوين بدك تروح؟ 🚗');
    }

    if (orders[from] === 'wait_to') {
        const fromLoc = orders[from + '_from'];
        const toLoc = text;
        delete orders[from];
        const orderMsg = `🚨 *طلب توصيلة جديد* 🚨\nمن: ${fromLoc}\nإلى: ${toLoc}\nرقم الراكب: ${from.replace('@c.us','')}\n\nاذا بدك تاخذ الطلب اكتب *تم*`;
        for (const d of drivers) {
            try { await client.sendMessage(d, orderMsg); } catch(e) {}
        }
        return msg.reply(`تم استلام طلبك ✅\nمن: ${fromLoc}\nإلى: ${toLoc}\nعم ندورلك على اقرب سائق... رح نتواصل معك`);
    }

    if (lower === 'تم' && drivers.includes(from)) {
        return msg.reply('تم ✅ تواصل مع الراكب على آخر طلب وصل لك.');
    }
});

client.initialize();
