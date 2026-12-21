/**
 * Writes a blank guest spreadsheet for someone to fill in.
 *
 *   node scripts/make-guests-template.mjs [out.xlsx]
 *
 * Defaults to assets-src/guests.xlsx, which is where build-guests.mjs looks.
 * Run it again any time to start from a clean sheet — it overwrites.
 *
 * The notes above the table are deliberate: build-guests.mjs finds the
 * header row by scanning for a name column, so anything above it is
 * ignored and can be used for instructions.
 */
import ExcelJS from 'exceljs'
import path from 'node:path'

const ROOT = path.resolve(import.meta.dirname, '..')
const OUT = process.argv[2] ?? path.join(ROOT, 'assets-src/guests.xlsx')

const OLIVE = 'FF5F720C'
const CREAM = 'FFFDFFCA'
const GOLD = 'FFF6C400'

async function main() {
  const wb = new ExcelJS.Workbook()
  wb.creator = 'rith-den-invitation'
  const ws = wb.addWorksheet('Guests', {
    views: [{ state: 'frozen', ySplit: 5 }],
    properties: { defaultRowHeight: 22 },
  })

  ws.columns = [
    { key: 'name', width: 34 },
    { key: 'title', width: 16 },
    { key: 'id', width: 12 },
    { key: 'link', width: 46 },
    { key: 'note', width: 28 },
  ]

  // ---- the notes above the table ------------------------------------
  ws.mergeCells('A1:E1')
  const heading = ws.getCell('A1')
  heading.value = 'បញ្ជីភ្ញៀវ · Guest list'
  heading.font = { bold: true, size: 15, color: { argb: CREAM } }
  heading.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: OLIVE } }
  heading.alignment = { vertical: 'middle', horizontal: 'center' }
  ws.getRow(1).height = 30

  ws.mergeCells('A2:E2')
  ws.getCell('A2').value =
    'បំពេញឈ្មោះភ្ញៀវក្នុងជួរឈរ name · Fill one guest per row under "name". ' +
    'title and id are optional. Leave id blank and each guest is given g1, g2, … automatically.'
  ws.getCell('A2').alignment = { wrapText: true, vertical: 'middle' }
  ws.getRow(2).height = 34

  ws.mergeCells('A3:E3')
  ws.getCell('A3').value =
    'រួចរាល់ហើយ រត់ · When finished run:  npm run guests  ' +
    '— the link column fills itself in, ready to copy and send.'
  ws.getCell('A3').font = { italic: true, color: { argb: 'FF666666' } }

  // ---- the header row the script looks for --------------------------
  const header = ws.getRow(5)
  header.values = ['name', 'title', 'id', 'link', 'note']
  header.eachCell((cell) => {
    cell.font = { bold: true, size: 12, color: { argb: OLIVE } }
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: GOLD } }
    cell.alignment = { vertical: 'middle', horizontal: 'left' }
    cell.border = { bottom: { style: 'thin', color: { argb: OLIVE } } }
  })
  header.height = 26

  // a Khmer gloss under each heading, as a cell comment rather than a row,
  // so it cannot be mistaken for data
  const notes = {
    A5: 'ឈ្មោះភ្ញៀវ — required',
    B5: 'បុព្វបទ: លោក / លោកស្រី / អ្នកនាង / កញ្ញា — optional',
    C5: 'លេខសម្គាល់សម្រាប់តំណ — optional, leave blank for g1, g2, …',
    D5: 'តំណសម្រាប់ភ្ញៀវ — written by npm run guests, do not type here',
    E5: 'កំណត់ចំណាំផ្ទាល់ខ្លួន — ignored by the site',
  }
  for (const [ref, text] of Object.entries(notes)) {
    ws.getCell(ref).note = text
  }

  // ---- example rows, to be replaced ---------------------------------
  const samples = [
    ['សុខ ដារ៉ា', 'លោក', '', '', 'ឧទាហរណ៍ — លុបចោល · example, delete me'],
    ['ចាន់ សុភា', 'លោកស្រី', '', '', 'ឧទាហរណ៍ — លុបចោល · example, delete me'],
    ['Alex Hun', 'Mr.', '', '', 'English names work too'],
  ]
  for (const row of samples) {
    const r = ws.addRow(row)
    r.getCell(5).font = { italic: true, color: { argb: 'FF999999' } }
  }

  await wb.xlsx.writeFile(OUT)
  console.log(`  template -> ${OUT}`)
  console.log('  fill in the "name" column, then: npm run guests')
}

await main()
