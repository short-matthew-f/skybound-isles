const id = 'skybound-f9a0d8337ee4f8d7',
  files = {"app.js":"ecffb9fb36247e8db0b14ddb07cd3e93586c710d0b8e8b21a5b0bfda96be0437","app.webmanifest":"f23bd2c52d86092a2d02fdd43e9460e56e5defaa775ba87c99dbdfdedf463cb0","art.js":"879cd67c84fc240a71f8d5b72a61573b6d66bd7c824087129b5a677c526012a6","bold.woff2":"9bdebea930e01bd8edd4f184edd289a5f778c09338a6b528c2a4f7e8332ce84f","dice.js":"60d878702d719cc9ff07fd1f01584afc0e9ea3a92a88b4ce0c9acd4352a3f2bc","engine.js":"e99d2f91f60aa2a1928c24e242d8a25533ad2d7d963873bf3cb7068cc0d264b6","game.css":"99c2f471a6f760c370c72002bc6b36384bbcee2f1134d1bb3b40f3729858b62d","horizon.png":"90e717c7a4044c7f7735f30c9867476ce9015321a7e68279617b44722846c049","icon-192.png":"c6dff89b80ab3cc58662dc38c3c8d7b1a33f3e9958f6162f7c3ffa926d5489bb","icon-512.png":"19c7261502573d5849fd62df46e9f1c2f395787be65d36d92d71714ce304f27f","index.html":"8c3f4ee4697e06fb79ab2f09141f15facf7cc61a3bd83273132a7eae172aa54c","monsters.png":"121d3e34ee280f5c494ab7c1962cde873789d0856f2fa6bc57446733c9d0dbdb","pixelify-sans.txt":"18aabf190848725e2576eefb5c29ba06aac1029d02132252a7f312eac2e50cf3","pixelify-sans.woff2":"579ef39586fcd5defb817ff5d7716ee2169eb37b14109a90e659e0a9a3a5779e","portrait.png":"a1c547f0b65640ea02584d6a06e7b2fe372af815315eaa19995e89577745d17b","press-start-2p.txt":"18aabf190848725e2576eefb5c29ba06aac1029d02132252a7f312eac2e50cf3","press-start-2p.woff2":"5bd44fee71c38c481d5b546bf29a65b6a6e69dd4ab89acd8de2d49baeebb8317","relics.js":"6cb0c9fa2c821369b4f052504eb2580dadb2efd1cb4abfe37debd1a6de8fb2e7","skills.js":"345c82db9b787bbadc51145e82c0d3e06fb3d6f2c25aac00246e3203078215a3","star-view.js":"4fa60ba367bc57fea5e576a21848892967bfbd1f1b5b18c29bedd517528a5b5a","story.js":"7424adc74032c43d7160de3d491a5e0de71a5f1194d45aa9adcff6b9276f7390","trials.js":"31e0e49ac7761573e4cce26e6ad7de5a08e817fe498955faf07688d2a86a0383","voyage-view.js":"375b6d8da112981944f8067cdd76015a7b4ca5006ce2231ae80584f9f1cc85e0","voyage.css":"74e3434b0d808bb27120587110461402a28f77eb45a4f8a11f4efb71f655b3c2","voyage.js":"8e43481c7e92e37fec0123cec1910b94e2cc0eb28428ae54f3623bae752a7b89","vt323.txt":"27d9af34210253e7ca1251fbace86c6f65b40031d6ce1a75493a1b2093631298","vt323.woff2":"8ddbebcc1048154132e1d78eb9b1f7850bca1b7d857035ccf1cb4318ebc615b6","world.js":"93ff9022a34288331f56d121cf4de0d66ee042bdb41cee2e6c74e97edcc5a6ad"}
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
