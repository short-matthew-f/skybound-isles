const id = 'skybound-27c450e4ed32e724',
  files = {"app.js":"0f1a696cb906e767f63b30bf65cf928f1f11d18ec3e98285496e2bebd2ba12c7","app.webmanifest":"f23bd2c52d86092a2d02fdd43e9460e56e5defaa775ba87c99dbdfdedf463cb0","art.js":"79c0d5b517e8239190858b072dd6d1d22623cbf113ad25eb840859b7d5e99628","bold.woff2":"9bdebea930e01bd8edd4f184edd289a5f778c09338a6b528c2a4f7e8332ce84f","dice.js":"bdcdeba0a27719b03649626c8b6b8ddd53b9ed40e714942d97cf7f4e2177c6af","engine.js":"043ecc8535b7204ea24832afbb8a32356f982245ba69772806fd149fe6e4e99d","game.css":"901cd441dfb39cbc8f4bad056c72937c4534295d01a99728411c68b0f0e9f50b","harbor-view.js":"dd33f2711d3b0fd8af771704a4c41e7fa430117685c8a520489aefc2d22bf994","harbor.css":"b47f8c2bd7c118be72214682586b322408eb37a9d6a5955be23e05446230a14f","horizon.png":"90e717c7a4044c7f7735f30c9867476ce9015321a7e68279617b44722846c049","icon-192.png":"c6dff89b80ab3cc58662dc38c3c8d7b1a33f3e9958f6162f7c3ffa926d5489bb","icon-512.png":"19c7261502573d5849fd62df46e9f1c2f395787be65d36d92d71714ce304f27f","impact.js":"e23dc91b9a8d267da1aaf14a69a771f117631200ca14784d248f565ba87ec28f","index.html":"3914f2e4f47137b9e1ca8bf72519c010abd5400a795cb93b203948f96dda0685","monsters.png":"121d3e34ee280f5c494ab7c1962cde873789d0856f2fa6bc57446733c9d0dbdb","pacing.js":"fa2e286cb8cc2a1587e731eb0d8db57b813d84918801afa37d367299f5f1180f","pack-view.js":"c34819b31d158155b3952deac569f299e19073268f9067bbb1e5b3b500bfc3f4","pack.css":"9da19fe00f35c3889b990efbac30063d35afbd9b5d5708919f050a24d0b8c39f","packing.js":"af0e4da277e131958d8dfc6133caae2d93cc8757a73a8839c460e28f06ffd1d4","pixelify-sans.txt":"18aabf190848725e2576eefb5c29ba06aac1029d02132252a7f312eac2e50cf3","pixelify-sans.woff2":"579ef39586fcd5defb817ff5d7716ee2169eb37b14109a90e659e0a9a3a5779e","portrait.png":"a1c547f0b65640ea02584d6a06e7b2fe372af815315eaa19995e89577745d17b","press-start-2p.txt":"18aabf190848725e2576eefb5c29ba06aac1029d02132252a7f312eac2e50cf3","press-start-2p.woff2":"5bd44fee71c38c481d5b546bf29a65b6a6e69dd4ab89acd8de2d49baeebb8317","quest-view.js":"f89cbd7593916b092b2926f46983bf45d44a7f41954228e43d45f0d4f50bdbca","quests.js":"2b52bf929e03b0d3d37aab7d529510afb48de1a5c525f742eb65abb4298b7671","relics.js":"caf8635f65b055fe4f22924e4a30afb6faa5a702934c10b3ed4e82f394864c30","score.js":"11d85004302f2245cba9621f8bdaa1660635f5e43ab0800a1e9cd05e7cebc90f","seventh.png":"934afb0a224033a71d8ed85f7437051be39f791b156299295b5ab1f5533ec35f","skills.js":"345c82db9b787bbadc51145e82c0d3e06fb3d6f2c25aac00246e3203078215a3","star-view.js":"6a97d954570a51021b88aeb22e00548e067242532095e22dabbd0e5f2af7567e","story.js":"7424adc74032c43d7160de3d491a5e0de71a5f1194d45aa9adcff6b9276f7390","tempest-view.js":"c121b437bca5e326c991c270063a541cc736ffa93cce4b4a3fb5bfc8467d82cd","tempest.css":"29436d2b550eedba262060ab673b261ad262fe9e085f968c823d00be5e53071c","tempest.js":"33d4703706f98a8ee8362385e47b0f90a19a44504d62d3f9d1ebfd3c4dee952f","tempest.png":"384d5c5014d511b494ff007cb8e7f39256acd37d8829e1211860d73bcc6a0d3c","tides.js":"075e568c15dd146292792797b454614f7c86346adc4de95da1835a3b6e9c0173","trials.js":"40bb11edee5823f9199d5d85aa6c50c97466934eed6b4db1bde41010eb0a76f4","voyage-view.js":"730daa30da46c7b0e2a9aa139961eb2fb227b28274ce5467261c06ffda61b904","voyage.css":"756e9b59e21396d8d12cd0bb1d001469094d46b8543d666d573d2dc5d7d5ccf5","voyage.js":"a37e9773beaa723635cbc1c1fd290aaff7931c6110bf38e386b7d06249605929","vt323.txt":"27d9af34210253e7ca1251fbace86c6f65b40031d6ce1a75493a1b2093631298","vt323.woff2":"8ddbebcc1048154132e1d78eb9b1f7850bca1b7d857035ccf1cb4318ebc615b6","world.js":"93ff9022a34288331f56d121cf4de0d66ee042bdb41cee2e6c74e97edcc5a6ad"}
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
