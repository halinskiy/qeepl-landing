import json, os, itertools
# Cells already taken by the live windows (r10 layout).
taken={(0,0),(1,0),(0,1),(-1,0),(-1,1),(0,-1),(1,1),(-1,-1),(1,-1),(-2,0),(2,0),(0,-2),(0,2),(-2,1),(2,-1)}
cells=[(c,r) for r in range(-3,4) for c in range(-4,5) if (c,r) not in taken]
C=[ # claude: title, prompt, steps, answer, took
("wishlist","Let shoppers save items to a wishlist.",["Read the product page","Add the wishlist store","Run the tests"],"Saved items now persist per account and show a heart on each card.",48),
("reviews","Hide reviews that are still in moderation.",["Read the reviews API","Filter by status"],"Only approved reviews show on product pages now.",21),
("gift-cards","Add gift card balance to the checkout summary.",["Read checkout.js","Add the balance row","Run the tests"],"The summary shows the remaining balance under the total.",37),
("search-index","Rebuild the search index after a product import.",["Read the import job","Queue a reindex"],"Imports now queue a reindex when they finish.",29),
("invoices","Add the VAT number to PDF invoices.",["Read invoice.tsx","Add the field","Render a sample"],"Invoices print the VAT number under the company name.",33),
("newsletter","Double opt-in for the newsletter form.",["Read the signup route","Send a confirm email"],"New signups get a confirmation email before they join.",26),
("payments","Retry card payments that fail with a timeout.",["Read the payment client","Add one retry","Run the tests"],"Timeouts now retry once after two seconds.",41),
("sitemap","Generate the sitemap from the product list.",["Read routes.ts","Write sitemap.xml"],"The sitemap lists 412 product pages and updates nightly.",19),
("admin","Add a search box to the admin orders table.",["Read OrdersTable","Add the query param"],"Orders can be searched by number, email or name.",35),
("auth","Sign out every session when the password changes.",["Read the session store","Revoke old tokens"],"A password change now signs out all other devices.",27),
("webhooks","Verify the signature on payment webhooks.",["Read the handler","Check the header","Run the tests"],"Unsigned webhook calls now get a 401.",31),
("banner","Show the holiday banner only in December.",["Read Banner.tsx","Add the date check"],"The banner hides itself from January 1.",12),
("currency","Round prices to two decimals in every currency.",["Read format.ts","Fix rounding"],"Totals match the payment provider to the cent.",24),
("sizes","Sort clothing sizes from XS to XXL.",["Read the size picker","Add a size order"],"The picker lists sizes in the usual order.",15),
("stock-alerts","Email shoppers when a size is back in stock.",["Read inventory events","Add the alert job","Run the tests"],"Back-in-stock emails go out within five minutes.",52),
("image-cdn","Serve product images in WebP from the CDN.",["Read image loader","Add the format flag"],"Product images are 38% smaller on average.",30),
("cache","Cache category pages for one minute.",["Read the category route","Add cache headers"],"Category pages answer from cache after the first hit.",18),
("i18n","Translate the checkout into German.",["Find the strings","Add de.json"],"Checkout reads German when the browser asks for it.",44),
("a11y","Give the cart buttons readable labels.",["Read CartItem","Add aria labels"],"Screen readers now say which item each button removes.",17),
("history","Show the last five orders on the account page.",["Read the account page","Query recent orders"],"The account page lists recent orders with their status.",28),
("seo","Add product schema to the product pages.",["Read the page head","Add JSON-LD"],"Product pages include price and availability markup.",22),
("migrations","Add an index on orders.created_at.",["Write the migration","Run it locally"],"The orders list loads in 80 ms instead of 900.",16),
("backups","Check last night's database backup.",["List backups","Restore to a scratch DB"],"The backup restores cleanly, 1.2 GB, 14 tables.",63),
("errors","Make the 404 page suggest popular products.",["Read the 404 page","Add a product row"],"The 404 page shows four popular products.",20),
("onboarding","Add a welcome email for new accounts.",["Read the mail templates","Add welcome.mjml"],"New accounts get a welcome email with a first order code.",34),
("bundles","Price bundles at 10% off the items.",["Read the pricing rules","Add bundle pricing","Run the tests"],"Bundles show both prices and the saving.",39),
("subscriptions","Let customers pause a subscription.",["Read the billing API","Add pause and resume"],"Subscriptions can pause for up to three months.",47),
("loyalty","Give one point per dollar spent.",["Read order events","Add the points ledger"],"Points appear on the account page after each order.",36),
("zones","Add Canada as a shipping zone.",["Read shipping zones","Add rates for CA"],"Canadian addresses now get three shipping options.",23),
("feed","Export a product feed for Google Shopping.",["Read the catalog","Write feed.xml"],"The feed has 412 items and passes validation.",42),
("support","Tag support emails that mention refunds.",["Read the inbox rules","Add a refund tag"],"Refund emails land in their own queue.",14),
("chat","Load the chat widget only after consent.",["Read the consent banner","Defer the script"],"The chat widget waits for Accept in the banner.",19),
("docs","Document the coupon API.",["Read coupons.ts","Write docs/coupons.md"],"The doc covers create, apply and expire with examples.",25),
("changelog","Write the changelog for 1.4.",["Read the commits","Draft the notes"],"The 1.4 notes list nine changes in plain words.",21),
]
X=[ # codex: title, prompt, edits, result
("prices","Add a currency switcher to the header","src/Header.tsx (+24 -3)","9 passed"),
("tax-eu","Apply EU VAT by the shipping country","src/tax.ts (+31 -8)","12 passed"),
("returns-api","Return 404 for unknown return ids","api/returns.ts (+6 -1)","7 passed"),
("rate-limit","Limit the login route to 10 tries a minute","api/login.ts (+18 -2)","5 passed"),
("analytics","Count add-to-cart clicks per product","src/track.ts (+15 -0)","11 passed"),
("warehouse","Sync stock from the warehouse CSV","jobs/stock.ts (+42 -11)","8 passed"),
("coupons-api","Reject expired coupons at checkout","api/coupons.ts (+9 -2)","6 passed"),
]
Z=[ # zsh: title, screen
("shop · git","shop % git log --oneline -5\n\x1b[33m4f2c9a1\x1b[0m Cart: free shipping at $50\n\x1b[33m9b71e0d\x1b[0m Coupons: keep after refresh\n\x1b[33m1c0a5e7\x1b[0m Checkout: room for home bar\n\x1b[33m77d3b12\x1b[0m Tax: store credit after discount\n\x1b[33me08f4c3\x1b[0m Release 1.4\nshop % "),
("shop · lint","shop % npm run lint\n\n> shop@1.5.0 lint\n> eslint src\n\n\x1b[32m✔\x1b[0m 0 problems\nshop % "),
("shop · deploy","shop % npm run deploy\n\n> shop@1.5.0 deploy\n> wrangler deploy\n\nUploaded shop (2.41 sec)\nDeployed shop\n  https://shop.example.com\nshop % "),
("logs","shop % tail -n 6 logs/app.log\n12:01:08 GET /cart 200 41ms\n12:01:09 POST /checkout 200 312ms\n12:01:11 GET /orders 200 58ms\n12:01:15 GET /search?q=socks 200 77ms\n12:01:16 POST /cart/coupon 200 64ms\n12:01:19 GET /account 200 49ms\nshop % "),
("db","shop % psql shop -c 'select count(*) from orders'\n count\n-------\n  1842\n(1 row)\n\nshop % "),
("load-test","shop % k6 run checkout.js\n\n     checks.........: 100.00% ✓ 2400\n     http_req_duration: avg=118ms p(95)=241ms\n     iterations.....: 800\nshop % "),
("shop · tests","shop % npm test -- coupons\n\n \x1b[32mpass\x1b[0m  Apply a coupon\n \x1b[32mpass\x1b[0m  Reject an expired coupon\n \x1b[32mpass\x1b[0m  Keep the coupon after refresh\n\ntests 3   pass 3   fail 0\nshop % "),
]
def codex_screen(prompt,edit,result):
    return ("\x1b[1m>_ OpenAI Codex\x1b[0m  (gpt-6.3-astra · high)\n\n"
            f"\x1b[36m›\x1b[0m {prompt}\n\n"
            "\x1b[1m•\x1b[0m Explored\n  └ Read the source and the tests\n\n"
            f"\x1b[1m•\x1b[0m Edited {edit}\n\n"
            f"\x1b[1m•\x1b[0m Ran npm test\n  └ {result}\n\n"
            "\x1b[2m─ Worked for 1m 08s ─────────────────────────\x1b[0m\n\n"
            "Done. All tests pass.\n\n\x1b[36m›\x1b[0m ")
wins=[]
for t in C: wins.append(('claude',t))
for t in X: wins.append(('codex',t))
for t in Z: wins.append(('zsh',t))
# interleave kinds so neighbours differ
order=[]
ci,xi,zi=0,0,0
pattern=['claude','claude','codex','claude','zsh','claude','claude']
while len(order)<len(cells):
    for k in pattern:
        if len(order)>=len(cells): break
        if k=='claude' and ci<len(C): order.append(('claude',C[ci])); ci+=1
        elif k=='codex' and xi<len(X): order.append(('codex',X[xi])); xi+=1
        elif k=='zsh' and zi<len(Z): order.append(('zsh',Z[zi])); zi+=1
        elif ci<len(C): order.append(('claude',C[ci])); ci+=1
os.makedirs('scenes',exist_ok=True)
layout=[]
for i,((c,r),(kind,t)) in enumerate(zip(cells,order)):
    key=f'z{i:02d}'
    w={"id":key,"kind":kind,"slot":{"col":0,"row":0,"cols":1,"rows":1}}
    if kind=='claude':
        title,prompt,steps,ans,took=t
        m=9+i%3; s=(i*7)%60
        w.update(title=title,session=title,conversation=[{"user":prompt},{"steps":steps},{"claude":ans},{"done":{"took":took,"at":f"2026-12-29T0{m}:{s:02d}:00" if m<10 else f"2026-12-29T{m}:{s:02d}:00"}}])
        label=title
    elif kind=='codex':
        title,prompt,edit,res=t
        w.update(title=title,terminal=codex_screen(prompt,edit,res)); label=title+', Codex'
    else:
        title,screen=t
        w.update(title=title,terminal=screen); label=title
    for awake in (False,True):
        ww=dict(w); ww['state']='' if awake else 'asleep'
        scene={"name":key+('-awake' if awake else ''),"gap":16,"fontSize":13,"background":"transparent",
               "camera":{"world":[0,0,760,520],"scale":2 if awake else 1},"windows":[ww]}
        json.dump(scene,open(f'scenes/{scene["name"]}.json','w'),ensure_ascii=False,indent=1)
    layout.append({"key":key,"col":c,"row":r,"label":label})
json.dump(layout,open('sleepers.json','w'),ensure_ascii=False)
print(len(cells),'cells',len(layout),'windows', 'claude',ci,'codex',xi,'zsh',zi)
