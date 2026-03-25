const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');

dotenv.config();

const gatewayRoutes = require('./routes/gatewayRoutes');

const app = express();

app.use(cors());
app.use('/api', gatewayRoutes);

const port = process.env.PORT || 4000;
app.listen(port, () => {
  console.log(`API Gateway running on port ${port}`);
});
