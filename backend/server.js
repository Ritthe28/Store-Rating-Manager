import express from 'express';
import cors from 'cors';
import sequelize from './config/db.js';
import authRoute from './routes/authRoute.js';
import adminRoute from './routes/adminRoute.js';
import userRoute from './routes/userRoute.js';
import ownerRoute from './routes/ownerRoute.js';

const app = express();
const port = Number(process.env.PORT || 4000);

app.disable('x-powered-by');
app.set('etag', false);
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  optionsSuccessStatus: 200,
}));
app.use(express.json({ limit: '16kb' }));
app.use('/api/auth', authRoute);
app.use('/api/admin', adminRoute);
app.use('/api/user', userRoute);
app.use('/api/owner', ownerRoute);

// Return JSON for unknown routes.
app.use((req, res) => {
  res.json({ success: false, message: 'Endpoint not found.' });
});

// Return the same response format for invalid request bodies.
app.use((error, req, res, next) => {
  if (error.type === 'entity.parse.failed') {
    return res.json({ success: false, message: 'Enter a valid JSON request.' });
  }
  res.json({ success: false, message: 'Something went wrong. Please try again.' });
});

try {
  if (!process.env.JWT_SECRET) throw new Error('Set JWT_SECRET in backend/.env.');
  await sequelize.sync();
  app.listen(port, '127.0.0.1',()=>{
    console.log("Server Started");
    
  });

} catch (error) {
  console.error('Could not start the API:', error.message);
  await sequelize.close();
  process.exitCode = 1;
}
