const metadata = dataform.loadCsv("definitions/metadata/metadata.csv");

metadata.forEach(row => {
  const {
    source_entity,
    dv_entity,
    dv_type,
    business_keys,
    hash_key,
    parent_hash_keys,
    load_datetime,
    hash_diff
  } = row;

  let sql = "";
  let configBlock = `
config {
  type: "table",
  schema: "raw_vault",
  tags: ["${dv_type}"],
  description: "${dv_type} for ${dv_entity}"
}
`;

  if (dv_type === "hub") {
    sql = `
${configBlock}

SELECT
  ${business_keys},
  MD5(CONCAT(${business_keys})) AS ${hash_key},
  CURRENT_TIMESTAMP AS LoadDateTime
FROM
  ${ref(source_entity)}
`;
  }

  if (dv_type === "link") {
    const parentKeys = parent_hash_keys.split("|").join(", ");
    sql = `
${configBlock}

SELECT
  ${business_keys},
  ${parentKeys},
  MD5(CONCAT(${business_keys}, ${parentKeys})) AS ${hash_key},
  CURRENT_TIMESTAMP AS LoadDateTime
FROM
  ${ref(source_entity)}
`;
  }

  if (dv_type === "satellite") {
    const hashDiffExpr = hash_diff
      .split("|")
      .map(col => `IFNULL(CAST(${col} AS STRING), '')`)
      .join(" || ");
    sql = `
${configBlock}

SELECT
  ${parent_hash_keys},
  ${hash_diff.split("|").join(", ")},
  MD5(${hashDiffExpr}) AS HashDiff,
  ${load_datetime} AS LoadDateTime
FROM
  ${ref(source_entity)}
`;
  }

  // Emit the model
  dataform.publish(`${dv_entity}`).query(sql);
});
