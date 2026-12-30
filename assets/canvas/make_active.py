import json
D='2026-12-29T09:41:00'
def claude(name,title,conv,state='',extra=None):
    w={"id":name,"kind":"claude","slot":{"col":0,"row":0,"cols":1,"rows":1},"title":title,"session":title,"state":state,"conversation":conv}
    if extra: w.update(extra)
    return w
def done(prompt,steps,answer,took,open_=True):
    return [{"user":prompt},{"steps":steps,"open":open_} if open_ else {"steps":steps},{"claude":answer},{"done":{"took":took,"at":D}}]
G='\x1b[32m';C='\x1b[36m';B='\x1b[1m';M='\x1b[2m';O='\x1b[0m';BL='\x1b[34m'
W={
 'images':claude('images','Product photos',done('Keep the first image visible when a color changes.',['Read ProductImage','Patch image swap'],'The first image now stays in place until the new photo loads.',16)),
 'stores':claude('stores','Store pickup',done('Remove shipping from pickup orders.',['Check fulfillment type','Add pickup test'],'Pickup orders now skip shipping when the customer selects a store.',17)),
 'email':claude('email','Order emails',done('Show the order number in the email subject.',['Find receipt templates','Update the subject','Run snapshot tests'],'Added the order number to the receipt subject and the plain text version. Both email snapshots pass.',9)),
 'coupon':claude('coupon','Discount codes',[{"user":"Keep the discount after a page refresh."},{"steps":["Trace session storage","Inspect cart state","Test a reload with a coupon",{"said":"The cart was reading the coupon before it loaded the session. I moved that check into restoreCart."}],"open":True}],'working',{"spinner":"Pondering… (12s · ↓ 1.4k tokens)"}),
 'checkout':claude('checkout','Mobile checkout',[{"user":"Check the checkout footer on a small screen.","images":["checkout-mobile.png"]},{"steps":["Read checkout.css","Inspect mobile layout","Check shipping options",{"said":"The pay button sits against the bottom edge. I will add room for the home indicator and test again at 375px."}],"open":True}],'working',{"spinner":"Pondering… (12s · ↓ 1.4k tokens)"}),
 'catalog-awake':claude('catalog-awake','Inventory',done('Hide sold out sizes from the picker.',['Read SizePicker','Filter by stock'],'The size picker now shows only sizes in stock.',13,False)),
 'search-awake':claude('search-awake','Product search',done('Include product codes in search.',['Read the search index','Add the code field'],'Searching by product code now returns a single match.',12,False)),
 'refunds-awake':claude('refunds-awake','Returns',done('Check the refund policy link.',['Find the link','Fix the path'],'Replaced the retired path on the receipt page.',14,False)),
 'labels-awake':claude('labels-awake','Shipping labels',done('Allow two address lines on a label.',['Read the label template','Add the second line'],'The second line is optional and empty rows are skipped.',15,False)),
 'tax':{"id":"tax","kind":"codex","slot":{"col":0,"row":0,"cols":1,"rows":1},"title":"Tax calculation","state":"working","terminal":
   f"\n{B}Codex{O}   shop\n\n{C}>{O} Test the tax calculation with store credit.\n\nI will run the tests and compare the totals.\n\n{G}Read{O} src/tax.js\n{G}Read{O} test/tax.test.js\n{G}Run{O} node --test test/tax.test.js\n\nTax applies to the discounted subtotal.\nI am adding a case for a partial store credit.\n\n{M}test/tax.test.js{O}\n{G}+ test(\"store credit after discount\", () => {{{O}\n{G}+   const cart = checkout({{ credit: 10, code: \"SAVE\" }});{O}\n{G}+   assert.equal(cart.tax, 3.60);{O}\n{G}+ }});{O}"},
 'tests':{"id":"tests","kind":"zsh","slot":{"col":0,"row":0,"cols":1,"rows":1},"title":"Cart tests","state":"","terminal":
   f"shop % npm test\n> shop@1.5.0 test\n> node --test\n\n  {G}pass{O}   Quantity and subtotal\n  {G}pass{O}   Remove a product\n  {G}pass{O}   Empty cart\n  {G}pass{O}   Discount code\n  {G}pass{O}   $50 plus $5 shipping\n  {G}pass{O}   Free shipping over $50\n\ntests 6    pass 6    fail 0\n\nshop % "},
 'build':{"id":"build","kind":"zsh","slot":{"col":0,"row":0,"cols":1,"rows":1},"title":"Storefront build","state":"","terminal":
   f"shop % npm run build\n> shop@1.5.0 build\n> vite build\n\nbuilding for production...\ntransforming modules\nrendering chunks\n{C}dist/index.html{O}\n{C}dist/assets/shop.js{O}\n\n{G}Build complete.{O}\n\nshop % "},
}
W['tax']['terminal']='\n'.join(('  '+l if l else l) for l in W['tax']['terminal'].split('\n')).replace('    {B}Codex','  {B}Codex')
for k,w in W.items():
    json.dump({"name":k,"gap":16,"fontSize":13,"background":"transparent","camera":{"world":[0,0,760,520],"scale":2},"windows":[w]},open(f'active/{k}.json','w'),ensure_ascii=False,indent=1)
print(len(W))
