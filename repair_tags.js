const fs = require("fs");
const path = require("path");

const modelDir = "definitions/raw_vault";
const tagLine = 'tags: ["raw_vault"],';

fs.readdirSync(modelDir)
  .filter(f => f.endsWith(".sqlx"))
  .forEach(file => {
    const filePath = path.join(modelDir, file);
    let content = fs.readFileSync(filePath, "utf8");

    // Remove any tags line outside config block
content = content.replace(/^\s*tags:\s*\["raw_vault"\],?\s*$/gm, "");// Find config block
    const configMatch = content.match(/config\s*{[\s\S]*?}/);
    if (!configMatch) {
      console.log(`⚠️ No config block in ${file}`);
      return;
    }

    const configBlock = configMatch[0];
    if (configBlock.includes(tagLine)) {
      console.log(`✅ Already tagged: ${file}`);
      return;
    }

    // Inject tag inside config block before closing }
    const updatedConfig = configBlock.replace(/}$/, `  ${tagLine}\n}`);
    const updatedContent = content.replace(configBlock, updatedConfig);

    fs.writeFileSync(filePath, updatedContent);
    console.log(`🔧 Repaired: ${file}`);
  });
