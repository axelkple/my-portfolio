import './server/config/env.js';
import mongoose from 'mongoose';
import cors from 'cors';
import app from './server/express.js';
import assetsRouter from './server/assets-router.js';
import contactRouter from './server/routes/contact.js';
import userRouter from './server/routes/user.js';
import educationRouter from './server/routes/educations.js';
import projectRouter from './server/routes/project.js';

// --- CORS (must come BEFORE the routes) ---
const allowedOrigins = (
  process.env.CLIENT_URL ||
  'http://localhost:5173,https://my-portfolio-25jt.vercel.app'
)
  .split(',')
  .map((o) => o.trim().replace(/\/+$/, ''));

// Preview/branch URLs for your Vercel project only
const vercelUrls = /^https:\/\/my-portfolio-25jt(-[a-z0-9-]+)?-axelnoel\.vercel\.app$/;

console.log('CORS autorisé pour :', allowedOrigins);

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin) || vercelUrls.test(origin)) {
        return callback(null, true);
      }
      return callback(null, false);
    },
    credentials: true,
  })
);

// --- Routes ---
app.use('/src', assetsRouter);
app.use('/api/users', userRouter);
app.use('/api/contacts', contactRouter);
app.use('/api/educations', educationRouter);
app.use('/api/projects', projectRouter);
app.use('/', (req, res) => {
  res.send({ message: 'Welcome to my Portfolio application' });
});

// --- Database + start ---
const MONGO_URI = process.env.MONGO_URI;
if (!MONGO_URI) {
  console.error('MONGO_URI is missing in .env');
  process.exit(1);
}

const PORT = process.env.PORT || 3000;

mongoose
  .connect(MONGO_URI)
  .then(() => {
    console.log('MongoDB Portfolio Database Connected Successfully!');
    app.listen(PORT, () => console.log('Server running'));
  })
  .catch((error) => {
    console.error('MongoDB Connection Failed Error:', error.message);
  });

export default app;