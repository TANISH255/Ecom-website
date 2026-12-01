require('dns').setServers(['8.8.8.8', '8.8.4.4'])
require('dotenv').config({ path: ['.env.development.local', '.env'], quiet: true })
const express = require('express')
const mongoose = require('mongoose')
const path = require('path')

const app = express()
const userModel = require('./userSchema')
app.use(express.json())
app.use(express.urlencoded({ extended: true }))
app.use(express.static('public'))

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'))
})

mongoose.set('bufferCommands', false)

// The value was saved with the key pasted in front of it ("MONGO_URI=mongodb+srv://...").
const mongoUri = (process.env.MONGO_URI || '').trim().replace(/^MONGO_URI=/, '')

// Serverless instances can receive a request before the connection is open, so every
// request awaits one shared connection attempt; a failed attempt is retried next time.
let connectionPromise = null
function connectToDatabase() {
  if (mongoose.connection.readyState === 1) return Promise.resolve()
  if (!mongoUri) return Promise.reject(new Error('MONGO_URI is not set'))
  if (!connectionPromise) {
    connectionPromise = mongoose
      .connect(mongoUri, { serverSelectionTimeoutMS: 8000 })
      .then(() => console.log('MongoDB connected'))
      .catch(err => {
        connectionPromise = null
        throw err
      })
  }
  return connectionPromise
}

const catalog = {
  'Air Force': { price: 500, colors: ['black', 'darkblue'] },
  'Air Jordan': { price: 600, colors: ['lightgray', 'green'] },
  'Blazer': { price: 109, colors: ['lightgray', 'green'] },
  'Crater': { price: 129, colors: ['black', 'lightgray'] },
  'Hippie': { price: 99, colors: ['gray', 'black'] },
}
const sizes = ['42', '43', '44']

function expiryHasPassed(month, year) {
  const now = new Date()
  const y = Number(year)
  const m = Number(month)
  return y < now.getFullYear() || (y === now.getFullYear() && m < now.getMonth() + 1)
}

app.post('/post', async (req, res) => {
  const { name, phone, address, product, color, size, card, card_month, card_year, card_cvv } = req.body
  const item = catalog[product]
  if (!item) return res.status(400).send({ error: 'Please choose a shoe.' })
  if (!item.colors.includes(color)) return res.status(400).send({ error: 'Please choose a color.' })
  if (!sizes.includes(`${size}`)) return res.status(400).send({ error: 'Please choose a size.' })

  const order = new userModel({
    name, phone, address, product, color, size,
    price: item.price,
    card, card_month, card_year, card_cvv,
  })

  const validationError = order.validateSync()
  if (validationError) {
    const message = Object.values(validationError.errors).map(e => e.message).join(' ')
    return res.status(400).send({ error: message })
  }
  if (expiryHasPassed(order.card_month, order.card_year)) {
    return res.status(400).send({ error: 'This card has expired.' })
  }

  try {
    await connectToDatabase()
    await order.save()
    res.send({ status: 'success', product, color, size, price: item.price })
  } catch (err) {
    console.error('Order submission failed:', err.message)
    res.status(500).send({ error: 'We could not place your order right now. Please try again.' })
  }
})

connectToDatabase().catch(err => console.error('MongoDB connection error:', err.message))

if (require.main === module) {
  const PORT = process.env.PORT || 3000
  app.listen(PORT, () => console.log(`server started on ${PORT}`))
}

module.exports = app
