const express = require('express');
const { MongoClient, ServerApiVersion } = require('mongodb');
const dotenv = require('dotenv');
const cors = require('cors');

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 8080;
const client = new MongoClient(process.env.MONGO_URI, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  },
});

let tutorCollection;

async function connectDB() {
  await client.connect();
  await client.db('admin').command({ ping: 1 });
  console.log('Connected to MongoDB');

  const db = client.db('mediqueue');
  tutorCollection = db.collection('tutors');
}

// Routes
app.get('/', (req, res) => {
  res.send('Server is running.');
});

app.get('/tutor', async (req, res) => {
  try {
    const tutors = await tutorCollection.find({}).toArray();
    res.json(tutors);
  } catch (error) {
    console.error('Error fetching tutors:', error);
    res.status(500).json({ error: 'Failed to fetch tutor data' });
  }
});

app.get('/featured', async (req, res) => {
  try {
    const featuredTutors = await tutorCollection.find({ }).limit(6).toArray();
    res.json(featuredTutors);
  } catch (error) {
    console.error('Error fetching featured tutors:', error);
    res.status(500).json({ error: 'Failed to fetch featured tutor data' });
  }
});

app.post('/tutor', async (req, res) => {
  try {
    const tutorData = req.body;
    console.log('Received tutor data:', tutorData);

    if (!tutorData || Object.keys(tutorData).length === 0) {
      return res.status(400).json({ error: 'Request body is empty' });
    }

    const result = await tutorCollection.insertOne(tutorData);
    res.status(201).json(result);
  } catch (error) {
    console.error('Error inserting tutor:', error);
    res.status(500).json({ error: 'Failed to insert tutor data' });
  }
});

// Start
connectDB()
  .then(() => {
    app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
  })
  .catch((err) => {
    console.error('Failed to connect to MongoDB:', err);
    process.exit(1);
  });