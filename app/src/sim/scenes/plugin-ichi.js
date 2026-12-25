export default {
  kind: 'anatomy', title: 'Plugin: bitta papkada butun muhit', names: true,
  intro: 'Plugin — skill, subagent, hook va MCP sozlamalarini bitta paketga yig‘ish usuli. Papkadagi har narsaning o‘z joyi bor.',
  rows: [['taskflow-dev/'], ['├ ', ['.claude-plugin/plugin.json', 'man']], ['├ ', ['skills/', 'sk'], ' ', ['agents/', 'ag']], ['├ ', ['hooks/hooks.json', 'hk'], ' ', ['scripts/', 'sc']], ['├ ', ['.mcp.json', 'mcp'], ' ', ['bin/', 'bin']], ['└ ', ['evals/', 'ev']]],
  parts: {
    man: { t: 'Manifest', c: 'blue', d: 'Nomi, versiyasi, muallifi. **Faqat shu fayl** `.claude-plugin/` ichida turadi, qolgan hammasi — ildizda. Eng ko‘p uchraydigan xato: `skills/` ni ham ichkariga qo‘yish.' },
    sk: { t: 'Skill’lar', c: 'violet', d: 'Nomlar fazosi bilan chaqiriladi: `/taskflow-dev:prisma-migrate`. Boshqa plugin’dagi shu nomli skill bilan to‘qnashmaydi.' },
    ag: { t: 'Subagentlar', c: 'cyan', d: '`taskflow-dev:reviewer` — jamoaning umumiy tekshiruvchisi. Hammada bir xil mezon bilan ishlaydi.' },
    hk: { t: 'Hook’lar', c: 'coral', d: 'Foydalanuvchining o‘z hook’lari bilan **birlashadi**, almashtirmaydi. Plugin o‘rnatish — begona kodga ishonish demak: avval shu faylni o‘qing.' },
    sc: { t: 'Skriptlar', c: 'amber', d: 'Hook va skill’lar chaqiradigan fayllar. Yo‘l — `${CLAUDE_PLUGIN_ROOT}/scripts/…`: plugin har kompyuterda boshqa joyda turadi.' },
    mcp: { t: 'MCP serverlar', c: 'teal', d: 'O‘rnatilishi bilan ulanadi. Token faylga yozilmaydi: `userConfig` so‘raydi va operatsion tizimning himoyalangan omborida saqlaydi.' },
    bin: { t: 'Buyruqlar', c: 'gray', d: 'Agent `Bash` da chaqira oladigan dasturlar: plugin yoqilganda yo‘l ro‘yxatiga qo‘shiladi.' },
    ev: { t: 'Sinovlar', c: 'green', d: '`claude plugin eval` shu holatlarni plugin bilan va pluginsiz ishga tushiradi. CI’da — yangi versiya eskisidan yomon emasligiga darvoza.' },
  },
  end: { t: 'Yo‘q narsa ham muhim', d: 'Ildizdagi `CLAUDE.md` plugin’dan **yuklanmaydi**: ko‘rsatmalar skill ichida bo‘lsin. Holat va kesh uchun — `${CLAUDE_PLUGIN_DATA}`, u yangilanishda o‘chmaydi.' },
}
