const id = 'skybound-083782d4cda6c9ed',
  files = {"app.js":"100fd4c1626b3de0b8d723ee8e4bc910ab1de78659f95540c5753d80426d53b9","app.webmanifest":"f23bd2c52d86092a2d02fdd43e9460e56e5defaa775ba87c99dbdfdedf463cb0","art.js":"79c0d5b517e8239190858b072dd6d1d22623cbf113ad25eb840859b7d5e99628","bold.woff2":"9bdebea930e01bd8edd4f184edd289a5f778c09338a6b528c2a4f7e8332ce84f","dice.js":"0c3e3e07e480d83b09bfd67a8aa15d1711a379fe3ad835077043cb6c533103fa","engine.js":"4126027418ec1c0f18038cc758dfb96e547c49f7ed76a49bf454ad7002a3faf3","game.css":"c3a13c67368246e9ce177b1bbdadd4c10d74470529964daf89511a3064d9c3bb","harbor-view.js":"6ab66ce2ba6ec408ca40b71ffb334bbc77b0072efb653834fa3874828256b469","harbor.css":"6e9160c69d0a4573572a2469ee2d8ace3f5d9da52c09be7b11ff260430d8acd0","horizon.png":"90e717c7a4044c7f7735f30c9867476ce9015321a7e68279617b44722846c049","icon-192.png":"c6dff89b80ab3cc58662dc38c3c8d7b1a33f3e9958f6162f7c3ffa926d5489bb","icon-512.png":"19c7261502573d5849fd62df46e9f1c2f395787be65d36d92d71714ce304f27f","impact.js":"2cce2e40dfe0fd21e795025bdba1bf6c7dc97ffc17d02e1e0fb64f6803ad306f","index.html":"05633cf08d72423e915de3f36d61b53e31ecddb20bf29df98b8b7fef44b6b94f","monsters.png":"121d3e34ee280f5c494ab7c1962cde873789d0856f2fa6bc57446733c9d0dbdb","pixelify-sans.txt":"18aabf190848725e2576eefb5c29ba06aac1029d02132252a7f312eac2e50cf3","pixelify-sans.woff2":"579ef39586fcd5defb817ff5d7716ee2169eb37b14109a90e659e0a9a3a5779e","portrait.png":"a1c547f0b65640ea02584d6a06e7b2fe372af815315eaa19995e89577745d17b","press-start-2p.txt":"18aabf190848725e2576eefb5c29ba06aac1029d02132252a7f312eac2e50cf3","press-start-2p.woff2":"5bd44fee71c38c481d5b546bf29a65b6a6e69dd4ab89acd8de2d49baeebb8317","quest-view.js":"44ccac7c5e73188281283873007b1cca57f154dd8f26b11a6b805d76c1376ea5","quests.js":"2b52bf929e03b0d3d37aab7d529510afb48de1a5c525f742eb65abb4298b7671","relics.js":"caf8635f65b055fe4f22924e4a30afb6faa5a702934c10b3ed4e82f394864c30","score.js":"11d85004302f2245cba9621f8bdaa1660635f5e43ab0800a1e9cd05e7cebc90f","seventh.png":"934afb0a224033a71d8ed85f7437051be39f791b156299295b5ab1f5533ec35f","skills.js":"345c82db9b787bbadc51145e82c0d3e06fb3d6f2c25aac00246e3203078215a3","star-view.js":"ace5a30826da01162d33749b2562c5f60a5c44125afae89827c71f28e365bce4","story.js":"7424adc74032c43d7160de3d491a5e0de71a5f1194d45aa9adcff6b9276f7390","tempest-view.js":"ccec06d9e609811f8aeeff5c7f0f36e90e401928be3e226a816f32eb0593fb79","tempest.css":"d6872eed0a22ac88e1439cbebeb275b966db5b23fe5958fdd9ad18d43d47ca92","tempest.js":"855b841f618f075d9d4ec97e536f6e5f44175c46de84ba897189e020120165df","tempest.png":"384d5c5014d511b494ff007cb8e7f39256acd37d8829e1211860d73bcc6a0d3c","tides.js":"075e568c15dd146292792797b454614f7c86346adc4de95da1835a3b6e9c0173","trials.js":"31e0e49ac7761573e4cce26e6ad7de5a08e817fe498955faf07688d2a86a0383","voyage-view.js":"42f6ad6d557ebea74c8f63e1dd144897228f4fb5f19876dfd679638f7a4aeaa4","voyage.css":"0a525baa346d630928cd5a34f34426d4074d41038a8d585fe0aec9e1a26922a0","voyage.js":"a37e9773beaa723635cbc1c1fd290aaff7931c6110bf38e386b7d06249605929","vt323.txt":"27d9af34210253e7ca1251fbace86c6f65b40031d6ce1a75493a1b2093631298","vt323.woff2":"8ddbebcc1048154132e1d78eb9b1f7850bca1b7d857035ccf1cb4318ebc615b6","world.js":"93ff9022a34288331f56d121cf4de0d66ee042bdb41cee2e6c74e97edcc5a6ad"}
// Install only a complete, matching release, even while Pages edges are updating.
self.addEventListener('install', (e) =>
  e.waitUntil(
    (async () => {
      const cache = await caches.open(id)
      await Promise.all(
        Object.entries(files).map(async ([file, expected]) => {
          const response = await fetch(file + '?v=' + id, { cache: 'no-store' })
          if (!response.ok) throw Error(file)
          const digest = await crypto.subtle.digest('SHA-256', await response.clone().arrayBuffer())
          const hex = Array.from(new Uint8Array(digest), (v) => v.toString(16).padStart(2, '0')).join('')
          if (hex !== expected) throw Error('Mismatched ' + file)
          await cache.put(file, response)
        }),
      )
      await self.skipWaiting()
    })(),
  ),
)
self.addEventListener('activate', (e) =>
  e.waitUntil(
    (async () => {
      await self.clients.claim()
      for (const key of await caches.keys())
        if (key.startsWith('skybound-') && key !== id) await caches.delete(key)
    })(),
  ),
)
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return
  const name = new URL(e.request.url).pathname.split('/').pop() || 'index.html'
  if (!Object.prototype.hasOwnProperty.call(files, name)) return
  e.respondWith(caches.open(id).then(async (cache) => (await cache.match(name)) || fetch(e.request)))
})
