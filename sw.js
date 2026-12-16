const id='skybound-6c88dd7560877ca7',files={"app.js":"54b89eb9d96c652dbf7a2d1d7c4fc2cbd03183097d3071cb8ae6b27b3994caee","app.webmanifest":"ca43bba5488aad90f74bb232b4dc01cb96fcdfc48f3b054e8a25cf4ea6d95d28","art.js":"384c4677ea12215199a855a37b059fcbc4565d49da16f0f989b9cfb16de9ba37","bold.woff2":"9bdebea930e01bd8edd4f184edd289a5f778c09338a6b528c2a4f7e8332ce84f","engine.js":"2260f2729f61991ffb94f9907e3a6ec55b4593b8d7552b9f222194778930215c","game.css":"843f59b8d9b5d20362706061075325d6c71aaf9e881edce33eefe1a4d070a37e","horizon.png":"90e717c7a4044c7f7735f30c9867476ce9015321a7e68279617b44722846c049","icon-192.png":"c6dff89b80ab3cc58662dc38c3c8d7b1a33f3e9958f6162f7c3ffa926d5489bb","icon-512.png":"19c7261502573d5849fd62df46e9f1c2f395787be65d36d92d71714ce304f27f","index.html":"9e3d0f754d92e97e2d84b30eedddaf8a0b0984ccc51814676cb55a52c0356374","monsters.png":"121d3e34ee280f5c494ab7c1962cde873789d0856f2fa6bc57446733c9d0dbdb","pixelify-sans.txt":"18aabf190848725e2576eefb5c29ba06aac1029d02132252a7f312eac2e50cf3","pixelify-sans.woff2":"579ef39586fcd5defb817ff5d7716ee2169eb37b14109a90e659e0a9a3a5779e","portrait.png":"a1c547f0b65640ea02584d6a06e7b2fe372af815315eaa19995e89577745d17b","press-start-2p.txt":"18aabf190848725e2576eefb5c29ba06aac1029d02132252a7f312eac2e50cf3","press-start-2p.woff2":"5bd44fee71c38c481d5b546bf29a65b6a6e69dd4ab89acd8de2d49baeebb8317","story.js":"4207a5d52728dc86db2b14cc6bf4d7f13ec68509b7187224a44aa420e2a29511","trials.js":"91eba1053da15572da40a664496efb4309f07316de66881f9b98af46e4cdbb0a","vt323.txt":"27d9af34210253e7ca1251fbace86c6f65b40031d6ce1a75493a1b2093631298","vt323.woff2":"8ddbebcc1048154132e1d78eb9b1f7850bca1b7d857035ccf1cb4318ebc615b6","world.js":"817ace3fb4d6972a2cdbbc18431e15ef5a74528afe152ab8738a486d02469201"}
// Install only a complete, matching release, even while Pages edges are updating.
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const cache=await caches.open(id)
 await Promise.all(Object.entries(files).map(async([file,expected])=>{
  const response=await fetch(file+'?v='+id,{cache:'no-store'})
  if(!response.ok)throw Error(file)
  const digest=await crypto.subtle.digest('SHA-256',await response.clone().arrayBuffer())
  const hex=Array.from(new Uint8Array(digest),v=>v.toString(16).padStart(2,'0')).join('')
  if(hex!==expected)throw Error('Mismatched '+file)
  await cache.put(file,response)
 }))
 await self.skipWaiting()
})()))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 await self.clients.claim()
 for(const key of await caches.keys())if(key.startsWith('skybound-')&&key!==id)await caches.delete(key)
})()))
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET'||!e.request.url.startsWith(self.registration.scope))return
 const name=new URL(e.request.url).pathname.split('/').pop()||'index.html'
 if(!Object.prototype.hasOwnProperty.call(files,name))return
 e.respondWith(caches.open(id).then(async cache=>(await cache.match(name))||fetch(e.request)))
})
