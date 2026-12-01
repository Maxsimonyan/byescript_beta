# ByeScript v1.0.0

A clean, expressive programming language created by **Max Simonyan** that compiles to JavaScript.

## Installation

```bash
npm install -g byescript-lang
```

## Usage

```bash
# Run a ByeScript file
byescript example.bs

# Compile .bs to standalone .js
byescript --build example.bs

# Launch interactive shell
byescript
```

## Example Code

```coffeescript
name = wait input("Enter your name: ")
print f"Welcome to ByeScript, {name}!"

void greet(user)
  print f"Hello, {user}!"

greet(name)
```