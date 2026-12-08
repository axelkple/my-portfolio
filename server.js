import './server/config/env.js';
import mongoose from 'mongoose';
import cors from 'cors';
import app from './server/express.js';
import assetsRouter from './server/assets-router.js';
import contactRouter from './server/routes/contact.js';
import userRouter from './server/routes/user.js';
import educationRouter from './server/routes/educations.js';
import projectRouter from './server/routes/project.js';

app.use(cors({ origin: 'http://localhost:5173' }));

app.use('/src', assetsRouter);
app.use('/api/users', userRouter);
app.use('/api/contacts', contactRouter);
app.use('/api/educations', educationRouter);
app.use('/api/projects', projectRouter);
app.use('/', (req, res) => {
  res.send({ message: 'Welcome to my Portfolio application' });
});

const MONGO_URI = process.env.MONGO_URI;
if (!MONGO_URI) {
  console.error('MONGO_URI is missing in .env');
  process.exit(1);
}

const allowedOrigin = (process.env.CLIENT_URL || 'http://localhost:5173').replace(/\/+$/, '');
console.log('CORS autorisé pour :', allowedOrigin);
app.use(cors({ origin: allowedOrigin }));

const PORT = process.env.PORT || 3000;

const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:5173')
  .split(',')
  .map((o) => o.trim().replace(/\/+$/, ''));

// URL de déploiement et de branche de VOTRE projet Vercel uniquement
const vercelUrls = /^https:\/\/my-portfolio-25jt(-[a-z0-9-]+)?-axelnoel\.vercel\.app$/;

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin) || vercelUrls.test(origin)) {
        return callback(null, true);
      }
      return callback(null, false);
    },
  })
);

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