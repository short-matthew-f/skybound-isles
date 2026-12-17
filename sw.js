const id = 'skybound-f0e301bf26f90b50',
  files = {"app.js":"e474e9263494b1a0d36cda22ab64c64366f68d7a234c27b4811b2e2121ead9ac","app.webmanifest":"f23bd2c52d86092a2d02fdd43e9460e56e5defaa775ba87c99dbdfdedf463cb0","art.js":"79c0d5b517e8239190858b072dd6d1d22623cbf113ad25eb840859b7d5e99628","chakra-petch-bold.woff2":"ce5095dc1cb200aaa939e38067a0677018d10e9f26ec38cdcf1557ac524fc775","chakra-petch.txt":"8f32c96ea465c5916489845361238b31b365414228bc2e4e45e3ae98ba1d311a","dice.js":"bdcdeba0a27719b03649626c8b6b8ddd53b9ed40e714942d97cf7f4e2177c6af","engine.js":"043ecc8535b7204ea24832afbb8a32356f982245ba69772806fd149fe6e4e99d","game.css":"5535c632cc31e6de3a3d3f4ae879aeb17f5b96de871c7f6ce027bb8f5bb7c1f5","harbor-view.js":"dd33f2711d3b0fd8af771704a4c41e7fa430117685c8a520489aefc2d22bf994","harbor.css":"98508d29153c809c2938e41b8c519fd3b6ee445ff2de3a3330cf4d199bbd6054","horizon.png":"90e717c7a4044c7f7735f30c9867476ce9015321a7e68279617b44722846c049","icon-192.png":"c6dff89b80ab3cc58662dc38c3c8d7b1a33f3e9958f6162f7c3ffa926d5489bb","icon-512.png":"19c7261502573d5849fd62df46e9f1c2f395787be65d36d92d71714ce304f27f","impact.js":"e23dc91b9a8d267da1aaf14a69a771f117631200ca14784d248f565ba87ec28f","index.html":"ceb99c2d6c58b03421f52025f690dda1be050aa06ced6d8b983d13aa72b7c430","monsters.png":"121d3e34ee280f5c494ab7c1962cde873789d0856f2fa6bc57446733c9d0dbdb","pacing.js":"fa2e286cb8cc2a1587e731eb0d8db57b813d84918801afa37d367299f5f1180f","pack-view.js":"6351e62c60e1c2d007cac569e59fde40264f5bd374d868b4ae87877b5b408d3c","pack.css":"2abe43fb2ca09ffb5839b585a86ce8dc2d97a25ecfb2a1427312e4993deadfac","packing.js":"af0e4da277e131958d8dfc6133caae2d93cc8757a73a8839c460e28f06ffd1d4","portrait.png":"a1c547f0b65640ea02584d6a06e7b2fe372af815315eaa19995e89577745d17b","press-start-2p.txt":"18aabf190848725e2576eefb5c29ba06aac1029d02132252a7f312eac2e50cf3","press-start-2p.woff2":"5bd44fee71c38c481d5b546bf29a65b6a6e69dd4ab89acd8de2d49baeebb8317","quest-view.js":"f89cbd7593916b092b2926f46983bf45d44a7f41954228e43d45f0d4f50bdbca","quests.js":"2b52bf929e03b0d3d37aab7d529510afb48de1a5c525f742eb65abb4298b7671","relics.js":"caf8635f65b055fe4f22924e4a30afb6faa5a702934c10b3ed4e82f394864c30","score.js":"11d85004302f2245cba9621f8bdaa1660635f5e43ab0800a1e9cd05e7cebc90f","seventh.png":"934afb0a224033a71d8ed85f7437051be39f791b156299295b5ab1f5533ec35f","skills.js":"345c82db9b787bbadc51145e82c0d3e06fb3d6f2c25aac00246e3203078215a3","source-sans-3.txt":"18aabf190848725e2576eefb5c29ba06aac1029d02132252a7f312eac2e50cf3","source-sans-3.woff2":"19143dca075972bc84e3fd9eab7416dd40cc565dccb2435a044bdfabe060c7d5","star-view.js":"a3439609be48613c671d63baac0b4b0d7cdc8a4ea1f268780f7c924b540549df","story.js":"7424adc74032c43d7160de3d491a5e0de71a5f1194d45aa9adcff6b9276f7390","tempest-view.js":"c121b437bca5e326c991c270063a541cc736ffa93cce4b4a3fb5bfc8467d82cd","tempest.css":"3732bb9d3ed2136fea8c0db56e33b7333e7c69ed4d5e8db55a0627d8c27b2866","tempest.js":"33d4703706f98a8ee8362385e47b0f90a19a44504d62d3f9d1ebfd3c4dee952f","tempest.png":"384d5c5014d511b494ff007cb8e7f39256acd37d8829e1211860d73bcc6a0d3c","tides.js":"075e568c15dd146292792797b454614f7c86346adc4de95da1835a3b6e9c0173","trials.js":"86e61fcfcc643aae3119bec2b979f3d5ddc5e43e98fedbaeba6b9f4a9d9cfffc","voyage-view.js":"6c1ea4dd5e8693a1186a5081203bbe2c57dc4ac4f716ec6d32db04cac339ded2","voyage.css":"4451b2f0d787a8c819447ec5ca654784de59a5b0e6b44c8f061f6c0a0e5a0c34","voyage.js":"a37e9773beaa723635cbc1c1fd290aaff7931c6110bf38e386b7d06249605929","world.js":"93ff9022a34288331f56d121cf4de0d66ee042bdb41cee2e6c74e97edcc5a6ad"}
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
