const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');

dotenv.config();
const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Routes
const loginRoutes = require('./routes/loginRoutes');
const scanRoutes = require('./routes/scanRoutes');

app.use('/', loginRoutes);
app.use('/', scanRoutes);

// Test route
app.get('/', (req, res) => {
  res.send('OralVis Backend Running ✅');
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
