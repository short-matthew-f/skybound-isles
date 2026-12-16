const id = 'skybound-5e68c04a6397fd5d',
  files = {"app.js":"5ef7260c4842987f2ebb58784bc9804309b32a96e537c17caef1fa2ed115bf8e","app.webmanifest":"f23bd2c52d86092a2d02fdd43e9460e56e5defaa775ba87c99dbdfdedf463cb0","art.js":"440706efa3b200564513980c042eaa938bb3e23ae038fa59c4bb6e8bafe3cdd3","bold.woff2":"9bdebea930e01bd8edd4f184edd289a5f778c09338a6b528c2a4f7e8332ce84f","dice.js":"2344561d4be6327713e3a947fdc27d9734ded9a82cbe517d39844548599a49c2","engine.js":"15092863e5c7f0b41f9cb56c2285ee80e67f57f5c1a771eed0b96861b59d4512","game.css":"c3a13c67368246e9ce177b1bbdadd4c10d74470529964daf89511a3064d9c3bb","horizon.png":"90e717c7a4044c7f7735f30c9867476ce9015321a7e68279617b44722846c049","icon-192.png":"c6dff89b80ab3cc58662dc38c3c8d7b1a33f3e9958f6162f7c3ffa926d5489bb","icon-512.png":"19c7261502573d5849fd62df46e9f1c2f395787be65d36d92d71714ce304f27f","impact.js":"b335d84628f46f771283ded1affa5cfcc010d08b0ab71732a739f66485741744","index.html":"5ec688c48900d4e4a5b409990475ecf3b7f7b27d980ae2f3f3387dd0e5d53656","monsters.png":"121d3e34ee280f5c494ab7c1962cde873789d0856f2fa6bc57446733c9d0dbdb","pixelify-sans.txt":"18aabf190848725e2576eefb5c29ba06aac1029d02132252a7f312eac2e50cf3","pixelify-sans.woff2":"579ef39586fcd5defb817ff5d7716ee2169eb37b14109a90e659e0a9a3a5779e","portrait.png":"a1c547f0b65640ea02584d6a06e7b2fe372af815315eaa19995e89577745d17b","press-start-2p.txt":"18aabf190848725e2576eefb5c29ba06aac1029d02132252a7f312eac2e50cf3","press-start-2p.woff2":"5bd44fee71c38c481d5b546bf29a65b6a6e69dd4ab89acd8de2d49baeebb8317","quest-view.js":"7e592aaa570b5fd2d49edd47a48e719774d3a0623a1340c0a1bc2b00bb622661","quests.js":"6d7570173f6f51d2c60bb332ecf807de19f5c635e072ada4219fca48c290683f","relics.js":"caf8635f65b055fe4f22924e4a30afb6faa5a702934c10b3ed4e82f394864c30","skills.js":"345c82db9b787bbadc51145e82c0d3e06fb3d6f2c25aac00246e3203078215a3","star-view.js":"ace5a30826da01162d33749b2562c5f60a5c44125afae89827c71f28e365bce4","story.js":"7424adc74032c43d7160de3d491a5e0de71a5f1194d45aa9adcff6b9276f7390","tempest-view.js":"cbf6881cab946a3a4e9bd5b15ccbdaaa7b3b3de08dfdc344161cebe648c00a7a","tempest.css":"d6872eed0a22ac88e1439cbebeb275b966db5b23fe5958fdd9ad18d43d47ca92","tempest.js":"b48bce09cd33b681af9d6701aba3dd01837c9c5d28ef86c861e048e058ac01b2","tempest.png":"384d5c5014d511b494ff007cb8e7f39256acd37d8829e1211860d73bcc6a0d3c","trials.js":"31e0e49ac7761573e4cce26e6ad7de5a08e817fe498955faf07688d2a86a0383","voyage-view.js":"6aabf35964e0f74cb28e005452022b0252b1636fb359590dd723661ccd7695fd","voyage.css":"0a525baa346d630928cd5a34f34426d4074d41038a8d585fe0aec9e1a26922a0","voyage.js":"acbea8865b9bd0152629fff55a632e27ecf5ceb60ddb55c6fe6c77a8d9735e70","vt323.txt":"27d9af34210253e7ca1251fbace86c6f65b40031d6ce1a75493a1b2093631298","vt323.woff2":"8ddbebcc1048154132e1d78eb9b1f7850bca1b7d857035ccf1cb4318ebc615b6","world.js":"93ff9022a34288331f56d121cf4de0d66ee042bdb41cee2e6c74e97edcc5a6ad"}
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
