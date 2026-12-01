const fs = require('fs/promises');
const path = require('path');

const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));


async function codeHtml() {
  // Формируем точный путь к файлу server.json в той же папке, где лежит server.js
  const filePath = path.join(__dirname, 'server.json');
  
  // Читаем содержимое файла как строку
  const fileContent = await fs.readFile(filePath, 'utf-8');
  
  await delay(5000);
  
  // Преобразуем JSON-строку в объект JavaScript
  return JSON.parse(fileContent);
}

codeHtml()
  .then(data => console.log(data))
  .then(() => console.log('Server is running on http://127.0.0.1:5500/code.html'))
  .catch(error => console.error('Ошибка чтения файла:', error))
  .finally(() => console.log('You can access the code.html file in your browser.'));