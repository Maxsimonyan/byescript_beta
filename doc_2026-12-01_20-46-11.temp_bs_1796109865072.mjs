
import readline from 'node:readline/promises';
import { readFile as _rf, writeFile as _wf } from 'node:fs/promises';

const input = async (promptText = "") => {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  const ans = await rl.question(promptText);
  rl.close();
  return ans;
};

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const read = (filePath) => _rf(filePath, "utf-8");
const write = (filePath, data) => _wf(filePath, String(data), "utf-8");
const random = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
const len = (item) => item?.length ?? item?.size ?? 0;
const typeOf = (val) => Array.isArray(val) ? "list" : typeof val;

var name;

name = (await input("What is your name? "));

console.log("Hello, " + name + "! Welcome to the program.");
