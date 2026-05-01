import mongoose from 'mongoose';
import { DB_NAME } from './constants.js';

const connectDB = async () => {
  try {
    // Attempting to connect to the cluster of judgment
    const conn = await mongoose.connect(`${process.env.MONGO_URI}/${DB_NAME}`);
    
    console.log(`🗄️ MongoDB Connected: ${conn.connection.host}`);
    console.log("Good news: The database is awake. Bad news: It's ready to store your problems.");
  } catch (error) {
    console.error(`❌ Connection Error: ${error.message}`);
    console.error("The database refused to connect. It probably saw your code and panicked.");
    
    // Exit the process with failure. No database, no app.
    process.exit(1); 
  }
};

export default connectDB;