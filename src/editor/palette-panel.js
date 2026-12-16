let storeStyle='';
function syncCharmColors(a){
 if(a?.art)return;
 const color=a?(charmAccent(a)||S.tint):'';
 if(a){
  refreshPalette('#charmColors',color);
  $('#inheritColor').disabled=!a.color;
  $('#sameColor').disabled=!!S.charmColor&&!allCharms().some(b=>b.color);
  $('#charmHex').textContent=color.toUpperCase();
  $('#charmHex').style.setProperty('--accent',color);
  return
 }
 const overrides=allCharms().some(b=>b.color);
 $('#resetPalette').disabled=S.charmTheme===styles[S.kind].charmTheme&&!S.charmColor&&!overrides;
 const same=S.charmColor;
 $('#themeHint').textContent=same?ui('One color for built-in charms')+' · '+same.toUpperCase():ui('Palettes affect built-in charms only. Uploads keep their own colors.');
 for(const el of $$('[data-palette]'))chosen(el,!same&&el.dataset.palette===S.charmTheme);
 for(const b of $$('[data-stock]'))chosen(b,b.dataset.stock===catalogFinishes[S.kind]);
 const theme=[S.kind,S.charmTheme,same,S.tint,catalogFinishes[S.kind]].join();
 if(theme===storeStyle)return;
 storeStyle=theme;
 for(const [id,b] of $$('#store button').entries()){
  previewTile(b,()=>{
    const c=b.firstChild.getContext('2d');c.clearRect(0,0,144,144);
    const a={id,...stockFinish(id)};
    const color=charmAccent(a);
    drawFit(c,ornamentArt(a,S.tint,color),72,72,141,141)
  })
 }
}
function applyCharmPalette(theme,color=''){
 mark();S.charmTheme=theme;S.charmColor=color;
 for(const a of allCharms())if(!a.art)delete a.color;
 syncUI()
}
function startPalettePanel(){
 for(const [id,[name,colors]] of Object.entries(charmPalettes)){
  const tones=colors.length?colors:['#fcf4f6','#f4dce9','#dbdfed','#f1eef6'];
  const samples=tones.map(color=>`<i style="--sw:${color}"></i>`).join('');
  const btn=makeBtn('#charmThemes',name,()=>applyCharmPalette(id),`<span>${samples}</span><strong>${name}</strong>`);
  btn.dataset.palette=id
 }
 bindLabels($('#charmThemes'));
 $('#resetPalette').onclick=()=>applyCharmPalette(styles[S.kind].charmTheme);
 function setColor(color,drag=false){
  const a=choose(selected);if(!a||a.art)return;
  mark(drag?'item-color-'+a.uid:null);
  if(color)a.color=color;else delete a.color;
  syncCharmColors(a);updateArt(a);historyBtns()
 }
 $('#inheritColor').onclick=()=>setColor('');
 $('#sameColor').onclick=()=>{
  const a=choose(selected);
  if(!a||a.art)return;
  applyCharmPalette(S.charmTheme,charmAccent(a)||S.tint);tip('Color applied to built-in charms.')
 };
 for(const col of ['#eaedf3','#efb956','#ce3936','#fa7898','#c694ff','#65bfff','#63b58e']){
  const b=makeBtn('#charmColors',col,()=>setColor(col));b.dataset.col=col;b.style.setProperty('--tone',col)
 }
 const label=document.createElement('label');
 label.className='custom';label.title='Custom color';
 label.innerHTML='<input type="color" aria-label="Custom color">';
 $('#charmColors').append(label);bindLabels(label);
 const picker=label.firstChild;
 picker.oninput=e=>setColor(e.target.value,true);picker.onchange=()=>group=null;
 $('#charmHex').onclick=()=>picker.click()
}

