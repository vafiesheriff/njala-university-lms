import "../config/loadEnv.js";
import { createInterface } from "node:readline";
import bcrypt from "bcryptjs";
import connectDB from "../config/database.js";
import User from "../models/user.js";
import normalizeRole from "../utils/normalizeRole.js";

const prompt = (question) =>
  new Promise((resolve) => {
    const terminal = createInterface({
      input: process.stdin,
      output: process.stdout,
    });
    terminal.question(question, (answer) => {
      terminal.close();
      resolve(answer.trim());
    });
  });

const promptPassword = () =>
  new Promise((resolve, reject) => {
    if (!process.stdin.isTTY || !process.stdout.isTTY) {
      reject(new Error("Run this command directly in a terminal to enter the password securely."));
      return;
    }

    process.stdout.write("New administrator password (minimum 8 characters): ");
    const characters = [];
    const onData = (buffer) => {
      for (const character of buffer.toString("utf8")) {
        if (character === "\u0003") {
          process.stdin.removeListener("data", onData);
          process.stdin.setRawMode(false);
          process.stdin.pause();
          process.stdout.write("\r\n");
          reject(new Error("Password reset was cancelled."));
          return;
        }
        if (character === "\r" || character === "\n") {
          process.stdin.removeListener("data", onData);
          process.stdin.setRawMode(false);
          process.stdin.pause();
          process.stdout.write("\r\n");
          resolve(characters.join(""));
          return;
        }
        if (character === "\u0008" || character === "\u007f") {
          if (characters.length > 0) {
            characters.pop();
            process.stdout.write("\b \b");
          }
          continue;
        }
        if (character >= " " && character !== "\u007f") {
          characters.push(character);
          process.stdout.write("*");
        }
      }
    };

    process.stdin.setRawMode(true);
    process.stdin.resume();
    process.stdin.on("data", onData);
  });

const resetAdminPassword = async () => {
  if (!process.stdin.isTTY || !process.stdout.isTTY) {
    throw new Error("Run `npm run reset-admin-password` directly in a terminal.");
  }

  await connectDB();
  const email = (await prompt("Administrator email: ")).toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error("Enter a valid email address.");
  }

  const account = await User.findOne({ email }).select("email role");
  if (!account || normalizeRole(account.role) !== "admin") {
    throw new Error(
      "No administrator account was found for that email in this database. Run `npm run bootstrap-admin` if no administrator exists."
    );
  }

  const password = await promptPassword();
  if (password.length < 8 || password.length > 128) {
    throw new Error("Password must be between 8 and 128 characters.");
  }

  await User.updateOne(
    { _id: account._id },
    {
      $set: {
        password: await bcrypt.hash(password, 12),
        role: "admin",
      },
    }
  );
  console.log(`Administrator password updated for ${account.email}.`);
};

try {
  await resetAdminPassword();
} catch (error) {
  console.error(error.message || "Could not reset the administrator password.");
  process.exitCode = 1;
} finally {
  if (User.db?.readyState) {
    await User.db.close();
  }
}
