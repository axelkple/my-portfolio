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



mongoose
  .connect(MONGO_URI)
  .then(() => {
    console.log('MongoDB Portfolio Database Connected Successfully!');
    app.listen(3000, () => console.log('Server running at http://localhost:3000/'));
  })
  .catch((error) => {
    console.error('MongoDB Connection Failed Error:', error.message);
  });

export default app;