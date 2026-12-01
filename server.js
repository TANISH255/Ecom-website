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

app.post('/post', async (req, res) => {
  try {
    await userModel.create(req.body)
    res.send({ status: 'success' })
  } catch (err) {
    res.send({ error: err.message })
  }
})

mongoose.set('bufferCommands', false)

// The value was saved with the key pasted in front of it ("MONGO_URI=mongodb+srv://...").
const mongoUri = (process.env.MONGO_URI || '').trim().replace(/^MONGO_URI=/, '')

if (mongoUri) {
  mongoose.connect(mongoUri)
    .then(() => console.log('MongoDB connected'))
    .catch(err => console.error('MongoDB connection error:', err.message))
} else {
  console.warn('MONGO_URI is not set; order submissions will fail until it is configured.')
}

const PORT = process.env.PORT || 3000
app.listen(PORT, () => console.log(`server started on ${PORT}`))
