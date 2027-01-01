// Bloomtopia Web — Lab, Shop, and Task Center (Pages A)
(function () {
  const BT = window.BT;
  const t = BT.t;
  const esc = BT.esc;

  // ==========================================================================
  // 1. GENETICS LAB
  // ==========================================================================
  BT.labBody = function (body) {
    BT.lab = Object.assign({ sub: 'cross', a: null, b: null, picking: null, items: [], preview: null, previewing: false, pickTab: 'blooms' }, BT.lab || {}, body || {});
  };
  BT.labBody();

  function crossRequestBody() {
    if (window.BT && BT.crossRequestBodyEnhanced) return BT.crossRequestBodyEnhanced();
    const L = BT.lab;
    const body = { parentAKey: L.a.key, parentBKey: L.b.key };
    if (L.a.specimenId) body.parentASpecimenId = L.a.specimenId;
    if (L.b.specimenId) body.parentBSpecimenId = L.b.specimenId;
    if (L.items && L.items.length) body.items = L.items;
    return body;
  }

  BT.pages.lab = function () {
    BT.loadModule('breedingResearch', () => BT.api('GET', '/breeding/research'));
    const b = view.breeding || {};
    const L = BT.lab;
    const sub = L.sub || 'cross';

    const subTabs = `<div class="bt-seg" style="margin-bottom:18px">
      <button type="button" class="bt-seg-btn ${sub === 'cross' ? 'active' : ''}" data-ga="lab-sub" data-sub="cross">🧬 ${t('亲本杂交')}</button>
      <button type="button" class="bt-seg-btn ${sub === 'research' ? 'active' : ''}" data-ga="lab-sub" data-sub="research">🔬 ${t('配方研究台')}</button>
      <button type="button" class="bt-seg-btn ${sub === 'seeds' ? 'active' : ''}" data-ga="lab-sub" data-sub="seeds">🌱 ${t('我的种子库')} (${(b.seeds || []).filter((s) => !s.consumedAt).length})</button>
    </div>`;

    let body = '';
    if (sub === 'cross') body = renderCrossTab(b);
    else if (sub === 'research') body = renderResearchTab();
    else body = renderLabSeedsTab(b);

    return `
      <div class="bt-banner" style="background-image:url('./assets/ui/breeding-banner.jpg')">
        <div>
          <div class="bt-badge bt-badge-gold" style="margin-bottom:8px">🧬 ${t('与 App 实时同步 · 遗传实验室')}</div>
          <h1>${t('遗传培育室')}</h1>
          <p>${t('收获的花朵与标本携带着独特基因。组合两朵花的基因，培育全新品种、冲击稀有与顶级品级。')}</p>
        </div>
      </div>
      ${subTabs}
      ${body}`;
  };

  function renderCrossTab(b) {
    if (window.BT && BT.renderCrossTabEnhanced) return BT.renderCrossTabEnhanced(b, renderPreviewBox);
    const L = BT.lab;
    const a = L.a, bb = L.b;
    const cost = Number(b.breedingCostCoins || 20);
    const readyJobs = (b.jobs || []).filter((j) => new Date(j.finishesAt).getTime() <= BT.now());
    const slotData = b.breedingSlots || { owned: 1, max: 3, slots: [] };
    const breedingItems = b.breedingItems || [];
    const boosterOwned = ((view.inventory?.items || []).find((i) => i.itemKey === 'breeding_booster') || {}).quantity || 0;

    const parentSlot = (label, obj, key) => {
      if (!obj) {
        return `<button type="button" class="bt-parent-slot ${L.picking === key ? 'picking' : ''}" data-ga="lab-pick-parent" data-slot="${key}" data-guide-id="parent-${key}">
          <div style="font-size:38px;margin-bottom:8px;opacity:.65">＋</div>
          <div style="font-weight:700;color:var(--bt-gold-bright)">${label}</div>
          <div class="bt-muted" style="font-size:12px;margin-top:4px">${t('点击选择花朵或标本')}</div>
        </button>`;
      }
      return `<div class="bt-parent-slot filled" style="position:relative">
        <div style="font-size:11px;color:var(--bt-gold);font-weight:700;letter-spacing:1px">${label}</div>
        <div class="bt-parent-art">${BT.avatar(obj.key, { size: 106, traits: obj.traits, grade: obj.grade })}</div>
        <div style="font-weight:700;font-size:14px">${esc(BT.flowerTitle(obj.key, obj.name))}</div>
        <div class="bt-muted" style="font-size:11.5px;margin-top:4px">${obj.specimenId ? `${t('标本')} · ${obj.grade ? BT.gradeName(obj.grade) : ''} ${t('品质')} ${obj.quality || ''}` : `${t('消耗鲜花 ×1')}`}</div>
        <div class="bt-row" style="justify-content:center;margin-top:8px;gap:6px">
          <button type="button" class="bt-btn bt-btn-xs" data-ga="lab-pick-parent" data-slot="${key}">${t('更换')}</button>
          <button type="button" class="bt-btn bt-btn-xs bt-btn-ghost" data-ga="lab-clear-parent" data-slot="${key}">${t('移除')}</button>
        </div>
      </div>`;
    };

    return `<div class="bt-grid" style="grid-template-columns:repeat(auto-fit,minmax(320px,1fr));gap:18px;align-items:start">
      <div style="display:flex;flex-direction:column;gap:18px">
        <div class="bt-card bt-card-pad" data-guide-id="lab-cross-panel">
          <div class="bt-between" style="margin-bottom:14px">
            <h3 class="bt-card-title" style="font-size:17px">${t('选择两位亲本')}</h3>
            <span class="bt-muted" style="font-size:12px">${b.consecutiveFailures ? t('保底加成 +{0}%（连失 {1} 次）', [b.pityBonus || 0, b.consecutiveFailures]) : ''}</span>
          </div>
          <div class="bt-parents-row">
            ${parentSlot(t('亲本 A · 母本'), a, 'a')}
            <div style="font-family:var(--bt-serif);font-size:28px;color:var(--bt-gold);text-align:center">×</div>
            ${parentSlot(t('亲本 B · 父本'), bb, 'b')}
          </div>
          <p class="bt-muted" style="font-size:11.5px;margin:10px 0 0">${t('提示：使用鲜花作为亲本会消耗 1 朵对应花朵库存；使用标本作为亲本会消耗 1 份标本并保留其基因。新手前 3 次培育加速至 5 分钟内完成。')}</p>

          <div style="margin-top:16px">
            <div class="bt-between" style="margin-bottom:8px">
              <span style="font-weight:700;font-size:13px">✨ ${t('杂交增益道具（可选）')}</span>
              <span class="bt-muted" style="font-size:11px">${t('点击使用已拥有的道具，或花金币购买使用')}</span>
            </div>
            <div style="display:flex;flex-wrap:wrap;gap:8px;padding-bottom:6px">
              ${breedingItems.slice(0, 14).map((it) => {
                const active = L.items.includes(it.key);
                return `<button type="button" class="bt-pill-select ${active ? 'active' : ''}" style="max-width:100%;text-align:left" data-ga="lab-toggle-item" data-key="${esc(it.key)}" data-owned="${it.owned}" title="${esc(it.description)}">
                  ${active ? '✓ ' : ''}${esc(it.name)} <span class="bt-muted">×${it.owned || 0}</span>
                </button>`;
              }).join('')}
            </div>
          </div>

          ${L.preview ? renderPreviewBox(L.preview) : ''}

          <div class="bt-row" style="margin-top:18px;justify-content:space-between">
            <div style="font-size:13px">${BT.curSymbol('coins')} <b class="bt-gold-text">${cost}</b> ${t('金币 / 次')}</div>
            <div class="bt-row" style="gap:8px">
              <button type="button" class="bt-btn" data-ga="lab-preview" ${!a || !bb ? 'disabled' : ''}>${t('预览概率')}</button>
              <button type="button" class="bt-btn bt-btn-primary bt-btn-lg" data-ga="lab-cross" data-guide-id="lab-cross-btn" ${!a || !bb ? 'disabled' : ''}>🧬 ${t('开始培育')}</button>
            </div>
          </div>
        </div>

        <div class="bt-card">
          <div class="bt-card-head">
            <h3 class="bt-card-title">🧪 ${t('培育舱')} <span class="bt-badge bt-badge-gold">${t('舱位 {0}/{1}', [slotData.owned || 1, slotData.max || 3])}</span></h3>
            ${readyJobs.length ? `<span class="bt-badge bt-badge-jade">${t('{0} 份可领取', [readyJobs.length])}</span>` : ''}
          </div>
          <div class="bt-card-pad" style="padding-top:14px">
            <div class="bt-grid bt-grid-3 bt-grid-mobile-2">
              ${(slotData.slots || []).map((sl) => {
                const j = sl.job || (b.jobs || []).find((x) => Number(x.slot) === Number(sl.slot));
                if (!sl.unlocked) {
                  return `<div class="bt-card" style="padding:14px;background:rgba(0,0,0,.18);text-align:center">
                    <div style="font-size:28px;margin-bottom:6px">🔒</div>
                    <div style="font-weight:700;font-size:13px;margin-bottom:6px">${t('舱位 {0}', [sl.slot])}</div>
                    <div class="bt-muted" style="font-size:11.5px;margin-bottom:10px">${t('扩充培育舱位')}</div>
                    <button type="button" class="bt-btn bt-btn-xs bt-btn-primary" data-ga="lab-buy-slot" data-slot="${sl.slot}" ${Number(view.wallet?.stardust || 0) < Number(sl.costStardust || 0) ? '' : ''}>✦ ${esc(sl.costStardust)} ${t('解锁')}</button>
                  </div>`;
                }
                if (!j) {
                  return `<div class="bt-card" style="padding:16px;text-align:center;background:rgba(255,255,255,.03)">
                    <div style="font-size:30px;margin-bottom:8px;opacity:.55">🌱</div>
                    <div class="bt-muted" style="font-size:12px">${t('舱位 {0} · 空闲中', [sl.slot])}</div>
                  </div>`;
                }
                const finish = new Date(j.finishesAt).getTime();
                const start = new Date(j.startedAt).getTime();
                const ready = finish <= BT.now() || j.status === 'SUCCESS';
                return `<div class="bt-card" style="padding:14px;background:rgba(232,199,120,.06);border-color:${ready ? 'rgba(232,199,120,.55)' : 'rgba(255,255,255,.1)'}" data-bt-finish="${finish}" data-bt-start="${start}" data-bt-auto-reload="1">
                  <div class="bt-between" style="margin-bottom:8px">
                    <span class="bt-badge ${ready ? 'bt-badge-gold' : ''}">${ready ? t('可领取') : t('培育中')}</span>
                    <span style="font-size:12px;color:var(--bt-gold-bright);font-weight:700" data-bt-count>${ready ? t('可领取') : BT.dur(finish - BT.now())}</span>
                  </div>
                  <div class="bt-row" style="justify-content:center;gap:4px;margin:6px 0">
                    <span style="width:42px;height:42px;display:inline-flex">${flowerSvg(j.parentAKey, { stage: 'bloom', animated: false })}</span>
                    <span class="bt-gold-text">×</span>
                    <span style="width:42px;height:42px;display:inline-flex">${flowerSvg(j.parentBKey, { stage: 'bloom', animated: false })}</span>
                  </div>
                  <div class="bt-muted" style="font-size:11px;text-align:center;margin-bottom:8px">${esc(j.parentAName)} × ${esc(j.parentBName)}</div>
                  <div class="bt-progress gold" style="margin-bottom:10px"><i style="width:0%"></i></div>
                  <div class="bt-row" style="justify-content:center;gap:6px">
                    ${ready ? `<button type="button" class="bt-btn bt-btn-xs bt-btn-primary" data-ga="lab-claim" data-id="${esc(j.id)}">${t('领取结果')}</button>`
                      : `<button type="button" class="bt-btn bt-btn-xs" data-ga="lab-speedup" data-id="${esc(j.id)}">${t('速生花露')} (${boosterOwned})</button>`}
                  </div>
                </div>`;
              }).join('')}
            </div>
          </div>
        </div>
      </div>

      <div class="bt-card">
        <div class="bt-card-head">
          <h3 class="bt-card-title">📜 ${t('已解锁培育配方')}</h3>
          <span class="bt-badge">${(b.recipes || []).length} ${t('种')}</span>
        </div>
        <div class="bt-card-pad" style="max-height:760px;overflow-y:auto">
          ${(b.recipes || []).length ? `<div style="display:flex;flex-direction:column;gap:8px">
            ${(b.recipes || []).map((r) => `<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;padding:9px 11px;border-radius:12px;background:rgba(255,255,255,.035)">
              <div style="display:flex;align-items:center;gap:6px;min-width:0;font-size:12px">
                <span style="width:28px;height:28px;display:inline-flex">${flowerSvg(r.parentAKey, { stage: 'bloom', animated: false })}</span>
                <span class="bt-muted">×</span>
                <span style="width:28px;height:28px;display:inline-flex">${flowerSvg(r.parentBKey, { stage: 'bloom', animated: false })}</span>
                <span class="bt-gold-text">→</span>
                <span style="width:32px;height:32px;display:inline-flex">${flowerSvg(r.offspringKey, { stage: 'bloom', animated: false })}</span>
              </div>
              <div style="text-align:right;min-width:0">
                <div style="font-size:12px;font-weight:700;color:var(--bt-gold-bright)">${esc(r.offspringName)}</div>
                <div class="bt-muted" style="font-size:10.5px">${esc(r.parentAName)} × ${esc(r.parentBName)}</div>
              </div>
              <button type="button" class="bt-btn bt-btn-xs bt-btn-ghost" data-ga="lab-use-recipe" data-a="${esc(r.parentAKey)}" data-b="${esc(r.parentBKey)}">${t('填入')}</button>
            </div>`).join('')}
          </div>` : `<div class="bt-empty">${t('培育新品种即可解锁更多配方记录')}</div>`}
        </div>
      </div>
    </div>`;
  }

  function renderPreviewBox(p) {
    if (p.__error) return `<div class="bt-badge bt-badge-danger" style="margin-top:14px">${esc(p.__error)}</div>`;
    const rate = p.successRate !== undefined ? Math.round(Number(p.successRate) * (Number(p.successRate) <= 1 ? 100 : 1)) : null;
    const mut = p.mutationRate !== undefined ? Math.round(Number(p.mutationRate) * (Number(p.mutationRate) <= 1 ? 100 : 1)) : null;
    return `<div class="bt-card" style="margin-top:14px;padding:13px 15px;background:rgba(127,224,173,.08);border-color:rgba(127,224,173,.3)">
      <div class="bt-row" style="gap:16px;justify-content:space-between">
        ${rate !== null ? `<div><div class="bt-muted" style="font-size:11px">${t('杂交成功率')}</div><b class="bt-mint-text" style="font-size:20px">${rate}%</b></div>` : ''}
        ${mut !== null ? `<div><div class="bt-muted" style="font-size:11px">${t('基因突变率')}</div><b class="bt-gold-text" style="font-size:20px">${mut}%</b></div>` : ''}
        ${p.durationSeconds ? `<div><div class="bt-muted" style="font-size:11px">${t('培育耗时')}</div><b style="font-size:15px">${esc(BT.longDur(p.durationSeconds))}</b></div>` : ''}
        ${p.targetName || p.offspringName ? `<div><div class="bt-muted" style="font-size:11px">${t('可能结种')}</div><b>${esc(p.targetName || p.offspringName)}</b></div>` : ''}
      </div>
      ${(p.warnings || p.notes || []).length ? `<div class="bt-muted" style="font-size:11.5px;margin-top:8px">${(p.warnings || p.notes).map(esc).join(' · ')}</div>` : ''}
    </div>`;
  }

  function renderResearchTab() {
    const data = BT.cache.breedingResearch;
    if (!data) return `<div class="bt-grid bt-grid-2"><div class="bt-skeleton"></div><div class="bt-skeleton"></div></div>`;
    if (data.__error) return `<div class="bt-empty">${esc(data.__error)}</div>`;
    const recipes = data.recipes || data.researchRecipes || data.items || [];
    const jobs = data.jobs || [];
    const mats = data.materials || data.itemsOwned || [];
    const keys = Object.keys(data);
    return `<div style="display:flex;flex-direction:column;gap:18px">
      ${jobs.length ? `<div class="bt-card bt-card-pad">
        <h3 class="bt-card-title" style="font-size:16px;margin-bottom:12px">⏳ ${t('进行中的研究')}</h3>
        <div class="bt-grid bt-grid-3 bt-grid-mobile-2">
          ${jobs.map((j) => {
            const finish = new Date(j.finishesAt || 0).getTime();
            const ready = finish <= BT.now() || j.status === 'READY' || j.status === 'COMPLETED';
            return `<div class="bt-card" style="padding:14px" ${finish ? `data-bt-finish="${finish}" data-bt-start="${new Date(j.startedAt || Date.now()).getTime()}"` : ''}>
              <div style="font-weight:700;margin-bottom:6px">${esc(j.title || j.recipeName || j.offspringName || t('研究课题'))}</div>
              <div class="bt-muted" style="font-size:12px;margin-bottom:10px">${finish ? `<span data-bt-count>${ready ? t('已完成') : BT.dur(finish - BT.now())}</span>` : (j.status || '')}</div>
              <div class="bt-row" style="gap:6px">
                ${ready ? `<button type="button" class="bt-btn bt-btn-xs bt-btn-primary" data-ga="research-claim" data-id="${esc(j.id)}">${t('领取研究')}</button>` : `<button type="button" class="bt-btn bt-btn-xs" data-ga="research-speedup" data-id="${esc(j.id)}">${t('加速')}</button>`}
              </div>
            </div>`;
          }).join('')}
        </div>
      </div>` : ''}
      <div class="bt-card">
        <div class="bt-card-head">
          <h3 class="bt-card-title">🔬 ${t('神秘配方研究')}</h3>
          <span class="bt-badge">${recipes.length}</span>
        </div>
        <div class="bt-card-pad">
          ${recipes.length ? `<div class="bt-grid bt-grid-2">
            ${recipes.slice(0, 40).map((r) => {
              const id = r.recipeId || r.id;
              const title = r.offspringName || r.targetName || r.name || r.title || t('未解配方');
              return `<div class="bt-card" style="padding:15px;background:rgba(255,255,255,.03)">
                <div class="bt-between" style="margin-bottom:8px">
                  <span style="font-weight:700;color:var(--bt-gold-bright)">${esc(title)}</span>
                  ${r.unlocked || r.discovered ? `<span class="bt-badge bt-badge-jade">${t('已解锁')}</span>` : `<span class="bt-badge">${t('研究中')}</span>`}
                </div>
                <p class="bt-muted" style="font-size:12px;margin:0 0 10px">${esc(r.description || r.hint || (r.parentAName && r.parentBName ? `${r.parentAName} × ${r.parentBName}` : ''))}</p>
                <div class="bt-row" style="gap:6px">
                  <button type="button" class="bt-btn bt-btn-xs" data-ga="research-clue" data-id="${esc(id || '')}">${t('研究线索')}</button>
                  <button type="button" class="bt-btn bt-btn-xs bt-btn-primary" data-ga="research-synthesize" data-id="${esc(id || '')}">${t('合成配方')}</button>
                </div>
              </div>`;
            }).join('')}
          </div>` : `<div class="bt-empty">${t('暂无更多可研究的神秘配方（数据字段：')} ${esc(keys.join(', '))}）</div>`}
        </div>
      </div>
    </div>`;
  }

  function renderLabSeedsTab(b) {
    const seeds = (b.seeds || []).filter((s) => !s.consumedAt);
    return `<div class="bt-card">
      <div class="bt-card-head">
        <h3 class="bt-card-title">🌱 ${t('未播种的专属种子')}</h3>
        <span class="bt-muted" style="font-size:12px">${t('种子可直接在花园种下，钻石种子仅限温室')}</span>
      </div>
      <div class="bt-card-pad">
        ${seeds.length ? `<div class="bt-grid bt-grid-4 bt-grid-mobile-2">
          ${seeds.map((sd) => {
            const diamond = sd.grade === 'LEGENDARY';
            return `<div class="bt-card" style="padding:14px;text-align:center;background:rgba(255,255,255,.03)">
              <div style="height:86px;display:grid;place-items:center;margin-bottom:6px">${BT.avatar(sd.speciesKey, { size: 84, traits: sd.traits })}</div>
              <div style="font-weight:700;font-size:13.5px;color:var(--bt-gold-bright)">${esc(BT.flowerTitle(sd.speciesKey, sd.speciesName))}</div>
              <div class="bt-row" style="justify-content:center;gap:4px;margin:6px 0">${sd.grade ? BT.gradeBadge(sd.grade) : ''}<span class="bt-badge">${t('品质 {0}', [sd.quality || 80])}</span><span class="bt-badge">G${sd.generation || 1}</span></div>
              <div class="bt-muted" style="font-size:10.5px;margin-bottom:10px">${diamond ? t('💎 仅限温室无盆种植') : t('普通花盆即可种植')}</div>
              <button type="button" class="bt-btn bt-btn-xs bt-btn-primary bt-btn-block" data-ga="lab-sow-seed" data-seed-id="${esc(sd.id)}" data-species="${esc(sd.speciesKey)}" data-grade="${esc(sd.grade || '')}">🌱 ${t('去种下')}</button>
            </div>`;
          }).join('')}
        </div>` : `<div class="bt-empty">${t('还没有专属种子，去「亲本杂交」培育第一颗新品种种子吧！')}</div>`}
      </div>
    </div>`;
  }

  BT.modals.parentPicker = (m) => {
    const b = view.breeding || {};
    const L = BT.lab;
    const tab = L.pickTab || 'blooms';
    let list = [];
    if (tab === 'specimens') {
      list = (b.specimens || []).map((sp) => ({ key: sp.flowerKey, name: sp.flowerName, specimenId: sp.id, quality: sp.quality, grade: sp.grade, generation: sp.generation }));
    } else {
      list = (b.blooms || []).filter((x) => Number(x.quantity) > 0).map((x) => ({ key: x.flowerKey, name: x.flowerName, qty: x.quantity }));
      if (!list.length) {
        // Allow choosing codex discovered species so user sees hint to get blooms
        list = (view.codex?.flowers || []).filter((f) => f.discovered).slice(0, 24).map((f) => ({ key: f.key, name: f.name, qty: 0 }));
      }
    }
    const body = `
      <div class="bt-seg" style="margin-bottom:14px">
        <button type="button" class="bt-seg-btn ${tab === 'blooms' ? 'active' : ''}" data-ga="lab-pick-tab" data-tab="blooms">🌸 ${t('鲜花库存')}</button>
        <button type="button" class="bt-seg-btn ${tab === 'specimens' ? 'active' : ''}" data-ga="lab-pick-tab" data-tab="specimens">🏺 ${t('花之标本')} (${(b.specimens || []).length})</button>
      </div>
      <p class="bt-muted" style="font-size:12px;margin:0 0 12px">${tab === 'blooms' ? t('选择鲜花库存中的花朵（每次培育消耗 1 朵）。鲜花可通过收获花朵或商店购买获得。') : t('使用收获保留的标本亲本，完整继承基因与个体性状。')}</p>
      ${list.length ? `<div class="bt-pick-grid">${list.map((item, i) => `<button type="button" class="bt-pick-cell" data-ga="lab-choose-parent" data-qty="${item.qty !== undefined ? item.qty : 1}" data-key="${esc(item.key)}" data-name="${esc(item.name || '')}" data-specimen-id="${esc(item.specimenId || '')}" data-quality="${item.quality || ''}" data-grade="${esc(item.grade || '')}">
        <div class="bt-pick-cell-art">${BT.avatar(item.key, { size: 60, traits: item.traits })}</div>
        <div style="font-weight:700">${esc(BT.flowerTitle(item.key, item.name))}</div>
        <div class="bt-muted" style="font-size:10.5px;margin-top:3px">${item.specimenId ? `${item.grade ? BT.gradeName(item.grade) : ''} · ${item.quality}` : item.qty > 0 ? `${t('库存')} ×${item.qty}` : t('库存 0 · 点击查看怎么获得 ›')}</div>
      </button>`).join('')}</div>` : `<div class="bt-empty">${t('暂时没有可用的亲本，去花园收获花朵或商店购买鲜花吧！')}</div>`}`;
    return BT.modalShell(t('选择亲本花材'), body, `<button type="button" class="bt-btn" data-ga="close-modal">${t('取消')}</button>`);
  };

  // Lab actions
  BT.actions['lab-sub'] = (el) => { BT.lab.sub = el.dataset.sub; BT.renderContent(); };
  BT.actions['lab-pick-parent'] = (el) => { BT.lab.picking = el.dataset.slot; BT.openModal({ type: 'parentPicker' }); };
  BT.actions['lab-clear-parent'] = (el) => { BT.lab[el.dataset.slot] = null; BT.lab.preview = null; BT.renderContent(); };
  BT.actions['lab-pick-tab'] = (el) => { BT.lab.pickTab = el.dataset.tab; BT.renderModals(); };
  BT.actions['lab-choose-parent'] = (el) => {
    const slot = BT.lab.picking || 'a';
    const obj = { key: el.dataset.key, name: el.dataset.name };
    if (el.dataset.specimenId) { obj.specimenId = el.dataset.specimenId; obj.quality = el.dataset.quality; obj.grade = el.dataset.grade; }
    else if (el.dataset.grade) obj.grade = el.dataset.grade;
    BT.lab[slot] = obj;
    BT.lab.preview = null;
    BT.closeModal();
    BT.renderContent();
  };
  BT.actions['lab-toggle-item'] = async (el) => {
    const key = el.dataset.key;
    const idx = BT.lab.items.indexOf(key);
    if (idx >= 0) { BT.lab.items.splice(idx, 1); BT.lab.preview = null; BT.renderContent(); return; }
    if (Number(el.dataset.owned || 0) <= 0) {
      await BT.act(() => apiAdapter.buy(key, 1), t('道具已购买并自动加入本次杂交'));
      BT.lab.items.push(key);
      BT.lab.preview = null;
      BT.renderAll();
      return;
    }
    BT.lab.items.push(key);
    BT.lab.preview = null;
    BT.renderContent();
  };
  BT.actions['lab-preview'] = async () => {
    if (!BT.lab.a || !BT.lab.b) return;
    BT.lab.previewing = true;
    try {
      const res = await BT.api('POST', '/breeding/preview', crossRequestBody());
      BT.lab.preview = res || { ok: true };
    } catch (err) {
      BT.lab.preview = { __error: BT.friendlyError(err.message) };
    }
    BT.lab.previewing = false;
    BT.renderContent();
  };
  BT.actions['lab-cross'] = async () => {
    if (!BT.lab.a || !BT.lab.b) return;
    const items = BT.lab.items.slice();
    const aKey = BT.lab.a.key || BT.lab.a.speciesKey || null;
    const bKey = BT.lab.b.key || BT.lab.b.speciesKey || null;
    const ok = await BT.act(
      () => BT.api('POST', '/breeding/cross', crossRequestBody()),
      t('培育已开始！胚珠正在孕育新的生命'),
      { after: async () => {
        try { window.BloomAnalytics?.trackEvent('breed', { parentA: aKey, parentB: bKey }); } catch (e) {}
        window.BloomGuides?.onLabCrossed?.();
        if (window.BTGuide) BTGuide.notify('cross');
      } }
    );
    if (ok) { BT.lab.items = []; BT.lab.preview = null; BT.renderAll(); }
  };
  BT.actions['lab-claim'] = async (el) => {
    const res = await BT.act(() => apiAdapter.claimBreedingJob(el.dataset.id), null, { keepModal: true });
    if (res) {
      BT.openModal({ type: 'breedResult', res });
      BT.renderAll();
    } else {
      BT.renderAll();
    }
  };
  BT.actions['lab-speedup'] = async (el) => {
    const booster = ((view.inventory?.items || []).find((i) => i.itemKey === 'breeding_booster') || {}).quantity || 0;
    if (Number(booster) <= 0) {
      await BT.act(() => apiAdapter.buy('breeding_booster', 1), t('已购买速生花露并为你加速培育'), { after: () => apiAdapter.speedUpBreedingJob(el.dataset.id) });
      return;
    }
    await BT.act(() => apiAdapter.speedUpBreedingJob(el.dataset.id), t('速生花露生效，培育时间已缩短一半'));
  };
  BT.actions['lab-buy-slot'] = async (el) => {
    await BT.act(() => BT.api('POST', '/breeding/slots/purchase', { slot: Number(el.dataset.slot) }), t('培育舱位已解锁！'));
  };
  BT.actions['lab-use-recipe'] = (el) => {
    BT.lab.a = { key: el.dataset.a, name: flowerName(el.dataset.a) };
    BT.lab.b = { key: el.dataset.b, name: flowerName(el.dataset.b) };
    BT.lab.preview = null;
    BT.renderContent();
    toast(t('已填入配方亲本，若库存足够即可开始培育'));
  };
  BT.actions['lab-sow-seed'] = (el) => {
    BT.state.armedSeed = { kind: 'bag', seedId: el.dataset.seedId, flowerKey: el.dataset.species, grade: el.dataset.grade || null };
    BT.state.tray = 'seeds';
    BT.state.seedBagTab = 'seeds';
    if (el.dataset.grade === 'LEGENDARY') { BT.state.zone = 'greenhouse'; window.currentZone = 'greenhouse'; }
    BT.go('garden');
  };
  BT.actions['research-clue'] = (el) => BT.act(() => BT.api('POST', '/breeding/research/clue', { recipeId: el.dataset.id }), t('研究线索已完成'), { after: () => BT.ensure('breedingResearch', () => BT.api('GET', '/breeding/research'), { force: true }) }).then(() => BT.renderAll());
  BT.actions['research-synthesize'] = (el) => BT.act(() => BT.api('POST', '/breeding/research/synthesize', { recipeId: el.dataset.id }), t('配方合成已开始'), { after: () => BT.ensure('breedingResearch', () => BT.api('GET', '/breeding/research'), { force: true }) }).then(() => BT.renderAll());
  BT.actions['research-claim'] = (el) => BT.act(() => BT.api('POST', `/breeding/research/jobs/${encodeURIComponent(el.dataset.id)}/claim`, {}), t('研究奖励已领取'), { after: () => BT.ensure('breedingResearch', () => BT.api('GET', '/breeding/research'), { force: true }) }).then(() => BT.renderAll());
  BT.actions['research-speedup'] = (el) => BT.act(() => BT.api('POST', `/breeding/research/jobs/${encodeURIComponent(el.dataset.id)}/speedup`, {}), t('研究已加速'), { after: () => BT.ensure('breedingResearch', () => BT.api('GET', '/breeding/research'), { force: true }) }).then(() => BT.renderAll());

  BT.modals.breedResult = (m) => {
    const r = m.res || {};
    const ok = r.outcome === 'SUCCESS' && r.seed;
    const sd = r.seed || {};
    const body = ok
      ? `<div style="text-align:center;padding:8px 0">
          <div class="bt-harvest-art" style="width:150px;height:160px">${BT.avatar(sd.speciesKey, { size: 150, traits: sd.traits, grade: sd.grade })}</div>
          <div style="font-family:var(--bt-serif);font-size:22px;font-weight:700;color:var(--bt-gold-bright)">${esc(BT.flowerTitle(sd.speciesKey, sd.speciesName))}</div>
          <div class="bt-row" style="justify-content:center;margin-top:8px">${sd.grade ? BT.gradeBadge(sd.grade) : ''}<span class="bt-badge">品质 ${sd.quality || 80}</span><span class="bt-badge">G${sd.generation || 1}</span></div>
          <p class="bt-muted" style="margin-top:12px">${esc(r.message || '')}</p>
        </div>`
      : `<div style="text-align:center;padding:18px 0"><div style="font-size:46px;margin-bottom:10px">🥀</div><p style="color:var(--bt-text-dim);font-size:15px">${esc(r.message || t('这次杂交未能结籽，保底值已提升，下次更有希望！'))}</p></div>`;
    const foot = `<button type="button" class="bt-btn" data-ga="close-modal">${t('收下结果')}</button>
      ${ok ? `<button type="button" class="bt-btn bt-btn-primary" data-ga="breed-sow-now" data-seed-id="${esc(sd.id || '')}" data-species="${esc(sd.speciesKey || '')}" data-grade="${esc(sd.grade || '')}">🌱 ${t('立即种下')}</button>` : ''}`;
    return BT.modalShell(ok ? t('杂交成功！新品种诞生') : t('培育结果'), body, foot);
  };
  BT.actions['breed-sow-now'] = (el) => BT.actions['lab-sow-seed'](el);

  // ==========================================================================
  // 2. SHOP
  // ==========================================================================
  const SHOP_CATS = [
    { id: 'SEED', label: '种子' },
    { id: 'FLOWER_POT', label: '花盆' },
    { id: 'BLOOM', label: '鲜花' },
    { id: 'FERTILIZER', label: '肥料与道具' },
    { id: 'DECORATION', label: '花园摆件' },
  ];

  BT.pages.shop = function () {
    const cat = BT.state.shopFilter || 'SEED';
    const q = (BT.state.shopSearch || '').trim().toLowerCase();
    const all = view.shop?.items || [];
    const items = all.filter((i) => {
      if (i.itemType !== cat) return false;
      if (cat === 'FERTILIZER' && i.key.startsWith('element_')) return BT.sub.fertType === 'element';
      if (cat === 'FERTILIZER' && BT.sub.fertType === 'element') return i.key.startsWith('element_');
      if (q) {
        const name = i.itemType === 'FLOWER_POT' ? BT.potName(i.key) : i.name;
        return String(name || '').toLowerCase().includes(q) || String(i.description || '').toLowerCase().includes(q);
      }
      return true;
    });
    if (cat === 'FLOWER_POT') {
      const rankOf = (it) => {
        const pe = BT.potEntry(it.key);
        const cur = it.currency || pe.currency || 'coins';
        const price = Number(it.price !== undefined && it.price !== null ? it.price : pe.price) || 0;
        return { star: cur === 'stardust' ? 1 : 0, price, order: BT.POTS.indexOf(pe) };
      };
      items.sort((a, b) => {
        const ra = rankOf(a), rb = rankOf(b);
        return (ra.star - rb.star) || (ra.price - rb.price) || (ra.order - rb.order);
      });
    }

    const dailyRewardBtn = `<button type="button" class="bt-btn bt-btn-sm bt-btn-primary" data-ga="daily-reward">🎁 ${t('季票/月卡礼遇')}</button>`;

    return `
      <div class="bt-banner" style="background-image:url('./assets/ui/banner-shop.jpg')">
        <div>
          <h1>🏡 ${t('花屿商店')}</h1>
          <p>${t('花盆永久解锁无限摆放 · 种子与鲜花充实花园 · 肥料与装饰打造你的梦想小院')}</p>
          <div class="bt-row" style="gap:8px">${dailyRewardBtn}<button type="button" class="bt-btn bt-btn-sm" data-ga="open-exchange-modal">✦ ${t('星辰兑换金币')}</button></div>
        </div>
      </div>
      <div class="bt-between" style="margin-bottom:14px;flex-wrap:wrap">
        <div class="bt-seg">
          ${SHOP_CATS.map((c) => `<button type="button" class="bt-seg-btn ${cat === c.id ? 'active' : ''}" data-ga="shop-cat" data-cat="${c.id}" ${c.id === 'FLOWER_POT' ? 'data-guide-id="shop-pots-tab"' : ''}>${t(c.label)}</button>`).join('')}
        </div>
        <div style="width:230px;max-width:100%">
          <input class="bt-input" id="bt-shop-search" placeholder="${t('搜索商品…')}" value="${esc(BT.state.shopSearch || '')}" data-ga-input="shop-search" />
        </div>
      </div>
      ${cat === 'FERTILIZER' ? `<div class="bt-row" style="margin-bottom:12px;gap:6px">
        <button type="button" class="bt-btn bt-btn-xs ${BT.sub.fertType !== 'element' ? 'bt-btn-primary' : ''}" data-ga="fert-sub" data-sub="normal">${t('肥料与培育道具')}</button>
        <button type="button" class="bt-btn bt-btn-xs ${BT.sub.fertType === 'element' ? 'bt-btn-primary' : ''}" data-ga="fert-sub" data-sub="element">${t('炼金元素')}</button>
      </div>` : ''}
      ${items.length ? `<div class="bt-shop-grid">
        ${items.map((it) => renderShopItemCard(it)).join('')}
      </div>` : `<div class="bt-empty">${t('没有找到匹配的商品')}</div>`}`;
  };

  BT.shopItemDesc = function (it) {
    if (!it) return '';
    if (it.key === 'fertilizer_growth') return t('对生长中的地块使用，减少剩余生长时间 15%。');
    if (it.key === 'fertilizer_bloom') return t('浓缩的盛放精华，减少剩余生长时间 30%。');
    return it.description || '';
  };

  function renderShopItemCard(it) {
    const isPot = it.itemType === 'FLOWER_POT';
    const pe = isPot ? BT.potEntry(it.key) : null;
    const cur = isPot ? (it.currency || pe.currency || 'coins') : it.currency;
    const price = isPot ? (it.price !== undefined && it.price !== null ? it.price : pe.price) : it.price;
    const bonus = isPot ? Number(pe.growthBonusPct || 0) : 0;
    const owned = Number(it.owned || 0);
    const name = isPot ? BT.potName(it.key) : it.name;
    const desc = isPot ? BT.potDesc(it.key) : BT.shopItemDesc(it);
    let art = '';
    if (isPot) art = `<img src="${BT.potImg(it.key)}" alt="${esc(name)}" loading="lazy" />`;
    else if (it.itemType === 'DECORATION') art = `<div style="width:100px;height:100px">${decorationSvg(it.key)}</div>`;
    else if (it.flowerKey) art = BT.avatar(it.flowerKey, { size: 96 });
    else art = `<div style="font-size:52px">${it.key === 'breeding_booster' ? '💧' : it.key.includes('stabilizer') ? '🧪' : it.key.includes('catalyst') ? '⚗️' : it.key.includes('element') ? '🔮' : it.key.includes('nutrient') ? '🌙' : '🌿'}</div>`;
    const bonusBadge = bonus > 0
      ? `<span class="pps-shop-bonus" style="position:absolute;top:0;left:0;z-index:2;font-size:10.5px;padding:2px 7px;border-radius:999px;background:rgba(32,22,58,.9);border:1px solid rgba(191,230,255,.55);color:#bfe6ff;font-weight:800">✦ ${esc(t('生长加速 +{0}%', [bonus]))}</span>`
      : '';

    return `<div class="bt-card bt-shop-item" ${isPot ? 'data-guide-id="shop-pot-card"' : ''} ${isPot ? `data-item-key="${esc(pe.key)}" data-pot-key="${esc(pe.key)}"` : ''}>
      <div class="bt-shop-art">
        ${art}
        ${bonusBadge}
        ${isPot && owned >= 1 ? `<span class="bt-badge bt-badge-jade" style="position:absolute;top:0;right:0">✓ ${t('已永久解锁')}</span>` : owned > 0 ? `<span class="bt-badge" style="position:absolute;top:0;right:0">${t('拥有')} ${owned}</span>` : ''}
      </div>
      <div style="font-weight:700;font-size:14.5px;color:var(--bt-gold-bright);margin-bottom:5px">${esc(name)}</div>
      <div class="bt-muted" style="font-size:11.5px;line-height:1.55;flex:1;margin-bottom:12px;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden">${esc(desc || '')}</div>
      <div class="bt-between">
        <span class="${cur === 'stardust' ? 'pps-price-stardust' : ''}" style="font-weight:800;font-size:14px;color:${cur === 'stardust' ? '#bfe6ff' : 'var(--bt-gold-bright)'}">${cur === 'stardust' ? '✦' : BT.curSymbol('coins')} ${esc(BT.num(price))}</span>
        ${isPot && owned >= 1
          ? `<button type="button" class="bt-btn bt-btn-xs" data-ga="go-place-pot" data-pot-key="${it.key}">${t('去摆盆')}</button>`
          : `<button type="button" class="bt-btn bt-btn-sm bt-btn-primary" data-ga="shop-buy-modal" data-key="${esc(it.key)}" ${isPot ? 'data-guide-id="buy-pot-btn"' : ''}>${t('购买')}</button>`}
      </div>
    </div>`;
  }

  BT.modals.buyItem = (m) => {
    const it = BT.shopItem(m.key);
    if (!it) return '';
    const isPot = it.itemType === 'FLOWER_POT';
    const qty = m.qty || 1;
    const unit = Number(it.price || 0);
    const bal = it.currency === 'stardust' ? Number(view.wallet?.stardust || 0) : Number(view.wallet?.coins || 0);
    const total = unit * qty;
    const name = isPot ? BT.potName(it.key) : it.name;
    const body = `<div style="text-align:center;margin-bottom:16px">
        <div style="height:110px;display:grid;place-items:center">${isPot ? `<img src="${BT.potImg(it.key)}" style="max-height:105px" alt="" />` : it.flowerKey ? BT.avatar(it.flowerKey, { size: 96 }) : `<div style="font-size:56px">🌿</div>`}</div>
        <div style="font-weight:700;font-size:18px;color:var(--bt-gold-bright)">${esc(name)}</div>
        <p class="bt-muted" style="font-size:12.5px;margin-top:6px">${esc(isPot ? BT.potDesc(it.key) : BT.shopItemDesc(it))}</p>
      </div>
      ${!isPot ? `<div class="bt-between" style="justify-content:center;gap:16px;margin:14px 0">
        <button type="button" class="bt-btn" data-ga="buy-qty" data-delta="-1" ${qty <= 1 ? 'disabled' : ''}>−</button>
        <b style="font-size:22px;min-width:50px;text-align:center">${qty}</b>
        <button type="button" class="bt-btn" data-ga="buy-qty" data-delta="1">＋</button>
        <button type="button" class="bt-btn bt-btn-sm" data-ga="buy-qty-set" data-qty="5">×5</button>
      </div>` : ''}
      <div class="bt-card" style="padding:12px 16px;background:rgba(0,0,0,.2)">
        <div class="bt-between"><span class="bt-muted">${t('总价')}</span><b class="bt-gold-text">${it.currency === 'stardust' ? '✦' : BT.curSymbol('coins')} ${BT.num(total)} ${it.currency === 'stardust' ? t('星辰') : t('金币')}</b></div>
        <div class="bt-between" style="margin-top:6px;font-size:12px"><span class="bt-muted">${t('当前余额')}</span><span class="${bal < total ? 'bt-badge bt-badge-danger' : ''}">${BT.num(bal)}</span></div>
      </div>`;
    return BT.modalShell(t('确认购买'), body, `<button type="button" class="bt-btn" data-ga="close-modal">${t('取消')}</button><button type="button" class="bt-btn bt-btn-primary bt-btn-lg" data-ga="shop-buy-confirm" data-key="${esc(it.key)}" data-qty="${qty}" ${bal < total ? 'disabled' : ''}>${t('确认购买')}</button>`);
  };

  BT.modals.walletExchange = () => {
    const rate = 50;
    const body = `<div class="bt-muted" style="margin-bottom:12px">${t('将星辰按比例兑换为金币（每日上限 20 星辰）')}：1 ✦ = ${BT.curSymbol('coins')} ${rate}</div>
      <label class="bt-label">${t('兑换星辰数量')}</label>
      <input type="number" id="bt-exch-amount" class="bt-input" value="5" min="1" max="20" />
      <div class="bt-muted" style="margin-top:10px;font-size:12px">${t('当前星辰')}：✦ ${esc(view.wallet?.stardust || 0)}</div>`;
    return BT.modalShell(t('星辰兑换金币'), body, `<button type="button" class="bt-btn" data-ga="close-modal">${t('取消')}</button><button type="button" class="bt-btn bt-btn-primary" data-ga="do-exchange">${t('确认兑换')}</button>`);
  };

  BT.actions['shop-cat'] = (el) => { BT.state.shopFilter = el.dataset.cat; BT.renderContent(); };
  BT.actions['fert-sub'] = (el) => { BT.sub.fertType = el.dataset.sub; BT.renderContent(); };
  BT.actions['shop-buy-modal'] = (el) => BT.openModal({ type: 'buyItem', key: el.dataset.key, qty: 1 });
  BT.actions['buy-qty'] = (el) => { if (BT.modal) { BT.modal.qty = Math.max(1, Math.min(99, (BT.modal.qty || 1) + Number(el.dataset.delta))); BT.renderModals(); } };
  BT.actions['buy-qty-set'] = (el) => { if (BT.modal) { BT.modal.qty = Number(el.dataset.qty); BT.renderModals(); } };
  BT.actions['shop-buy-confirm'] = async (el) => {
    const key = el.dataset.key, qty = Number(el.dataset.qty || 1);
    await BT.act(() => apiAdapter.buy(key, qty), t('购买成功，已放入你的花园仓库'));
  };
  BT.actions['go-place-pot'] = (el) => {
    BT.state.selectedPotKey = el.dataset.potKey;
    BT.state.tray = 'pots';
    BT.go('garden');
  };
  BT.actions['daily-reward'] = async () => {
    const r = await BT.act(() => BT.api('POST', '/store/daily-reward', {}), t('每日奖励已领取！'));
    if (r) BT.openModal({ type: 'simpleHtml', title: t('每日登录礼'), autoDismissMs: 2600, html: `<div style="text-align:center"><div style="font-size:44px;margin-bottom:10px">🎁</div><p style="color:var(--bt-gold-bright);font-size:16px">${BT.rewardHtml(r.rewards || r, false) || esc(r.message || t('已领取'))}</p></div>` });
  };
  BT.actions['open-exchange-modal'] = () => BT.openModal({ type: 'walletExchange' });
  BT.actions['do-exchange'] = async () => {
    const input = document.getElementById('bt-exch-amount');
    const amount = Math.max(1, Math.min(20, Number(input?.value || 1)));
    await BT.act(() => BT.api('POST', '/economy/exchange', { from: 'stardust', to: 'coins', amount }), t('兑换成功'));
  };

  // Search input live filtering (preserve focus)
  document.addEventListener('input', (ev) => {
    if (ev.target && ev.target.id === 'bt-shop-search') {
      const val = ev.target.value;
      BT.state.shopSearch = val;
      // Filter shop cards in place without losing focus
      const cards = document.querySelectorAll('.bt-shop-item');
      const q = val.trim().toLowerCase();
      cards.forEach((c) => {
        c.style.display = !q || c.textContent.toLowerCase().includes(q) ? '' : 'none';
      });
    }
  });

  // ==========================================================================
  // 3. TASK CENTER (Daily / Main / Side / Achievements / Tutorial)
  // ==========================================================================
  BT.pages.tasks = function () {
    const sub = BT.sub.tasks || 'daily';
    BT.loadModule('sideTasksPage', () => BT.api('GET', '/tasks/side'));
    if (sub === 'daily') BT.loadModule('riddleToday', () => BT.api('GET', '/minigame/riddle/today'));
    const td = BT.core.tasksToday;
    const prog = view.progression || { quests: [], summary: {} };
    const ach = view.achievements || { achievements: [], summary: {} };
    const tut = view.tutorial || { steps: [] };

    const tabs = [
      ['daily', '每日花事'],
      ['main', '主线任务'],
      ['side', '支线委托'],
      ['ach', '花匠成就'],
      ['tutorial', '新手修行'],
    ];

    let content = '';
    if (sub === 'daily') content = renderDailyTasks(td);
    else if (sub === 'main') content = renderQuestList(prog.quests || [], 'main');
    else if (sub === 'side') content = renderSideTasks(BT.cache.sideTasksPage || BT.core.side);
    else if (sub === 'ach') content = renderAchievements(ach);
    else content = renderTutorial(tut);

    return `
      <div class="bt-page-head">
        <div>
          <h1 class="bt-page-title">📜 ${t('任务中心')}</h1>
          <p class="bt-page-desc">${t('完成任务与成就，领取金币、星辰、花瓣与经验，逐步成为花屿最出色的花匠。')}</p>
        </div>
        <div class="bt-row">
          <button type="button" class="bt-btn bt-btn-primary" data-ga="task-claim-all-daily">✨ ${t('一键领取每日奖励')}</button>
        </div>
      </div>
      <div class="bt-seg" style="margin-bottom:18px">
        ${tabs.map(([k, label]) => `<button type="button" class="bt-seg-btn ${sub === k ? 'active' : ''}" data-ga="tasks-sub" data-sub="${k}">${t(label)}</button>`).join('')}
      </div>
      ${content}`;
  };

  function renderDailyTasks(td) {
    if (!td) {
      if (!BT.core.tasksToday) BT.loadCoreExtras(false).then(() => BT.renderAll());
      return `<div class="bt-skeleton" style="height:200px"></div>`;
    }
    const act = td.activity || { points: 0, maxPoints: 170, chests: [] };
    const wc = td.weeklyChest;
    return `<div style="display:flex;flex-direction:column;gap:18px">
      <div class="bt-card bt-card-pad">
        <div class="bt-between" style="margin-bottom:10px">
          <h3 class="bt-card-title" style="font-size:16px">🧺 ${t('活跃度宝箱')}</h3>
          <span class="bt-gold-text" style="font-weight:700">${act.points} / ${act.maxPoints}</span>
        </div>
        <div class="bt-progress gold" style="height:9px;margin-bottom:14px"><i style="width:${Math.min(100, (act.points / Math.max(1, act.maxPoints)) * 100)}%"></i></div>
        <div class="bt-grid" style="grid-template-columns:repeat(auto-fit,minmax(125px,1fr));gap:10px">
          ${(act.chests || []).map((c) => `<div style="padding:11px;border-radius:14px;background:${c.canClaim ? 'rgba(232,199,120,.16)' : 'rgba(255,255,255,.035)'};border:1px solid ${c.canClaim ? 'var(--bt-gold)' : 'rgba(255,255,255,.08)'};text-align:center">
            <div style="font-size:24px;margin-bottom:4px">${c.claimed ? '✅' : c.canClaim ? '🎁' : '🎀'}</div>
            <div style="font-weight:700;font-size:12.5px">${esc(c.title)}</div>
            <div class="bt-muted" style="font-size:10.5px;margin:3px 0 6px">${c.threshold} ${t('活跃度')}</div>
            <div style="margin-bottom:7px">${BT.rewardHtml(c.rewards, true)}</div>
            <button type="button" class="bt-btn bt-btn-xs ${c.canClaim ? 'bt-btn-primary' : ''} bt-btn-block" data-ga="task-chest" data-threshold="${c.threshold}" ${!c.canClaim ? 'disabled' : ''}>${c.claimed ? t('已领取') : c.canClaim ? t('开箱') : t('未达成')}</button>
          </div>`).join('')}
        </div>
        ${wc ? `<div class="bt-between" style="margin-top:14px;padding-top:12px;border-top:1px solid rgba(232,199,120,.12)">
          <div style="font-size:12.5px">🌙 <b>${t('每周历练宝箱')}</b> · ${t('进度')} ${wc.points || 0}/${wc.threshold}</div>
          <button type="button" class="bt-btn bt-btn-xs ${wc.canClaim ? 'bt-btn-primary' : ''}" data-ga="task-weekly-chest" ${!wc.canClaim ? 'disabled' : ''}>${wc.claimed ? t('已领取') : t('领取周宝箱')} (${BT.esc(String(wc.rewards?.stardust || 0))} ✦)</button>
        </div>` : ''}
      </div>
      <div class="bt-card">
        <div class="bt-card-head"><h3 class="bt-card-title">☀️ ${t('每日任务')}</h3><span class="bt-muted" style="font-size:12px">${t('明日 04:00 刷新')}</span></div>
        <div class="bt-card-pad">${renderQuestList(td.daily?.tasks || [], 'daily', true)}</div>
      </div>
      ${renderRiddleCard(td)}
    </div>`;
  }

  // 每日花语猜谜卡片：与 App 一致，未完成时明确提示可完成，完成后明显告知今日已答完
  function renderRiddleCard(td) {
    const rd = BT.cache.riddleToday;
    if (!rd) {
      if (!BT._promises.riddleToday) BT.loadModule('riddleToday', () => BT.api('GET', '/minigame/riddle/today'));
      return `<div class="bt-card bt-card-pad"><div class="bt-skeleton" style="height:140px"></div></div>`;
    }
    const total = Math.max(1, Number(rd.totalCount || 3));
    const answeredCount = Math.min(total, Number(rd.answeredCount || 0));
    const remaining = Math.max(0, total - answeredCount);
    const correctCount = Number(rd.correctCount || 0);
    const allDone = !!rd.answered;
    const q = rd.question || null;
    const res = rd.result || null;
    const banner = allDone
      ? `<div data-testid="tasks-riddle-done-banner" style="display:flex;align-items:center;gap:8px;padding:10px 12px;border-radius:12px;background:rgba(76,175,120,.16);border:1px solid rgba(130,225,170,.5);color:#b9f3d2;font-weight:800;font-size:13.5px;margin-bottom:12px">✅ ${t('今日 3 题已完成，明天再来')}<span style="margin-left:auto;font-weight:700;font-size:12px;opacity:.85">${t('答对 {0}/{1} 题', [correctCount, total])}</span></div>`
      : `<div data-testid="tasks-riddle-pending-banner" style="display:flex;align-items:center;gap:8px;padding:10px 12px;border-radius:12px;background:rgba(232,199,120,.14);border:1px solid rgba(232,199,120,.55);color:#ffe9b0;font-weight:800;font-size:13px;margin-bottom:12px">❗ ${t('待完成 · 今日还可作答 {0} 题，答对 2 题领花语礼', [remaining])}</div>`;
    const opts = ((q && q.options) || []).map((opt, oi) => {
      const isAnswer = allDone && res && Number(res.answerIndex) === oi;
      const isWrongSel = allDone && res && Number(res.selectedIndex) === oi && !isAnswer;
      const extra = isAnswer
        ? 'border-color:rgba(130,225,170,.75);background:rgba(76,175,120,.18);'
        : isWrongSel
          ? 'border-color:rgba(235,140,130,.75);background:rgba(210,90,80,.16);'
          : allDone ? 'opacity:.55;' : '';
      return `<button type="button" class="bt-btn" style="text-align:left;justify-content:flex-start;padding:10px 12px;height:auto;line-height:1.45;${extra}" data-ga="tasks-riddle-answer" data-key="${esc(q.key)}" data-index="${oi}" data-done="${allDone ? '1' : ''}" data-testid="tasks-riddle-opt-${oi}">${String.fromCharCode(65 + oi)}. ${esc(opt)}</button>`;
    }).join('');
    const resultHtml = allDone && res
      ? `<div data-testid="tasks-riddle-result" style="margin-top:10px;padding:10px 12px;border-radius:10px;font-size:12.5px;line-height:1.6;background:${res.correct ? 'rgba(76,175,120,.16)' : 'rgba(210,140,60,.16)'};color:${res.correct ? '#b9f3d2' : '#ffe0b5'}"><b>${res.correct ? t('答对啦！') : t('答错了 · 正确答案是 {0}', [String.fromCharCode(65 + Number(res.answerIndex || 0))])}</b>${res.explanation ? `<br/>${esc(res.explanation)}` : ''}</div>`
      : (q && q.hint ? `<div class="bt-muted" style="margin-top:8px;font-size:11.5px">${t('提示：{0}', [esc(q.hint)])}</div>` : '');
    const statusPill = allDone
      ? `<span class="bt-badge bt-badge-jade">${t('已完成')}</span>`
      : `<span class="bt-badge bt-badge-gold">${t('待完成')}</span>`;
    return `<div class="bt-card" data-testid="tasks-riddle-card">
      <div class="bt-card-head">
        <div>
          <h3 class="bt-card-title">💡 ${t('休闲角 · 每日花语猜谜')}</h3>
          <div class="bt-muted" style="font-size:12px;margin-top:4px">${allDone ? t('今日已答 {0}/{1} · 明天再来', [answeredCount, total]) : t('今日已答 {0}/{1} · 还差 {2} 题', [answeredCount, total, remaining])}</div>
        </div>
        <div class="bt-row" style="gap:8px;align-items:center">
          ${statusPill}
          <button type="button" class="bt-btn bt-btn-xs" data-ga="tasks-open-riddle">${t('查看 3 题礼')} ›</button>
        </div>
      </div>
      <div class="bt-card-pad">
        ${banner}
        ${q ? `<div style="font-weight:800;font-size:14px;color:var(--bt-text);line-height:1.55;margin-bottom:10px">${esc(q.question || '')}</div>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:8px">${opts}</div>${resultHtml}`
          : (!allDone ? `<div class="bt-muted">${t('今日题目准备中，稍后再来看看吧。')}</div>` : '')}
      </div>
    </div>`;
  }

  function renderQuestList(list, kind, inCard) {
    const sorted = list.slice().sort((a, b) => {
      const rank = (q) => (q.canClaim ? 0 : q.claimed ? 3 : q.unlocked === false ? 4 : 1);
      if (rank(a) !== rank(b)) return rank(a) - rank(b);
      return (a.sortOrder || 0) - (b.sortOrder || 0);
    });
    const rows = sorted.map((q) => {
      const progress = Number(q.progress || 0), target = Number(q.target || 1);
      const locked = q.unlocked === false;
      const done = q.claimed;
      const btn = done
        ? `<span class="bt-badge">${t('已领取')}</span>`
        : q.canClaim
          ? `<button type="button" class="bt-btn bt-btn-sm bt-btn-primary" data-ga="task-claim" data-kind="${kind}" data-key="${esc(q.key)}" data-threshold="${q.threshold || ''}">${t('领取奖励')}</button>`
          : locked
            ? `<span class="bt-badge">${t('未解锁')}</span>`
            : `<button type="button" class="bt-btn bt-btn-sm" data-ga="task-go" data-tab="${esc(q.actionTab || guessTaskTab(q.conditionType))}">${t('去完成')} ›</button>`;
      return `<div class="bt-card" style="padding:14px 16px;background:rgba(255,255,255,.03);margin-bottom:10px;border-color:${q.canClaim ? 'rgba(232,199,120,.48)' : 'rgba(255,255,255,.07)'}">
        <div class="bt-between" style="align-items:flex-start;gap:12px">
          <div style="flex:1;min-width:200px">
            <div class="bt-row" style="gap:8px">
              <span style="font-weight:700;font-size:14.5px;color:${q.canClaim ? 'var(--bt-gold-bright)' : 'var(--bt-text)'}">${esc(q.title)}</span>
              ${q.chapter ? `<span class="bt-badge">${t('第 {0} 章', [q.chapter])}</span>` : q.points ? `<span class="bt-badge bt-badge-jade">+${q.points} ${t('活跃')}</span>` : ''}
            </div>
            <div class="bt-muted" style="font-size:12px;margin:4px 0 8px">${esc(q.description || '')}</div>
            <div style="max-width:360px" class="bt-progress ${q.completed || done ? 'gold' : ''}"><i style="width:${Math.min(100, (progress / Math.max(1, target)) * 100)}%"></i></div>
            <div class="bt-row" style="justify-content:space-between;max-width:360px;margin-top:4px">
              <span class="bt-muted" style="font-size:11px">${t('进度 {0} / {1}', [progress, target])}</span>
              ${BT.rewardHtml(q.rewards, true)}
            </div>
          </div>
          <div style="flex-shrink:0">${btn}</div>
        </div>
      </div>`;
    }).join('');
    return inCard ? rows : `<div>${rows || `<div class="bt-empty">${t('暂无任务')}</div>`}</div>`;
  }

  function guessTaskTab(cond) {
    const s = String(cond || '').toUpperCase();
    if (s.includes('BREED')) return 'lab';
    if (s.includes('SHOP') || s.includes('PURCHASE') || s.includes('BUY')) return 'shop';
    if (s.includes('ORDER')) return 'orders';
    if (s.includes('DISCOVER') || s.includes('CODEX')) return 'codex';
    if (s.includes('FRIEND') || s.includes('SOCIAL') || s.includes('VISIT')) return 'social';
    return 'garden';
  }

  function renderSideTasks(data) {
    if (!data) return `<div class="bt-skeleton" style="height:200px"></div>`;
    return `<div class="bt-card bt-card-pad">${renderQuestList((data.quests || []).map((q) => ({ ...q, unlocked: !q.locked })), 'side', true)}</div>`;
  }

  // ===== 成就勋章墙（与 iOS 端一致：5 大系列 × 5 个品质） =====
  const ACH_TIERS = {
    BRONZE: { key: 'bronze', title: '青铜' },
    SILVER: { key: 'silver', title: '白银' },
    GOLD: { key: 'gold', title: '黄金' },
    PLATINUM: { key: 'platinum', title: '铂金' },
    DIAMOND: { key: 'diamond', title: '钻石' },
  };
  const ACH_CATS = [
    ['GARDEN', '园艺', '🌿'],
    ['BREED', '培育', '🪄'],
    ['CODEX', '收藏', '🌸'],
    ['BUSINESS', '经营', '📦'],
    ['SOCIAL', '社交', '🤝'],
  ];
  const ACH_ICONS = {
    'sprout.fill': '🌱', 'basket.fill': '🧺', 'hand.thumbsup.fill': '👍', 'leaf.fill': '🍃',
    'tree.fill': '🌳', 'camera.macro': '🌸', 'crown.fill': '👑', 'sparkles': '✨',
    'star.circle.fill': '🌟', 'seal.fill': '🏅', 'wand.and.stars': '🪄', 'atom': '⚛️',
    'infinity': '♾️', 'square.grid.2x2.fill': '🧩', 'circle.hexagongrid.fill': '🧿',
    'globe.americas.fill': '🌎', 'star.fill': '⭐', 'book.fill': '📖',
    'books.vertical.fill': '📚', 'graduationcap.fill': '🎓', 'book.closed.fill': '📔',
    'map.fill': '🗺️', 'trophy.fill': '🏆', 'diamond.fill': '💎', 'shippingbox.fill': '📦',
    'list.clipboard.fill': '📋', 'bag.fill': '🛍️', 'building.2.fill': '🏛️', 'cart.fill': '🛒',
    'dollarsign.circle.fill': '💰', 'banknote.fill': '💵', 'dollarsign.square.fill': '💲',
    'drop.fill': '💧', 'heart.fill': '❤️', 'flame.fill': '🔥', 'gift.fill': '🎁',
    'person.3.fill': '👥', 'house.fill': '🏠', 'calendar': '📅',
    'calendar.badge.checkmark': '🗓️', 'calendar.circle.fill': '📆', 'medal.fill': '🎖️',
  };

  function achTier(a) {
    return ACH_TIERS[String((a && a.tier) || '').toUpperCase()] || ACH_TIERS.BRONZE;
  }
  function achCat(a) {
    const key = String((a && a.category) || '').toUpperCase();
    return ACH_CATS.find((c) => c[0] === key) || ACH_CATS[0];
  }
  function achIcon(a) {
    return ACH_ICONS[a && a.icon] || achCat(a)[2];
  }
  function achMedalHtml(a) {
    const tier = achTier(a);
    const claimed = !!a.claimed;
    const unlocked = !!a.unlocked;
    const state = claimed ? 'is-claimed' : (unlocked ? 'is-claimable' : 'is-locked');
    const badge = claimed ? '✓' : (unlocked ? '🎁' : '🔒');
    return `<span class="bt-medal tier-${tier.key} ${state}">
      <span class="bt-medal-ribbon"></span>
      <span class="bt-medal-body"><span class="bt-medal-disc"><span class="bt-medal-icon">${achIcon(a)}</span></span></span>
      <span class="bt-medal-state">${badge}</span>
    </span>`;
  }
  function achStatusMatch(a, status) {
    if (status === 'claimable') return !!a.unlocked && !a.claimed;
    if (status === 'claimed') return !!a.claimed;
    if (status === 'locked') return !a.unlocked;
    return true;
  }
  function renderAchTile(a) {
    const tier = achTier(a);
    const claimed = !!a.claimed;
    const unlocked = !!a.unlocked;
    const claimable = unlocked && !claimed;
    const progress = a.progress || 0;
    const target = Math.max(1, a.target || 1);
    const pct = Math.min(100, (progress / target) * 100);
    const bottom = claimable
      ? `<button type="button" class="bt-ach-claim" data-ga="ach-claim" data-key="${esc(a.key)}">${t('领取')}</button>`
      : claimed
        ? `<span class="bt-ach-claimed">${t(tier.title)} · ${t('已获得')}</span>`
        : `<span class="bt-ach-prog"><span class="bt-ach-prog-bar"><i style="width:${pct}%"></i></span><em>${Math.min(progress, target)}/${target}</em></span>`;
    const state = claimable ? 'is-claimable' : (claimed ? 'is-claimed' : 'is-locked');
    return `<div class="bt-ach-tile tier-${tier.key} ${state}" role="button" tabindex="0" data-ga="ach-detail-open" data-key="${esc(a.key)}">
      ${achMedalHtml(a)}
      <span class="bt-ach-name">${esc(a.title)}</span>
      <span class="bt-ach-bottom">${bottom}</span>
    </div>`;
  }
  function renderAchDetail(a) {
    const tier = achTier(a);
    const cat = achCat(a);
    const claimed = !!a.claimed;
    const unlocked = !!a.unlocked;
    const claimable = unlocked && !claimed;
    const progress = a.progress || 0;
    const target = Math.max(1, a.target || 1);
    const pct = Math.min(100, (progress / target) * 100);
    const statusText = claimed ? t('已获得并领取') : (unlocked ? t('已达成 · 可领取奖励') : t('尚未达成'));
    const action = claimable
      ? `<button type="button" class="bt-btn bt-btn-primary bt-btn-block" data-ga="ach-claim" data-key="${esc(a.key)}">${t('领取奖励')}</button>`
      : claimed
        ? `<div class="bt-ach-modal-state">${t('已领取 · 这枚勋章已收入你的勋章墙')}</div>`
        : `<div class="bt-ach-modal-state">${t('继续努力，达成条件后即可领取奖励')}</div>`;
    return `<div class="bt-ach-modal" data-ga="ach-detail-close">
      <div class="bt-ach-modal-card tier-${tier.key} ${claimed ? 'is-claimed' : ''}" data-ga="ach-detail-stop">
        <button type="button" class="bt-ach-modal-close" data-ga="ach-detail-close" aria-label="${t('关闭')}">✕</button>
        <div class="bt-ach-modal-medal">${achMedalHtml(a)}</div>
        <div class="bt-ach-modal-tags">
          <span class="bt-ach-tag tier-tag">${t(tier.title)}${t('勋章')}</span>
          <span class="bt-ach-tag">${cat[2]} ${t(cat[1])}${t('系列')}</span>
        </div>
        <h3 class="bt-ach-modal-title">${esc(a.title)}</h3>
        <p class="bt-ach-modal-desc">${esc(a.description || '')}</p>
        <div class="bt-ach-modal-progress">
          <div class="bt-between"><span>${statusText}</span><b>${Math.min(progress, target)} / ${target}</b></div>
          <div class="bt-progress gold"><i style="width:${pct}%"></i></div>
        </div>
        <div class="bt-ach-modal-rewards">
          <span class="bt-muted">${t('成就奖励')}</span>
          <div>${BT.rewardHtml(a.rewards, true)}</div>
        </div>
        ${action}
      </div>
    </div>`;
  }
  function renderAchievements(ach) {
    const all = ach.achievements || [];
    const summary = ach.summary || {};
    const total = summary.total ?? all.length;
    const unlockedCount = summary.unlocked ?? all.filter((a) => a.unlocked).length;
    const claimedCount = summary.claimed ?? all.filter((a) => a.claimed).length;
    const claimable = all.filter((a) => a.unlocked && !a.claimed).length;
    const status = BT._achFilter || 'all';
    const catKey = BT._achCategory || '';
    const catMatch = (a) => !catKey || String(a.category || 'GARDEN').toUpperCase() === catKey;
    const rank = (a) => (a.unlocked && !a.claimed ? 0 : a.claimed ? 1 : 2);
    const list = all
      .filter((a) => achStatusMatch(a, status) && catMatch(a))
      .slice()
      .sort((x, y) => {
        const r = rank(x) - rank(y);
        if (r !== 0) return r;
        const rx = (x.progress || 0) / Math.max(1, x.target || 1);
        const ry = (y.progress || 0) / Math.max(1, y.target || 1);
        if (rx !== ry) return ry - rx;
        return (x.sortOrder || 0) - (y.sortOrder || 0);
      });
    const pct = Math.min(100, (unlockedCount / Math.max(1, total)) * 100);
    const statusFilters = [['all', '全部'], ['claimable', '可领取'], ['claimed', '已获得'], ['locked', '未解锁']];
    const detail = BT._achDetailKey ? all.find((a) => a.key === BT._achDetailKey) : null;
    const grid = list.length
      ? `<div class="bt-ach-grid">${list.map(renderAchTile).join('')}</div>`
      : `<div class="bt-card bt-card-pad bt-muted" style="text-align:center;font-size:12.5px">${t('没有符合条件的勋章')}</div>`;
    return `<div class="bt-ach-wrap">
      <div class="bt-ach-overview">
        <span class="bt-ach-overview-medal">🎖️</span>
        <div class="bt-ach-overview-main">
          <div class="bt-ach-overview-title">${t('勋章墙 · 已获得 {0} / {1}', [String(unlockedCount), String(total)])}</div>
          <div class="bt-progress gold bt-ach-bar"><i style="width:${pct}%"></i></div>
          <div class="bt-row" style="gap:6px;flex-wrap:wrap">
            <span class="bt-badge bt-badge-jade">${t('已领取 {0}', [String(claimedCount)])}</span>
            ${claimable > 0 ? `<span class="bt-badge bt-badge-gold">${t('待领取 {0}', [String(claimable)])}</span>` : ''}
          </div>
        </div>
      </div>
      <div class="bt-ach-chips">
        ${statusFilters.map(([k, label]) => {
          const count = all.filter((a) => achStatusMatch(a, k) && catMatch(a)).length;
          return `<button type="button" class="bt-ach-chip ${status === k ? 'active' : ''}" data-ga="ach-filter" data-value="${k}">${t(label)} <i>${count}</i></button>`;
        }).join('')}
      </div>
      <div class="bt-ach-chips">
        <button type="button" class="bt-ach-chip ${!catKey ? 'active' : ''}" data-ga="ach-category" data-value="">${t('全部系列')} <i>${all.filter((a) => achStatusMatch(a, status)).length}</i></button>
        ${ACH_CATS.map(([k, label, emoji]) => {
          const count = all.filter((a) => achStatusMatch(a, status) && String(a.category || 'GARDEN').toUpperCase() === k).length;
          return `<button type="button" class="bt-ach-chip ${catKey === k ? 'active' : ''}" data-ga="ach-category" data-value="${k}">${emoji} ${t(label)} <i>${count}</i></button>`;
        }).join('')}
      </div>
      ${grid}
      ${detail ? renderAchDetail(detail) : ''}
    </div>`;
  }

  function renderTutorial(tut) {
    const status = tut.status || 'IN_PROGRESS';
    const steps = (tut.steps || []).slice().sort((a, b) => a.sortOrder - b.sortOrder);
    return `<div class="bt-card bt-card-pad">
      <div class="bt-between" style="margin-bottom:14px">
        <div>
          <h3 class="bt-card-title" style="font-size:16px">🌱 ${t('7 步快速熟悉花园玩法')}</h3>
          <div class="bt-muted" style="font-size:12px;margin-top:4px">${t('完成进度')} ${tut.progress?.completed || 0}/7</div>
        </div>
        <div class="bt-row" style="gap:6px">
          ${status !== 'IN_PROGRESS' ? `<button type="button" class="bt-btn bt-btn-sm" data-ga="tutorial-restart">↻ ${t('重新开始修行')}</button>` : `<button type="button" class="bt-btn bt-btn-sm bt-btn-ghost" data-ga="tutorial-skip">${t('跳过修行')}</button>`}
          <button type="button" class="bt-btn bt-btn-sm bt-btn-primary" data-ga="start-guide">✨ ${t('网页互动导览')}</button>
        </div>
      </div>
      <div style="display:flex;flex-direction:column;gap:10px">
        ${steps.map((s) => {
          const cur = tut.currentStepKey === s.key && status === 'IN_PROGRESS';
          return `<div class="bt-card" style="padding:13px 16px;border-color:${cur ? 'var(--bt-gold)' : 'rgba(255,255,255,.07)'}">
            <div class="bt-between">
              <div style="display:flex;align-items:center;gap:10px">
                <span class="bt-badge ${s.claimed || s.completed ? 'bt-badge-jade' : cur ? 'bt-badge-gold' : ''}">${s.claimed ? '✓' : s.sortOrder + 1}</span>
                <div>
                  <div style="font-weight:700;font-size:13.5px">${esc(s.title)}</div>
                  <div class="bt-muted" style="font-size:11.5px">${esc(s.description)}</div>
                </div>
              </div>
              ${cur ? `<button type="button" class="bt-btn bt-btn-sm ${s.conditionType === 'CONFIRM' ? 'bt-btn-primary' : ''}" data-ga="tutorial-step" data-key="${esc(s.key)}" data-cond="${esc(s.conditionType)}">${s.conditionType === 'CONFIRM' ? t('确认完成') : t('去完成')}</button>` : `<span class="bt-badge">${t(TUTORIAL_STATUS_LABELS[s.status] || (s.claimed ? '已完成' : '进行中'))}</span>`}
            </div>
          </div>`;
        }).join('')}
      </div>
    </div>`;
  }

  // Task actions
  BT.actions['tasks-sub'] = (el) => { BT.sub.tasks = el.dataset.sub; BT.renderContent(); };
  BT.actions['tasks-open-riddle'] = () => {
    if (typeof BT.openP7Hub === 'function') BT.openP7Hub('riddle');
    else BT.openModal({ type: 'p7Hub', sizeClass: 'bt-modal-lg' });
  };
  BT.actions['tasks-riddle-answer'] = async (el) => {
    if (BT.busy) return;
    if (el.dataset.done === '1') { toast(t('今日 3 题已完成，明天再来')); return; }
    const key = el.dataset.key, idx = Number(el.dataset.index || 0);
    BT.setBusy(true);
    try {
      const res = await BT.api('POST', '/minigame/riddle/answer', { questionKey: key, answerIndex: idx });
      await reload();
      BT.cache = {};
      const [rd, td] = await Promise.all([
        BT.api('GET', '/minigame/riddle/today').catch(() => null),
        BT.api('GET', '/tasks/today').catch(() => null),
      ]);
      if (rd) BT.cache.riddleToday = rd;
      if (td) BT.core.tasksToday = td;
      const correct = !!(res && res.correct);
      const ansIdx = rd && rd.result && rd.result.answerIndex !== undefined
        ? Number(rd.result.answerIndex)
        : (res && res.answerIndex !== undefined ? Number(res.answerIndex) : null);
      toast(correct ? t('答对啦！') : (ansIdx !== null ? t('答错了 · 正确答案是 {0}', [String.fromCharCode(65 + ansIdx)]) : t('答错了')));
      if (rd && rd.answered) setTimeout(() => toast(t('今日 3 题已完成，明天再来')), 1500);
      BT.renderAll();
    } catch (e) {
      toast(BT.friendlyError(e), true);
    } finally {
      BT.setBusy(false);
    }
  };
  BT.actions['task-go'] = (el) => {
    const tTarget = el.dataset.tab || 'garden';
    BT.go(tTarget);
  };
  BT.actions['task-claim'] = async (el) => {
    const kind = el.dataset.kind || 'daily';
    const key = el.dataset.key;
    let res;
    if (kind === 'main' || (!el.dataset.kind && view.progression?.quests?.some((q) => q.key === key))) {
      res = await BT.act(async () => { await apiAdapter.claimQuest(key); return true; }, t('主线奖励已领取！'));
    } else if (kind === 'side') {
      res = await BT.act(() => BT.api('POST', `/tasks/side/${encodeURIComponent(key)}/claim`, {}), t('支线奖励已领取！'), { after: () => BT.loadModule('sideTasksPage', () => BT.api('GET', '/tasks/side')) });
      delete BT.cache.sideTasksPage; BT.core.side = null;
      await BT.loadCoreExtras(true);
    } else {
      res = await BT.act(() => BT.api('POST', `/tasks/daily/${encodeURIComponent(key)}/claim`, {}), t('每日任务奖励已领取！'));
    }
    if (res) { await BT.loadCoreExtras(true); BT.renderAll(); }
  };
  BT.actions['task-claim-all-daily'] = async () => {
    const list = BT.core?.tasksToday?.daily?.tasks || [];
    if (!list.some((q) => q.canClaim)) { toast(t('暂无可领取的奖励')); return; }
    await BT.act(() => BT.api('POST', '/tasks/daily/claim-all', {}), t('所有可领取的每日奖励已收入囊中！'));
  };
  BT.actions['task-chest'] = async (el) => {
    await BT.act(() => BT.api('POST', `/tasks/chests/${el.dataset.threshold}/claim`, {}), t('宝箱已开启！'));
  };
  BT.actions['task-weekly-chest'] = async () => {
    await BT.act(() => BT.api('POST', '/tasks/weekly-chest/claim', {}), t('周宝箱已领取！'));
  };
  BT.actions['ach-filter'] = (el) => {
    BT._achFilter = el.dataset.value || 'all';
    BT.renderContent();
  };
  BT.actions['ach-category'] = (el) => {
    const v = el.dataset.value || '';
    BT._achCategory = BT._achCategory === v ? '' : v;
    BT.renderContent();
  };
  BT.actions['ach-detail-open'] = (el) => {
    BT._achDetailKey = el.dataset.key || null;
    BT.renderContent();
  };
  BT.actions['ach-detail-close'] = () => {
    BT._achDetailKey = null;
    BT.renderContent();
  };
  BT.actions['ach-detail-stop'] = () => {};
  BT.actions['ach-claim'] = async (el) => {
    BT._achDetailKey = null;
    await BT.act(() => apiAdapter.claimAchievement(el.dataset.key), t('成就奖励已领取！'));
  };
  BT.actions['tutorial-step'] = async (el) => {
    const key = el.dataset.key, cond = el.dataset.cond;
    if (cond === 'CONFIRM') {
      await BT.act(() => apiAdapter.completeTutorialStep(key), t('修行进度 +1'));
    } else {
      const hint = (view.tutorial?.steps || []).find((s) => s.key === key)?.hint || '';
      BT.go(guessTaskTab((view.tutorial?.steps || []).find((s) => s.key === key)?.conditionType));
      toast(hint);
    }
  };
  BT.actions['tutorial-restart'] = () => BT.act(() => apiAdapter.startTutorial(), t('已重新开始 7 步修行'));
  BT.actions['tutorial-skip'] = () => BT.act(() => apiAdapter.skipTutorial(), t('已跳过新手修行'));

  // Route aliases
  BT.pages.progression = function () { BT.sub.tasks = 'main'; return BT.pages.tasks(); };
  BT.pages.achievements = function () { BT.sub.tasks = 'ach'; return BT.pages.tasks(); };
  BT.pages.tutorial = function () { BT.sub.tasks = 'tutorial'; return BT.pages.tasks(); };
})();
