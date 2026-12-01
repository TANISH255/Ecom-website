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

app.post('/post', async (req, res) => {
  try {
    await connectToDatabase()
    await userModel.create(req.body)
    res.send({ status: 'success' })
  } catch (err) {
    console.error('Order submission failed:', err.message)
    res.status(500).send({ error: err.message })
  }
})

connectToDatabase().catch(err => console.error('MongoDB connection error:', err.message))

if (require.main === module) {
  const PORT = process.env.PORT || 3000
  app.listen(PORT, () => console.log(`server started on ${PORT}`))
}

module.exports = app
