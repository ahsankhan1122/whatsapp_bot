const { default: makeWASocket, useMultiFileAuthState } = require('@whiskeysockets/baileys')
const qrcode = require('qrcode-terminal')

async function connectBot() {
    const { state, saveCreds } = await useMultiFileAuthState('session')
    const sock = makeWASocket({ auth: state })

    sock.ev.on('creds.update', saveCreds)

    sock.ev.on('connection.update', (update) => {
        const { connection, qr } = update
        if (qr) {
            console.log("Scan this QR to connect:")
            qrcode.generate(qr, { small: true })
        }
        if (connection === 'open') {
            console.log('✅ WhatsApp bot connected!')
        }
    })

    sock.ev.on('messages.upsert', (m) => {
        const msg = m.messages[0]
        if (!msg.key.fromMe && msg.message?.conversation) {
            const text = msg.message.conversation
            console.log("📩 New message:", text)

            // Simple auto reply
            sock.sendMessage(msg.key.remoteJid, { text: "Hello! I got your message ✅" })
        }
    })
}

connectBot()

