import mongoose from "mongoose";

const transactionSchema = new mongoose.Schema(
  {
    fromAccount: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Account"
    },

    toAccount: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Account"
    },

    amount: {
      type: Number,
      required: true,
      min: 1
    },

    type: {
      type: String,
      enum: ["CREDIT", "DEBIT"],
      required: true
    },

    status: {
      type: String,
      enum: ["SUCCESS", "FAILED"],
      default: "SUCCESS"
    }
  },
  { timestamps: true }
);

export default mongoose.model("Transaction", transactionSchema);
