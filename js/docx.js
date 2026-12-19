/* LES RECETTES DANS NOTRE FAMILLE — création de vrais fichiers Word (.docx), sans dépendance externe */
'use strict';

const Docx = (() => {
  /* ---------- ZIP (sans compression) ---------- */
  const CRC_TABLE = (() => {
    const t = new Uint32Array(256);
    for (let n = 0; n < 256; n++) {
      let c = n;
      for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1;
      t[n] = c >>> 0;
    }
    return t;
  })();
  function crc32(bytes) {
    let c = 0xFFFFFFFF;
    for (let i = 0; i < bytes.length; i++) c = CRC_TABLE[(c ^ bytes[i]) & 0xFF] ^ (c >>> 8);
    return (c ^ 0xFFFFFFFF) >>> 0;
  }
  function zip(files) {
    const enc = new TextEncoder();
    const now = new Date();
    const dosTime = (now.getHours() << 11) | (now.getMinutes() << 5) | (now.getSeconds() >> 1);
    const dosDate = ((now.getFullYear() - 1980) << 9) | ((now.getMonth() + 1) << 5) | now.getDate();
    const chunks = [], central = [];
    let offset = 0;
    for (const f of files) {
      const name = enc.encode(f.name);
      const data = typeof f.data === 'string' ? enc.encode(f.data) : f.data;
      const crc = crc32(data);
      const lh = new DataView(new ArrayBuffer(30));
      lh.setUint32(0, 0x04034b50, true); lh.setUint16(4, 20, true); lh.setUint16(6, 0x0800, true);
      lh.setUint16(8, 0, true); lh.setUint16(10, dosTime, true); lh.setUint16(12, dosDate, true);
      lh.setUint32(14, crc, true); lh.setUint32(18, data.length, true); lh.setUint32(22, data.length, true);
      lh.setUint16(26, name.length, true); lh.setUint16(28, 0, true);
      chunks.push(new Uint8Array(lh.buffer), name, data);
      const ch = new DataView(new ArrayBuffer(46));
      ch.setUint32(0, 0x02014b50, true); ch.setUint16(4, 20, true); ch.setUint16(6, 20, true); ch.setUint16(8, 0x0800, true);
      ch.setUint16(10, 0, true); ch.setUint16(12, dosTime, true); ch.setUint16(14, dosDate, true);
      ch.setUint32(16, crc, true); ch.setUint32(20, data.length, true); ch.setUint32(24, data.length, true);
      ch.setUint16(28, name.length, true); ch.setUint32(42, offset, true);
      central.push(new Uint8Array(ch.buffer), name);
      offset += 30 + name.length + data.length;
    }
    const cdSize = central.reduce((s, c) => s + c.length, 0);
    const end = new DataView(new ArrayBuffer(22));
    end.setUint32(0, 0x06054b50, true); end.setUint16(8, files.length, true); end.setUint16(10, files.length, true);
    end.setUint32(12, cdSize, true); end.setUint32(16, offset, true);
    return new Blob([...chunks, ...central, new Uint8Array(end.buffer)], { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' });
  }

  /* ---------- Contenu Word ---------- */
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  function run(text, o = {}) {
    let rp = '';
    if (o.bold) rp += '<w:b/>';
    if (o.italic) rp += '<w:i/>';
    if (o.color) rp += `<w:color w:val="${o.color}"/>`;
    if (o.size) rp += `<w:sz w:val="${Math.round(o.size * 2)}"/><w:szCs w:val="${Math.round(o.size * 2)}"/>`;
    return `<w:r>${rp ? '<w:rPr>' + rp + '</w:rPr>' : ''}<w:t xml:space="preserve">${esc(text)}</w:t></w:r>`;
  }
  // p('texte') ou p([['gras', {bold:true}], ' normal'], {style, align, spaceAfter, keepNext})
  function p(content, o = {}) {
    let pp = '';
    if (o.style) pp += `<w:pStyle w:val="${o.style}"/>`;
    if (o.keepNext) pp += '<w:keepNext/>';
    if (o.spaceAfter !== undefined) pp += `<w:spacing w:after="${o.spaceAfter}"${o.line ? ` w:line="${o.line}" w:lineRule="auto"` : ''}/>`;
    if (o.indent) pp += `<w:ind w:left="${o.indent}" w:hanging="300"/>`;
    if (o.align) pp += `<w:jc w:val="${o.align}"/>`;
    const runs = (Array.isArray(content) ? content : [content]).map(c => Array.isArray(c) ? run(c[0], c[1]) : run(c, o.run || {})).join('');
    return `<w:p>${pp ? '<w:pPr>' + pp + '</w:pPr>' : ''}${runs}</w:p>`;
  }
  const h1 = t => p(t, { style: 'Titre1', keepNext: true });
  const h2 = t => p(t, { style: 'Titre2', keepNext: true });
  const title = t => p(t, { style: 'TitreDoc' });
  const pageBreak = () => '<w:p><w:r><w:br w:type="page"/></w:r></w:p>';

  // rows : lignes ; cellule = texte, runs [[texte, opts], ...] ou {lines: [contenu, ...]} ; widths en twips
  function table(rows, widths, o = {}) {
    const grid = widths.map(w => `<w:gridCol w:w="${w}"/>`).join('');
    const tr = rows.map((cells, ri) => {
      const isHead = o.header && ri === 0;
      const tc = cells.map((c, ci) => {
        const shade = isHead ? '<w:shd w:val="clear" w:color="auto" w:fill="E8F0E3"/>' : (o.zebra && ri % 2 === 0 ? '<w:shd w:val="clear" w:color="auto" w:fill="FAF7F2"/>' : '');
        const lines = (c && c.lines) ? c.lines : [c];
        const paras = lines.map(l => p(l, { spaceAfter: 0, line: o.compact ? 228 : 0, run: isHead ? { bold: true } : {} })).join('');
        return `<w:tc><w:tcPr><w:tcW w:w="${widths[ci]}" w:type="dxa"/>${shade}</w:tcPr>${paras}</w:tc>`;
      }).join('');
      return `<w:tr>${isHead ? '<w:trPr><w:tblHeader/><w:cantSplit/></w:trPr>' : '<w:trPr><w:cantSplit/></w:trPr>'}${tc}</w:tr>`;
    }).join('');
    const b = '<w:top w:val="single" w:sz="4" w:color="C9C2B5"/><w:left w:val="single" w:sz="4" w:color="C9C2B5"/><w:bottom w:val="single" w:sz="4" w:color="C9C2B5"/><w:right w:val="single" w:sz="4" w:color="C9C2B5"/><w:insideH w:val="single" w:sz="4" w:color="C9C2B5"/><w:insideV w:val="single" w:sz="4" w:color="C9C2B5"/>';
    return `<w:tbl><w:tblPr><w:tblW w:w="${widths.reduce((a, b) => a + b, 0)}" w:type="dxa"/><w:tblBorders>${b}</w:tblBorders><w:tblLayout w:type="fixed"/><w:tblCellMar><w:top w:w="${o.compact ? 25 : 60}" w:type="dxa"/><w:left w:w="100" w:type="dxa"/><w:bottom w:w="${o.compact ? 25 : 60}" w:type="dxa"/><w:right w:w="100" w:type="dxa"/></w:tblCellMar></w:tblPr><w:tblGrid>${grid}</w:tblGrid>${tr}</w:tbl>` + p('', { spaceAfter: 80 });
  }

  const STYLES = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
<w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri" w:eastAsia="Calibri" w:cs="Calibri"/><w:sz w:val="22"/><w:szCs w:val="22"/><w:lang w:val="fr-FR"/></w:rPr></w:rPrDefault>
<w:pPrDefault><w:pPr><w:spacing w:after="100" w:line="264" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults>
<w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/><w:qFormat/></w:style>
<w:style w:type="paragraph" w:styleId="TitreDoc"><w:name w:val="Title"/><w:basedOn w:val="Normal"/><w:qFormat/><w:pPr><w:spacing w:after="120"/></w:pPr><w:rPr><w:b/><w:color w:val="B5502B"/><w:sz w:val="40"/></w:rPr></w:style>
<w:style w:type="paragraph" w:styleId="Titre1"><w:name w:val="heading 1"/><w:basedOn w:val="Normal"/><w:qFormat/><w:pPr><w:keepNext/><w:spacing w:before="280" w:after="120"/><w:outlineLvl w:val="0"/></w:pPr><w:rPr><w:b/><w:color w:val="3F6B3A"/><w:sz w:val="30"/></w:rPr></w:style>
<w:style w:type="paragraph" w:styleId="Titre2"><w:name w:val="heading 2"/><w:basedOn w:val="Normal"/><w:qFormat/><w:pPr><w:keepNext/><w:spacing w:before="200" w:after="80"/><w:outlineLvl w:val="1"/></w:pPr><w:rPr><w:b/><w:color w:val="B5502B"/><w:sz w:val="24"/></w:rPr></w:style>
</w:styles>`;

  function build(bodyXml, landscape) {
    const sect = landscape
      ? '<w:sectPr><w:pgSz w:w="16838" w:h="11906" w:orient="landscape"/><w:pgMar w:top="850" w:right="850" w:bottom="850" w:left="850" w:header="400" w:footer="400" w:gutter="0"/></w:sectPr>'
      : '<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1000" w:right="1000" w:bottom="1000" w:left="1000" w:header="400" w:footer="400" w:gutter="0"/></w:sectPr>';
    const doc = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><w:body>${bodyXml}${sect}</w:body></w:document>`;
    return zip([
      { name: '[Content_Types].xml', data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/><Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/></Types>' },
      { name: '_rels/.rels', data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/></Relationships>' },
      { name: 'docProps/core.xml', data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/"><dc:title>Les recettes dans notre famille</dc:title><dc:creator>Les recettes dans notre famille</dc:creator></cp:coreProperties>' },
      { name: 'word/_rels/document.xml.rels', data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>' },
      { name: 'word/styles.xml', data: STYLES },
      { name: 'word/document.xml', data: doc }
    ]);
  }

  return { p, h1, h2, title, table, pageBreak, build };
})();

if (typeof module !== 'undefined') module.exports = Docx;
