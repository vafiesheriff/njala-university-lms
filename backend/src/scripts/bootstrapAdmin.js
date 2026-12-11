import "../config/loadEnv.js";
import { createInterface } from "node:readline";
import bcrypt from "bcryptjs";
import connectDB from "../config/database.js";
import User from "../models/user.js";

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

    process.stdout.write("Administrator password (minimum 8 characters): ");
    const passwordCharacters = [];
    const onData = (buffer) => {
      for (const character of buffer.toString("utf8")) {
        if (character === "\u0003") {
          process.stdin.removeListener("data", onData);
          process.stdin.setRawMode(false);
          process.stdin.pause();
          process.stdout.write("\r\n");
          reject(new Error("Admin setup was cancelled."));
          return;
        }
        if (character === "\r" || character === "\n") {
          process.stdin.removeListener("data", onData);
          process.stdin.setRawMode(false);
          process.stdin.pause();
          process.stdout.write("\r\n");
          resolve(passwordCharacters.join(""));
          return;
        }
        if (character === "\u0008" || character === "\u007f") {
          if (passwordCharacters.length > 0) {
            passwordCharacters.pop();
            process.stdout.write("\b \b");
          }
          continue;
        }
        if (character >= " " && character !== "\u007f") {
          passwordCharacters.push(character);
          process.stdout.write("*");
        }
      }
    };

    process.stdin.setRawMode(true);
    process.stdin.resume();
    process.stdin.on("data", onData);
  });

const createStaffAccount = async () => {
  if (!process.stdin.isTTY || !process.stdout.isTTY) {
    throw new Error("Run this command directly in a terminal.");
  }

  const role = process.argv[2] || "admin";
  if (!["admin", "lecturer"].includes(role)) {
    throw new Error("Account type must be admin or lecturer.");
  }

  await connectDB();
  const hasAdministrator = await User.exists({
    role: { $in: ["admin", "administrator"] },
  });
  if (role === "admin" && hasAdministrator) {
    throw new Error(
      "An administrator account already exists. Sign in as an administrator to create another one."
    );
  }
  if (role === "lecturer" && !hasAdministrator) {
    throw new Error(
      "Create the first administrator with `npm run bootstrap-admin` before creating lecturer accounts."
    );
  }

  const roleLabel = role === "admin" ? "Administrator" : "Lecturer";
  const fullName = await prompt(`${roleLabel} full name: `);
  const email = (await prompt(`${roleLabel} email: `)).toLowerCase();
  const phone = await prompt(`${roleLabel} phone: `);
  const password = await promptPassword();

  if (!fullName || !email || !phone) {
    throw new Error("Name, email, and phone are required.");
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error("Enter a valid email address.");
  }
  if (password.length < 8 || password.length > 128) {
    throw new Error("Password must be between 8 and 128 characters.");
  }

  const existingAccount = await User.exists({ email });
  if (existingAccount) {
    throw new Error("An account with this email address already exists.");
  }

  const user = await User.create({
    fullName,
    email,
    phone,
    password: await bcrypt.hash(password, 12),
    role,
  });
  console.log(`${roleLabel} account created for ${user.email}.`);
};

try {
  await createStaffAccount();
} catch (error) {
  console.error(error.message || "Could not create the administrator account.");
  process.exitCode = 1;
} finally {
  await User.db?.close();
}
