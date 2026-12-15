import 'reflect-metadata';
import mongoose from 'mongoose';
import app from './app';
import { MONGO_URI } from './config';

mongoose.set('debug', true);
mongoose.connect(MONGO_URI)
  .then(() => {
    console.log('Connected to db');
    const port = Number(process.env.PORT) || 3000;
    app.listen(port, () => console.log(`Server listening on port ${port}`));
  })
  .catch(err => console.error(err));
