const fs = require("fs");
const path = require("path");

const assertionDir = "definitions/assertions";
const validConfigBlock = `config {
  type: "assertion",
  schema: "raw_vault",
  tags: ["quality"],
  description: "Auto-fixed assertion config"
}`;

fs.readdir(assertionDir, (err, files) => {
  if (err) {
    console.error("❌ Failed to read directory:", err);
    return;
  }

  const sqlxFiles = files.filter(f => f.endsWith(".sqlx"));
  let repaired = [];

  sqlxFiles.forEach(file => {
    const filePath = path.join(assertionDir, file);
    let content = fs.readFileSync(filePath, "utf8");

    // Remove any broken config lines
    content = content.replace(/^type:.*$/gm, "");
    content = content.replace(/^schema:.*$/gm, "");

    // Remove any broken config block
    content = content.replace(/config\s*{[^}]*}/gm, "");

    // Prepend valid config block
    const newContent = `${validConfigBlock}\n\n${content.trim()}`;
    fs.writeFileSync(filePath, newContent);
    repaired.push(file);
  });

  console.log("✅ Repaired config blocks in:");
  repaired.forEach(f => console.log(`  - ${f}`));
});
