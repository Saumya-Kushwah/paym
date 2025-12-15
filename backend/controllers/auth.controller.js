import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import Account from "../models/Account.js";
import Transaction from "../models/Transaction.js";


export const register = async (req, res) => {
  try {
    const { name, phone, email, password, initialBalance } = req.body;

    if (initialBalance > 100000) {
      return res.status(400).json({ message: "Initial balance cannot exceed 1 lakh" });
    }

    const existingUser = await User.findOne({ phone });
    if (existingUser) {
      return res.status(400).json({ message: "User already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      name,
      phone,
      email,
      password: hashedPassword
    });

    await Account.create({
      userId: user._id,
      balance: initialBalance
    });

    res.status(201).json({ message: "Account created successfully" });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


export const login = async (req, res) => {
  try {
    const { phone, password } = req.body;

    const user = await User.findOne({ phone });
    if (!user) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    const token = jwt.sign(
      { userId: user._id },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    res.json({
      token,
      user: {
        id: user._id,
        name: user.name,
        phone: user.phone
      }
    });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


export const getBalance = async (req, res) => {
  try {
    const account = await Account.findOne({ userId: req.userId });

    if (!account) {
      return res.status(404).json({ message: "Account not found" });
    }

    res.json({
      balance: account.balance
    });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
}

export const searchUser = async (req, res) => {
  try {
    const { phone } = req.query;

    if (!phone) {
      return res.status(400).json({ message: "Phone query is required" });
    }

    const users = await User.find({
      phone: { $regex: phone, $options: "i" },
      _id: { $ne: req.userId }
    }).select("name phone");

    res.json(users);

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
}

import Transaction from "../models/Transaction.js";
import Account from "../models/Account.js";

export const getTransactions = async (req, res) => {
  try {
    const account = await Account.findOne({ userId: req.userId });

    if (!account) {
      return res.status(404).json({ message: "Account not found" });
    }

    const transactions = await Transaction.find({
      $or: [
        { fromAccount: account._id },
        { toAccount: account._id }
      ]
    })
      .sort({ createdAt: -1 })
      .limit(50);

    res.json(transactions);

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
