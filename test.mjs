// Run in an isolated browser profile. All interactions use fictional products.
import {spawn} from 'node:child_process'
import {existsSync,mkdtempSync,readFileSync,rmSync,writeFileSync} from 'node:fs'
import {resolve,join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {setTimeout as wait} from 'node:timers/promises'
import assert from 'node:assert/strict'

const browser = [process.env.BROWSER_BIN,
  ...[process.env['ProgramFiles(x86)'],process.env.ProgramFiles].filter(Boolean)
    .flatMap(base=>[join(base,'Microsoft/Edge/Application/msedge.exe'),join(base,'Google/Chrome/Application/chrome.exe')]),
  '/usr/bin/chromium','/usr/bin/google-chrome','/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
].find(p=>p && existsSync(p))
assert(browser,'Set BROWSER_BIN to a Chromium executable')
const fallback=process.argv.includes('--svg')
const page = resolve(process.argv.slice(2).find(arg=>!arg.startsWith('--')) || 'index.html')
assert(existsSync(page))
const profile=mkdtempSync(resolve('.ghost-test-'))
const proc=spawn(browser,['--headless=new',...(fallback?['--disable-webgl']:['--enable-unsafe-swiftshader']),'--disable-background-networking','--no-first-run','--no-default-browser-check',
  '--disable-sync','--disable-extensions','--remote-debugging-port=0','--user-data-dir='+profile,'about:blank'],{stdio:'ignore'})
const exited=new Promise(resolve=>proc.once('exit',resolve))
let socket, id=0
const pending=new Map(), errors=[]
async function until(fn){
  for(let i=0;i<150;i++){
    if(await fn())return
    await wait(60)
  }
  throw Error('Timed out: '+fn)
}
function send(method,params={}){
  return new Promise((resolve,reject)=>{
    const key=++id
    const timer=setTimeout(()=>reject(Error(method+' timeout')),10000)
    pending.set(key,msg=>{clearTimeout(timer);msg.error?reject(Error(msg.error.message)):resolve(msg.result)})
    socket.send(JSON.stringify({id:key,method,params}))
  })
}
async function run(expression){
  const result=await send('Runtime.evaluate',{expression,returnByValue:true})
  if(result.exceptionDetails)throw Error(expression+' : '+result.exceptionDetails.exception.description)
  return result.result.value
}
const click=sel=>run('document.querySelector('+JSON.stringify(sel)+').click()')
const expect=async expr=>assert(await run('Boolean('+expr+')'),expr)
async function go(v){
  await click('[data-view="'+v+'"]')
  await until(()=>run('!!document.querySelector("'+({A:'.orbit',B:'.entry',C:'.case'})[v]+'")'))
  await expect('document.documentElement.scrollWidth<=innerWidth')
}
try{
  const portFile=join(profile,'DevToolsActivePort')
  await until(()=>existsSync(portFile))
  const port=Number(readFileSync(portFile,'utf8').split('\n')[0])
  const tabs=await (await fetch('http://127.0.0.1:'+port+'/json/list')).json()
  socket=new WebSocket(tabs.find(t=>t.type==='page').webSocketDebuggerUrl)
  socket.onmessage=({data})=>{
    const msg=JSON.parse(data)
    if(msg.method==='Runtime.exceptionThrown')errors.push(msg.params.exceptionDetails.text)
    if(msg.method==='Network.requestWillBeSent' && /^https?:/.test(msg.params.request.url))errors.push('External request')
    pending.get(msg.id)?.(msg)
    pending.delete(msg.id)
  }
  await new Promise(resolve=>socket.onopen=resolve)
  for(const domain of ['Page','Runtime','Network'])await send(domain+'.enable')
  await send('Network.setBlockedURLs',{urls:['http://*','https://*']})
  for(const width of [1280,360]){
    const mobile=width===360
    await send('Emulation.setDeviceMetricsOverride',{width,height:800,deviceScaleFactor:1,mobile})
    await send('Emulation.setTouchEmulationEnabled',{enabled:mobile})
    await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:mobile?'reduce':'no-preference'}]})
    await send('Page.navigate',{url:pathToFileURL(page).href+'#A'})
    await until(()=>run('!!document.querySelector(".orbit")'))
    await run("localStorage.clear();localStorage.setItem('ghost-cart','[1,-1]')")
    await send('Page.reload')
    await wait(300)
    await until(()=>run('!!document.querySelector(".orbit")'))
    await expect("!en && !light && total(cart)===0")
    await expect("document.documentElement.scrollWidth<=innerWidth && $('.object').offsetHeight>120")
    if(mobile)await expect("getComputedStyle($('.object')).transitionDuration==='0s'")
    await expect("Array.from(document.querySelectorAll('nav button'),b=>b.textContent).join('|')==='Vitrin|Koleksiyon|Set'")
    async function picture(tag) {
      if(fallback) await expect("!$('.orbit.webgl') && getComputedStyle($('.front')).visibility==='visible'")
      else await until(()=>run("!!document.querySelector('.webgl canvas')"))
      await wait(mobile?100:570)
      const clip = await run("(()=>{const r=$('.orbit').getBoundingClientRect();return {x:r.x+scrollX,y:r.y+scrollY,width:r.width,height:r.height,scale:1}})()")
      const {data}=await send('Page.captureScreenshot',{clip})
      if(process.env.GHOST_CAPTURE==='1') writeFileSync('review-'+width+'-'+tag+'.png',Buffer.from(data,'base64'))
      assert(data.length>2200,'Empty viewport '+tag)
      return data
    }
    await picture('initial')
    await click('[data-pick="2"]')
    const original=await picture('start')
    const [x,y]=await run("(()=>{const r=$('.orbit').getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]})()")
    if(mobile){
      for(const [type,dx] of [['touchStart',0],['touchMove',55],['touchEnd',0]])
        await send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x:x+dx,y}]})
    }else{
      for(const [type,dx] of [['mousePressed',0],['mouseMoved',55],['mouseReleased',55]])
        await send('Input.dispatchMouseEvent',{type,x:x+dx,y,button:'left',buttons:type==='mouseReleased'?0:1,clickCount:1})
    }
    await until(()=>run('yaw>10'))
    await expect("current===2 && $('.pick[aria-pressed=true]').dataset.pick==='2' && document.activeElement===$('.orbit')")
    assert(original!==await picture('rotated'),'Rotation should change the image')
    await click('#reset')
    await run("$('.orbit').focus()")
    await send('Input.dispatchKeyEvent',{type:'keyDown',key:'ArrowLeft'})
    await expect("yaw===-15 && current===2 && document.activeElement===$('.orbit') && $('.pick[aria-pressed=true]').dataset.pick==='2'")
    for(let i=0;i<4;i++){
      await click('[data-pick="'+i+'"]')
      const closed=await picture('closed'+i)
      await click('#split')
      assert(closed!==await picture('open'+i),'Layers should change the image')
      await expect("$('.expanded .core svg') && expanded && pitch!==0")
      await click('#split')
      await expect('!expanded && yaw===0')
    }
    await click('[data-add="3"]')
    await click('[data-plus="3"]')
    await expect("total(cart)===70 && $('.sum strong').textContent===money(70)")
    await click('[data-minus="3"]')
    await click('#close')
    await go('B')
    await click('[data-detail="1"]')
    await until(()=>run("view()==='A' && document.activeElement===$('.orbit')"))
    await expect('current===1')
    await go('B')
    await click('[data-add="1"]')
    await expect('total(cart)===124')
    await click('[data-remove="1"]')
    await click('#close')
    await go('C')
    await click('.choose[data-kit="1"]')
    await expect("$('.slot[data-kit=\"1\"]').ariaPressed==='true'")
    await click('#addSet')
    await expect('total(cart)===188')
    await click('#close')
    await click('#cart')
    await click('[data-plus="1"]')
    await expect("cart.join() === '1,2,1,1' && total(cart)===277 && $('.sum strong').textContent===money(277)")
    await click('#close')
    await click('#theme')
    await click('#lang')
    await send('Page.reload')
    await wait(300)
    await until(()=>run('!!document.querySelector(".case")'))
    await expect('en && light && kit[1] && total(cart)===277')
    await click('#cart')
    await expect("cart.join()==='1,2,1,1' && $('.count').textContent==='5' && $('.sum strong').textContent===money(277) && Array.from(document.querySelectorAll('.qty'),q=>q.childNodes[1].textContent).join()==='1,2,1,1'")
    await click('#close')
    for(const v of ['B','A'])await go(v)
    await expect("Array.from(document.querySelectorAll('nav button'),b=>b.textContent).join('|')==='Spotlight|Collection|Kit'")
    await picture('light')
    console.log(width+' OK: drag, keyboard, layers, cart, kit, reload, layout')
  }
  assert.deepEqual(errors,[])
  console.log(fallback?'SVG PASS':'WebGL PASS')
}finally{
  if(socket?.readyState===1)await send('Browser.close').catch(()=>{})
  socket?.close()
  if(proc.exitCode===null)proc.kill()
  await exited
  rmSync(profile,{recursive:true,force:true,maxRetries:10,retryDelay:200})
}
