const fs = require("fs");
const path = require("path");

const assertionDir = "definitions/assertions";

fs.readdirSync(assertionDir)
  .filter(f => f.endsWith(".sqlx"))
  .forEach(file => {
    const filePath = path.join(assertionDir, file);
    let content = fs.readFileSync(filePath, "utf8");

    // Remove trailing semicolons from SQL statements
    content = content.replace(/;\s*$/gm, "");

    fs.writeFileSync(filePath, content);
    console.log(`✅ Cleaned: ${file}`);
  });
