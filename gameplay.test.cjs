const { test } = require('node:test');
const assert = require('node:assert/strict');
const { chromium } = require('playwright');

for (const mobile of [false, true]) {
  test(mobile ? 'touch phone' : 'desktop', async t => {
    const browser = await chromium.launch({ executablePath: process.env.CHROME });
    t.after(() => browser.close());
    const page = await browser.newPage({
      viewport: mobile ? {width:390,height:844} : {width:1440,height:960},
      hasTouch: mobile, isMobile: mobile
    });
    page.setDefaultTimeout(4000);
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.setContent(require('node:fs').readFileSync('muse-difficulty-test.html','utf8'));
    assert.deepEqual(errors, []);
    await page.evaluate(() => {
      document.querySelector('#setTheme [data-theme="marble"]').click();
      window.cues = {acey:0,clack:0};
      for(const key of Object.keys(cues)){
        const play = sfx[key];
        sfx[key] = () => { cues[key]++; play(); };
      }
      settings.talk = false;
    });
    assert.equal(await page.locator('.stone-grain').count(),30);
    await page.click('#niceBtn');
    await page.click('#niceCancel');
    assert.equal(await page.evaluate(() => phase),'opening');
    await page.click('#niceBtn');
    await page.click('#niceCream');
    assert.deepEqual(await page.evaluate(() => [turnPlayer,phase,rollKind,...movesLeft]),
      ['cream','moving','acey',2,1]);
    assert.ok(await page.isHidden('#niceBtn'));
    assert.equal(await page.evaluate(() => cues.acey),1);
    const choose = page.locator('#doubleChoices button');
    assert.equal(await choose.count(),6);
    const playOne = async () => {
      await page.evaluate(async () => { await executeMoves([currentLegal()[0]]); });
    };
    await playOne();
    assert.ok(await choose.first().isHidden());
    await playOne();
    assert.ok(await choose.first().isVisible());
    await page.click('#undoBtn');
    assert.ok(await choose.first().isHidden());
    await playOne();
    await choose.nth(3)[mobile ? 'tap' : 'click']();
    assert.deepEqual(await page.evaluate(() => [phase,turnPlayer,rollKind,...movesLeft]),
      ['moving','cream','named',4,4,4,4]);
    assert.ok(await choose.first().isHidden());
    await page.evaluate(() => { cues.clack = 0; settings.mode = '2p'; newGame(); });
    await page.click('#niceBtn');
    await page.click('#niceBurg');
    assert.deepEqual(await page.evaluate(() => [turnPlayer,phase,rollKind,...movesLeft]),
      ['burg','moving','acey',1,2]);
    await page.evaluate(() => {
      settings.mode = 'cpu';
      newGame();
      settings.sound = settings.talk = false;
      phase = 'moving';
      setupSegment(CREAM,[3,4],'normal');
    });
    const initial = await page.evaluate(() => state);
    const tapPoint = async index => {
      const {x,y} = await page.evaluate(i => pointPos(i,0), index);
      const r = await page.locator('#boardWrap').boundingBox();
      const input = mobile ? page.touchscreen : page.mouse;
      await input[mobile ? 'tap' : 'click'](r.x+r.width*x/100,r.y+r.height*y/100);
    };
    await page.evaluate(()=>settings.mode='2p');
    const colors = () => page.evaluate(() => ['dieA','dieB'].map(id=>getComputedStyle($(id)).backgroundImage));
    await page.evaluate(()=>newGame());
    const [ivory,burgundy] = await colors();
    assert.notEqual(ivory,burgundy);
    await page.click('#niceBtn');
    await page.click('#niceBurg');
    assert.deepEqual(await colors(),[burgundy,burgundy]);
    await page.evaluate(()=>newGame());
    await page.click('#niceBtn');
    await page.click('#niceCream');
    assert.deepEqual(await colors(),[ivory,ivory]);
    await choose.nth(5).click();
    await tapPoint(7);
    assert.match(await page.innerText('#stackBtn'),/3 × 6/);
    await page.click('#stackBtn');
    await page.waitForFunction(()=>!busy);
    assert.deepEqual(await page.evaluate(()=>[state.pts[7],state.pts[1],...movesLeft]),[0,3,6]);
    await page.click('#undoBtn');
    assert.deepEqual(await page.evaluate(()=>[state.pts[7],state.pts[1],...movesLeft]),[1,2,6,6]);
    await page.click('#restartBtn');
    await tapPoint(12);
    assert.match(await page.innerText('#stackBtn'),/4 × 6/);
    await page.click('#stackBtn');
    await page.waitForFunction(()=>phase==='turnDone');
    await page.click('#endTurnBtn');
    assert.deepEqual(await page.evaluate(()=>[turnPlayer,...movesLeft]),['cream',2,1]);
    await playOne(); await playOne();
    await page.click('#endTurnBtn');
    assert.deepEqual(await page.evaluate(()=>[turnPlayer,phase,bonusRoll]),['cream','awaitRoll',true]);
    await page.evaluate(()=>{
      newGame(); cues.clack=0; settings.mode='cpu'; phase='moving';
      setupSegment(CREAM,[3,4],'normal');
    });
    await tapPoint(12);
    assert.ok(await page.locator('.dest').count() >= 2);
    await tapPoint(5); // combined 3+4
    assert.ok(await page.evaluate(() => busy && $('endTurnBtn').disabled && $('boardWrap').getAnimations({subtree:true}).length));
    await page.waitForFunction(() => phase === 'turnDone',null,{timeout:3000});
    assert.equal(await page.evaluate(() => cues.clack),2);
    await page.click('#undoBtn');
    assert.equal(await page.evaluate(() => usedDice.length),1);
    await page.click('#restartBtn');
    assert.deepEqual(await page.evaluate(() => [state,dice,movesLeft]),[initial,[3,4],[3,4]]);
    await page.emulateMedia({reducedMotion:'reduce'});
    await page.evaluate(async () => {
      settings.sound = true;
      state.pts[11]++; state.pts[9]--;
      renderAll();
      handleTap(12); handleTap(9);
    });
    await page.waitForFunction(() => !busy && state.barB === 1);
    assert.ok(await page.evaluate(() => activeLanding && activeLanding.buffer.duration > 0.70 && activeLanding.buffer.duration < 0.74));
    await page.click('#undoBtn');
    await page.evaluate(() => { handleTap(12); handleTap(9); });
    await page.waitForFunction(() => !busy && state.barB === 1);
    assert.ok(await page.evaluate(() => activeLanding && activeLanding.buffer === landingSamples.laughData));
    await page.evaluate(() => { stopLanding(); settings.sound=false; sfx.knock(); });
    assert.equal(await page.evaluate(() => activeLanding),null);
    await page.evaluate(() => { settings.sound = false; sfx.knock(); newGame(); });
    await page.evaluate(() => { phase = 'moving'; setupSegment(CREAM,[3,4],'normal'); });
    await page.evaluate(async () => {
      function check(ok,msg){ if (!ok) throw Error(msg); }
      for (const id of ['chatInput','endTurnBtn','restartBtn','undoBtn','rollBtn']){
        const r = $(id).getBoundingClientRect();
        check(r.width && r.left >= -1 && r.right <= innerWidth+1,id+' outside screen '+JSON.stringify(r));
      }
      const levels = Array.from($('difficultySelect').options,o=>o.value);
      check(levels.join() === 'easy,medium,hard,diabolical','difficulty options');
      const random = Math.random;
      tumbleDice = async () => {};
      for (const level of levels){
        settings.difficulty = level;
        for(let i=0;i<36;i++){
          const samples = [(i%6+.5)/6,(Math.floor(i/6)+.5)/6];
          Math.random = () => samples.shift() ?? .5;
          await doRoll(BURG);
          check(dice.join() === [i%6+1,Math.floor(i/6)+1].join(),'dice changed by difficulty');
        }
        check(chooseSequence(state,BURG,[3,4]).moves.length === 2,'CPU play');
      }
      Math.random = random;
      async function start(pair,blocks=[]){
        state = openingState();
        if(blocks.length){
          state.pts.fill(0);
          state.barC = 1;
          state.pts[0] = 14;
          for(const d of blocks) state.pts[24-d] = -2;
          state.pts[10] = -(15-2*blocks.length);
        }
        phase = 'awaitRoll'; turnPlayer = CREAM;
        const original = rand;
        rand = () => pair.shift();
        await rollHuman();
        rand = original;
      }
      async function finish(count){
        while(phase === 'moving'){
          check($('endTurnBtn').disabled && currentLegal().length,'premature confirmation or stuck');
          await executeMoves([currentLegal()[0]]);
        }
        check(phase === 'turnDone' && turnPlayer === CREAM && usedDice.length === count && !$('endTurnBtn').disabled,'review '+rollKind+' '+usedDice);
        $('endTurnBtn').click();
      }
      function bonus(){ check(phase === 'awaitRoll' && bonusRoll && turnPlayer === CREAM,'lost bonus'); }
      // Opening dice are the first moves, including a 2 against a 1.
      const originalRand = rand, originalLoop = cpuPlayLoop;
      newGame();
      const opening = [5,5,2,1,1,2,3,6];
      rand = () => opening.shift();
      await openingRoll();
      check(phase === 'opening' && opening.length === 6,'tie must reroll');
      await openingRoll();
      check(phase === 'moving' && turnPlayer === CREAM && rollKind === 'acey' &&
        dice.join() === '2,1' && opening.length === 4,'opening Acey');
      await executeMoves([currentLegal()[0]]);
      $('restartBtn').click();
      check(movesLeft.join() === '2,1' && opening.length === 4,'restart opening');
      const celebrations = cues.acey;
      await finish(2);
      check(cues.acey === celebrations,'duplicate celebration');
      check(phase === 'picking','opening choice');
      await pickNamed(3); await finish(4); bonus();
      newGame();
      let cpuOpening;
      cpuPlayLoop = (gen,info) => { cpuOpening = [turnPlayer,rollKind,...movesLeft,info.maxUsed]; };
      await openingRoll();
      check(cpuOpening.join() === 'burg,acey,1,2,2' && opening.length === 2,'Heidi opening');
      cpuPlayLoop = originalLoop;
      settings.mode = '2p';
      newGame();
      await openingRoll();
      check(phase === 'moving' && turnPlayer === BURG && movesLeft.join() === '3,6','local opening');
      rand = originalRand;
      settings.mode = 'cpu';
      await start([3,3]); await finish(4); bonus();
      await start([2,1]); await finish(2);
      check(phase === 'picking','no choice');
      await pickNamed(3); await finish(4); bonus();
      await start([2,2],[4]); await finish(1); bonus();
      await start([1,2],[3]);
      await finish(1);
      check(phase === 'picking','partial 1–2 lost choice');
      await pickNamed(1);
      await finish(0);
      check(phase === 'cpu','blocked chosen double did not pass');
      newGame();
      settings.mode = '2p';
      await start([3,4]);
      swapDice();
      $('restartBtn').click();
      check(movesLeft.join()==='3,4','restart after swap');
      await finish(2);
      check(turnPlayer === BURG && phase === 'awaitRoll','ordinary handoff');
      for(const pair of [[3,4],[3,3],[1,2]]){
        await start(pair,[1,2,3,4]); await finish(0);
        if(phase === 'picking'){ await pickNamed(1); await finish(0); }
        check(turnPlayer === BURG && !bonusRoll,'blocked handoff');
      }
      await start([3,4],[7]);
      check(currentLegal().every(m=>m.from==='bar' && m.die===4),'higher die');
      await finish(1);
      state = openingState(); state.pts.fill(0); state.pts[0]=15; state.pts[12]=-15;
      settings.sound = true;
      phase='moving'; setupSegment(CREAM,[1,1],'doubles');
      await executeMoves([currentLegal()[0]]);
      check(activeLanding && activeLanding.buffer === landingSamples.homeData,'Home Base sound');
      check($('homeMessage').textContent.includes('1/15 — First one home!'),'first home');
      await executeMoves([currentLegal()[0]]);
      check($('homeMessage').textContent.includes('2/15 — Oh, that feels good!'),'next home');
      $('undoBtn').click();
      check($('homeMessage').classList.contains('hidden'),'undo home');
      selected = 0;
      await executeMoves(stackMoves(), true);
      check(state.offC===4 && activeLanding && activeLanding.buffer===landingSamples.homeData,'stack Home Base sound');
      settings.sound = false;
      state = openingState(); state.pts.fill(0); state.pts[0]=1; state.offC=14; state.pts[12]=-15;
      phase='moving'; setupSegment(CREAM,[4,5],'normal');
      await executeMoves([currentLegal()[0]]);
      check(phase==='turnDone' && !wins.cream,'early win');
      $('undoBtn').click();
      check(state.offC===14,'undo bear off');
      await finish(1);
      check(phase==='over' && wins.cream===1,'win');
    });
    assert.deepEqual(errors, []);
  });
}
