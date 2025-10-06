const fs = require("fs");
const path = require("path");

const assertionDir = "definitions/assertions";
const expectedSchema = 'schema: "raw_vault"';
const expectedType = 'type: "assertion"';

fs.readdir(assertionDir, (err, files) => {
  if (err) {
    console.error("❌ Failed to read directory:", err);
    return;
  }

  const sqlxFiles = files.filter(f => f.endsWith(".sqlx"));
  let fixedFiles = [];
  let flaggedFiles = [];

  sqlxFiles.forEach(file => {
    const filePath = path.join(assertionDir, file);
    const content = fs.readFileSync(filePath, "utf8");

    const hasSchema = content.includes(expectedSchema);
    const hasType = content.includes(expectedType);
    const hasConfig = content.includes("config {");

    if (hasSchema && hasType) return;

    if (!hasConfig) {
      flaggedFiles.push(file);
      return;
    }

    // Auto-fix: inject missing schema or type
    const updatedContent = content.replace(
      /config\s*{([^}]*)}/,
      (match, inner) => {
        let lines = inner.trim().split("\n").map(l => l.trim());
        if (!hasType) lines.unshift(expectedType);
        if (!hasSchema) lines.unshift(expectedSchema);
        return `config {\n  ${lines.join("\n  ")}\n}`;
      }
    );

    fs.writeFileSync(filePath, updatedContent);
    fixedFiles.push(file);
  });

  console.log("✅ Auto-fix complete.");
  if (fixedFiles.length > 0) {
    console.log("🔧 Fixed files:");
    fixedFiles.forEach(f => console.log(`  - ${f}`));
  }

  if (flaggedFiles.length > 0) {
    console.log("⚠️ Files missing config block (manual fix needed):");
    flaggedFiles.forEach(f => console.log(`  - ${f}`));
  }
})
