const id = 'skybound-f9c7fb5508f52d3b',
  files = {"app.js":"368c1fb499554c31c156ec1698bc19fc568d41f1e5a2a533ab860d33cbb0e404","app.webmanifest":"f23bd2c52d86092a2d02fdd43e9460e56e5defaa775ba87c99dbdfdedf463cb0","art.js":"c18fd79bd941e328de4f283df0437f226e748c199ce2426acb47e529ce00a569","bold.woff2":"9bdebea930e01bd8edd4f184edd289a5f778c09338a6b528c2a4f7e8332ce84f","dice.js":"ebbac276bacbf6739de9a10ef516d9f98653ff704bf6849669b627c7509a1196","engine.js":"9a241781b7af2234ffa7c078c24c064ebf9ea427b546b3fd0e11a6dde8acd807","game.css":"99c2f471a6f760c370c72002bc6b36384bbcee2f1134d1bb3b40f3729858b62d","horizon.png":"90e717c7a4044c7f7735f30c9867476ce9015321a7e68279617b44722846c049","icon-192.png":"c6dff89b80ab3cc58662dc38c3c8d7b1a33f3e9958f6162f7c3ffa926d5489bb","icon-512.png":"19c7261502573d5849fd62df46e9f1c2f395787be65d36d92d71714ce304f27f","index.html":"8c3f4ee4697e06fb79ab2f09141f15facf7cc61a3bd83273132a7eae172aa54c","monsters.png":"121d3e34ee280f5c494ab7c1962cde873789d0856f2fa6bc57446733c9d0dbdb","pixelify-sans.txt":"18aabf190848725e2576eefb5c29ba06aac1029d02132252a7f312eac2e50cf3","pixelify-sans.woff2":"579ef39586fcd5defb817ff5d7716ee2169eb37b14109a90e659e0a9a3a5779e","portrait.png":"a1c547f0b65640ea02584d6a06e7b2fe372af815315eaa19995e89577745d17b","press-start-2p.txt":"18aabf190848725e2576eefb5c29ba06aac1029d02132252a7f312eac2e50cf3","press-start-2p.woff2":"5bd44fee71c38c481d5b546bf29a65b6a6e69dd4ab89acd8de2d49baeebb8317","skills.js":"345c82db9b787bbadc51145e82c0d3e06fb3d6f2c25aac00246e3203078215a3","star-view.js":"4fa60ba367bc57fea5e576a21848892967bfbd1f1b5b18c29bedd517528a5b5a","story.js":"7424adc74032c43d7160de3d491a5e0de71a5f1194d45aa9adcff6b9276f7390","trials.js":"31e0e49ac7761573e4cce26e6ad7de5a08e817fe498955faf07688d2a86a0383","voyage-view.js":"492da256607fbf4446c81f0f44b13ccbd1392758d3aa9bfcde8222148d392383","voyage.css":"30161de92efdfadaa4d870bf6a5d10ce4b9ed6d442a97efb64198f4021a18e06","voyage.js":"a0465f77eede0483130b656adcf04fe9e6f34578f19309d981ec5f45d9b52466","vt323.txt":"27d9af34210253e7ca1251fbace86c6f65b40031d6ce1a75493a1b2093631298","vt323.woff2":"8ddbebcc1048154132e1d78eb9b1f7850bca1b7d857035ccf1cb4318ebc615b6","world.js":"93ff9022a34288331f56d121cf4de0d66ee042bdb41cee2e6c74e97edcc5a6ad"}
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
