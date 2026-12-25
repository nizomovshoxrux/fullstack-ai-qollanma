export default {
  kind: 'anatomy', title: 'Plugin: bitta papkada butun muhit', names: true,
  intro: 'Plugin — skill, yordamchi agent, hook va MCP sozlamalarini bitta paketga yig‘ish usuli. Har narsaning o‘z joyi bor, qismlarni bosib ko‘ring.',
  rows: [['taskflow-dev/'], ['├ ', ['.claude-plugin/plugin.json', 'man']], ['├ ', ['skills/', 'sk'], ' ', ['agents/', 'ag']], ['├ ', ['hooks/hooks.json', 'hk'], ' ', ['scripts/', 'sc']], ['├ ', ['.mcp.json', 'mcp'], ' ', ['bin/', 'bin']], ['└ ', ['evals/', 'ev']]],
  parts: {
    man: { t: 'Manifest', c: 'blue', d: '**Nima bu:** plugin’ning pasporti: nomi, versiyasi, kim yozgan. **Diqqat:** `.claude-plugin/` ichida faqat shu fayl turadi, qolgan hammasi tashqarida. Eng ko‘p uchraydigan xato — `skills/` ni ham ichkariga qo‘yish.' },
    sk: { t: 'Skill’lar', c: 'violet', d: '**Nima bu:** skill’lar papkasi. Plugin nomi bilan chaqiriladi: `/taskflow-dev:prisma-migrate`, shuning uchun boshqalari bilan aralashmaydi.' },
    ag: { t: 'Subagentlar', c: 'cyan', d: '**Nima bu:** yordamchi agentlar. Masalan, `taskflow-dev:reviewer` — jamoaning umumiy tekshiruvchisi, hammada bir xil qoida bilan ishlaydi.' },
    hk: { t: 'Hook’lar', c: 'coral', d: '**Nima bu:** o‘zi ishga tushadigan buyruqlar. Sizning hook’laringizga **qo‘shiladi**. Begona plugin’da avval shu faylni o‘qing: u kompyuteringizda ishlaydigan kod.' },
    sc: { t: 'Skriptlar', c: 'amber', d: '**Nima bu:** hook va skill’lar ishlatadigan skriptlar. Yo‘li `${CLAUDE_PLUGIN_ROOT}/scripts/…` deb yoziladi, chunki plugin har kompyuterda boshqa joyda turadi.' },
    mcp: { t: 'MCP serverlar', c: 'teal', d: '**Nima bu:** boshqa tizimlarga ulanish. Kalit bu yerga yozilmaydi: `userConfig` uni o‘rnatishda so‘raydi va himoyalangan joyda saqlaydi.' },
    bin: { t: 'Buyruqlar', c: 'gray', d: '**Nima bu:** agent terminalda ishlata oladigan qo‘shimcha dasturlar.' },
    ev: { t: 'Sinovlar', c: 'green', d: '**Nima bu:** plugin foyda berayotganini tekshiradigan sinovlar. `claude plugin eval` bir xil vazifani plugin bilan va usiz bajarib, solishtiradi.' },
  },
  end: { t: 'Yo‘q narsa ham muhim', d: 'Plugin ichiga `CLAUDE.md` qo‘ysangiz, u **o‘qilmaydi** — ko‘rsatmani skill’ga yozing. Saqlanib qolishi kerak bo‘lgan narsa uchun — `${CLAUDE_PLUGIN_DATA}`.' },
}
