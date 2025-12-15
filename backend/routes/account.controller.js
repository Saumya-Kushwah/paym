import mongoose from "mongoose";
import Account from "../models/Account.js";
import Transaction from "../models/Transaction.js";
import User from "../models/User.js";

export const transferMoney = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const { phone, amount } = req.body;

    if (amount <= 0) {
      return res.status(400).json({ message: "Invalid amount" });
    }

    // Sender account
    const senderAccount = await Account.findOne({ userId: req.userId }).session(session);
    if (!senderAccount || senderAccount.balance < amount) {
      return res.status(400).json({ message: "Insufficient balance" });
    }

    // Receiver user
    const receiverUser = await User.findOne({ phone });
    if (!receiverUser) {
      return res.status(404).json({ message: "Receiver not found" });
    }

    // Receiver account
    const receiverAccount = await Account.findOne({ userId: receiverUser._id }).session(session);

    if (!receiverAccount) {
      return res.status(404).json({ message: "Receiver account not found" });
    }

    // Balance updates
    senderAccount.balance -= amount;
    receiverAccount.balance += amount;

    await senderAccount.save({ session });
    await receiverAccount.save({ session });

    // Transactions
    await Transaction.create(
      [
        {
          fromAccount: senderAccount._id,
          toAccount: receiverAccount._id,
          amount,
          type: "DEBIT"
        },
        {
          fromAccount: senderAccount._id,
          toAccount: receiverAccount._id,
          amount,
          type: "CREDIT"
        }
      ],
      { session }
    );

    await session.commitTransaction();
    session.endSession();

    res.json({ message: "Transfer successful" });

  } catch (error) {
    await session.abortTransaction();
    session.endSession();
    res.status(500).json({ message: "Transfer failed" });
  }
};

