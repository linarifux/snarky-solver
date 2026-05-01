import mongoose from 'mongoose';

const problemSchema = new mongoose.Schema(
  {
    description: {
      type: String,
      required: [true, "You can't submit an empty problem. What, is your life perfect?"],
      trim: true,
      minlength: [10, "Give us more detail. 'I am sad' is not a problem we can solve."],
      // Generous character limit to hold the original problem + all quiz answers
      maxlength: [3000, "Okay, Leo Tolstoy, keep it under 3000 characters. We have limits."] 
    },
    severity: {
      type: String,
      enum: ['Mild', 'Moderate', 'Existential', 'Total Meltdown'],
      default: 'Moderate',
    },
    solutionProvided: {
      type: String,
      default: null 
    },
    userRating: {
      type: Number,
      min: 1,
      max: 5,
      default: null
    }
  },
  {
    timestamps: true, 
  }
);

const Problem = mongoose.model('Problem', problemSchema);

export default Problem;