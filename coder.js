#!/usr/bin/env node
import { readFile, writeFile, unlink } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import readline from 'node:readline/promises';
import path from 'node:path';
import CoffeeScript from 'coffeescript';

const VERSION = "1.0.0";

// 1. ByeScript Standard Library (Available automatically in every .bs file!)
const stdLib = `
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
`;

// 2. ByeScript Keyword Dictionary
const keywords = {
    "print": "console.log",
    "warn": "console.warn",
    "error": "console.error",
    "saveAsConst": "const",
    "saveAsGlobal": "var",
    "newAs": "new",
    "Str": "String",
    "Integer": "Number",
    "Bool": "Boolean",
    "wait": "await"
};

// 3. Core Compiler
export function compileByeScript(bsCode, includeStdLib = true) {
    // Support triple-quoted f"""...""" and single/double f"..." strings
    let code = bsCode.replace(/\bf("""|'''|"|')([\s\S]*?)\1/g, (_, quote, content) => {
        const interpolated = content.replace(/(?<!#)\{([^{}]+)\}/g, "#{$1}");
        return `${quote}${interpolated}${quote}`;
    });

    // Support `void name(args) { ... }` AND `void name(args)`
    code = code.replace(/\bvoid\s+([a-zA-Z_$][\w$]*)\s*\(([^)]*)\)\s*\{([\s\S]*?)\n\}/g, "$1 = ($2) ->$3");
    code = code.replace(/\bvoid\s+([a-zA-Z_$][\w$]*)\s*\(([^)]*)\)/g, "$1 = ($2) ->");

    // Strip `sync` (CoffeeScript auto-detects `await` and makes functions async)
    code = code.replace(/\bsync\s+(?=\(|->|=>)/g, "");

    // Replace ByeScript keywords (ignoring strings and # comments)
    const tokenRegex = /("""|'''|"|')(?:\\.|(?!\1)[\s\S])*\1|#.*$|\b\w+\b/gm;
    code = code.replace(tokenRegex, (match) => {
        if (match.startsWith('"') || match.startsWith("'") || match.startsWith("#")) {
            return match;
        }
        return keywords[match] || match;
    });

    // Support `.thenof`
    code = code.replaceAll(".thenof", ".then");

    // Compile via CoffeeScript
    const compiledJS = CoffeeScript.compile(code, { bare: true });
    return includeStdLib ? `${stdLib}\n${compiledJS}` : compiledJS;
}

// 4. Interactive REPL (Run `byescript` with no arguments)
async function startRepl() {
    console.log(`ByeScript v${VERSION} Interactive Shell (type 'exit' to quit)`);
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout });

    while (true) {
        const line = await rl.question("bs> ");
        if (line.trim() === "exit" || line.trim() === "quit") break;
        if (!line.trim()) continue;

        try {
            const js = compileByeScript(line, false);
            const res = await eval(`(async () => { ${js} })()`);
            if (res !== undefined) console.log(res);
        } catch (err) {
            console.error("ByeScript Error:", err.message);
        }
    }
    rl.close();
}

// 5. CLI Entry Point
const args = process.argv.slice(2);
const command = args.at(0);

if (!command) {
    await startRepl();
} else if (command === "--version" || command === "-v") {
    console.log(`ByeScript v${VERSION} (Created by Max Simonyan)`);
} else if (command === "--help" || command === "-h") {
    console.log(`
ByeScript v${VERSION} — Usage:
  byescript <file.bs>           Run a ByeScript program
  byescript --build <file.bs>   Compile a .bs file into a standalone .js file
  byescript                     Start the interactive ByeScript shell (REPL)
  byescript --version           Show version info
`);
} else if (command === "--build") {
    const srcFile = args.at(1);
    if (!srcFile) {
        console.error("Error: Provide a .bs file to build (e.g., byescript --build app.bs)");
        process.exit(1);
    }
    const bsCode = await readFile(srcFile, "utf-8");
    const outFile = srcFile.replace(/\.bs$/, ".js");
    await writeFile(outFile, compileByeScript(bsCode), "utf-8");
    console.log(`Compiled ${srcFile} -> ${outFile}`);
} else {
    // Run the .bs file
    const tempFile = path.resolve(path.dirname(command), `.temp_bs_${Date.now()}.mjs`);
    try {
        const bsCode = await readFile(command, "utf-8");
        const compiledJS = compileByeScript(bsCode);
        await writeFile(tempFile, compiledJS, "utf-8");
        await import(pathToFileURL(tempFile).href);
    } catch (err) {
        console.error(`ByeScript Error in ${path.basename(command)}:\n  ${err.message}`);
    } finally {
        await unlink(tempFile).catch(() => {});
    }
}