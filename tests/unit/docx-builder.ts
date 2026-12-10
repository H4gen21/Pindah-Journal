// Builds small .docx files in memory for parser tests.
import JSZip from "jszip";

const W = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"';

export interface P { text: string; style?: string; size?: number; font?: string }

const run = (p: P) => {
  const rPr = [
    p.font ? `<w:rFonts w:ascii="${p.font}" w:hAnsi="${p.font}"/>` : "",
    p.size ? `<w:sz w:val="${p.size * 2}"/>` : "",
  ].join("");
  return `<w:r>${rPr ? `<w:rPr>${rPr}</w:rPr>` : ""}<w:t xml:space="preserve">${p.text}</w:t></w:r>`;
};

const para = (p: P) =>
  `<w:p>${p.style ? `<w:pPr><w:pStyle w:val="${p.style}"/></w:pPr>` : ""}${run(p)}</w:p>`;

export async function buildDocx(opts: {
  paras: P[];
  pgSz?: { w: number; h: number };
  pgMar?: { top: number; bottom: number; left: number; right: number };
  cols?: number;
  normalFont?: string;
  normalSize?: number;
  line?: number;
  creator?: string;
  lastModifiedBy?: string;
  appPages?: number;
  tables?: number;
  drawings?: number;
}): Promise<Uint8Array> {
  const {
    paras, pgSz = { w: 11906, h: 16838 }, pgMar = { top: 1418, bottom: 1644, left: 1418, right: 1134 },
    cols = 2, normalFont = "Times New Roman", normalSize = 10, line = 240,
  } = opts;
  const extra =
    Array.from({ length: opts.tables ?? 0 }, () => `<w:tbl><w:tr><w:tc><w:p><w:r><w:t>cell</w:t></w:r></w:p></w:tc></w:tr></w:tbl>`).join("") +
    Array.from({ length: opts.drawings ?? 0 }, () => `<w:p><w:r><w:drawing/></w:r></w:p>`).join("");
  const document = `<?xml version="1.0" encoding="UTF-8"?><w:document ${W}><w:body>${paras.map(para).join("")}${extra}
<w:sectPr><w:pgSz w:w="${pgSz.w}" w:h="${pgSz.h}"/><w:pgMar w:top="${pgMar.top}" w:bottom="${pgMar.bottom}" w:left="${pgMar.left}" w:right="${pgMar.right}"/><w:cols w:num="${cols}" w:space="720"/></w:sectPr></w:body></w:document>`;
  const styles = `<?xml version="1.0" encoding="UTF-8"?><w:styles ${W}>
<w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Calibri"/><w:sz w:val="22"/></w:rPr></w:rPrDefault></w:docDefaults>
<w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/><w:pPr><w:spacing w:line="${line}" w:lineRule="auto"/></w:pPr><w:rPr><w:rFonts w:ascii="${normalFont}" w:hAnsi="${normalFont}"/><w:sz w:val="${normalSize * 2}"/></w:rPr></w:style>
<w:style w:type="paragraph" w:styleId="Heading1"><w:name w:val="heading 1"/><w:basedOn w:val="Normal"/></w:style>
<w:style w:type="paragraph" w:styleId="Title"><w:name w:val="Title"/><w:basedOn w:val="Normal"/><w:rPr><w:sz w:val="48"/></w:rPr></w:style>
</w:styles>`;
  const core = `<?xml version="1.0" encoding="UTF-8"?><cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/"><dc:creator>${opts.creator ?? ""}</dc:creator><cp:lastModifiedBy>${opts.lastModifiedBy ?? ""}</cp:lastModifiedBy></cp:coreProperties>`;
  const app = `<?xml version="1.0" encoding="UTF-8"?><Properties xmlns="http://schemas.openxmlformats.org/officeDocument/2006/extended-properties">${opts.appPages ? `<Pages>${opts.appPages}</Pages>` : ""}</Properties>`;

  const zip = new JSZip();
  zip.file("[Content_Types].xml", `<?xml version="1.0"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"/>`);
  zip.file("word/document.xml", document);
  zip.file("word/styles.xml", styles);
  zip.file("docProps/core.xml", core);
  zip.file("docProps/app.xml", app);
  return zip.generateAsync({ type: "uint8array" });
}

export const lorem = (n: number) =>
  Array.from({ length: n }, (_, i) => ["sistem", "the", "data", "sensor", "flood", "warning", "model", "jaringan"][i % 8]).join(" ");

export const loremId = (n: number) =>
  Array.from({ length: n }, (_, i) => ["sistem", "yang", "data", "dengan", "sensor", "untuk", "banjir", "pada"][i % 8]).join(" ");
