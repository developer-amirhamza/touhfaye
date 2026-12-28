#!/usr/bin/env node
/*
 * Fill in the Bangla name, descriptions, key features and swatch label of
 * the shop's products from scripts/data/bangla-products.json.
 *
 *   node scripts/apply-bangla-products.cjs              dry run: shows what would change, writes nothing
 *   node scripts/apply-bangla-products.cjs --apply      writes the changes
 *
 * Options:
 *   --overwrite            also replace Bangla text that is already filled in
 *                          (by default only empty fields are filled)
 *   --map <key>=<id>       use this product for an entry, when its English name
 *                          does not match or matches more than one product
 *                          (repeatable; keys are in the JSON file / the dry run)
 *
 * Reads DATABASE_URL from the environment or from server/.env, like the server.
 */
const path = require('path');
const fs = require('fs');
require('dotenv').config({ path: path.join(__dirname, '..', '.env'), quiet: true });
const { PrismaClient } = require('@prisma/client');

const FIELDS = ['titleBn', 'descriptionBn', 'longDescriptionBn', 'keyFeaturesBn', 'swatchLabelBn'];

function parseArgs(argv) {
    const opts = { apply: false, overwrite: false, map: {} };
    for (let i = 0; i < argv.length; i++) {
        const a = argv[i];
        if (a === '--apply') opts.apply = true;
        else if (a === '--overwrite') opts.overwrite = true;
        else if (a === '--map' || a.startsWith('--map=')) {
            const v = a === '--map' ? argv[++i] : a.slice(6);
            const m = /^([\w-]+)=(\S+)$/.exec(v || '');
            if (!m) throw new Error(`--map লিখতে হবে <key>=<productId> আকারে, পাওয়া গেছে "${v}"`);
            opts.map[m[1]] = m[2];
        } else if (a === '--help' || a === '-h') opts.help = true;
        else throw new Error(`অচেনা অপশন: ${a}`);
    }
    return opts;
}

// "Touhfaye Mandala 4-Piece (Premium) 🍅" -> ["touhfaye","mandala","4","piece","premium"]
const words = (s) => (s || '').toLowerCase().split(/[^\p{L}\p{N}]+/u).filter(Boolean);
const isEmpty = (v) => v == null || (Array.isArray(v) ? v.length === 0 : String(v).trim() === '');

function plan(entries, products, opts) {
    const byId = new Map(products.map((p) => [p.id, p]));
    const rows = [];
    const used = new Map(); // productId -> entry key
    for (const e of entries) {
        let candidates;
        if (opts.map[e.key]) {
            const p = byId.get(opts.map[e.key]);
            candidates = p ? [p] : [];
            if (!p) { rows.push({ e, status: 'bad-map' }); continue; }
        } else {
            candidates = products.filter((p) => {
                const w = new Set(words(p.title));
                return e.match.every((t) => w.has(t)) && !(e.exclude || []).some((t) => w.has(t));
            });
        }
        if (candidates.length === 0) { rows.push({ e, status: 'none' }); continue; }
        if (candidates.length > 1) { rows.push({ e, status: 'many', candidates }); continue; }
        const p = candidates[0];
        if (used.has(p.id)) { rows.push({ e, status: 'dup', p, other: used.get(p.id) }); continue; }
        used.set(p.id, e.key);
        const data = {}, kept = [];
        for (const f of FIELDS) {
            if (!(f in e.fields)) continue;
            if (opts.overwrite || isEmpty(p[f])) data[f] = e.fields[f];
            else kept.push(f);
        }
        rows.push({ e, status: 'ok', p, data, kept });
    }
    const unmatched = products.filter((p) => !used.has(p.id));
    return { rows, unmatched };
}

function report({ rows, unmatched }, opts) {
    const ok = rows.filter((r) => r.status === 'ok');
    for (const r of rows) {
        const head = `• ${r.e.key}  (${r.e.englishName})`;
        if (r.status === 'ok') {
            const fill = Object.keys(r.data);
            console.log(`${head}\n    → "${r.p.title}"  [${r.p.id}]${r.p.isActive ? '' : '  (বন্ধ প্রোডাক্ট)'}`);
            console.log(fill.length ? `    লিখবে: ${fill.join(', ')}` : '    কিছু লিখবে না, সব ঘর আগে থেকেই পূরণ করা');
            if (r.kept.length) console.log(`    আগের লেখা রাখবে: ${r.kept.join(', ')}  (বদলাতে --overwrite)`);
        } else if (r.status === 'none') {
            console.log(`${head}\n    ✗ কোনো প্রোডাক্টের নামের সাথে মেলেনি। নিচের তালিকা থেকে id নিয়ে চালান:  --map ${r.e.key}=<productId>`);
        } else if (r.status === 'many') {
            console.log(`${head}\n    ✗ একাধিক প্রোডাক্টের সাথে মিলেছে, তাই বাদ রাখা হলো। সঠিকটা বেছে চালান:  --map ${r.e.key}=<productId>`);
            for (const c of r.candidates) console.log(`      - "${c.title}"  [${c.id}]`);
        } else if (r.status === 'dup') {
            console.log(`${head}\n    ✗ "${r.p.title}" আগেই "${r.other}"-এর সাথে মিলেছে; --map দিয়ে ঠিক করুন`);
        } else if (r.status === 'bad-map') {
            console.log(`${head}\n    ✗ --map-এ দেওয়া id "${opts.map[r.e.key]}" দিয়ে কোনো প্রোডাক্ট নেই`);
        }
    }
    if (unmatched.length) {
        console.log(`\nযেসব প্রোডাক্টে কিছু লেখা হবে না (${unmatched.length}টি):`);
        for (const p of unmatched) console.log(`  - "${p.title}"  [${p.id}]${p.isActive ? '' : '  (বন্ধ)'}`);
    }
    const changes = ok.filter((r) => Object.keys(r.data).length);
    console.log(`\nমোট: ${rows.length}টি লেখার মধ্যে ${ok.length}টি প্রোডাক্টের সাথে মিলেছে, ${changes.length}টিতে পরিবর্তন হবে।`);
    return changes;
}

async function main() {
    const opts = parseArgs(process.argv.slice(2));
    if (opts.help) { console.log(fs.readFileSync(__filename, 'utf8').split('*/')[0]); return; }
    if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL পাওয়া যায়নি (server/.env বা environment-এ দিন)');
    const entries = JSON.parse(fs.readFileSync(path.join(__dirname, 'data', 'bangla-products.json'), 'utf8'));
    const prisma = new PrismaClient();
    try {
        const products = await prisma.product.findMany({
            where: { deletedAt: null },
            select: { id: true, title: true, isActive: true, ...Object.fromEntries(FIELDS.map((f) => [f, true])) },
            orderBy: { title: 'asc' },
        });
        console.log(`ডেটাবেসে ${products.length}টি প্রোডাক্ট পাওয়া গেছে (মোছা প্রোডাক্ট বাদে)।\n`);
        const changes = report(plan(entries, products, opts), opts);
        if (!opts.apply) {
            console.log('\nএটা শুধু পরীক্ষা (dry run), কিছু লেখা হয়নি। ঠিক থাকলে --apply দিয়ে আবার চালান।');
            return;
        }
        if (!changes.length) { console.log('লেখার মতো কিছু নেই।'); return; }
        await prisma.$transaction(changes.map((r) => prisma.product.update({ where: { id: r.p.id }, data: r.data })));
        console.log(`\n✓ ${changes.length}টি প্রোডাক্টে বাংলা লেখা বসানো হয়েছে।`);
    } finally {
        await prisma.$disconnect();
    }
}

if (require.main === module) {
    main().catch((err) => { console.error('\nত্রুটি:', err.message || err); process.exit(1); });
}
module.exports = { plan, words, parseArgs };
